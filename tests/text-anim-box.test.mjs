import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {textBoxErrors,tbAttr,TEXT_ANIMS} from '../src/web/text-boxes.js';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const inv=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
const at=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('comparsa scelta casella per casella: valori validati e scritti nel testo dell’invito',()=>{
 for(const v of ['','same','typewriter','handwriting','writeon','stroke','calligraphy']){
  assert.ok(Object.hasOwn(TEXT_ANIMS,v),v);assert.deepEqual(textBoxErrors({'hero-names':{anim:v}}),[],v);
 }
 assert.notDeepEqual(textBoxErrors({'hero-names':{anim:'spin'}}),[]);
 assert.match(tbAttr('hero-names',{anim:'calligraphy'}),/data-anim="calligraphy"/);
 assert.doesNotMatch(tbAttr('hero-names',{}),/data-anim/);
});

test('nel pannello destro la casella ha la sua comparsa; il runtime la preferisce a quella generale',()=>{
 assert.match(app,/design\.textBoxes\.\$\{k\}\.anim/);
 assert.match(at,/dataset\.anim\|\|root\.dataset\.type/);
});

test('col dito un tocco su un testo apre il pannello di modifica (i decori restano solo selezionati)',()=>{
 assert.match(inv,/select\(t,\{open:!isDeco\(t\)\}\)/);
});
