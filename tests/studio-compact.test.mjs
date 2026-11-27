import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('niente barra "← / →" in fondo al pannello: i passi sono già in alto',()=>{
 const app=read('app.js');
 assert.ok(!app.includes('class="step-nav"'));
 assert.ok(!app.includes('data-step-next'));
});

test('in vista telefono/tablet l\'anteprima occupa solo lo spazio del dispositivo e il telefono è più largo',()=>{
 const css=read('studio.css');
 assert.match(css,/\.editor-body:has\(\.studio-preview-stage:not\(\[data-device='desktop'\]\)\)\{grid-template-columns:auto minmax\(360px,1fr\)\}/);
 assert.match(css,/\.studio-live-wrap \.studio-live-phone\{[^}]*aspect-ratio:9\/17/);
});
