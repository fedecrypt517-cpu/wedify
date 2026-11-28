import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {makeInvitation,validateConfig,ATELIER} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
import {OPTION_TIERS,OPTION_LABELS} from '../src/web/atelier-tiers.js';
const WIDE=['floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom'];
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');

test('due buste orizzontali nuove: fiori dorati e rilievo, che si aprono come la classica',()=>{
 assert.ok(ATELIER.envelopes.includes('floral')&&ATELIER.envelopes.includes('embossed'));
 assert.equal(OPTION_LABELS.envelope.floral,'Busta con fiori dorati');assert.equal(OPTION_LABELS.envelope.embossed,'Busta in rilievo');
 assert.equal(OPTION_TIERS.envelope.floral,'premium');assert.equal(OPTION_TIERS.envelope.embossed,'premium');
 for(const id of WIDE){
  for(const p of ['body','flap-out','flap-in'])assert.ok(statSync(new URL(`../src/web/assets/atelier/envelopes/${id}-${p}.webp`,import.meta.url)).size<250000,id+p);
  const d=makeInvitation('limoni-toscana');d.design.art.envelope=id;assert.deepEqual(validateConfig(d).errors,[]);
  const a=atelierAssets(d.design);assert.equal(a.body,`/assets/atelier/envelopes/${id}-body.webp`);assert.equal(a.flapOut,`/assets/atelier/envelopes/${id}-flap-out.webp`);
  const html=renderAtelier(d,{});assert.match(html,new RegExp(`class="atelier [^"]*env-${id}`));assert.match(html,/<div class="flap"><img class="out"/);
  assert.match(atelierThumb(d.design),new RegExp(`at-classic at-wide-${id}`));
  assert.match(css,new RegExp(`\.atelier\.env-${id} \.env\{aspect-ratio:`));
 }
});

test('le 6 buste nuove sono nel catalogo con il loro nome e livello Premium',()=>{
 for(const id of WIDE.slice(2)){assert.ok(ATELIER.envelopes.includes(id),id);assert.equal(OPTION_TIERS.envelope[id],'premium',id);assert.ok(OPTION_LABELS.envelope[id],id)}
});
test('ogni busta del catalogo ha i pezzi per aprirsi (nessuna immagine mancante)',async()=>{
 const {existsSync}=await import('node:fs');
 for(const id of ATELIER.envelopes){const d=makeInvitation('limoni-toscana');d.design.art.envelope=id;const html=renderAtelier(d,{});
  const srcs=[...html.matchAll(/src="(\/assets\/atelier\/[^"]+)"/g)].map(m=>m[1]);assert.ok(srcs.length,id);
  for(const s of srcs)assert.ok(existsSync(new URL('../src/web'+s,import.meta.url)),id+' '+s);
  assert.match(html,id==='folder'?/data-action="untie"/:/class="seal/,id)}
});
