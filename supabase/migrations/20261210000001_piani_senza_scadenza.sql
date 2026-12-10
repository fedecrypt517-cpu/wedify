-- Piani 2027 (decisione del 10/12/2026): inviti senza scadenza, sposi 1 matrimonio, agenzie pacchetti annuali da 10/20/50 matrimoni.
-- Rollback: ripristinare i vincoli e le funzioni dalle migrazioni 20261120000001 e 20261121000005; i dati aggiunti qui non servono al vecchio schema.

-- Piani e inizio del periodo del pacchetto (12 mesi dal pagamento).
alter table public.entitlements drop constraint if exists entitlements_plan_check;
alter table public.entitlements add constraint entitlements_plan_check
  check (plan in ('none','essential','premium','luxury','studio','agency','pro10','pro20','pro50'));
alter table public.entitlements add column if not exists period_start timestamptz;

-- Nomi degli sposi fissati alla prima pubblicazione (contro il riuso di un acquisto per un'altra coppia).
alter table public.projects add column if not exists locked_couple jsonb;

-- Inviti senza scadenza: quelli già pubblicati restano online.
update public.projects set expires_at = null where expires_at is not null;

drop function if exists public.publish_project(uuid, integer, timestamptz);
create function public.publish_project(p_id uuid, p_revision integer, p_expires_at timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.published_versions(project_id, document, revision, published_at)
    select p.id, p.document, p.revision, now() from public.projects p where p.id = p_id and p.revision = p_revision
  on conflict (project_id) do update
    set document = excluded.document, revision = excluded.revision, published_at = excluded.published_at;
  if not found then raise exception 'stale_revision' using errcode = 'P0001'; end if;
  update public.projects set status = 'published', expires_at = p_expires_at, updated_at = now(),
    locked_couple = coalesce(locked_couple, jsonb_build_object('one', document->'couple'->>'one', 'two', document->'couple'->>'two'))
    where id = p_id;
end $$;
revoke execute on function public.publish_project(uuid, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.publish_project(uuid, integer, timestamptz) to service_role;

-- Matrimoni dei professionisti: una riga alla prima pubblicazione; resta anche se il progetto viene eliminato (niente FK).
create table if not exists public.wedding_credits(
  account_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null,
  used_at timestamptz not null default now(),
  primary key (account_id, project_id)
);
alter table public.wedding_credits enable row level security;
create policy wedding_credits_read on public.wedding_credits for select to authenticated using (account_id = auth.uid());
grant select on public.wedding_credits to authenticated;

-- Consumo atomico: lock per account, controllo di piano, periodo e limite, poi inserimento. true = nuovo matrimonio contato.
create function public.use_wedding(p_account uuid, p_project uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare e record; lim integer; n integer;
begin
  perform pg_advisory_xact_lock(hashtext('wedding:' || p_account::text));
  if exists (select 1 from public.wedding_credits where account_id = p_account and project_id = p_project) then return false; end if;
  select * into e from public.entitlements where account_id = p_account;
  if e is null or not e.active or e.plan not in ('pro10','pro20','pro50') then raise exception 'plan_inactive' using errcode = 'P0001'; end if;
  if e.current_period_end is not null and e.current_period_end <= now() then raise exception 'plan_expired' using errcode = 'P0001'; end if;
  lim := case e.plan when 'pro10' then 10 when 'pro20' then 20 else 50 end;
  select count(*) into n from public.wedding_credits where account_id = p_account and used_at >= coalesce(e.period_start, '-infinity');
  if n >= lim then raise exception 'wedding_quota' using errcode = 'P0001'; end if;
  insert into public.wedding_credits(account_id, project_id) values (p_account, p_project);
  return true;
end $$;
revoke execute on function public.use_wedding(uuid, uuid) from public, anon, authenticated;
grant execute on function public.use_wedding(uuid, uuid) to service_role;

-- Quota delle bozze: sposi 1 progetto, professionisti 200 (si contano i matrimoni pubblicati, non le bozze).
create or replace function public.enforce_project_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim integer; n integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
  select case when e.kind = 'pro' then 200 else 1 end into lim
    from public.entitlements e where e.account_id = new.owner_id;
  select count(*) into n from public.projects where owner_id = new.owner_id;
  if n >= coalesce(lim, 1) then
    raise exception 'quota' using errcode = 'P0001', hint = 'project_quota';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_project_quota() from public, anon, authenticated;

-- Dati degli invitati cancellati 30 giorni dopo il matrimonio (data della versione pubblicata, altrimenti della bozza).
create function public.purge_guest_data() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  with gone as (
    select p.id from public.projects p left join public.published_versions v on v.project_id = p.id
    where left(coalesce(v.document, p.document)->'couple'->>'dateLocal', 10) ~ '^\d{4}-\d{2}-\d{2}$'
      and (left(coalesce(v.document, p.document)->'couple'->>'dateLocal', 10))::date + 30 < current_date
  ), r as (delete from public.rsvp_responses where project_id in (select id from gone) returning project_id),
     g as (delete from public.guest_links where project_id in (select id from gone) returning project_id)
  select count(distinct project_id) into n from (select project_id from r union all select project_id from g) x;
  return n;
end $$;
revoke execute on function public.purge_guest_data() from public, anon, authenticated;
grant execute on function public.purge_guest_data() to service_role;

-- Esecuzione giornaliera (pg_cron, disponibile su Supabase).
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('wedify-purge-guest-data', '17 3 * * *', 'select public.purge_guest_data()');
