import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {CATALOG} from '../src/domain/catalog.mjs';

test('ogni stile, paesaggio e set floreale ha i suoi asset',()=>{
 const base='src/web/assets/atelier';
 for(const t of CATALOG.themes){
  for(const f of ['paper','env-body','flap-out','flap-in','card','villa'])assert.ok(existsSync(join(base,t.id,f+'.webp')),`${t.id}/${f}`);
  for(const l of CATALOG.landscapes.filter(l=>['tuscany','lake'].includes(l.id)))for(const k of ['vista','dusk'])assert.ok(existsSync(join(base,t.id,`${k}-${l.id}.webp`)),`${t.id}/${k}-${l.id}`);
 }
 for(const fl of CATALOG.florals.filter(f=>['lemons','hydrangea'].includes(f.id)))for(const f of ['corner-tl','corner-br','divider','traveler','leaf-a','leaf-b','leaf-c'])assert.ok(existsSync(join(base,'florals',fl.id,f+'.webp')),`${fl.id}/${f}`);
 for(const f of ['m-vista','m-wide','m-tall','tear-top','tear-bot'])assert.ok(existsSync(join(base,'common',f+'.png')),f);
});

test('il server serve gli asset Atelier, i moduli e la mappa solo dove serve',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'velora-atelier-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{
  let r=await fetch(base+'/assets/atelier/bianco-salvia/vista-lake.webp');
  assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/webp/);
  r=await fetch(base+'/assets/atelier/florals/lemons/traveler.webp');assert.equal(r.status,200);
  r=await fetch(base+'/assets/atelier/common/tear-top.png');assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/png/);
  for(const bad of ['/assets/atelier/../app.js','/assets/atelier/x/y/z/w.webp','/assets/atelier/avorio-bordeaux/paper.js','/assets/atelier/%2e%2e/app.js'])assert.notEqual((await fetch(base+bad)).status,200,bad);
  for(const js of ['/atelier.js','/invite-runtime.js']){r=await fetch(base+js);assert.equal(r.status,200,js);assert.match(r.headers.get('content-type'),/javascript/)}
  r=await fetch(base+'/preview');assert.match(r.headers.get('content-security-policy'),/frame-src https:\/\/www\.google\.com/);
  r=await fetch(base+'/');assert.doesNotMatch(r.headers.get('content-security-policy'),/frame-src https:\/\/www\.google\.com/);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true});}
});
