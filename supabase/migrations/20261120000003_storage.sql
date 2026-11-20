-- Media privati: bucket non pubblico, cartella per utente. Gli invitati ricevono
-- URL firmati dal server solo se il file appartiene a un invito pubblicato attivo.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 12582912,
        array['image/jpeg','image/png','image/webp','audio/mpeg','audio/wav','audio/ogg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy media_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy media_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy media_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create function public.media_is_public(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_path ~ '^[a-f0-9-]{36}/[a-f0-9]{36}\.(png|jpg|webp|mp3|wav|ogg)$' and exists(
    select 1 from public.published_versions v join public.projects p on p.id = v.project_id
    where (p.expires_at is null or p.expires_at > now())
      and p.owner_id::text = split_part(p_path, '/', 1)
      and position('/media/' || p_path in v.document::text) > 0)
$$;
revoke execute on function public.media_is_public(text) from public, anon, authenticated;
grant execute on function public.media_is_public(text) to service_role;
