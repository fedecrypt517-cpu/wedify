drop trigger if exists projects_revision on public.projects;
drop function if exists private.bump_project_revision();
drop policy if exists projects_update on public.projects;
create policy projects_update on public.projects for update to authenticated
  using (owner_id = (select auth.uid()) or (org_id is not null and private.is_org_member(org_id)))
  with check (owner_id = (select auth.uid()) or (org_id is not null and private.is_org_member(org_id)));
