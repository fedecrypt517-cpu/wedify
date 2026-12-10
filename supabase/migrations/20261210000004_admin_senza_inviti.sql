-- Privacy: l'amministratore gestisce catalogo e impostazioni, non legge gli inviti dei clienti.
-- Progetti e versioni pubblicate si leggono solo da proprietario o membri dell'organizzazione.
-- Rollback: ricreare le due policy con "or (select private.is_admin())" in fondo.
drop policy if exists projects_read on public.projects;
create policy projects_read on public.projects for select to authenticated
  using (owner_id = (select auth.uid()) or (org_id is not null and private.is_org_member(org_id)));
drop policy if exists published_read on public.published_versions;
create policy published_read on public.published_versions for select to authenticated
  using (private.can_access_project(project_id));
