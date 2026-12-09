import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {CATALOG,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {atelierAssets,renderAtelier} from '../src/web/atelier.js';

const NEW=['villa-giardino','borgo-mare','faraglioni','tramonto-costiera','lago-borgo','lago-alba'];
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const withLand=(l,look)=>{const d=makeInvitation('rosa-avorio');d.design.art={...d.design.art,landscape:l,...(look!==undefined&&{landscapeLook:look})};return d};

test('nuovi paesaggi panoramici nel catalogo, uguali con ogni stile, con file presenti', ()=>{
 for(const id of NEW){
  assert.ok(CATALOG.landscapes.some(l=>l.id===id&&l.label),id);
  const a=atelierAssets({theme:'bianco-salvia',art:{landscape:id}});
  assert.equal(a.vista,`/assets/atelier/landscapes/${id}.webp`);
  assert.ok(existsSync(new URL(`../src/web${a.vista}`,import.meta.url)),id);
  assert.match(a.dusk,/\/bianco-salvia\/dusk-(tuscany|lake)\.webp$/,'il tramonto del countdown resta quello dello stile');
  assert.equal(validateConfig(withLand(id)).valid,true,id);
 }
 assert.equal(atelierAssets({art:{landscape:'lago-borgo'}}).dusk.endsWith('dusk-lake.webp'),true);
 assert.match(renderAtelier(withLand('borgo-mare')),/<div class="wc vista [a-z]+ pano shape-[a-z]+"/);
 assert.doesNotMatch(renderAtelier(withLand('tuscany')),/ pano"/,'i paesaggi di prima restano come sono');
});

test('lo stile artistico si sceglie per lo stesso paesaggio', ()=>{
 assert.equal(validateConfig(withLand('faraglioni','sepia')).valid,true);
 assert.equal(validateConfig(withLand('faraglioni','blur(4px)')).valid,false);
 const html=renderAtelier(withLand('faraglioni','editorial'));
 assert.match(html,/<div class="wc vista [a-z]+ pano shape-[a-z]+" style="--look:saturate/);
 assert.match(html,/<div class="wc dusk shape-[a-z]+" style="--look:saturate/);
 assert.match(renderAtelier(withLand('lago-alba','etching')),/<filter id="look-etching"/);
 assert.match(read('atelier.css'),/\.atelier \.wc\[style\*="--look"\] img\{filter:var\(--look\)\}/);
 const app=read('app.js');
 assert.match(app,/data-choose="design\.art\.landscapeLook"/);
 assert.match(app,/atelierAssets\(\{\.\.\.doc\.design,art:\{\.\.\.doc\.design\.art,landscape:l\.id\}\}\)\.vista/);
});
test('l’immagine del conto alla rovescia si sostituisce da sola (04/12/2026)',()=>{
 const d=withLand('tuscany');
 assert.equal(atelierAssets({...d.design,art:{...d.design.art,duskArt:'lake'}}).dusk,'/assets/atelier/'+atelierAssets(d.design).theme+'/dusk-lake.webp');
 assert.equal(atelierAssets({...d.design,art:{...d.design.art,duskArt:'faraglioni'}}).dusk,'/assets/atelier/landscapes/faraglioni.webp');
 assert.equal(atelierAssets({...d.design,art:{...d.design.art,duskArt:'sposi-anelli'}}).dusk,'/assets/atelier/venues/sposi-anelli.webp');
 assert.equal(atelierAssets({...d.design,art:{...d.design.art,duskArt:'../x'}}).dusk,atelierAssets(d.design).dusk,'valori estranei ignorati');
 const ok={...d,design:{...d.design,art:{...d.design.art,duskArt:'faraglioni'}}};assert.deepEqual(validateConfig(ok).errors||validateConfig(ok),validateConfig(d).errors||validateConfig(d));
 const bad={...d,design:{...d.design,art:{...d.design.art,duskArt:'../x'}}};assert.notDeepEqual(validateConfig(bad),validateConfig(d));
 const app=read('app.js');
 assert.match(app,/realTile\('design\.art\.duskArt'/);
 assert.match(app,/k==='countdown-art'\?stdSwap\([^)]*duskTiles\(doc\)/);
});
