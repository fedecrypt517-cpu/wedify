import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';

const dir=new URL('../supabase/migrations/',import.meta.url);
const sql=async()=>{const files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort();assert.ok(files.length>=3,'migrations missing');return (await Promise.all(files.map(f=>readFile(new URL(f,dir),'utf8')))).join('\n').toLowerCase()};
const lines=s=>s.split('\n').map(l=>l.trim());

test('every public table has row level security and anon gets no table access',async()=>{
 const s=await sql();
 const tables=[...s.matchAll(/create table public\.(\w+)/g)].map(m=>m[1]);
 for(const t of ['profiles','organizations','memberships','projects','published_versions','guest_links','rsvp_responses','entitlements','orders','webhook_events','audit_events'])assert.ok(tables.includes(t),`table ${t} missing`);
 for(const t of tables)assert.ok(s.includes(`alter table public.${t} enable row level security`),`RLS missing on ${t}`);
 assert.ok(s.includes('revoke all on all tables in schema public from anon'));
 assert.doesNotMatch(s,/grant [^;]* on (table )?public\.\w+[^;]* to [^;]*anon/);
});

test('security definer functions pin search_path and are not executable by PUBLIC',async()=>{
 const s=await sql();
 const defs=[...s.matchAll(/create (?:or replace )?function public\.(\w+)\(([^)]*)\)[^;]*?security definer[^$]*?\$\$/g)];
 assert.ok(defs.length>=5);
 for(const [whole,name] of defs){
  assert.match(whole,/set search_path\s*=\s*''/,`${name} must pin search_path`);
  assert.ok(lines(s).some(l=>l.startsWith(`revoke execute on function public.${name}(`)&&/ from public\b/.test(l)),`${name} executable by PUBLIC`);
 }
 for(const fn of ['publish_project','media_is_public'])assert.ok(lines(s).some(l=>l.startsWith(`grant execute on function public.${fn}(`)&&l.endsWith(' to service_role;')),`${fn} must be service_role only`);
 assert.doesNotMatch(s,/grant execute on function public\.(publish_project|media_is_public)\([^)]*\) to [^;]*(anon|authenticated)/);
});

test('project quota is enforced atomically in the database',async()=>{
 const s=await sql();
 assert.ok(s.includes('pg_advisory_xact_lock'));
 assert.ok(s.includes('before insert on public.projects'));
});

test('RLS helper functions are moved out of the API-exposed schema',async()=>{
 const s=await sql();
 for(const fn of ['is_admin()','is_org_member(uuid)','can_access_project(uuid)'])assert.ok(s.includes(`alter function public.${fn} set schema private`),`${fn} still exposed`);
 assert.ok(s.includes('revoke all on schema private from public, anon'));
});

test('publish_project only publishes the revision the server validated',async()=>{
 const s=await sql();
 assert.ok(s.includes('create or replace function public.publish_project(p_id uuid, p_revision integer, p_expires_at timestamptz)'));
 assert.ok(s.includes('drop function public.publish_project(uuid, timestamptz)'));
 assert.match(s,/where p\.id = p_id and p\.revision = p_revision/);
});

test('extensions are added atomically by a service-role-only function',async()=>{
 const s=await sql();
 assert.match(s,/set extra_months = p\.extra_months \+ p_months/);
 assert.ok(lines(s).some(l=>l.startsWith('grant execute on function public.add_extra_months(')&&l.endsWith(' to service_role;')));
});

test('site tables: RLS, no anon, writes only for admins',async()=>{
 const s=await sql(),ADMIN='exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin)';
 for(const t of ['site_templates','site_settings']){
  assert.ok(s.includes(`alter table public.${t} enable row level security`),`RLS ${t}`);
  assert.ok(s.includes(`grant select, insert, update, delete on public.${t} to authenticated;`),`grant ${t}`);
  const pols=[...s.matchAll(new RegExp(String.raw`create policy \w+ on public\.${t}[^;]*;`,'g'))].map(m=>m[0]);
  assert.ok(pols.length>=1,`policy ${t}`);
  for(const p of pols)assert.ok(p.includes(ADMIN),`policy non admin su ${t}: ${p}`);
  assert.doesNotMatch(s,new RegExp(String.raw`grant [^;]* on (table )?public\.${t}[^;]* to [^;]*anon`));
 }
 const down=await readFile(new URL('../supabase/rollback/20261202000006_site_admin.down.sql',import.meta.url),'utf8');
 assert.ok(down.includes('drop table if exists public.site_templates'));assert.ok(down.includes('drop table if exists public.site_settings'));
});
