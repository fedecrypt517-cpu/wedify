-- Scritture dirette sui progetti (PostgREST con il JWT dell'utente):
-- 1. Ogni modifica del documento o della revisione fa avanzare la revisione di 1. Prima un utente poteva
--    rimettere la revisione già controllata dal server e far pubblicare un documento mai validato
--    (opzioni premium senza piano, White Label) nell'istante tra il controllo e publish_project.
-- 2. Un progetto si sposta solo in un'organizzazione di cui si è membri (come già all'inserimento).
-- Rollback: supabase/rollback/20261203000013_project_write_guard.down.sql
create or replace function private.bump_project_revision() returns trigger
language plpgsql set search_path to '' as $$
begin
  if new.document is distinct from old.document or new.revision is distinct from old.revision then
    new.revision := old.revision + 1;
  end if;
  return new;
end $$;
drop trigger if exists projects_revision on public.projects;
create trigger projects_revision before update on public.projects
  for each row execute function private.bump_project_revision();

drop policy if exists projects_update on public.projects;
create policy projects_update on public.projects for update to authenticated
  using (owner_id = (select auth.uid()) or (org_id is not null and private.is_org_member(org_id)))
  with check ((owner_id = (select auth.uid()) or (org_id is not null and private.is_org_member(org_id)))
              and (org_id is null or private.is_org_member(org_id)));
