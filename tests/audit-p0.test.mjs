import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {blankInvitation} from '../src/domain/catalog.mjs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js')+read('public-texts.js'),inv=read('invite.js');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);const e=app.slice(i).search(/\r?\n\}\r?\n/);return app.slice(i,i+e)};

test('demo della home: niente istruzioni dell\'editor per il visitatore (audit 3.1)',()=>{
 const d=blankInvitation();d.design.engine='atelier';
 const tips=/Dati del matrimonio/;
 assert.match(renderAtelier(d,{preview:true}),tips,'nell\'editor gli aiuti restano');
 assert.doesNotMatch(renderAtelier(d,{preview:true,hints:false}),tips);
 assert.match(inv,/hints:!demo/);
});

test('niente «Bestseller» finché non ci sono vendite; numero collezioni calcolato (audit 5.3, 4)',()=>{
 assert.doesNotMatch(app,/class="lp-best">Bestseller</);
 assert.match(app,/class="lp-best">Consigliato</);
 assert.doesNotMatch(app,/delle 10 collezioni/);
 assert.match(fn('async function createPage('),/\$\{state\.templates\.length\} collezioni/);
});

test('home al «voi», con le sezioni Come funziona, ospiti, risposte, FAQ e chi siamo (audit 2.2-2.3)',()=>{
 const home=fn('async function homePage(');
 assert.doesNotMatch(home,/in pochi minuti|Guarda il video|Scegli da dove partire|Crea il tuo invito/);
 assert.match(home,/Aprite un invito di esempio/);
 for(const id of ['come-funziona','ospiti','risposte','faq','chi-siamo','contatti'])assert.match(home,new RegExp(`id="${id}"`),id);
 assert.match(home,/<details class="lp-faq-item"><summary>/);
});

test('registrazione: link a termini e informativa privacy; /privacy esiste (audit 7)',()=>{
 assert.match(app,/accettate i <a href="\/termini"[^>]*>Termini d’uso<\/a> e avete letto l’<a href="\/privacy"/);
 assert.match(app,/privacy:'\/privacy'/);
});

test('ogni pagina pubblica ha title e description propri, canonical e Open Graph; termini e privacy indicizzabili (audit 1.2-1.4, 1.7)',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-meta-'));
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const titles=new Set();
  for(const p of ['/home','/termini','/privacy','/crea','/accedi']){
   const r=await fetch(base+p),t=await r.text();assert.equal(r.status,200,p);
   const title=t.match(/<title>([^<]+)<\/title>/)[1];titles.add(title);
   assert.equal((t.match(/<title>/g)||[]).length,1,p);assert.equal((t.match(/name="description"/g)||[]).length,1,p);
   assert.match(t,/<meta property="og:title" content="[^"]+"\/>/,p);assert.match(t,/<meta property="og:locale" content="it_IT"\/>/,p);
  }
  assert.equal(titles.size,5,'un title diverso per pagina');
  const home=await (await fetch(base+'/home')).text();
  assert.match(home,/<title>Inviti di matrimonio digitali con busta e ceralacca · Wedify<\/title>/);
  assert.match(home,/<link rel="canonical" href="http:\/\/127\.0\.0\.1:\d+\/"\/>/);
  for(const p of ['/termini','/privacy'])assert.equal((await fetch(base+p)).headers.get('x-robots-tag'),null,p);
  assert.equal((await fetch(base+'/crea')).headers.get('x-robots-tag'),'noindex, nofollow');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('termini e piè di pagina: blocco titolare con campi da compilare in un solo posto (audit 8.1, 2.4.1)',()=>{
 assert.match(app,/const LEGAL=\{/);
 assert.match(app,/const TERMS=\[\r?\n \['Chi gestisce Wedify'/);
 assert.match(fn('async function homePage('),/legalLine\(\)/);assert.match(app,/P\.IVA \$\{blank\(/);
});
