import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('menu laterale aperto su telefono: la pagina sotto non scorre, il menu non cambia altezza scorrendo',()=>{
 const css=read('style.css');
 assert.match(css,/body\.menu-open\{[^}]*overflow:hidden/);
 assert.match(css,/\.sidebar\{[^}]*overscroll-behavior:contain/);
});

test('catalogo dei decori: colonne e pulsanti non possono superare il riquadro',()=>{
 const css=read('studio.css');
 assert.match(css,/\.deco-grid\{[^}]*minmax\(min\(\d+px,100%\),1fr\)/);
 assert.match(css,/\.deco-item,\.deco-btn\{min-width:0\}/);
 assert.match(css,/\.deco-add select\{[^}]*max-width:100%/);
});
