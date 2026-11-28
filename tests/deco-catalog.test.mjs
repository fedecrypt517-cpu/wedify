import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DECO_CATALOG,DECO_CATEGORIES,decoSrc,decorationErrors} from '../src/web/text-boxes.js';

const dir=new URL('../src/web/assets/atelier/',import.meta.url);
const hasAlpha=b=>{const k=b.toString('ascii',12,16);return k==='VP8X'?!!(b[20]&0x10):k==='VP8L'?!!((b[24]>>4)&1):false};

test('un solo catalogo con tutti i decori di tutti i set e gli extra, divisi per categoria', ()=>{
 const files=[];
 for(const set of readdirSync(new URL('florals/',dir)))for(const f of readdirSync(new URL(`florals/${set}/`,dir)))files.push(`florals/${set}/${f}`);
 for(const d of ['pieces','extra'])for(const f of readdirSync(new URL(`${d}/`,dir)))files.push(`${d}/${f}`);
 const srcs=DECO_CATALOG.map(([id])=>decoSrc({},id));
 for(const f of files)assert.ok(srcs.includes(`/assets/atelier/${f}`),`manca nel catalogo: ${f}`);
 assert.equal(new Set(DECO_CATALOG.map(([id])=>id)).size,DECO_CATALOG.length,'id unici');
 for(const [id,label,cat] of DECO_CATALOG){
  assert.ok(label&&DECO_CATEGORIES.some(([c])=>c===cat),`${id}: etichetta e categoria`);
  assert.ok(hasAlpha(readFileSync(new URL(decoSrc({},id).replace('/assets/atelier/',''),dir))),`${id} senza sfondo`);
 }
 for(const [c] of DECO_CATEGORIES)assert.ok(DECO_CATALOG.some(x=>x[2]===c),`categoria vuota: ${c}`);
});

test('un decoro del catalogo resta lo stesso con qualsiasi template ed è valido nel documento', ()=>{
 const id=DECO_CATALOG.find(([i])=>i.includes('roses'))[0];
 assert.equal(decoSrc({},id),decoSrc({cornerTl:'/x.webp'},id));
 assert.deepEqual(decorationErrors([{id:'custom-abcdefgh',piece:id,mirror:false,section:'hero'}]),[]);
 assert.equal(decorationErrors([{id:'custom-abcdefgh',piece:'florals/../../x',mirror:false,section:'hero'}]).length,1);
 assert.equal(decoSrc({cornerTl:'/set.webp'},'cornerTl'),'/set.webp','i decori dei documenti già salvati restano validi');
});

test('lo studio mostra il catalogo per categorie, senza separare i decori del set, e ogni decoro si può specchiare', ()=>{
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 assert.doesNotMatch(app,/Dal set scelto/);
 assert.match(app,/data-deco-cat="\$\{c\}"/);
 assert.match(app,/data-deco-mirror="\$\{k\}"/);
});
