import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boxStyle,textBoxErrors} from '../src/web/text-boxes.js';
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const css=read('atelier.css'),js=read('atelier.js'),inv=read('invite.js');

test('le sezioni non tagliano in verticale né isolano i livelli: un decoro può stare tra due sezioni',()=>{
 const sec=css.match(/\.atelier section\{[^}]*\}/)[0];
 assert.doesNotMatch(sec,/z-index|overflow:hidden/);
 assert.match(sec,/overflow-x:clip/);
 assert.match(css,/\.atelier main\{[^}]*isolation:isolate/);
 assert.match(css,/\.atelier \.sheet\{[^}]*z-index:1/);
});

test('una sola scala di livelli per testi, decori e immagini: secondo piano < normale < primo piano',()=>{
 assert.match(boxStyle({layer:'back'}),/z-index:2(;|$)/);
 assert.match(boxStyle({layer:'front'}),/z-index:20/);
 assert.match(css,/\.atelier main \.rise>\*\{[^}]*position:relative;z-index:4/);
 assert.match(css,/\.atelier main \.rise>:has\(\[data-tb\]\[style\*="z-index:20"\]\)\{z-index:20\}/);
 assert.doesNotMatch(css,/section:has\(>\[data-tb\]\[style\*="z-index:0"\]\)/);
});

test('testi e decori si spostano anche nelle sezioni vicine',()=>{
 assert.deepEqual(textBoxErrors({'hero-names':{dy:350,dx:-90}}),[]);
 assert.match(boxStyle({dy:-350}),/--dy:-350/);
 assert.match(inv,/clamp\(drag\.dy\+\(e\.clientY-drag\.y\)\/drag\.w\*100,-400,400\)/);
});

test('ogni elemento compare quando entra nello schermo, dall\'alto verso il basso, decori del template compresi',()=>{
 assert.match(js,/const APPEAR='[^']*\.rise>\*[^']*\.corner[^']*\.vborder[^']*\.custom-text/);
 assert.match(js,/sort\(\(a,b\)=>a\.boundingClientRect\.top-b\.boundingClientRect\.top\)/);
 assert.match(js,/setProperty\('--ad'/);
 assert.match(js,/rootMargin:'0px 0px -12% 0px'/,'anche gli elementi più alti dello schermo compaiono');
 assert.match(css,/transition-delay:var\(--ad,0s\)/);
 assert.match(css,/\.atelier main section:not\(\.hero\) :is\(\.corner,\.vborder,\.custom-text\)\{opacity:0/);
});
