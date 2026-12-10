import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,DRAFTS,templateById} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {DECO_CATALOG,STD_DECOS} from '../src/web/text-boxes.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const file=p=>existsSync(new URL(`../src/web/assets/atelier/${p}`,import.meta.url));
const doc=(id='suite-salvia',f)=>{const d=makeInvitation(id);f?.(d);return d};

// Richiesta 10/12/2026: tema a cartoncini come il mockup "stationery suite", distinto da Salvia e Oro.
test('Suite Salvia: template valido, in bozza, con busta e set floreale propri',()=>{
 const t=templateById('suite-salvia');
 assert.ok(t);assert.ok(DRAFTS.has('suite-salvia'));
 const d=doc();
 assert.deepEqual(validateConfig(d).errors,[]);
 assert.equal(d.design.layout.cards,true);
 assert.equal(d.design.layout.timeline,'icons');
 const a=atelierAssets(d.design);
 assert.match(a.body,/suite-body/);assert.match(a.cornerBr,/florals\/suite\/corner-br/);
 for(const p of ['envelopes/suite-body.webp','envelopes/suite-flap-out.webp','envelopes/suite-flap-in.webp','florals/suite/corner-tl.webp','florals/suite/corner-br.webp','florals/suite/border.webp','florals/suite/divider.webp','venues/villa-toscana.webp','full/venues/villa-toscana.webp','extra/suite-dresscode.webp'])assert.ok(file(p),p);
 const h=renderAtelier(d,{});
 assert.match(h,/class="atelier[^"]* cards/);
 assert.match(h,/venues\/villa-toscana/);
 assert.match(h,/<span class="db"><i>giugno<\/i><b>20<\/b><i>2027<\/i><\/span>/);
 assert.doesNotMatch(renderAtelier(doc('limoni-toscana'),{}),/class="db"/);
});

test('biglietti: ogni sezione è un cartoncino con cornice sottile',()=>{
 assert.match(css,/\.atelier\.cards main section/);
 const v=validateConfig(doc('limoni-toscana',d=>{d.design.layout.cards='x'}));
 assert.ok(v.errors.length);
 assert.match(app,/layout\.cards/);
});

test('programma con icone: un disegno per tappa, scelto dal titolo',()=>{
 const h=renderAtelier(doc(),{});
 assert.match(h,/tl-icons/);
 assert.match(h,/pieces\/ico-(arco|chiesa)\.webp/);assert.match(h,/pieces\/ico-brindisi\.webp/);assert.match(h,/pieces\/ico-cena\.webp/);assert.match(h,/pieces\/ico-musica\.webp/);
 assert.match(css,/\.tl-icons/);
 assert.match(app,/\['icons',/);
});

test('Dress code: sezione facoltativa per tutti i template, nascosta senza testo',()=>{
 const d=doc('limoni-toscana');
 assert.ok(d.sections.includes('dressCode'));
 assert.doesNotMatch(renderAtelier(d,{}),/data-section="dressCode"/);
 assert.match(renderAtelier(d,{preview:true}),/data-section="dressCode"/);
 d.dressCode={code:'Black tie',note:'Abito lungo per le signore'};
 assert.deepEqual(validateConfig(d).errors,[]);
 const h=renderAtelier(d,{});
 assert.match(h,/data-section="dressCode"/);assert.match(h,/Black tie/);assert.match(h,/suite-dresscode\.webp/);
 d.dressCode={note:'<b>x'};assert.doesNotMatch(renderAtelier(d,{}),/<b>x/);
 d.dressCode={note:'x'.repeat(301)};assert.ok(validateConfig(d).errors.length);
 assert.ok(STD_DECOS.some(([k])=>k==='dress-art'));
 assert.match(app,/dressCode\.note/);
});

test('icone e decori della suite in libreria',()=>{
 for(const n of ['ico-arco','ico-sigillo','suite-dresscode'])assert.match(JSON.stringify(DECO_CATALOG),new RegExp(n),n);
});
