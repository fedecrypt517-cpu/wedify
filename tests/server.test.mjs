import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('HTTP smoke: catalog, demo editor, public invitation, and server-side publish gate',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-http-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try {
 const catalog=await fetch(base+'/api/catalog'); assert.equal(catalog.status,200); assert.equal((await catalog.json()).templates.length,19,'sito pubblico: senza le 2 bozze');
 const list=await fetch(base+'/api/projects',{headers:{'x-demo-actor':'couple-demo'}});assert.equal(list.status,200);
 const created=await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json','x-demo-actor':'couple-demo'},body:JSON.stringify({templateId:'amalfi-botanico'})});assert.equal(created.status,201);
 const project=await created.json();const invite=await fetch(base+'/i/'+project.slug); assert.equal(invite.status,404);
 const activated=await fetch(base+`/api/projects/${project.id}/activate-demo`,{method:'POST',headers:{'x-demo-actor':'couple-demo','content-type':'application/json'},body:JSON.stringify({plan:'premium'})});assert.equal(activated.status,200);
 const publish=await fetch(base+`/api/projects/${project.id}/publish`,{method:'POST',headers:{'x-demo-actor':'couple-demo'}});assert.equal(publish.status,200);
 const publicInvite=await fetch(base+'/api/public/'+project.slug);assert.equal(publicInvite.status,200);
 assert.equal((await publicInvite.json()).couple.one,project.document.couple.one);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('private events cannot publish without their own one-time license',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-pay-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const opts={method:'POST',headers:{'content-type':'application/json','x-demo-actor':'couple-demo'}};
 try {
 const created=await fetch(base+'/api/projects',{...opts,body:JSON.stringify({templateId:'amalfi-botanico'})});const p=await created.json();
 const pay=await fetch(base+`/api/projects/${p.id}/publish`,opts);assert.equal(pay.status,402);
 const activation=await fetch(base+`/api/projects/${p.id}/activate-demo`,{...opts,body:JSON.stringify({plan:'premium'})});assert.equal(activation.status,200);
 const published=await fetch(base+`/api/projects/${p.id}/publish`,opts);assert.equal(published.status,200);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('wax art and palette module are safely served to editor and guest runtime',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-wax-http-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  for(const route of ['/assets/wax/seal-gold.webp','/assets/wax/seal-burgundy.webp','/assets/wax/seal-rose.webp']){
   const res=await fetch(base+route);assert.equal(res.status,200,route);assert.equal(res.headers.get('content-type'),'image/webp');
  }
  const module=await fetch(base+'/wax-assets.js');assert.equal(module.status,200);assert.match(module.headers.get('content-type'),/javascript/);
  const bad=await fetch(base+'/assets/wax/../../../../etc/passwd');assert.notEqual(bad.status,200);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
