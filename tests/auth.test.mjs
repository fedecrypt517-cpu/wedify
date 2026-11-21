import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';

const ORIGIN='https://studio.example';
async function boot(overrides={}){
 const dir=await mkdtemp(join(tmpdir(),'velora-auth-'));const inner=await createStore(join(dir,'db.json'));
 const calls=[];
 const authProvider={
  async verifyRequest(req){if(/velora_at=good/.test(req.headers.cookie||''))return{id:'u1',token:'good'};throw Object.assign(new Error('Accesso richiesto'),{status:401})},
  async signUp(b){calls.push(['signUp',b]);return{ok:true}},
  async signIn({email,password}){calls.push(['signIn',email]);if(password!=='correct-horse-battery')throw Object.assign(new Error('Email o password non corretti'),{status:401});return{access_token:'good',refresh_token:'rt1',expires_in:3600}},
  async refresh(rt){calls.push(['refresh',rt]);if(rt!=='rt1')throw Object.assign(new Error('x'),{status:401});return{access_token:'good',refresh_token:'rt2',expires_in:3600}},
  async signOut(t){calls.push(['signOut',t])},
  async recover(e){calls.push(['recover',e]);return{ok:true}},
  async updatePassword(t,p){calls.push(['updatePassword',t]);return{ok:true}},
  ...overrides};
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:ORIGIN,authProvider,storeFactory:async()=>inner,storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const post=(path,body,headers={})=>fetch(base+path,{method:'POST',headers:{'content-type':'application/json',origin:ORIGIN,...headers},body:JSON.stringify(body)});
 return {base,post,calls,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}

test('login sets HttpOnly Secure SameSite cookies and never returns tokens in the body',async()=>{
 const t=await boot();try{
  const r=await t.post('/api/auth/login',{email:'a@b.it',password:'correct-horse-battery'});assert.equal(r.status,200);
  const cookies=r.headers.getSetCookie();
  const at=cookies.find(c=>c.startsWith('velora_at=good'));const rt=cookies.find(c=>c.startsWith('velora_rt=rt1'));
  for(const c of [at,rt]){assert.ok(c);assert.match(c,/HttpOnly/);assert.match(c,/Secure/);assert.match(c,/SameSite=Lax/)}
  assert.match(rt,/Path=\/api\/auth/);
  assert.doesNotMatch(await r.text(),/good|rt1/);
 }finally{await t.close()}
});

test('wrong password is 401 and the 11th attempt in 15 minutes is 429',async()=>{
 const t=await boot();try{
  for(let i=0;i<10;i++){const r=await t.post('/api/auth/login',{email:'a@b.it',password:'wrong-password-1'});assert.equal(r.status,401)}
  const r=await t.post('/api/auth/login',{email:'a@b.it',password:'correct-horse-battery'});assert.equal(r.status,429);
 }finally{await t.close()}
});

test('mutations without a matching Origin are rejected (CSRF)',async()=>{
 const t=await boot();try{
  const none=await fetch(t.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json',cookie:'velora_at=good'},body:'{}'});assert.equal(none.status,403);
  const evil=await t.post('/api/projects',{},{cookie:'velora_at=good',origin:'https://evil.example'});assert.equal(evil.status,403);
  const ok=await t.post('/api/projects',{},{cookie:'velora_at=good'});assert.equal(ok.status,201);
 }finally{await t.close()}
});

test('signup validates input and declares the account kind',async()=>{
 const t=await boot();try{
  assert.equal((await t.post('/api/auth/signup',{email:'nope',password:'correct-horse-battery'})).status,400);
  assert.equal((await t.post('/api/auth/signup',{email:'a@b.it',password:'short'})).status,400);
  assert.equal((await t.post('/api/auth/signup',{email:'a@b.it',password:'correct-horse-battery',accountKind:'pro'})).status,200);
  assert.deepEqual(t.calls.at(-1),['signUp',{email:'a@b.it',password:'correct-horse-battery',accountKind:'pro'}]);
 }finally{await t.close()}
});

test('refresh rotates cookies, logout clears them, recover never reveals accounts',async()=>{
 const t=await boot();try{
  const r=await t.post('/api/auth/refresh',{},{cookie:'velora_rt=rt1'});assert.equal(r.status,200);assert.ok(r.headers.getSetCookie().some(c=>c.startsWith('velora_rt=rt2')));
  const bad=await t.post('/api/auth/refresh',{},{cookie:'velora_rt=old'});assert.equal(bad.status,401);
  const out=await t.post('/api/auth/logout',{},{cookie:'velora_at=good'});assert.equal(out.status,200);
  assert.ok(out.headers.getSetCookie().every(c=>/Max-Age=0/.test(c)));
  assert.equal((await t.post('/api/auth/recover',{email:'unknown@b.it'})).status,200);
 }finally{await t.close()}
});

test('recovery/confirmation tokens from the email link become a cookie session only if valid',async()=>{
 const t=await boot();try{
  assert.equal((await t.post('/api/auth/session',{access_token:'bad',refresh_token:'x'})).status,401);
  const ok=await t.post('/api/auth/session',{access_token:'good',refresh_token:'rt1'});assert.equal(ok.status,200);
  assert.ok(ok.headers.getSetCookie().some(c=>c.startsWith('velora_at=good')));
  assert.equal((await t.post('/api/auth/password',{password:'another-long-pass'},{cookie:'velora_at=good'})).status,200);
  assert.equal((await t.post('/api/auth/password',{password:'another-long-pass'})).status,401);
 }finally{await t.close()}
});

test('rotating fake emails from one IP cannot reset or bypass the login limits',async()=>{
 const t=await boot();try{
  let last;for(let i=0;i<31;i++)last=await t.post('/api/auth/login',{email:`x${i}@b.it`,password:'wrong-password-1'});
  assert.equal(last.status,429);
 }finally{await t.close()}
});
