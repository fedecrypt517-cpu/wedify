-- Wedify: schema multi-tenant. Il browser non parla mai direttamente con il DB:
-- il server usa il JWT dell'utente (RLS attiva) e la service role solo per
-- transizioni di sistema (pubblicazione dopo verifica licenza, pagamenti).

revoke all on all tables in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on tables from authenticated;
alter default privileges in schema public revoke execute on functions from public;

create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  account_kind text not null default 'private' check (account_kind in ('private','pro')),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table public.entitlements(
  account_id uuid primary key references auth.users(id) on delete cascade,
  kind text not null check (kind in ('private','pro')),
  plan text not null default 'none' check (plan in ('none','essential','premium','luxury','studio','agency')),
  active boolean not null default false,
  white_label boolean not null default false,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.entitlements enable row level security;

create table public.organizations(
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.organizations enable row level security;

create table public.memberships(
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','collaborator')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
alter table public.memberships enable row level security;
create index memberships_user_idx on public.memberships(user_id);

create table public.projects(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  org_id uuid references public.organizations(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{10,80}$'),
  status text not null default 'draft' check (status in ('draft','published')),
  revision integer not null default 1 check (revision >= 1),
  document jsonb not null check (jsonb_typeof(document) = 'object' and pg_column_size(document) < 200000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz,
  white_label_event boolean not null default false,
  extra_months integer not null default 0 check (extra_months between 0 and 120),
  private_license jsonb
);
alter table public.projects enable row level security;
create index projects_owner_idx on public.projects(owner_id);
create index projects_org_idx on public.projects(org_id) where org_id is not null;

create table public.published_versions(
  project_id uuid primary key references public.projects(id) on delete cascade,
  document jsonb not null,
  revision integer not null,
  published_at timestamptz not null default now()
);
alter table public.published_versions enable row level security;

create table public.guest_links(
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null check (length(btrim(label)) between 1 and 120),
  max_guests integer not null check (max_guests between 1 and 30),
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);
alter table public.guest_links enable row level security;
create index guest_links_project_idx on public.guest_links(project_id);

create table public.rsvp_responses(
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  identity text not null,
  guest_link_id uuid references public.guest_links(id) on delete set null,
  name text not null check (length(name) between 1 and 100),
  email text not null default '' check (length(email) <= 160),
  attending boolean not null,
  adults integer not null check (adults between 0 and 30),
  children integer not null check (children between 0 and 30),
  dietary text not null default '' check (length(dietary) <= 280),
  notes text not null default '' check (length(notes) <= 400),
  consent boolean not null check (consent),
  updated_at timestamptz not null default now(),
  unique (project_id, identity)
);
alter table public.rsvp_responses enable row level security;

create table public.orders(
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  product text not null,
  provider text not null,
  provider_ref text not null unique,
  status text not null,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create index orders_account_idx on public.orders(account_id);
create index orders_project_idx on public.orders(project_id);

create table public.webhook_events(
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);
alter table public.webhook_events enable row level security;

create table public.audit_events(
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  target text,
  at timestamptz not null default now()
);
alter table public.audit_events enable row level security;

-- Helper di autorizzazione (security definer per evitare ricorsione RLS).
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false)
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create function public.is_org_member(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.memberships m where m.org_id = p_org and m.user_id = (select auth.uid()))
$$;
revoke execute on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;

create function public.can_access_project(p_project uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from public.projects p
    where p.id = p_project
      and (p.owner_id = (select auth.uid())
           or (p.org_id is not null and exists(select 1 from public.memberships m where m.org_id = p.org_id and m.user_id = (select auth.uid())))))
$$;
revoke execute on function public.can_access_project(uuid) from public;
grant execute on function public.can_access_project(uuid) to authenticated;

-- Nuovo utente: profilo + licenza vuota. Il tipo account è dichiarato in registrazione;
-- le funzionalità a pagamento dipendono solo da entitlements, scritte dal server.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare k text := case when new.raw_user_meta_data->>'account_kind' = 'pro' then 'pro' else 'private' end;
begin
  insert into public.profiles(id, account_kind) values (new.id, k);
  insert into public.entitlements(account_id, kind, plan, active) values (new.id, k, 'none', false);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.add_org_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.memberships(org_id, user_id, role) values (new.id, new.owner_id, 'owner');
  return new;
end $$;
revoke execute on function public.add_org_owner() from public, anon, authenticated;
create trigger organizations_owner after insert on public.organizations
  for each row execute function public.add_org_owner();

-- Quota progetti atomica: lock per proprietario, poi conteggio (stessi limiti di planLimits).
create function public.enforce_project_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim integer; n integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
  select case e.plan when 'studio' then 25 when 'agency' then 150 else 1 end into lim
    from public.entitlements e where e.account_id = new.owner_id;
  select count(*) into n from public.projects where owner_id = new.owner_id;
  if n >= coalesce(lim, 1) then
    raise exception 'quota' using errcode = 'P0001', hint = 'project_quota';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_project_quota() from public, anon, authenticated;
create trigger projects_quota before insert on public.projects
  for each row execute function public.enforce_project_quota();

-- Permessi: authenticated modifica solo le colonne della bozza; licenze, stato e scadenze solo service role.
grant select on public.profiles, public.entitlements, public.organizations, public.memberships,
  public.projects, public.published_versions, public.guest_links, public.rsvp_responses, public.orders to authenticated;
grant insert (id, owner_id, org_id, slug, document) on public.projects to authenticated;
grant update (document, revision, updated_at, org_id) on public.projects to authenticated;
grant delete on public.projects to authenticated;
grant insert (id, project_id, label, max_guests, token_hash) on public.guest_links to authenticated;
grant delete on public.guest_links, public.rsvp_responses to authenticated;
grant insert (name, owner_id) on public.organizations to authenticated;
grant update (name) on public.organizations to authenticated;
grant insert (org_id, user_id, role) on public.memberships to authenticated;
grant delete on public.memberships to authenticated;

create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy entitlements_read on public.entitlements for select to authenticated
  using (account_id = (select auth.uid()) or (select public.is_admin()));
create policy orders_read on public.orders for select to authenticated
  using (account_id = (select auth.uid()) or (select public.is_admin()));

create policy organizations_read on public.organizations for select to authenticated
  using (public.is_org_member(id) or (select public.is_admin()));
create policy organizations_insert on public.organizations for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy organizations_update on public.organizations for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy memberships_read on public.memberships for select to authenticated
  using (public.is_org_member(org_id) or (select public.is_admin()));
create policy memberships_insert on public.memberships for insert to authenticated
  with check (role = 'collaborator' and exists(select 1 from public.organizations o where o.id = org_id and o.owner_id = (select auth.uid())));
create policy memberships_delete on public.memberships for delete to authenticated
  using (role = 'collaborator' and (user_id = (select auth.uid())
         or exists(select 1 from public.organizations o where o.id = org_id and o.owner_id = (select auth.uid()))));

create policy projects_read on public.projects for select to authenticated
  using (owner_id = (select auth.uid()) or (org_id is not null and public.is_org_member(org_id)) or (select public.is_admin()));
create policy projects_insert on public.projects for insert to authenticated
  with check (owner_id = (select auth.uid()) and (org_id is null or public.is_org_member(org_id)));
create policy projects_update on public.projects for update to authenticated
  using (owner_id = (select auth.uid()) or (org_id is not null and public.is_org_member(org_id)))
  with check (owner_id = (select auth.uid()) or (org_id is not null and public.is_org_member(org_id)));
create policy projects_delete on public.projects for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy published_read on public.published_versions for select to authenticated
  using (public.can_access_project(project_id) or (select public.is_admin()));
create policy guest_links_read on public.guest_links for select to authenticated
  using (public.can_access_project(project_id));
create policy guest_links_insert on public.guest_links for insert to authenticated
  with check (public.can_access_project(project_id));
create policy guest_links_delete on public.guest_links for delete to authenticated
  using (public.can_access_project(project_id));
create policy rsvp_read on public.rsvp_responses for select to authenticated
  using (public.can_access_project(project_id));
create policy rsvp_delete on public.rsvp_responses for delete to authenticated
  using (public.can_access_project(project_id));
