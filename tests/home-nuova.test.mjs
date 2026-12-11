import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

const app=readFileSync('src/web/app.js','utf8'),page=app.slice(app.indexOf('async function homeNewPage'),app.indexOf('// Data di cancellazione dei dati degli invitati'));

test('home nuova in anteprima: prezzi veri, niente numeri inventati, servizi inesistenti o social',()=>{
 assert.ok(page.length>1000);
 assert.match(page,/89 €/);assert.match(page,/199 €/);
 assert.doesNotMatch(page,/10\.000|coppie hanno scelto|Supporto prioritario|instagram|pinterest|youtube/i);
 assert.doesNotMatch(page,/il tuo invito|Scegli un|Crea il tuo/,'si dà del voi');
 assert.match(page,/wedify-mark\.webp/,'logo di Wedify');
 assert.match(page,/atelierThumb\(templatePreview\(t\)\)/,'collezioni vere del catalogo');
 for(const f of ['home2-hero','home2-devices','home2-pro'])assert.ok(existsSync(`src/web/assets/${f}.webp`),f);
});

test('la home attuale resta quella di prima e l’anteprima si vede solo dove ci sono le bozze',async()=>{
 assert.match(app,/if\(currentPage\(\)==='home'\)return await homePage\(true\)/);
 assert.match(app,/src="\/assets\/home-photo\.webp"/);
 for(const drafts of [false,true]){
  const dir=await mkdtemp(join(tmpdir(),'wedify-hn-'));
  const server=await createServer({demo:false,drafts,root:process.cwd(),dataPath:join(dir,'db.json')});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{const r=await fetch(`http://127.0.0.1:${server.address().port}/anteprima-home`);assert.equal(r.status,drafts?200:404)}
  finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
 }
});

test('computer e telefono mostrano dal vivo l’invito scelto in Gestione sito',()=>{
 assert.match(page,/class="hn-screen/,'schermi con l’invito vero');
 assert.match(app,/hn-screen[\s\S]{0,3000}tour=1/,'invito che si apre e scorre da solo');
 assert.match(app,/demo-document\?template=\$\{encodeURIComponent\(state\.homeVideo/,'template scelto dall’admin');
 assert.match(app,/matrix3d/,'schermi in prospettiva');
 assert.match(app,/Template della home \(video e schermi\)/);
});
