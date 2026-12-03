import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

// Maschera: catalogo, documenti, grafiche e codice dell'atelier solo per le pagine del sito; le musiche restano pubbliche.
test('scudo: risorse dell’atelier solo dalle pagine del sito, musiche pubbliche',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-shield-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd(),shieldKey:'k'.repeat(32)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const page=await fetch(base+'/prova');assert.equal(page.status,200);
  const ck=page.headers.get('set-cookie');assert.match(ck,/^wd_v=[^;]+; Path=\/; Max-Age=\d+; HttpOnly; SameSite=Lax/);
  const cookie=ck.split(';')[0],site={cookie,'sec-fetch-site':'same-origin','sec-fetch-dest':'empty'};
  const guarded=['/api/catalog','/api/demo-document','/atelier.js','/invite-runtime.js','/atelier.css','/assets/wax/seal-black.webp'];
  for(const p of guarded){
   assert.equal((await fetch(base+p)).status,404,`${p} senza visita al sito`);
   assert.equal((await fetch(base+p,{headers:{...site,'sec-fetch-dest':'document'}})).status,404,`${p} aperto nella barra`);
   assert.equal((await fetch(base+p,{headers:{...site,'sec-fetch-site':'cross-site'}})).status,404,`${p} da altri siti`);
   assert.equal((await fetch(base+p,{headers:{...site,cookie:'wd_v=abc.def'}})).status,404,`${p} con cookie falso`);
   const ok=await fetch(base+p,{headers:site});assert.equal(ok.status,200,`${p} dalla pagina`);assert.match(ok.headers.get('vary')||'',/sec-fetch-dest/i);
  }
  assert.equal((await fetch(base+'/api/catalog',{headers:{cookie}})).status,200,'browser senza Sec-Fetch: basta il cookie');
  assert.equal((await fetch(base+'/assets/music/green-fields.mp3')).status,200,'musiche pubbliche');
  assert.equal((await fetch(base+'/favicon.svg')).status,200);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('senza chiave (demo locale e test) lo scudo resta spento',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-shield-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{assert.equal((await fetch(base+'/api/catalog')).status,200)}finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('nomi illeggibili: /assets/... diventa /v/<codice>, il server lo decodifica; musiche escluse',async()=>{
 const {veilPath,unveilPath,veilText}=await import('../src/web/veil.js');
 const p='/assets/atelier/envelopes/folder-closed.webp',v=veilPath(p);
 assert.match(v,/^\/v\/[A-Za-z0-9_-]+$/);assert.ok(!/atelier|folder|webp/.test(v));assert.equal(unveilPath(v.slice(3)),p);
 assert.equal(veilText('<img src="/assets/music/green-fields.mp3">'),'<img src="/assets/music/green-fields.mp3">');
 assert.equal(veilText(`a url(${p}) b`),`a url(${v}) b`);assert.equal(unveilPath('../../etc'),null);
 const dir=await mkdtemp(join(tmpdir(),'wedify-veil-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd(),shieldKey:'k'.repeat(32)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const page=await fetch(base+'/prova');assert.match(await page.text(),/<html lang="it" data-veil>/);
  const site={cookie:page.headers.get('set-cookie').split(';')[0],'sec-fetch-site':'same-origin','sec-fetch-dest':'image'};
  const ok=await fetch(base+v,{headers:site});assert.equal(ok.status,200);assert.equal(ok.headers.get('content-type'),'image/webp');
  assert.equal((await fetch(base+v)).status,404,'anche il codice risponde solo alle pagine del sito');
  assert.equal((await fetch(base+'/v/'+veilPath('/assets/../src/server/api.mjs').slice(3),{headers:site})).status,404,'solo grafiche ammesse');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
