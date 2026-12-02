-- Gli amministratori (profiles.is_admin, modificabile solo con la service role) non hanno limite di progetti.
-- Rollback: ripristinare la funzione di 20261120000001_schema.sql (senza il primo controllo).
create or replace function public.enforce_project_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim integer; n integer;
begin
  if exists (select 1 from public.profiles p where p.id = new.owner_id and p.is_admin) then
    return new;
  end if;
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
