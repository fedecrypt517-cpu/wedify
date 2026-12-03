-- Le funzioni pubbliche dell'invito (lettura invito, link personale, conferma RSVP) si chiamano solo dal server
-- con la chiave segreta: con la sola chiave pubblica del progetto nessuno può più interrogarle direttamente.
-- Rollback: grant execute on function ... to anon, authenticated (e riportare deploy/providers a chiave pubblica).
revoke execute on function public.public_invitation(text) from public, anon, authenticated;
revoke execute on function public.public_guest(uuid, text) from public, anon, authenticated;
revoke execute on function public.submit_rsvp(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.public_invitation(text) to service_role;
grant execute on function public.public_guest(uuid, text) to service_role;
grant execute on function public.submit_rsvp(text, text, jsonb) to service_role;
