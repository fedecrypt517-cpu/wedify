-- Registrazione chiusa anche chiamando Supabase Auth direttamente con la chiave pubblica (10/12/2026).
-- Passa solo l'account creato dal server dopo il codice: email già confermata (admin API) e codice ancora in attesa.
create function public.only_with_access_code() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is null
     or not exists (select 1 from public.access_codes c where c.email = lower(new.email) and c.status = 'pending') then
    raise exception 'signup_closed' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function public.only_with_access_code() from public, anon, authenticated;
create trigger only_with_access_code before insert on auth.users
  for each row execute function public.only_with_access_code();

-- Rollback:
-- drop trigger only_with_access_code on auth.users; drop function public.only_with_access_code();
