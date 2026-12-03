import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {DECO_CATALOG} from '../src/web/text-boxes.js';

const NEW=[['venues/arco-drappi','venues'],['venues/sposi-anelli','venues'],['venues/sposi-candele','venues'],['pieces/fedi-rosa','love']];

test('le 4 immagini nuove (03/12/2026) sono nel catalogo decori, con il file e la categoria giusta', ()=>{
 for(const [id,cat] of NEW){
  const e=DECO_CATALOG.find(x=>x[0]===id);
  assert.ok(e,id);assert.equal(e[2],cat,id);
  assert.ok(existsSync(new URL(`../src/web/assets/atelier/${id}.webp`,import.meta.url)),`${id}.webp`);
 }
});

test('si possono mettere in qualsiasi sezione', ()=>{
 const d=makeInvitation('rosa-avorio');
 d.design.decorations=NEW.map(([piece],i)=>({id:`custom-new${i}`,piece,mirror:false,section:['hero','schedule','rsvp','thankYou'][i]}));
 assert.equal(validateConfig(d).valid,true);
});
