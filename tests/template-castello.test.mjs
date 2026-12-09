import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,templateById,TEMPLATES} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('Il Castello sul Lago: preset completo e valido (09/12/2026)',()=>{
 const d=makeInvitation('castello-lago');assert.ok(validateConfig(d).valid,JSON.stringify(validateConfig(d).errors));
 assert.equal(d.design.art.envelope,'portone');assert.equal(d.design.layout.sky,'daynight');
 assert.deepEqual(d.design.layout.skyStops,['#f7f2ec','#f3dcc8','#d9b1aa','#9d8cc0','#3f4677']);
 assert.equal(d.design.art.florals,'fiaba');assert.equal(d.design.effects.falling,'stars');assert.equal(d.design.effects.travelerArt,'lucciola');
 assert.equal(d.design.art.paper,'pearl');assert.equal(d.design.wax,'gold');
 const html=renderAtelier(d,{});
 for(const f of ['landscapes/castello-lago','venues/castello-padiglione','landscapes/castello-notte']){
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
