import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');

test('lo studio ha un solo menu: niente barra laterale propria dell\'editor',()=>{
 for(const s of ['studio-sidebar','studio-components','Libreria elementi'])assert.ok(!app.includes(s),s);
 assert.equal(app.match(/function shell\(/g).length,1);
});

test('su PC il menu sta in alto, sotto i 1200 px resta a sinistra e su telefono si apre con ☰',()=>{
 assert.match(app,/class="topnav"/);
 assert.match(app,/data-menu-toggle[^>]*aria-expanded/);
 assert.match(css,/@media\(min-width:1200px\)\{[^@]*\.sidebar\{display:none/);
 assert.match(css,/body\.menu-open \.sidebar/);
});
