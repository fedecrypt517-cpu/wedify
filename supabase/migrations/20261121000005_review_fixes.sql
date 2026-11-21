-- Correzioni dalla revisione finale (21/11/2026).

-- C1: pubblica solo la revisione validata dal server (niente scambio di documento tra controllo e pubblicazione).
drop function public.publish_project(uuid, timestamptz);
create or replace function public.publish_project(p_id uuid, p_revision integer, p_expires_at timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.published_versions(project_id, document, revision, published_at)
    select p.id, p.document, p.revision, now() from public.projects p where p.id = p_id and p.revision = p_revision
  on conflict (project_id) do update
    set document = excluded.document, revision = excluded.revision, published_at = excluded.published_at;
  if not found then raise exception 'stale_revision' using errcode = 'P0001'; end if;
  update public.projects set status = 'published', expires_at = p_expires_at, updated_at = now() where id = p_id;
end $$;
revoke execute on function public.publish_project(uuid, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.publish_project(uuid, integer, timestamptz) to service_role;

-- I1: estensione atomica; la scadenza si calcola dalla versione pubblicata (la bozza è modificabile dall'utente).
create or replace function public.add_extra_months(p_id uuid, p_owner uuid, p_months integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if p_months not in (6, 12) then raise exception 'invalid_months' using errcode = '22023'; end if;
  update public.projects p set extra_months = p.extra_months + p_months
    where p.id = p_id and p.owner_id = p_owner
    returning p.extra_months, p.private_license into r;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  return jsonb_build_object('extra', r.extra_months, 'privateLicense', r.private_license,
    'published', (select v.document from public.published_versions v where v.project_id = p_id),
    'kind', (select e.kind from public.entitlements e where e.account_id = p_owner),
    'plan', (select e.plan from public.entitlements e where e.account_id = p_owner));
end $$;
revoke execute on function public.add_extra_months(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.add_extra_months(uuid, uuid, integer) to service_role;

-- I4: abbonamenti tracciati per id e tempo dell'evento Stripe (eventi fuori ordine o di altri abbonamenti ignorati).
alter table public.entitlements
  add column subscription_id text,
  add column subscription_event_at bigint,
  add column wl_subscription_id text,
  add column wl_event_at bigint;
