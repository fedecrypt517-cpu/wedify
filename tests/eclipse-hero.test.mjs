import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {DECO_CATALOG} from '../src/web/text-boxes.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const doc=()=>makeInvitation('amalfi-botanico');
test('Apertura: eclissi di sole e luna opzionale, parte con l’apertura della busta (04/12/2026)',()=>{
 const d=doc();assert.doesNotMatch(renderAtelier(d,{}),/class="eclipse"/,'spenta di base');
 d.design.layout.eclipse=true;const html=renderAtelier(d,{});
 assert.match(html,/<section class="hero"[^>]*>[\s\S]*<div class="eclipse" aria-hidden="true"><img class="sky" src="\/assets\/atelier\/ezio\/cielo-giorno\.webp" alt=""><img class="sky2" src="\/assets\/atelier\/ezio\/cielo-eclissi\.webp" alt=""><img class="sun" src="\/assets\/atelier\/ezio\/sole\.webp" alt=""><img class="moon" src="\/assets\/atelier\/ezio\/luna\.webp" alt=""><\/div>/);
 assert.ok(validateConfig(d).valid);d.design.layout.eclipse='si';assert.ok(!validateConfig(d).valid);
 assert.match(css,/\.atelier \.hero\.in \.eclipse \.sun,\.atelier \.hero\.in \.eclipse \.moon\{transform:none;opacity:1\}/,'si muove solo quando la busta è aperta (classe in), non con lo scorrimento');
 assert.match(css,/\.atelier \.hero\.in \.eclipse \.sky2\{opacity:1\}/,'il cielo passa al viola all’incontro');
 assert.match(css,/\.atelier \.eclipse\{position:relative;align-self:stretch;height:250px;margin:-83\.88px -34\.4px 0;/,'cielo a tutta larghezza in cima all’Apertura');
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.atelier \.eclipse \*\{transition:none\}\}/);
});
test('nomi: «e» corsiva piccola al posto di «&» a scelta',()=>{
 const d=doc();assert.match(renderAtelier(d,{}),/<span class="amp">&amp;<\/span>/);
 d.design.layout.amp='e';assert.match(renderAtelier(d,{}),/<span class="amp">e<\/span>/);
 assert.ok(validateConfig(d).valid);d.design.layout.amp='y';assert.ok(!validateConfig(d).valid);
});
test('decori del cartaceo Ezio e Simona nel catalogo, file presenti',()=>{
 const ids=DECO_CATALOG.map(([k])=>k).filter(k=>k.startsWith('ezio/'));
 assert.equal(ids.length,11);
 for(const k of ids)assert.ok(existsSync(new URL(`../src/web/assets/atelier/${k}.webp`,import.meta.url)),k);
});
