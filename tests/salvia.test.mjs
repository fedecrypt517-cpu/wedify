import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {ATELIER,CATALOG,TEMPLATES,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
import {OPTION_TIERS,OPTION_LABELS} from '../src/web/atelier-tiers.js';
import {DECO_CATALOG,decoSrc} from '../src/web/text-boxes.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const has=u=>existsSync(new URL('../src/web'+u,import.meta.url));

test('set Salvia e Oro: busta, carta, decori, elementi, extra, paesaggi e location nel catalogo', ()=>{
 assert.ok(ATELIER.envelopes.includes('salvia'));assert.equal(OPTION_TIERS.envelope.salvia,'premium');assert.ok(OPTION_LABELS.envelope.salvia);
 assert.match(css,/\.atelier\.env-salvia \.env\{aspect-ratio:900\/540/);
 assert.ok(ATELIER.papers.includes('salvia'));assert.ok(OPTION_LABELS.paper.salvia);
 assert.ok(CATALOG.florals.some(f=>f.id==='salvia'));assert.ok(OPTION_LABELS.florals.salvia);
 for(const l of ['villa-salvia','piscina-salvia'])assert.ok(CATALOG.landscapes.some(x=>x.id===l),l);
 for(const v of ['salvia-panorama','salvia-piscina','salvia-sala'])assert.ok(CATALOG.venueArts.some(x=>x.id===v),v);
 for(const k of ['xSalviaArco','xSalviaGhirlanda','xSalviaColombe','xSalviaCandele'])assert.ok(has(decoSrc({},k)),k);
 assert.ok(DECO_CATALOG.some(([id])=>id==='florals/salvia/border'));
});

test('il template Salvia e Oro usa tutto il set e si apre senza immagini mancanti', ()=>{
 const t=TEMPLATES.find(x=>x.id==='salvia-oro');assert.ok(t,'template');
 assert.equal(t.atelier.art.envelope,'salvia');assert.equal(t.atelier.art.florals,'salvia');assert.equal(t.atelier.art.paper,'salvia');
 assert.equal(t.atelier.wax,'sage');assert.ok(t.featured);
 const d=makeInvitation('salvia-oro');assert.deepEqual(validateConfig(d).errors,[]);
 assert.equal(d.design.art.venueArt,'salvia-sala');
 const a=atelierAssets(d.design);assert.match(a.leaves[0],/pieces\/salvia-/);
 const html=renderAtelier(d,{});
 for(const s of [...html.matchAll(/src="(\/assets\/atelier\/[^"]+)"/g)].map(m=>m[1]))assert.ok(has(s),s);
 assert.match(html,/envelopes\/salvia-body\.webp/);assert.match(html,/landscapes\/villa-salvia\.webp/);assert.match(html,/venues\/salvia-sala\.webp/);
 assert.match(atelierThumb(d.design),/at-wide-salvia/);
});
