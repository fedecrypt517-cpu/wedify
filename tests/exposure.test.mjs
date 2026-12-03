import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('nessun file interno raggiungibile; risorse non incorporabili da altri siti; niente accesso a camera, microfono e posizione',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-exp-'));
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  for(const p of ['/assets/README.md','/assets/demo-original.wav'])assert.equal((await fetch(base+p)).status,404,p);
  for(const p of ['/assets/wedify-mark.webp','/assets/inter.woff2'])assert.equal((await fetch(base+p)).status,200,p);
  for(const p of ['/','/assets/wax/seal-gold.webp','/atelier.js']){const h=(await fetch(base+p)).headers;
   assert.equal(h.get('cross-origin-resource-policy'),'same-origin',p);
   assert.match(h.get('permissions-policy')||'',/camera=\(\).*microphone=\(\).*geolocation=\(\)/,p);}
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
