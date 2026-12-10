import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CATALOG,TEMPLATES,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const WIDE=['gold-rose','gold-blossom','gold-wisteria','floral','embossed','emb-rose','emb-lily','emb-blossom','salvia'];

test('molte palette di colori pronte, valide e applicabili a ogni invito', ()=>{
 assert.ok(CATALOG.palettes.length>=16,'almeno 16 palette');
 assert.equal(new Set(CATALOG.palettes.map(p=>p.id)).size,CATALOG.palettes.length);
 for(const p of CATALOG.palettes){
  assert.ok(p.label);
  const d=makeInvitation('limoni-toscana');d.design.palette={...p.palette};
  assert.equal(validateConfig(d).valid,true,p.id);
 }
 assert.match(app,/data-palette="\$\{p\.id\}"/);
 const key=p=>['paper','ink','accent','accentSoft','background'].map(k=>p[k].toLowerCase()).join();
 const seen=new Set(CATALOG.themes.map(t=>key(t.palette)));
 for(const p of CATALOG.palettes){assert.ok(!seen.has(key(p.palette)),`palette doppia: ${p.id}`);seen.add(key(p.palette))}
});

test('i template con le buste nuove vengono per primi, uno solo è Bestseller', ()=>{
 const feat=TEMPLATES.filter(t=>t.featured);
 assert.deepEqual(feat.map(t=>t.atelier.art.envelope).sort(),[...WIDE].sort());
 assert.ok(feat.every(t=>t.decos?.length),'con i decori nuovi');
 assert.deepEqual(TEMPLATES.filter(t=>t.bestseller).map(t=>t.id),['rosa-avorio']);
 assert.match(app,/byBest\(state\.templates\)\.map/);
 assert.match(app,/class="lp-best">Consigliato</);
});

test('il video della home mostra il Bestseller, con busta e decori nuovi', ()=>{
 const id=app.match(/demo-document\?template=\$\{encodeURIComponent\(state\.homeVideo\|\|'([a-z-]+)'\)\}/)?.[1];
 const t=TEMPLATES.find(x=>x.id===id);
 assert.ok(t?.bestseller&&t.featured,`template del video: ${id}`);
});
