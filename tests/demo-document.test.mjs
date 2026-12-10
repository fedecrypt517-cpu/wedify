import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('la demo senza account riceve un invito dal template, senza login e senza salvare nulla',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-demo-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:false,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{
  let r=await fetch(base+'/api/demo-document?template=velluto-notte');
  assert.equal(r.status,200);
  const {document}=await r.json();
  assert.equal(document.templateId,'velluto-notte');
  assert.equal(document.design.engine,'atelier');
  r=await fetch(base+'/api/demo-document?template=inesistente');assert.equal(r.status,200);assert.equal((await r.json()).document.templateId,'rosa-avorio');   // template sconosciuto o eliminato: quello di default
  assert.equal((await fetch(base+'/api/demo-document')).status,200);   // senza template: quello di base
  assert.notEqual((await fetch(base+'/api/projects')).status,200);      // gli altri dati restano protetti
 }finally{server.close();await rm(dir,{recursive:true,force:true})}
});

test('la pagina /prova apre lo studio senza account',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-prova-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:false,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const r=await fetch(`http://127.0.0.1:${server.address().port}/prova`);
  assert.equal(r.status,200);assert.match(await r.text(),/<title>[^<]*Wedify/);
 }finally{server.close();await rm(dir,{recursive:true,force:true})}
});
