-- Funzioni per l'esperienza dell'invitato. Ricontrollano in SQL ciò che il server
-- verifica già, così una chiamata diretta all'API del DB non aggira le regole.

create function public.publish_project(p_id uuid, p_expires_at timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.published_versions(project_id, document, revision, published_at)
    select p.id, p.document, p.revision, now() from public.projects p where p.id = p_id
  on conflict (project_id) do update
    set document = excluded.document, revision = excluded.revision, published_at = excluded.published_at;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  update public.projects set status = 'published', expires_at = p_expires_at, updated_at = now() where id = p_id;
end $$;
revoke execute on function public.publish_project(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.publish_project(uuid, timestamptz) to service_role;

create function public.public_invitation(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'slug', p.slug, 'document', v.document,
           'publishedAt', v.published_at, 'expiresAt', p.expires_at)
  from public.projects p join public.published_versions v on v.project_id = p.id
  where p.slug = p_slug and (p.expires_at is null or p.expires_at > now())
$$;
revoke execute on function public.public_invitation(text) from public;
grant execute on function public.public_invitation(text) to anon, authenticated, service_role;

create function public.public_guest(p_project uuid, p_token_hash text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', g.id, 'label', g.label, 'maxGuests', g.max_guests, 'tokenHash', g.token_hash)
  from public.guest_links g
  join public.projects p on p.id = g.project_id
  join public.published_versions v on v.project_id = p.id
  where g.project_id = p_project and g.token_hash = p_token_hash
    and (p.expires_at is null or p.expires_at > now())
$$;
revoke execute on function public.public_guest(uuid, text) from public;
grant execute on function public.public_guest(uuid, text) to anon, authenticated, service_role;

create function public.submit_rsvp(p_slug text, p_token_hash text, p_payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  proj record; v_guest uuid; rsvp jsonb; v_max integer;
  v_name text := btrim(coalesce(p_payload->>'name', ''));
  v_email text := btrim(coalesce(p_payload->>'email', ''));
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
    select id, max_guests into v_guest, v_max from public.guest_links where project_id = proj.id and token_hash = p_token_hash;
    if v_guest is null then raise exception 'bad_token' using errcode = '42501'; end if;
  else
    if coalesce((rsvp->>'general')::boolean, false) is not true then raise exception 'general_disabled' using errcode = '42501'; end if;
    v_max := least(greatest(coalesce((rsvp->>'maxGeneralGuests')::integer, 2), 1), 30);
  end if;

  if jsonb_typeof(p_payload->'attending') <> 'boolean' or jsonb_typeof(p_payload->'consent') <> 'boolean'
     or (p_payload->>'consent')::boolean is not true
     or jsonb_typeof(p_payload->'adults') <> 'number' or jsonb_typeof(p_payload->'children') <> 'number'
     or length(v_name) not between 1 and 100 or length(v_email) > 160
     or length(coalesce(p_payload->>'dietary', '')) > 280 or length(coalesce(p_payload->>'notes', '')) > 400 then
    raise exception 'invalid_rsvp' using errcode = '22023';
  end if;
  v_attending := (p_payload->>'attending')::boolean;
  v_adults := (p_payload->>'adults')::integer; v_children := (p_payload->>'children')::integer;
  if v_adults < 0 or v_children < 0 or v_adults + v_children > v_max
     or (v_attending and v_adults + v_children < 1) or (not v_attending and v_adults + v_children > 0) then
    raise exception 'invalid_rsvp' using errcode = '22023';
  end if;
  if (select count(*) from public.rsvp_responses where project_id = proj.id) >= 3000 then
    raise exception 'rsvp_full' using errcode = '54000';
  end if;

  v_identity := case when p_token_hash is not null then 'personal:' || p_token_hash
                     else 'general:' || lower(v_name) || '|' || lower(v_email) end;
  insert into public.rsvp_responses(project_id, identity, guest_link_id, name, email, attending, adults, children, dietary, notes, consent, updated_at)
    values (proj.id, v_identity, v_guest, v_name, v_email, v_attending, v_adults, v_children,
            coalesce(p_payload->>'dietary', ''), coalesce(p_payload->>'notes', ''), true, now())
  on conflict (project_id, identity) do update set
    name = excluded.name, email = excluded.email, attending = excluded.attending, adults = excluded.adults,
    children = excluded.children, dietary = excluded.dietary, notes = excluded.notes, updated_at = now()
  returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.submit_rsvp(text, text, jsonb) from public;
grant execute on function public.submit_rsvp(text, text, jsonb) to anon, authenticated, service_role;
