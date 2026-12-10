-- Verifica ripetibile di RLS, quota e funzioni pubbliche. Esegue tutto in una
-- transazione e fa ROLLBACK: non lascia dati. Ogni riga deve avere ok = true (31/31 al 10/12/2026).
-- Uso: incollare nell'SQL editor di Supabase o eseguire con execute_sql (MCP).
begin;
insert into auth.users(id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','a@test.local','{}',now(),now()),
       ('22222222-2222-2222-2222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','b@test.local','{"account_kind":"pro"}',now(),now());
create temp table results(check_name text, ok boolean, detail text) on commit drop;
grant all on results to authenticated, anon;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',true);
insert into public.projects(id, owner_id, slug, document) values ('aaaaaaaa-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','prova-a-0123456789','{"rsvp":{"enabled":true,"general":true,"personal":true,"maxGeneralGuests":2}}');
insert into results values ('A crea il suo progetto', true, '');
do $$ begin
  insert into public.projects(owner_id, slug, document) values ('11111111-1111-1111-1111-111111111111','prova-a-second-01','{}');
  insert into results values ('quota privato 1 progetto', false, 'secondo inserito');
exception when others then insert into results values ('quota privato 1 progetto', sqlerrm='quota', sqlerrm); end $$;
do $$ begin
  update public.projects set white_label_event = true where id='aaaaaaaa-0000-0000-0000-000000000001';
  insert into results values ('utente non puo attivarsi white label', false, 'update riuscito');
exception when others then insert into results values ('utente non puo attivarsi white label', true, sqlerrm); end $$;
do $$ begin
  perform public.publish_project('aaaaaaaa-0000-0000-0000-000000000001', 1, null);
  insert into results values ('utente non puo pubblicare da solo', false, 'publish riuscito');
exception when others then insert into results values ('utente non puo pubblicare da solo', true, sqlerrm); end $$;
insert into public.guest_links(project_id,label,max_guests,token_hash) values ('aaaaaaaa-0000-0000-0000-000000000001','Famiglia Rossi',3,repeat('a',64));

select set_config('request.jwt.claims','{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',true);
insert into results select 'B non vede progetti di A', count(*)=0, count(*)::text from public.projects;
insert into results select 'B non vede link di A', count(*)=0, count(*)::text from public.guest_links;
with u as (update public.projects set document='{}' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1)
insert into results select 'B non modifica progetto di A', count(*)=0, count(*)::text from u;
with d as (delete from public.projects where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1)
insert into results select 'B non cancella progetto di A', count(*)=0, count(*)::text from d;
do $$ begin
  insert into public.guest_links(project_id,label,max_guests,token_hash) values ('aaaaaaaa-0000-0000-0000-000000000001','x',2,repeat('b',64));
  insert into results values ('B non crea link su progetto di A', false, 'inserito');
exception when others then insert into results values ('B non crea link su progetto di A', true, sqlerrm); end $$;

reset role;
do $$ begin perform public.publish_project('aaaaaaaa-0000-0000-0000-000000000001', 99, now());
  insert into results values ('revisione diversa non pubblicabile', false, 'pubblicato');
exception when others then insert into results values ('revisione diversa non pubblicabile', sqlerrm='stale_revision', sqlerrm); end $$;
select public.publish_project('aaaaaaaa-0000-0000-0000-000000000001', 1, now() + interval '1 year');
set local role anon;
do $$ begin
  perform 1 from public.projects;
  insert into results values ('anon non legge tabelle', false, 'select riuscito');
exception when others then insert into results values ('anon non legge tabelle', true, sqlerrm); end $$;
do $$ begin perform public.public_invitation('prova-a-0123456789');
  insert into results values ('anon non chiama public_invitation (solo server)', false, 'eseguito');
exception when others then insert into results values ('anon non chiama public_invitation (solo server)', true, sqlerrm); end $$;
do $$ begin perform public.media_is_public('x');
  insert into results values ('anon non chiama media_is_public', false, 'eseguito');
exception when others then insert into results values ('anon non chiama media_is_public', true, sqlerrm); end $$;
reset role;   -- da qui le funzioni pubbliche le chiama il server (service role), come in produzione
insert into results select 'server legge invito pubblicato', public.public_invitation('prova-a-0123456789') is not null, '';
insert into results select 'RSVP generale valido', public.submit_rsvp('prova-a-0123456789', null, '{"edit":"dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd","name":"Mario","attending":true,"adults":2,"children":0,"consent":true,"people":[{"name":"Mario"},{"name":"Anna"}]}') is not null, '';
insert into results select 'RSVP generale ripetuto', public.submit_rsvp('prova-a-0123456789', null, '{"edit":"dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd","name":"mario","attending":false,"adults":0,"children":0,"consent":true}') is not null, '';
do $$ begin perform public.submit_rsvp('prova-a-0123456789', null, '{"edit":"dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd","name":"Troppi","attending":true,"adults":31,"children":0,"consent":true}');
  insert into results values ('RSVP oltre il massimo rifiutato', false, 'accettato');
exception when others then insert into results values ('RSVP oltre il massimo rifiutato', true, sqlerrm); end $$;
do $$ begin perform public.submit_rsvp('prova-a-0123456789', repeat('c',64), '{"name":"X","attending":false,"adults":0,"children":0,"consent":true}');
  insert into results values ('token sconosciuto rifiutato', false, 'accettato');
exception when others then insert into results values ('token sconosciuto rifiutato', true, sqlerrm); end $$;
insert into results select 'RSVP personale fino a 3', public.submit_rsvp('prova-a-0123456789', repeat('a',64), '{"name":"Rossi","attending":true,"adults":2,"children":1,"consent":true,"people":[{"name":"Luca"},{"name":"Sara"},{"name":"Leo","child":true}]}') is not null, '';
do $$ begin perform public.submit_rsvp('prova-a-0123456789', null, '{"edit":"dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd","name":"NoConsenso","attending":false,"adults":0,"children":0,"consent":false}');
  insert into results values ('consenso obbligatorio', false, 'accettato');
exception when others then insert into results values ('consenso obbligatorio', true, sqlerrm); end $$;
insert into results select 'RSVP ripetuto aggiornato, non duplicato', count(*)=2, count(*)::text from public.rsvp_responses;
update public.projects set expires_at = now() - interval '1 day' where id='aaaaaaaa-0000-0000-0000-000000000001';
insert into results select 'invito scaduto non visibile', public.public_invitation('prova-a-0123456789') is null, '';
do $$ begin perform public.add_extra_months('aaaaaaaa-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 6);
  insert into results values ('estensione solo per il proprietario', false, 'applicata');
exception when others then insert into results values ('estensione solo per il proprietario', sqlerrm='not_found', sqlerrm); end $$;
insert into results select 'estensione atomica +6', (public.add_extra_months('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 6)->>'extra')::int = 6, '';
-- Pubblicazione: chi scrive direttamente via API non può rimettere una revisione già validata dal server.
insert into public.organizations(id, name, owner_id) values ('bbbbbbbb-0000-0000-0000-000000000001','Studio B','22222222-2222-2222-2222-222222222222');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',true);
do $$ begin update public.projects set org_id='bbbbbbbb-0000-0000-0000-000000000001' where id='aaaaaaaa-0000-0000-0000-000000000001';
  insert into results values ('A non sposta il progetto in un''organizzazione altrui', false, 'spostato');
exception when others then insert into results values ('A non sposta il progetto in un''organizzazione altrui', true, sqlerrm); end $$;
do $$ declare r int; begin
  select revision into r from public.projects where id='aaaaaaaa-0000-0000-0000-000000000001';
  update public.projects set document = document || '{"x":1}'::jsonb, revision = r where id='aaaaaaaa-0000-0000-0000-000000000001';
  insert into results select 'cambiare il documento fa sempre avanzare la revisione', revision = r + 1, revision::text from public.projects where id='aaaaaaaa-0000-0000-0000-000000000001';
end $$;
reset role;
-- Piani 2027: matrimoni dei professionisti contati alla prima pubblicazione, in modo atomico e solo dal server.
set local role authenticated;
do $$ begin perform public.use_wedding('22222222-2222-2222-2222-222222222222','aaaaaaaa-0000-0000-0000-000000000009');
  insert into results values ('utente non consuma matrimoni da solo', false, 'eseguito');
exception when others then insert into results values ('utente non consuma matrimoni da solo', true, sqlerrm); end $$;
reset role;
update public.entitlements set kind='pro', plan='pro10', active=true, period_start=now(), current_period_end=now()+interval '1 year' where account_id='22222222-2222-2222-2222-222222222222';
insert into results select 'primo matrimonio contato', public.use_wedding('22222222-2222-2222-2222-222222222222','aaaaaaaa-0000-0000-0000-000000000009'), '';
insert into results select 'ripubblicare non conta di nuovo', not public.use_wedding('22222222-2222-2222-2222-222222222222','aaaaaaaa-0000-0000-0000-000000000009'), '';
insert into public.wedding_credits(account_id,project_id) select '22222222-2222-2222-2222-222222222222', gen_random_uuid() from generate_series(1,9);
do $$ begin perform public.use_wedding('22222222-2222-2222-2222-222222222222', gen_random_uuid());
  insert into results values ('undicesimo matrimonio rifiutato con pro10', false, 'contato');
exception when others then insert into results values ('undicesimo matrimonio rifiutato con pro10', sqlerrm='wedding_quota', sqlerrm); end $$;
insert into results select 'pubblicare fissa i nomi degli sposi', locked_couple is not null, coalesce(locked_couple::text,'') from public.projects where id='aaaaaaaa-0000-0000-0000-000000000001';
select * from results;
rollback;
