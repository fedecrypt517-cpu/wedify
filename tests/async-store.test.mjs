import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';

// A database store is async and scoped per caller: the API must await it and use store.as(actor).
test('API awaits an async store and scopes private calls to the verified actor',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-async-'));
 const inner=await createStore(join(dir,'db.json'));
 const scopedFor=[];
 const asyncify=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,async(...x)=>f(...x)]));
 const storeFactory=async()=>({...asyncify(inner),as(actor){scopedFor.push(actor.token);return asyncify(inner)}});
 const authProvider={async verifyRequest(req){return{id:'user-a',token:'jwt-a'}}};
 const server=await createServer({demo:false,root:process.cwd(),storeFactory,authProvider,storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const me=await fetch(base+'/api/me');assert.equal(me.status,200);
  const created=await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal(created.status,201);
  const p=await created.json();
  const got=await fetch(base+'/api/projects/'+p.id);assert.equal(got.status,200);
  const list=await (await fetch(base+'/api/projects')).json();assert.equal(list.projects.length,1);
  assert.ok(scopedFor.length>=4);assert.ok(scopedFor.every(t=>t==='jwt-a'));
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('publish re-validates the stored draft even if it bypassed the API',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-pubval-'));
 const inner=await createStore(join(dir,'db.json'));
 const asyncify=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,async(...x)=>f(...x)]));
 const tampered=async(...x)=>{const p=inner.getProject(...x);p.document.couple.dateLocal='not-a-date';return p};
 const storeFactory=async()=>({...asyncify(inner),as(){return{...asyncify(inner),getProject:tampered,entitlement:async()=>({kind:'pro',plan:'agency',active:true,whiteLabel:true})}}});
 const server=await createServer({demo:false,root:process.cwd(),storeFactory,authProvider:{verifyRequest:async()=>({id:'user-a',token:'t'})},storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const p=await (await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).json();
  const pub=await fetch(base+`/api/projects/${p.id}/publish`,{method:'POST'});assert.equal(pub.status,400);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('publish passes the validated revision to the store',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-pubrev-'));
 const inner=await createStore(join(dir,'db.json'));let seen=null;
 const asyncify=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,async(...x)=>f(...x)]));
 const storeFactory=async()=>({...asyncify(inner),as(){return{...asyncify(inner),entitlement:async()=>({kind:'pro',plan:'pro50',active:true,whiteLabel:true}),weddingsUsed:async()=>0,useWedding:async()=>true,publishProject:async(id,o,opts)=>{seen=opts;return inner.publishProject(id,o,opts)}}}});
 const server=await createServer({demo:false,root:process.cwd(),storeFactory,authProvider:{verifyRequest:async()=>({id:'user-a',token:'t'})},storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const p=await (await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).json();
  assert.equal((await fetch(base+`/api/projects/${p.id}/publish`,{method:'POST'})).status,200);
  assert.equal(seen.revision,p.revision);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
