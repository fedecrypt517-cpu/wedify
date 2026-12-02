import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boxStyle,textBoxErrors} from '../src/web/text-boxes.js';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');

test('testi, decori e immagini si portano in primo piano o in secondo piano', ()=>{
 assert.match(boxStyle({layer:'front'}),/z-index:20/);
 assert.match(boxStyle({layer:'back'}),/z-index:2/);
 assert.equal(boxStyle({layer:'evil'}),'');
 assert.deepEqual(textBoxErrors({'hero-names':{layer:'front'},'custom-abcd':{layer:'back'},'hero-ctl':{layer:''}}),[]);
 assert.equal(textBoxErrors({'hero-names':{layer:'top;color:red'}}).length,1);
 const css=read('atelier.css');
 assert.match(css,/\.atelier \[data-tb\]\[style\*="z-index"\]:not\(\.deco-free,\.corner,\.vborder\)\{position:relative\}/);
 const app=read('app.js');
 assert.match(app,/data-choose="design\.textBoxes\.\$\{k\}\.layer"/);
});
