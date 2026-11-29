import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');

test('menu laterale premium: testata chiara con account e piano, icone a linea, tasto Esci in fondo', ()=>{
 assert.match(app,/<div class="side-head">/);
 assert.match(app,/function sideItem\(page,label/);
 assert.match(app,/class="side-icon"/);
 assert.match(app,/<button class="side-logout" data-logout>/);
 assert.match(app,/class="side-close" data-menu-toggle/);
 assert.match(css,/\.side-item\.active::before\{/);
 assert.match(css,/\.side-logout\{/);
 assert.match(app,/navItem\(k,l\)/,'la barra in alto da computer resta invariata');
});

test('la testata del menu non si comprime e il piano ha la maiuscola', ()=>{
 assert.match(css,/\.sidebar>:not\(\.side-bottom\)\{flex:none\}/);
 assert.match(app,/const cap=s=>s\.charAt\(0\)\.toUpperCase\(\)\+s\.slice\(1\)/);
});
