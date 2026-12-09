import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {EXTRA_PIECES} from '../src/web/text-boxes.js';
import {renderAtelier} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
const WIDE=['floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom','salvia'];
const EXTRA=new Set(EXTRA_PIECES.map(([k])=>k));
const fresh=TEMPLATES.filter(t=>WIDE.includes(t.atelier.art.envelope));

test('un template per ognuna delle 8 buste orizzontali',()=>{
 assert.deepEqual(fresh.map(t=>t.atelier.art.envelope).sort(),[...WIDE].sort());
});

test('i nuovi template usano i decori extra già posizionati e restano validi e modificabili',()=>{
 for(const t of fresh){
  const d=makeInvitation(t.id),decos=d.design.decorations||[];
  assert.equal(validateConfig(d).valid,true,t.id);
  assert.ok(decos.length>=2&&decos.length<=4,t.id);
  assert.ok(decos.every(c=>EXTRA.has(c.piece)),t.id);
  for(const c of decos)assert.ok(d.design.textBoxes?.[c.id],t.id+' '+c.id);
  const html=renderAtelier(d,{});
  assert.equal((html.match(/class="deco-free rise"/g)||[]).length,decos.length,t.id);
  assert.match(atelierThumb(d.design),new RegExp(`at-wide-${t.atelier.art.envelope}`));
  // ogni invito parte con dati propri: modificare i decori non cambia il template
  const n=decos.length;d.design.decorations.pop();assert.equal(makeInvitation(t.id).design.decorations.length,n);
 }
});

test('i vecchi template restano senza decori aggiunti',()=>{
 for(const t of TEMPLATES.filter(t=>!WIDE.includes(t.atelier.art.envelope)&&t.collection!=='Universi tematici'))assert.equal(makeInvitation(t.id).design.decorations,undefined,t.id);
});
