import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/web/'+p,import.meta.url),'utf8');
const app=read('app.js'),css=read('style.css'),studio=read('studio.css');
const fn=(name)=>{const a=app.indexOf(name);return app.slice(a,app.indexOf('\n}',a))};

test('barra principale più bassa (68px) fuori dalla home, che resta com’è',()=>{
 assert.match(css,/\.layout:not\(\.guest\)\{--topbar-h:68px\}/);
 assert.match(css,/\.layout:not\(\.guest\) \.topbar\{height:var\(--topbar-h\)/);
 assert.match(css,/\.layout:not\(\.guest\) \.topnav \.nav-link\{[^}]*height:var\(--topbar-h\)/);
 assert.doesNotMatch(studio,/top:88px|top:160px|100vh - 160px/,'editor agganciato all’altezza della barra');
});

test('la barra del progetto c’è solo nell’editor: niente nella pagina Link',()=>{
 assert.doesNotMatch(fn('async function guestsPage'),/projectBar/);
 assert.match(fn('async function guestsPage'),/query\(\)\.get\('id'\)\|\|state\.current\?\.id\|\|state\.projects\[0\]\?\.id/);
 assert.match(app,/function projectBar\(doc\)\{/);
});

test('nell’editor il nome del progetto è il selettore del progetto da modificare',()=>{
 const bar=fn('function projectBar');
 assert.match(bar,/<details class="pb-switch">/);
 assert.match(bar,/data-switch-project="\$\{x\.id\}"/);
 assert.match(bar,/aria-current="\$\{x\.id===p\.id\?'true':'false'\}"/);
 assert.match(app,/button\[data-switch-project\]/);
 assert.match(app,/if\(el\.dataset\.switchProject\)\{[^\n]*flushSave\(\)[^\n]*navigate\(`\/editor\?id=\$\{el\.dataset\.switchProject\}`\)/);
});
