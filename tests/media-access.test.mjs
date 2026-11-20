import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';

const OWNER='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const draft=`${OWNER}/${'a'.repeat(36)}.png`,live=`${OWNER}/${'b'.repeat(36)}.mp3`;
async function boot(){
 const dir=await mkdtemp(join(tmpdir(),'velora-media-'));const inner=await createStore(join(dir,'db.json'));
 const storageProvider={upload:async()=>({url:'https://x/y'}),signedUrl:async p=>`https://cdn.example/signed/${p}?token=t`,mediaIsPublic:async p=>p===live};
 const authProvider={async verifyRequest(req){const m=/velora_at=(\w+)/.exec(req.headers.cookie||'');if(m?.[1]==='owner')return{id:OWNER,token:'o'};if(m?.[1]==='other')return{id:OTHER,token:'x'};throw Object.assign(new Error('no'),{status:401})}};
 const server=await createServer({demo:false,root:process.cwd(),storeFactory:async()=>inner,authProvider,storageProvider});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const get=(p,cookie)=>fetch(base+'/media/'+p,{redirect:'manual',headers:cookie?{cookie:'velora_at='+cookie}:{}});
 return {get,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}

test('draft media is private: anonymous and other accounts get 404, the owner gets a signed redirect',async()=>{
 const t=await boot();try{
  assert.equal((await t.get(draft)).status,404);
  assert.equal((await t.get(draft,'other')).status,404);
  const own=await t.get(draft,'owner');assert.equal(own.status,302);assert.match(own.headers.get('location'),/^https:\/\/cdn\.example\/signed\//);
 }finally{await t.close()}
});

test('media of a live published invitation is served to guests',async()=>{
 const t=await boot();try{
  const r=await t.get(live);assert.equal(r.status,302);assert.equal(r.headers.get('referrer-policy'),'no-referrer');
 }finally{await t.close()}
});

test('malformed media paths are rejected without touching storage',async()=>{
 const t=await boot();try{
  for(const p of ['../etc/passwd',`${OWNER}/x.png`,`${OWNER}/${'a'.repeat(36)}.svg`])assert.equal((await t.get(p,'owner')).status,404);
 }finally{await t.close()}
});

test('cloud media URLs are accepted by the editor validator and the guest runtime',async()=>{
 const {isSafeURL}=await import('../src/domain/catalog.mjs');const {safeLink}=await import('../src/web/shared.js');
 const url=`/media/${OWNER}/${'c'.repeat(36)}.webp`;
 assert.equal(isSafeURL(url),true);assert.equal(safeLink(url),url);
 for(const bad of ['/media/../x.png',`/media/${OWNER}/../../x.png`,'/media/a/b/c.png'])assert.equal(isSafeURL(bad),false),assert.equal(safeLink(bad),'');
});
