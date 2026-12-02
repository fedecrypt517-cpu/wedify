import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {columnZoom} from '../src/web/atelier.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('su PC l\'invito si ferma a una colonna di 640 px; telefono e tablet a tutta larghezza',()=>{
 assert.equal(columnZoom(390),390/430);
 assert.equal(columnZoom(820),820/430);
 assert.equal(columnZoom(1280),640/430);
 assert.equal(columnZoom(1920),640/430);
});

test('fuori dalla colonna: colore scelto dallo sposo, bianco di base',()=>{
 const d=makeInvitation('rosa-avorio');
 assert.match(renderAtelier(d),/--outer:#ffffff/);
 d.design.layout.outer='#203040';
 assert.match(renderAtelier(d),/--outer:#203040/);
 assert.equal(validateConfig(d).valid,true);
 d.design.layout.outer='red;x:1';
 assert.equal(validateConfig(d).valid,false);
 assert.match(css,/\.atelier:has\(main:not\(\[hidden\]\)\)\{background:var\(--outer\)\}/);
 assert.match(app,/data-field="design\.layout\.outer"/);
});
