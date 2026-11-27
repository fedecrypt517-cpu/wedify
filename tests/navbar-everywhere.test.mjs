import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),style=read('style.css'),studio=read('studio.css');
const shell=app.slice(app.indexOf('function shell('),app.indexOf('\n}\n',app.indexOf('function shell(')));

test('la navbar della landing (menu Collezioni/Servizi/Chi siamo/Contatti) c\'è anche nell\'editor',()=>{
 assert.match(shell,/\$\{g\?`<nav class="guest-nav"/);
});

test('navbar uguale su tutte le pagine: stessa altezza, logo grande, voci in serif, tasti a pillola',()=>{
 assert.match(style,/:root\{[^}]*--topbar-h:86px/);
 assert.match(style,/\.topbar\{height:var\(--topbar-h\)/);
 assert.match(style,/\.top-brand \.brand-mark\{height:62px\}/);
 assert.match(style,/\.top-brand strong\{font:500 31px var\(--font-serif\);letter-spacing:5px/);
 assert.match(style,/\.topnav \.nav-link\{[^}]*font:500 17px var\(--font-serif\)/);
 assert.match(style,/\.home-btn\{[^}]*height:46px[^}]*border:1px solid #aba386[^}]*font:500 18px var\(--font-serif\)/);
 assert.match(studio,/\.editor-bar\{position:sticky;top:var\(--topbar-h\)/);
 assert.match(studio,/\.editor-shell\{display:flex;flex-direction:column;min-height:calc\(100vh - var\(--topbar-h\)\)\}/);
});
