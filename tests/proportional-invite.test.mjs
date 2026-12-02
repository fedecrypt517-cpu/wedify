import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {columnZoom,DESIGN_W} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const inv=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
const at=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
// Busta e scena d'apertura restano a schermo intero; tutto il resto è la pagina dell'invito.
const STAGE=/\.intro|\.cam\b|\.stage|\.env\b|\.env-|\.hint|\.skip|\.gate|\.sq\b|\.rf\b|\.fxi|\.audio-warning|^\.atelier \.mono$|^\.atelier$|^\.atelier\{/;

test('le sezioni dell\'invito usano solo misure di progetto: niente vw/svh che cambiano con lo schermo',()=>{
 const bad=[];for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){const sel=m[1].replace(/\/\*[\s\S]*?\*\//g,'').trim();
  if(sel.split(',').every(s=>STAGE.test(s.trim())))continue;
  if(/[0-9.](vw|svh|vh|dvh|lvh|vmin|vmax)\b/.test(m[2]))bad.push(sel.slice(0,60))}
 assert.deepEqual(bad,[]);
});

test('la pagina dell\'invito è larga 430 e si ingrandisce tutta insieme: telefono e tablet a tutta larghezza, PC in colonna da 640',()=>{
 assert.equal(DESIGN_W,430);
 assert.match(css,/\.atelier main\{width:430px;margin:0 auto\}/);
 assert.equal(columnZoom(390),390/430);
 assert.equal(columnZoom(820),820/430);
 assert.equal(columnZoom(1280),640/430);
 assert.equal(columnZoom(1920),640/430);
 assert.match(at,/main\.style\.zoom=columnZoom\(root\.clientWidth\)/);
});

test('nell\'editor spostamenti e larghezze si misurano sulla pagina ingrandita',()=>{
 assert.match(inv,/const zoomOf=t=>parseFloat\(getComputedStyle\(t\.closest\('main'\)\|\|t\)\.zoom\)\|\|1/);
 assert.match(inv,/const width=t=>\{[^}]*\)\*zoomOf\(t\)\|\|1\}/);
 assert.match(inv,/ow:t\.offsetWidth\*zoomOf\(t\)/);
});

test('la busta chiusa sta fuori dalla pagina ingrandita: ogni busta si adatta allo schermo e non esce dai telefoni stretti',()=>{
 const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
 const envs=[...css.matchAll(/\.atelier(\.env-[\w-]+)? \.env\{[^}]*width:([^;}]+)/g)];
 assert.ok(envs.length>=9,'trovate '+envs.length+' buste');
 for(const [,cls,w] of envs)assert.match(w,/^min\(\d+vw,\d+svh,\d+px\)$/,(cls||'.env')+': '+w);
});
