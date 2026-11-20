import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

async function fixture(opts={}){
 const dir=await mkdtemp(join(tmpdir(),'velora-integration-'));
 const server=await createServer({dataPath:join(dir,'db.json'),root:process.cwd(),demo:false,...opts});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 return{base:`http://127.0.0.1:${server.address().port}`,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}

test('authenticated production account may create a draft with a default entitlement',async()=>{
 const f=await fixture({authProvider:{verifyRequest:async()=>({id:'user-prod-001'})}});
 try {
  const r=await fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({templateId:'modern-classic'})});
  assert.equal(r.status,201);const p=await r.json();assert.equal(p.document.templateId,'modern-classic');
  const l=await fetch(f.base+'/api/projects');assert.equal((await l.json()).projects.length,1);
 }finally{await f.close()}
});

test('production upload is delegated to storage provider after file verification',async()=>{
 const seen=[];
 const f=await fixture({authProvider:{verifyRequest:async()=>({id:'user-prod-001'})},storageProvider:{upload:async(input)=>{seen.push(input);return{url:'https://cdn.example.test/media/image.png'}}}});
 try {
  const png=Buffer.from('89504e470d0a1a0a0000000d49484452','hex');
  const res=await fetch(f.base+'/api/uploads?kind=image',{method:'POST',body:png});
  assert.equal(res.status,201);assert.equal((await res.json()).url,'https://cdn.example.test/media/image.png');
  assert.equal(seen.length,1);assert.equal(seen[0].kind,'image');assert.equal(seen[0].ext,'.png');
 }finally{await f.close()}
});

test('invalid public RSVP returns client error rather than 500',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'velora-rsvp-'));
 const server=await createServer({dataPath:join(dir,'db.json'),root:process.cwd(),demo:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const r=await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({templateId:'modern-classic'})});const p=await r.json();
  await fetch(base+`/api/projects/${p.id}/activate-demo`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plan:'premium'})});
  const pub=await fetch(base+`/api/projects/${p.id}/publish`,{method:'POST'});assert.equal(pub.status,200,await pub.text());
  const bad=await fetch(base+`/api/public/${p.slug}/rsvp`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'',consent:false})});
  assert.equal(bad.status,400);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
