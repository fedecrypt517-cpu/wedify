import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {makeProviders} from '../deploy/providers.production.mjs';

const ORIGIN='https://studio.example';
async function boot(){
 const dir=await mkdtemp(join(tmpdir(),'wedify-gdpr-'));const store=await createStore(join(dir,'db.json'));const deleted=[];
 const p=await store.createProject('u1',makeInvitation('limoni-toscana'));await store.createGuestLink(p.id,'u1',{label:'Famiglia Rossi',maxGuests:3});
 const authProvider={
  async verifyRequest(req){if(/wedify_at=good/.test(req.headers.cookie||''))return{id:'u1',token:'good'};throw Object.assign(new Error('Accesso richiesto'),{status:401})},
  async signIn({email,password}){if(password!=='correct-horse-battery')throw Object.assign(new Error('Email o password non corretti'),{status:401});return{access_token:'x',refresh_token:'y',user:{id:email==='a@b.it'?'u1':'u2'}}},
  async deleteAccount(id){deleted.push(id)}};
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:ORIGIN,authProvider,storeFactory:async()=>store});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const req=(path,{method='GET',body,cookie='wedify_at=good'}={})=>fetch(base+path,{method,headers:{'content-type':'application/json',origin:ORIGIN,cookie},body:body&&JSON.stringify(body)});
 return {req,deleted,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}

test('esportazione dei dati: progetti, link e risposte dell\'utente, senza hash dei token',async()=>{
 const t=await boot();try{
  assert.equal((await t.req('/api/account/export',{cookie:''})).status,401);
  const r=await t.req('/api/account/export');assert.equal(r.status,200);
  assert.match(r.headers.get('content-disposition'),/attachment; filename="wedify-dati-/);
  const d=await r.json();assert.equal(d.account.id,'u1');assert.equal(d.projects.length,1);
  assert.equal(d.projects[0].guestLinks[0].label,'Famiglia Rossi');assert.ok(Array.isArray(d.projects[0].rsvps));
  assert.doesNotMatch(JSON.stringify(d),/tokenHash/);
 }finally{await t.close()}
});

test('cancellazione dell\'account: richiede email e password dello stesso utente, poi cancella e chiude la sessione',async()=>{
 const t=await boot();try{
  assert.equal((await t.req('/api/account/delete',{method:'POST',body:{email:'a@b.it',password:'sbagliata-123'}})).status,401);
  assert.equal((await t.req('/api/account/delete',{method:'POST',body:{email:'altro@b.it',password:'correct-horse-battery'}})).status,403);
  assert.deepEqual(t.deleted,[]);
  const r=await t.req('/api/account/delete',{method:'POST',body:{email:'a@b.it',password:'correct-horse-battery'}});
  assert.equal(r.status,200);assert.deepEqual(t.deleted,['u1']);
  assert.ok(r.headers.getSetCookie().some(c=>/^wedify_at=;.*Max-Age=0/.test(c)));
 }finally{await t.close()}
});

test('su Supabase la cancellazione toglie prima i file dell\'utente, poi l\'utente (il resto va a cascata)',async()=>{
 const calls=[];const fetch=async(url,opts={})=>{calls.push({url,method:opts.method,body:opts.body,apikey:opts.headers?.apikey});
  const body=/object\/list\/media/.test(url)?[{name:'aa.webp'},{name:'bb.mp3'}]:{};return new Response(JSON.stringify(body),{status:200,headers:{'content-type':'application/json'}})};
 const p=await makeProviders({SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'svc',APP_ORIGIN:'https://app.example',fetch});
 await p.authProvider.deleteAccount('11111111-1111-4111-8111-111111111111');
 const uid='11111111-1111-4111-8111-111111111111';
 assert.match(calls[0].url,/\/storage\/v1\/object\/list\/media$/);assert.equal(JSON.parse(calls[0].body).prefix,uid);
 assert.equal(calls[1].method,'DELETE');assert.deepEqual(JSON.parse(calls[1].body).prefixes,[`${uid}/aa.webp`,`${uid}/bb.mp3`]);
 assert.equal(calls.at(-1).method,'DELETE');assert.match(calls.at(-1).url,new RegExp(`/auth/v1/admin/users/${uid}$`));
 for(const c of calls)assert.equal(c.apikey,'svc');
 await assert.rejects(p.authProvider.deleteAccount('../x'),/non valido/);
});

test('nello studio ci sono i pulsanti per scaricare i dati ed eliminare l\'account',()=>{
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 assert.match(app,/data-export-data/);assert.match(app,/data-delete-account/);
 assert.match(app,/\/api\/account\/delete/);
});
