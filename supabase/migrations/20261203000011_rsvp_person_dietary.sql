-- Intolleranze per partecipante: ogni elemento di people può avere anche 'dietary' (testo, max 120 caratteri),
-- così l'Organizer le mostra persona per persona. Niente più numero massimo per invito (link generale o personale):
-- resta solo il tetto tecnico di 30 partecipanti per risposta. Il resto di submit_rsvp è identico alla migrazione 10.

create or replace function public.submit_rsvp(p_slug text, p_token_hash text, p_payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  proj record; v_guest uuid; rsvp jsonb; v_max integer;
  v_name text := btrim(coalesce(p_payload->>'name', ''));
  v_email text := btrim(coalesce(p_payload->>'email', ''));
  v_side text := coalesce(p_payload->>'side', '');
  v_people jsonb := coalesce(p_payload->'people', '[]'::jsonb);
  v_edit text := coalesce(p_payload->>'edit', '');
  v_adults integer; v_children integer; v_attending boolean; v_identity text; v_id uuid;
begin
  select p.id, v.document into proj
    from public.projects p join public.published_versions v on v.project_id = p.id
    where p.slug = p_slug and (p.expires_at is null or p.expires_at > now());
  if proj.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  rsvp := proj.document->'rsvp';
  if coalesce((rsvp->>'enabled')::boolean, false) is not true then raise exception 'rsvp_closed' using errcode = '42501'; end if;
  if nullif(rsvp->>'deadline', '') is not null and rsvp->>'deadline' < to_char(now() at time zone 'utc', 'YYYY-MM-DD') then
    raise exception 'rsvp_deadline' using errcode = '42501';
  end if;
  if p_token_hash is not null then
    if coalesce((rsvp->>'personal')::boolean, false) is not true then raise exception 'personal_disabled' using errcode = '42501'; end if;
    select id into v_guest from public.guest_links where project_id = proj.id and token_hash = p_token_hash;
    if v_guest is null then raise exception 'bad_token' using errcode = '42501'; end if;
  else
    if coalesce((rsvp->>'general')::boolean, false) is not true then raise exception 'general_disabled' using errcode = '42501'; end if;
    if v_edit !~ '^[a-f0-9]{64}$' then raise exception 'invalid_rsvp' using errcode = '22023'; end if;
  end if;

  v_max := 30;   -- nessun limite per invito: solo il tetto tecnico per singola risposta

  if jsonb_typeof(p_payload->'attending') <> 'boolean' or jsonb_typeof(p_payload->'consent') <> 'boolean'
     or (p_payload->>'consent')::boolean is not true
     or jsonb_typeof(p_payload->'adults') <> 'number' or jsonb_typeof(p_payload->'children') <> 'number'
     or length(v_name) not between 1 and 100 or length(v_email) > 160
     or length(coalesce(p_payload->>'dietary', '')) > 280 or length(coalesce(p_payload->>'notes', '')) > 400
     or v_side not in ('', 'sposo', 'sposa', 'amici')
     or jsonb_typeof(v_people) <> 'array' or jsonb_array_length(v_people) > 30 or pg_column_size(v_people) >= 8000
     or exists (select 1 from jsonb_array_elements(v_people) e
                where jsonb_typeof(e) <> 'object' or (e - 'name' - 'child' - 'dietary') <> '{}'::jsonb
                   or (e ? 'child' and jsonb_typeof(e->'child') <> 'boolean')
                   or (e ? 'dietary' and (jsonb_typeof(e->'dietary') <> 'string' or length(e->>'dietary') > 120))
                   or length(btrim(coalesce(e->>'name', ''))) not between 1 and 100) then
    raise exception 'invalid_rsvp' using errcode = '22023';
  end if;
  v_attending := (p_payload->>'attending')::boolean;
  v_adults := (p_payload->>'adults')::integer; v_children := (p_payload->>'children')::integer;
  if v_adults < 0 or v_children < 0 or v_adults + v_children > v_max
     or (v_attending and v_adults + v_children < 1) or (not v_attending and v_adults + v_children > 0)
     or (v_attending and jsonb_array_length(v_people) <> v_adults + v_children)
     or (not v_attending and jsonb_array_length(v_people) > 1) then
    raise exception 'invalid_rsvp' using errcode = '22023';
  end if;
  if (select count(*) from public.rsvp_responses where project_id = proj.id) >= 3000 then
    raise exception 'rsvp_full' using errcode = '54000';
  end if;

  v_identity := case when p_token_hash is not null then 'personal:' || p_token_hash
                     else 'general:' || v_edit end;
  insert into public.rsvp_responses(project_id, identity, guest_link_id, name, email, attending, adults, children, dietary, notes, consent, people, side, updated_at)
    values (proj.id, v_identity, v_guest, v_name, v_email, v_attending, v_adults, v_children,
            coalesce(p_payload->>'dietary', ''), coalesce(p_payload->>'notes', ''), true, v_people, v_side, now())
  on conflict (project_id, identity) do update set
    name = excluded.name, email = excluded.email, attending = excluded.attending, adults = excluded.adults,
    children = excluded.children, dietary = excluded.dietary, notes = excluded.notes,
    people = excluded.people, side = excluded.side, updated_at = now()
  returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.submit_rsvp(text, text, jsonb) from public;
grant execute on function public.submit_rsvp(text, text, jsonb) to anon, authenticated, service_role;
