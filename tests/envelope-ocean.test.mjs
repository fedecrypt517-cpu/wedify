import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,ATELIER} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
import {OPTION_TIERS,OPTION_LABELS} from '../src/web/atelier-tiers.js';
import {DECO_CATALOG} from '../src/web/text-boxes.js';

// Richiesta utente 09/12/2026: busta Océan (conchiglie e coralli) come alternativa, con lo stesso motore delle buste orizzontali.
const css=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
test('busta oceano: nel catalogo, Premium, si apre con la patta come le altre orizzontali',()=>{
 assert.ok(ATELIER.envelopes.includes('ocean'));assert.equal(OPTION_TIERS.envelope.ocean,'premium');assert.equal(OPTION_LABELS.envelope.ocean,'Busta oceano con conchiglie');
 const d=makeInvitation('ocean');d.design.art.envelope='ocean';assert.deepEqual(validateConfig(d).errors,[]);
 const a=atelierAssets(d.design);
 for(const [k,p] of [['body','body'],['flapOut','flap-out'],['flapIn','flap-in']]){assert.equal(a[k],`/assets/atelier/envelopes/ocean-${p}.webp`);assert.ok(existsSync(new URL('../src/web'+a[k],import.meta.url)),p)}
 assert.equal(a.bodyDecor,undefined,'nessun livello decori separato');
 const html=renderAtelier(d,{});assert.match(html,/class="atelier [^"]*env-ocean/);assert.match(html,/<div class="flap"><img class="out"/);assert.match(html,/class="seal/);
 assert.match(atelierThumb(d.design),/at-classic at-wide-ocean/);
 assert.match(css('atelier.css'),/\.atelier\.env-ocean \.env\{aspect-ratio:900\/559/);
 assert.match(css('studio.css'),/\.at-wide-ocean\{aspect-ratio:900\/559/);
});
test('decori oceano nella libreria: ghirlanda, coralli, angolo',()=>{
 for(const p of ['ocean-ghirlanda','ocean-coralli','ocean-angolo']){assert.ok(DECO_CATALOG.some(x=>x[0]===`extra/${p}`),p);assert.ok(existsSync(new URL(`../src/web/assets/atelier/extra/${p}.webp`,import.meta.url)),p)}
 for(const p of ['ocean-div-capasanta','ocean-div-stella','ocean-div-linea','ocean-div-coralli','ocean-div-ramo','ocean-angolo-perle','ocean-fedi','ocean-medaglione']){assert.ok(DECO_CATALOG.some(x=>x[0]===`extra/${p}`),p);assert.ok(existsSync(new URL(`../src/web/assets/atelier/extra/${p}.webp`,import.meta.url)),p)}
});
