import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,templateById,TEMPLATES} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('Il Castello sul Lago: preset completo e valido (09/12/2026)',()=>{
 const d=makeInvitation('castello-lago');assert.ok(validateConfig(d).valid,JSON.stringify(validateConfig(d).errors));
 assert.equal(d.design.art.envelope,'portone');assert.equal(d.design.layout.sky,'daynight');
 assert.deepEqual(d.design.layout.skyStops,['#ffffff','#f3dcc8','#d9b1aa','#9d8cc0','#3f4677']);
 assert.equal(d.design.art.florals,'fiaba');assert.equal(d.design.effects.falling,'stars');assert.equal(d.design.effects.travelerArt,'lucciola');
 assert.equal(d.design.art.paper,'plain');assert.equal(d.design.wax,'gold');
 const html=renderAtelier(d,{});
 for(const f of ['venues/castello-padiglione','landscapes/castello-notte']){
  assert.match(html,new RegExp(`/assets/atelier/${f}\\.webp`),f);
  assert.ok(existsSync(new URL(`../src/web/assets/atelier/${f}.webp`,import.meta.url)),f);
 }
 const t=templateById('castello-lago');assert.equal(t.name,'Il Castello sul Lago');assert.equal(t.collection,'Fiabe e stagioni');assert.equal(t.tier,'premium');
 assert.equal(TEMPLATES.length,20);
});
test('Template esistenti: nessun cielo; cambio template porta il layout del nuovo',()=>{
 for(const id of ['limoni-toscana','velluto-notte','rosa-avorio'])assert.equal(makeInvitation(id).design.layout.sky,undefined,id);
 assert.match(app,/function templatePreview\(t\)\{[^\n]*layout:\{\.\.\.base\.layout,\.\.\.t\.atelier\.layout\}/,'anteprima e cambio template usano il layout del template (sostituisce quello vecchio)');
});
test('Castello: dopo il portone la prima pagina è la scena stessa, con i testi sopra; foglio bianco liscio (richiesta utente 09/12/2026)',()=>{
 const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8'),js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
 const d=makeInvitation('castello-lago'),html=renderAtelier(d,{});
 const hero=html.slice(html.indexOf('<section class="hero'),html.indexOf('</section>',html.indexOf('<section class="hero')));
 assert.match(hero,/^<section class="hero has-scene"/);
 assert.match(hero,/<div class="scene" aria-hidden="true"><img src="\/assets\/atelier\/openings\/portone\/inner-v1\.webp" alt=""><\/div>/);
 assert.doesNotMatch(hero,/class="wc vista/,'il castello piccolo in basso non serve: la scena è già il paesaggio');
 assert.match(css,/\.atelier \.hero\.has-scene\{[^}]*min-height:max\(var\(--col-vh,932px\),932px\)/,'alta quanto lo schermo, come la scena del portone, ma mai più bassa del suo contenuto');
 assert.match(css,/\.atelier \.hero \.scene img\{[^}]*transform:scale\(1\.6\)/);
 assert.match(js,/async function walkIn\(\)\{[\s\S]{0,500}?scale\(1\.6\)/,'stessa inquadratura alla fine del passaggio');
 assert.match(js,/--col-vh/);
 assert.doesNotMatch(renderAtelier(makeInvitation('velluto-notte'),{}),/has-scene/,'la busta a due ante resta con la pagina normale');
 assert.equal(d.design.art.paper,'plain');assert.equal(d.design.palette.paper,'#ffffff');
 const f=new URL('../src/web/assets/atelier/papers/plain.webp',import.meta.url);assert.ok(existsSync(f));
 assert.ok(readFileSync(f).length<2000,'bianco uniforme, senza trama');
});
