import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {readFileSync} from 'node:fs';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';
import {newAccessCode} from '../src/domain/access.mjs';

const ORIGIN='https://studio.example';
// Utenti finti: il cookie wedify_at=tok-<id> identifica l'utente; studio-demo è l'amministratore dell'archivio locale.
async function boot(){
 const dir=await mkdtemp(join(tmpdir(),'wedify-access-'));const store=await createStore(join(dir,'db.json'));
 const users=new Map([['admin@x.it',{id:'studio-demo',password:'admin-password-1',banned:false}]]),calls=[];
 const authProvider={
  async verifyRequest(req){const m=/wedify_at=tok-([\w-]+)/.exec(req.headers.cookie||'');if(m)return{id:m[1],token:'t'};throw Object.assign(new Error('Accesso richiesto'),{status:401})},
  async signIn({email,password}){const u=users.get(email);if(!u||u.password!==password)throw Object.assign(new Error('Email o password non corretti'),{status:401});if(u.banned)throw Object.assign(new Error('Account sospeso'),{status:403});return{access_token:'tok-'+u.id,refresh_token:'rt',expires_in:3600}},
  async createUser({email,password,accountKind}){calls.push(['createUser',email,accountKind]);if(users.has(email))throw Object.assign(new Error('Elemento già esistente'),{status:409});const id='u'+users.size;users.set(email,{id,password,banned:false});return{id}},
  async setBanned(id,on){calls.push(['setBanned',id,on]);for(const u of users.values())if(u.id===id)u.banned=on},
  async signUp(){calls.push(['signUp'])},refresh:async()=>({}),signOut:async()=>{},recover:async()=>({}),updatePassword:async()=>({}),
 };
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:ORIGIN,authProvider,storeFactory:async()=>store,storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const req=(method,path,body,who)=>fetch(base+path,{method,headers:{'content-type':'application/json',origin:ORIGIN,...(who?{cookie:'wedify_at=tok-'+who}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 const admin=(method,path,body)=>req(method,path,body,'studio-demo');
 return {req,admin,store,users,calls,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}

test('access code: 6 characters, letters and digits, nothing that reads ambiguous',()=>{
 const codes=new Set(Array.from({length:200},newAccessCode));
 for(const c of codes)assert.match(c,/^[A-HJKMNP-Z2-9]{6}$/);
 assert.ok(codes.size>190);
});

test('only the admin creates and lists codes; the list shows email, code, status and dates',async()=>{
 const t=await boot();try{
  assert.equal((await t.req('POST','/api/admin/access',{email:'a@b.it',plan:'sposi'},'u9')).status,403);
  assert.equal((await t.admin('POST','/api/admin/access',{email:'nope',plan:'sposi'})).status,400);
  assert.equal((await t.admin('POST','/api/admin/access',{email:'a@b.it',plan:'gold'})).status,400);
  const r=await t.admin('POST','/api/admin/access',{email:' Sposi@B.it ',plan:'sposi'});assert.equal(r.status,201);
  const row=await r.json();assert.equal(row.email,'sposi@b.it');assert.match(row.code,/^[A-HJKMNP-Z2-9]{6}$/);assert.equal(row.status,'pending');
  assert.equal((await t.admin('POST','/api/admin/access',{email:'sposi@b.it',plan:'pro10'})).status,409);
  const list=await (await t.admin('GET','/api/admin/access')).json();
  assert.equal(list.rows.length,1);assert.equal(list.rows[0].code,row.code);assert.equal(list.rows[0].activatedAt,null);assert.ok(list.rows[0].createdAt);
  assert.equal((await t.req('GET','/api/admin/access',undefined,'u9')).status,403);
 }finally{await t.close()}
});

test('email + code, then a password: account created, session cookies, plan active, code used once',async()=>{
 const t=await boot();try{
  const {code}=await (await t.admin('POST','/api/admin/access',{email:'pro@b.it',plan:'pro20'})).json();
  assert.equal((await t.req('POST','/api/auth/code',{email:'pro@b.it',code:'AAAAAA'})).status,400);
  assert.equal((await t.req('POST','/api/auth/code',{email:'altro@b.it',code})).status,400);
  const step1=await t.req('POST','/api/auth/code',{email:'pro@b.it',code:code.toLowerCase()});assert.equal(step1.status,200);assert.equal((await step1.json()).needPassword,true);
  assert.equal((await t.req('POST','/api/auth/code',{email:'pro@b.it',code,password:'short'})).status,400);
  const done=await t.req('POST','/api/auth/code',{email:'pro@b.it',code,password:'correct-horse-battery'});assert.equal(done.status,200);
  assert.ok(done.headers.getSetCookie().some(c=>/^wedify_at=tok-/.test(c)));
  assert.deepEqual(t.calls.find(c=>c[0]==='createUser'),['createUser','pro@b.it','pro']);
  const id=t.users.get('pro@b.it').id,e=await t.store.entitlement(id);
  assert.equal(e.kind,'pro');assert.equal(e.plan,'pro20');assert.equal(e.active,true);assert.ok(Date.parse(e.currentPeriodEnd)>Date.now()+360*864e5);
  const row=(await (await t.admin('GET','/api/admin/access')).json()).rows[0];assert.equal(row.status,'active');assert.ok(row.activatedAt);
  assert.equal((await t.req('POST','/api/auth/code',{email:'pro@b.it',code,password:'correct-horse-battery'})).status,400);
 }finally{await t.close()}
});

test('a couple activated by code can publish without paying',async()=>{
 const t=await boot();try{
  const {code}=await (await t.admin('POST','/api/admin/access',{email:'s@b.it',plan:'sposi'})).json();
  await t.req('POST','/api/auth/code',{email:'s@b.it',code,password:'correct-horse-battery'});
  const id=t.users.get('s@b.it').id,p=await (await t.req('POST','/api/projects',{},id)).json();
  assert.equal((await t.req('POST',`/api/projects/${p.id}/publish`,{},id)).status,200);
 }finally{await t.close()}
});

test('block, unblock and revoke: account suspended in Auth, revoke is final and turns the plan off',async()=>{
 const t=await boot();try{
  const {code}=await (await t.admin('POST','/api/admin/access',{email:'s@b.it',plan:'sposi'})).json();
  await t.req('POST','/api/auth/code',{email:'s@b.it',code,password:'correct-horse-battery'});const id=t.users.get('s@b.it').id;
  const act=(action,email='s@b.it')=>t.admin('POST','/api/admin/access/action',{email,action});
  assert.equal((await t.req('POST','/api/admin/access/action',{email:'s@b.it',action:'block'},id)).status,403);
  assert.equal((await act('block')).status,200);assert.deepEqual(t.calls.at(-1),['setBanned',id,true]);
  assert.equal((await t.req('POST','/api/auth/login',{email:'s@b.it',password:'correct-horse-battery'})).status,403);
  assert.equal((await act('unblock')).status,200);assert.deepEqual(t.calls.at(-1),['setBanned',id,false]);
  assert.equal((await t.req('POST','/api/auth/login',{email:'s@b.it',password:'correct-horse-battery'})).status,200);
  assert.equal((await act('revoke')).status,200);assert.deepEqual(t.calls.at(-1),['setBanned',id,true]);
  assert.equal((await t.store.entitlement(id)).active,false);
  assert.equal((await act('unblock')).status,409);
  assert.equal((await act('explode')).status,400);
  assert.equal((await act('block','nessuno@b.it')).status,404);
  assert.equal((await (await t.admin('GET','/api/admin/access')).json()).rows[0].status,'revoked');
 }finally{await t.close()}
});

test('a blocked or revoked code cannot be used',async()=>{
 const t=await boot();try{
  const {code}=await (await t.admin('POST','/api/admin/access',{email:'s@b.it',plan:'sposi'})).json();
  await t.admin('POST','/api/admin/access/action',{email:'s@b.it',action:'block'});
  assert.equal((await t.req('POST','/api/auth/code',{email:'s@b.it',code})).status,400);
  assert.equal(t.calls.some(c=>c[0]==='setBanned'),false);   // nessun account da sospendere prima dell'attivazione
  await t.admin('POST','/api/admin/access/action',{email:'s@b.it',action:'unblock'});
  assert.equal((await t.req('POST','/api/auth/code',{email:'s@b.it',code})).status,200);
 }finally{await t.close()}
});

test('open signup is closed while payments are on hold',async()=>{
 const t=await boot();try{
  assert.equal((await t.req('POST','/api/auth/signup',{email:'a@b.it',password:'correct-horse-battery'})).status,403);
  assert.equal(t.calls.some(c=>c[0]==='signUp'),false);
 }finally{await t.close()}
});

test('UI: activation with code then password, admin section with block and revoke',()=>{
 const app=readFileSync('src/web/app.js','utf8');
 assert.match(app,/\/api\/auth\/code/);
 assert.match(app,/name="code"/);
 assert.match(app,/id="admin-access"/);
 assert.match(app,/data-access-action="\$\{a\}"/);assert.match(app,/'block','Blocca'/);assert.match(app,/'unblock','Sblocca'/);assert.match(app,/'revoke','Revoca'/);
 assert.match(app,/Autenticata il/);
});

test('privacy: l’amministratore non legge progetti né versioni pubblicate degli altri (RLS)',()=>{
 const sql=readFileSync('supabase/migrations/20261210000004_admin_senza_inviti.sql','utf8');
 for(const p of ['projects_read','published_read']){const m=sql.match(new RegExp(`create policy ${p}[^;]*;`));assert.ok(m,p);assert.doesNotMatch(m[0],/is_admin/,p)}
});
