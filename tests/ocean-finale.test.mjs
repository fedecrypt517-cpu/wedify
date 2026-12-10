import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,findOption} from '../src/domain/catalog.mjs';
import {renderAtelier,FULL_SCENES} from '../src/web/atelier.js';
import {boxStyle,textBoxErrors,DECO_CATALOG} from '../src/web/text-boxes.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const file=p=>existsSync(new URL(`../src/web/assets/atelier/${p}`,import.meta.url));
const doc=f=>{const d=makeInvitation('ocean');f?.(d);return d};

// Richiesta 10/12/2026: ogni immagine sfuma i bordi a piacere, anche uno solo.
test('bordi sfumati per lato: campi validati e variabili CSS',()=>{
 assert.match(boxStyle({edgeT:20,edgeL:0}),/--edge-t:20%/);
 assert.match(boxStyle({edgeT:20,edgeL:0}),/--edge-l:0%/);
 assert.deepEqual(textBoxErrors({'hero-vista':{edgeB:30,edgeR:0}}),[]);
 assert.notDeepEqual(textBoxErrors({'hero-vista':{edgeB:60}}),[]);
 assert.notDeepEqual(textBoxErrors({'hero-vista':{edgeB:'x'}}),[]);
 assert.match(css,/\[style\*="--edge-"\] img/);
 const h=renderAtelier(doc(d=>{d.design.textBoxes={...d.design.textBoxes,'countdown-art':{edgeB:25}}}),{});
 assert.match(h,/data-tb="countdown-art"[^>]*--edge-b:25%|--edge-b:25%[^>]*data-tb="countdown-art"/);
 assert.match(app,/design\.textBoxes\.\$\{k\}\.edge/);
});

test('countdown: tre nuovi stili (perle, cornice, cartellini)',()=>{
 for(const c of ['pearls','frame','tags']){
  const d=doc(x=>{x.design.layout.clock=c});
  assert.deepEqual(validateConfig(d).errors.filter(e=>/Posizioni/.test(e)),[],c);
  assert.match(renderAtelier(d,{}),new RegExp(`class="count ${c}"`),c);
  assert.match(css,new RegExp(`\\.count\\.${c}`),c);
  assert.match(app,new RegExp(`\\['${c}',`),c);
 }
 assert.ok(validateConfig(doc(x=>{x.design.layout.clock="boh"})).errors.some(e=>/Posizioni/.test(e)));
});

test('programma illustrato come opzione, figure scelte dal titolo',()=>{
 const d=doc(x=>{x.design.layout.timeline='illustrated';x.schedule=[{time:'16:30',title:'La cerimonia',detail:''},{time:'17:45',title:'Aperitivo',detail:''},{time:'19:30',title:'Cena sul mare',detail:''},{time:'23:00',title:'Party',detail:''}]});
 assert.deepEqual(validateConfig(d).errors.filter(e=>/Posizioni/.test(e)),[]);
 const h=renderAtelier(d,{});
 assert.match(h,/tl-illustrated/);
 for(const p of ['arco','brindisi','cena','festa']){assert.ok(file(`pieces/prog-${p}.webp`),p);assert.match(h,new RegExp(`pieces/prog-${p}\\.webp`),p)}
 assert.match(app,/\['illustrated',/);
 assert.match(css,/\.tl-illustrated/);
});

test('paesaggio spiaggia: opzione, versione piena e decoro',()=>{
 assert.ok(findOption('landscapes','spiaggia'));
 assert.ok(FULL_SCENES.has('landscapes/spiaggia'));
 assert.ok(file('landscapes/spiaggia.webp')&&file('full/landscapes/spiaggia.webp'));
 assert.ok(DECO_CATALOG.some(x=>x[0]==='landscapes/spiaggia'));
});
