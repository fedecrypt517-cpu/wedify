-- Area amministratore (2/12/2026): template creati o modificati dal sito e impostazioni della vetrina.
-- Lettura del catalogo: solo il server con la service role. Scrittura: solo gli account con profiles.is_admin.
create table public.site_templates(
  id text primary key check (id ~ '^[a-z0-9-]{3,40}$'),
  name text not null check (char_length(name) between 1 and 60),
  description text not null default '' check (char_length(description) <= 160),
  collection text not null,
  document jsonb not null,
  created_by uuid references auth.users on delete set null,
  updated_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.site_settings(
  key text primary key check (key in ('bestseller','homeVideo','hidden','featured','order')),
  value jsonb not null,
  updated_by uuid references auth.users on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.site_templates enable row level security;
alter table public.site_settings enable row level security;
revoke all on public.site_templates, public.site_settings from anon;
grant select, insert, update, delete on public.site_templates to authenticated;
grant select, insert, update, delete on public.site_settings to authenticated;
create policy site_templates_admin on public.site_templates for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin));
create policy site_settings_admin on public.site_settings for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin));
