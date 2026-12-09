import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {makeInvitation,validateConfig,CATALOG} from '../src/domain/catalog.mjs';
import {atelierAssets} from '../src/web/atelier.js';
import {OPTION_LABELS} from '../src/web/atelier-tiers.js';
const file=p=>existsSync(new URL(`../src/web${p}`,import.meta.url));

test('Set «fiaba»: angoli, divisorio, bordo, polvere di stelle e lucciola (09/12/2026)',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.art.florals='fiaba';d.design.effects.falling='stars';d.design.effects.travelerArt='lucciola';
 assert.ok(validateConfig(d).valid);
 const a=atelierAssets(d.design),F='/assets/atelier/florals/fiaba';
 assert.equal(a.cornerTl,`${F}/corner-tl.webp`);assert.equal(a.cornerBr,`${F}/corner-br.webp`);
 assert.equal(a.divider,`${F}/divider.webp`);assert.equal(a.border,`${F}/border.webp`);
 assert.deepEqual(a.leaves,[0,1,2,3].map(i=>`/assets/atelier/pieces/stars-${i}.webp`));
 assert.equal(a.traveler,'/assets/atelier/pieces/lucciola.webp');
 d.design.effects.travelerArt='set';assert.equal(atelierAssets(d.design).traveler,'/assets/atelier/pieces/lucciola.webp','il set porta la sua lucciola');
 for(const p of [a.cornerTl,a.cornerBr,a.divider,a.border,...a.leaves,a.traveler])assert.ok(file(p),p);
 assert.ok(CATALOG.florals.some(f=>f.id==='fiaba'));assert.equal(OPTION_LABELS.florals.fiaba,'Fiaba');
});
