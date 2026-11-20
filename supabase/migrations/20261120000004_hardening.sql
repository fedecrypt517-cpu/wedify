-- Gli helper usati dalle policy non devono essere esposti come RPC: schema privato non pubblicato da PostgREST.
-- Le funzioni pubbliche per gli invitati (public_invitation, public_guest, submit_rsvp) restano eseguibili da anon
-- per scelta: validano tutto in SQL (vedi 20261120000002).
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;
alter function public.is_admin() set schema private;
alter function public.is_org_member(uuid) set schema private;
alter function public.can_access_project(uuid) set schema private;
revoke execute on function private.is_admin() from public, anon;
revoke execute on function private.is_org_member(uuid) from public, anon;
revoke execute on function private.can_access_project(uuid) from public, anon;

create index organizations_owner_idx on public.organizations(owner_id);
create index rsvp_guest_link_idx on public.rsvp_responses(guest_link_id) where guest_link_id is not null;
