import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const at=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const doc=e=>{const d=makeInvitation('rosa-avorio');Object.assign(d.design.effects,e);return d};
const root=html=>html.match(/<div class="atelier[^>]*>/)[0];

test('di base compaiono prima i decori, poi i testi, poi le immagini',()=>{
 const r=root(renderAtelier(doc({})));
 assert.match(r,/--st-decor:0s;--st-text:0\.7s;--st-img:1\.4s/);
 assert.match(r,/class="atelier[^"]* anim-rise/);
});

test('ordine, animazione e macchina da scrivere si cambiano e sono validati',()=>{
 const r=root(renderAtelier(doc({order:'image-text-decor',anim:'fade',textAnim:'typewriter'})));
 assert.match(r,/--st-decor:1\.4s;--st-text:0\.7s;--st-img:0s/);
 assert.match(r,/anim-fade/);assert.match(r,/data-type="typewriter"/);
 assert.match(root(renderAtelier(doc({order:'together'}))),/--st-decor:0s;--st-text:0s;--st-img:0s/);
 assert.equal(validateConfig(doc({order:'text-decor-image',anim:'zoom',textAnim:'same'})).valid,true);
 for(const bad of [{order:'x'},{anim:'spin'},{textAnim:'x'}])assert.equal(validateConfig(doc(bad)).valid,false,JSON.stringify(bad));
});

test('CSS e runtime: ritardo per gruppo, tre animazioni, macchina da scrivere che rispetta riduci movimento',()=>{
 assert.match(css,/--st:var\(--st-decor\)/);assert.match(css,/--st:var\(--st-text\)/);assert.match(css,/--st:var\(--st-img\)/);
 assert.match(css,/\.atelier\.anim-fade/);assert.match(css,/\.atelier\.anim-zoom/);
 assert.match(at,/function typewrite\(/);assert.match(at,/typewriter[\s\S]{0,200}!reduce|!reduce[\s\S]{0,200}typewriter/);
 assert.match(app,/'design\.effects\.order'/);assert.match(app,/'design\.effects\.anim'/);assert.match(app,/'design\.effects\.textAnim'/);
});

test('comparsa dei testi a mano: 4 modalità del motore di scrittura, validate e scelte nell’editor',()=>{
 for(const m of ['handwriting','writeon','stroke','calligraphy']){
  assert.match(root(renderAtelier(doc({textAnim:m}))),new RegExp(`data-type="${m}"`));
  assert.equal(validateConfig(doc({textAnim:m})).valid,true,m);
  assert.ok(app.includes(`['${m}','`),m);
 }
 assert.doesNotMatch(root(renderAtelier(doc({textAnim:'same'}))),/data-type=/);
 assert.match(at,/from '\.\/handwriting\.js'/);assert.match(at,/hwWriteText\(/);
 assert.match(app,/carattere calligrafico/);   // l’editor dice quali testi possono essere scritti a mano
});
