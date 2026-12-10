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

// Errore ripetuto (10/12/2026): il motore ribalta la patta interna, quindi il file va salvato con la punta in su (base piena in basso).
test('buste orizzontali: patta interna con la punta in su, patta esterna con la punta in giù',async()=>{
 const run=(await import('node:child_process')).execFileSync;
 const out=run('python',['-c',`
from PIL import Image
import numpy as np
for n in ['ocean','suite','suite-rose']:
  for k in ['flap-in','flap-out']:
    a=np.asarray(Image.open('src/web/assets/atelier/envelopes/%s-%s.webp'%(n,k)).convert('RGBA'))[...,3]
    print(n,k,int((a[2]>128).mean()*100),int((a[-3]>128).mean()*100))`],{encoding:'utf8'});
 for(const l of out.trim().split('\n')){const [n,k,top,bot]=l.trim().split(/\s+/);
  if(k==='flap-in')assert.ok(+bot>80&&+top<20,`${n} ${k}: punta in su attesa (${top}/${bot})`);
  else assert.ok(+top>80&&+bot<20,`${n} ${k}: punta in giù attesa (${top}/${bot})`)}
});

test('busta salvia con rose e oro: alternativa con i suoi livelli, sigillo nel medaglione',async()=>{
 const tiers=readFileSync(new URL('../src/web/atelier-tiers.js',import.meta.url),'utf8'),studio=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
 const d=doc('suite-salvia',x=>{x.design.art.envelope='suite-rose'});
 assert.deepEqual(validateConfig(d).errors,[]);
 const a=atelierAssets(d.design);
 for(const k of ['body','flapOut','flapIn'])assert.match(a[k],/envelopes\/suite-rose-/,k);
 assert.equal(a.bodyDecor,undefined);
 for(const f of ['body','flap-out','flap-in'])assert.ok(file(`envelopes/suite-rose-${f}.webp`),f);
 assert.match(renderAtelier(d,{}),/env-suite-rose/);
 assert.match(css,/\.atelier\.env-suite-rose \.seal\{left:50%;top:25/);
 assert.match(studio,/at-wide-suite-rose/);
 assert.match(tiers,/'suite-rose':'Busta salvia con rose e oro'/);assert.match(tiers,/suite:'Busta salvia'/);
});

test('cartoncini per ogni template: fondo dai colori della tavolozza, opzione nello studio',()=>{
 assert.match(css,/\.atelier\.cards\{--card-bg:color-mix\(in srgb,var\(--ink2\) \d+%,var\(--sheet\)\)\}/);
 assert.match(css,/\.atelier\.cards main section\{background:[^}]*var\(--card-bg\)/);
 assert.match(app,/checkbox\('Sezioni a cartoncini','design\.layout\.cards'/);
 for(const id of ['limoni-toscana','velluto-notte','ocean']){const d=doc(id,x=>{x.design.layout.cards=true});assert.deepEqual(validateConfig(d).errors,[],id);assert.match(renderAtelier(d,{}),/class="atelier [^"]*\bcards\b/,id)}
});
