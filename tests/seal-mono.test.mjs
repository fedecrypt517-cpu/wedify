import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier,monoHtml} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('iniziali nel sigillo disposte in obliquo: prima in alto a sinistra, & al centro, seconda in basso a destra',()=>{
 assert.equal(monoHtml('S · L'),'<span class="mono-diag"><b class="m1">S</b><i>&amp;</i><b class="m2">L</b></span>');
 assert.equal(monoHtml('A&M'),'<span class="mono-diag"><b class="m1">A</b><i>&amp;</i><b class="m2">M</b></span>');
 assert.equal(monoHtml('Wedify'),'Wedify');assert.equal(monoHtml('<b>'),'&lt;b&gt;');
 const html=renderAtelier(makeInvitation('limoni-toscana'),{});
 assert.match(html,/<div class="mono"><span class="mono-diag"><b class="m1">S<\/b>/);
 assert.match(read('atelier.css'),/\.atelier \.mono-diag \.m1\{[^}]*translate:-[^}]*\}/);
});

test('nelle miniature delle buste orizzontali il sigillo sta dentro la busta, sulla punta',()=>{
 for(const id of ['floral','embossed','gold-rose','emb-lily']){
  const t=atelierThumb({...makeInvitation('limoni-toscana').design,art:{...makeInvitation('limoni-toscana').design.art,envelope:id}});
  assert.match(t,new RegExp(`<div class="at-env at-classic at-wide-${id}">[^]*<img class="at-seal"[^]*</div>`));
  assert.ok(read('studio.css').includes(`.at-thumb .at-wide-${id} img.at-seal{left:`),id);
 }
});

test('il sigillo non è più nella prima pagina (Apertura) ma resta nella RSVP; monogramma più piccolo',()=>{
 const html=renderAtelier(makeInvitation('limoni-toscana'),{});
 const hero=html.slice(html.indexOf('data-section="hero"'),html.indexOf('data-section="countdown"'));
 assert.ok(!hero.includes('mini-seal'));assert.match(html,/class="rsvp-seal"/);
 assert.match(read('atelier.css'),/\.atelier \.mono-diag\{[^}]*font-size:\.9em/);
});
