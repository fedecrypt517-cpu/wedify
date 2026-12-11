import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

const app=readFileSync('src/web/app.js','utf8'),page=app.slice(app.indexOf('async function homePage'),app.indexOf('// Data di cancellazione dei dati degli invitati'));

test('home nuova in anteprima: prezzi veri, niente numeri inventati, servizi inesistenti o social',()=>{
 assert.ok(page.length>1000);
 assert.match(page,/89 €/);assert.match(page,/199 €/);
 assert.doesNotMatch(page,/10\.000|coppie hanno scelto|Supporto prioritario|instagram|pinterest|youtube/i);
 assert.doesNotMatch(page,/il tuo invito|Scegli un|Crea il tuo/,'si dà del voi');
 assert.match(page,/wedify-mark\.webp/,'logo di Wedify');
 assert.match(page,/atelierThumb\(templatePreview\(t\)\)/,'collezioni vere del catalogo');
 for(const f of ['home2-hero','home2-devices-oceano','home2-pro'])assert.ok(existsSync(`src/web/assets/${f}.webp`),f);
});

test('la home nuova è la home del sito (11/12/2026) e l’indirizzo d’anteprima non esiste più',async()=>{
 assert.match(app,/if\(currentPage\(\)==='home'\)return await homePage\(true\)/);
 assert.doesNotMatch(app,/homeNewPage|anteprima-home|home-photo\.webp/);
 for(const drafts of [false,true]){
  const dir=await mkdtemp(join(tmpdir(),'wedify-hn-'));
  const server=await createServer({demo:false,drafts,root:process.cwd(),dataPath:join(dir,'db.json')});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{const r=await fetch(`http://127.0.0.1:${server.address().port}/anteprima-home`);assert.equal(r.status,404);assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/`)).status,200)}
  finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
 }
});

test('computer e telefono: immagine fissa, niente inviti dal vivo che rallentano la home (11/12/2026)',()=>{
 assert.match(page,/<img class="hn-how-img" src="\/assets\/home2-devices-oceano\.webp"/);
 assert.doesNotMatch(app,/liveScreens|hn-screen|matrix3d/);
});
