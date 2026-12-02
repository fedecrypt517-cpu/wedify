import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';
import {makeProviders} from '../deploy/providers.production.mjs';

const ORIGIN='https://studio.example';
test('il server usa il limite condiviso dei provider (uguale per tutte le istanze) per login e RSVP',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-rl-'));const keys=[];
 const authProvider={verifyRequest:async()=>{throw Object.assign(new Error('x'),{status:401})},signIn:async()=>({access_token:'a',refresh_token:'b',expires_in:60})};
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:ORIGIN,authProvider,storeFactory:async()=>createStore(join(dir,'db.json')),
  rateLimit:async(key,max,windowMs)=>{keys.push([key,max,windowMs]);return false}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const r=await fetch(`http://127.0.0.1:${server.address().port}/api/auth/login`,{method:'POST',headers:{'content-type':'application/json',origin:ORIGIN},body:JSON.stringify({email:'a@b.it',password:'correct-horse-battery'})});
  assert.equal(r.status,429);assert.match(keys[0][0],/^auth:login:/);assert.equal(keys[0][2],15*60000);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('su Supabase il limite è una funzione SQL chiamata con la service role e chiavi anonimizzate',async()=>{
 const calls=[];const fetch=async(url,opts)=>{calls.push({url,opts});return new Response('false',{status:200,headers:{'content-type':'application/json'}})};
 const p=await makeProviders({SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service-key',APP_ORIGIN:'https://app.example',fetch});
 assert.equal(await p.rateLimit('auth:login:1.2.3.4:a@b.it',10,900000),false);
 const c=calls[0];assert.match(c.url,/\/rest\/v1\/rpc\/rate_hit$/);assert.equal(c.opts.headers.apikey,'service-key');
 const body=JSON.parse(c.opts.body);assert.equal(body.p_max,10);assert.equal(body.p_window_seconds,900);
 assert.doesNotMatch(body.p_key,/1\.2\.3\.4|a@b\.it/,'niente IP o email in chiaro nel database');assert.match(body.p_key,/^[0-9a-f]{64}$/);
});

test('se il database del limite non risponde il server non resta aperto: usa il limite locale',async()=>{
 const fetch=async()=>{throw new Error('rete')};
 const p=await makeProviders({SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'k',APP_ORIGIN:'https://app.example',fetch});
 const r=[];for(let i=0;i<3;i++)r.push(await p.rateLimit('x',2,60000));
 assert.deepEqual(r,[true,true,false]);
});

test('la migrazione crea rate_hit atomica, eseguibile solo dalla service role',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261202000008_rate_limit.sql',import.meta.url),'utf8');
 assert.match(sql,/create table if not exists public\.rate_limits/);
 assert.match(sql,/alter table public\.rate_limits enable row level security/);
 assert.match(sql,/on conflict \(key\) do update/);
 assert.match(sql,/revoke execute on function public\.rate_hit\(text, ?integer, ?integer\) from public, anon, authenticated/);
 assert.match(sql,/grant execute on function public\.rate_hit\(text, ?integer, ?integer\) to service_role/);
});
