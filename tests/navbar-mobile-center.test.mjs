import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');

test('telefono: logo al centro, tasto Home con la casa accanto al menu',()=>{
 assert.match(app,/const HOME_BTN='<button class="home-btn"[^']*<svg[^']*<path[^']*'/,'icona casa nel tasto Home');
 assert.doesNotMatch(app,/const HOME_BTN='[^']*←/);
 const m=css.match(/@media\(max-width:760px\)\{\/\* navbar telefono \*\/[^@]*/)?.[0]||'';
 assert.match(m,/\.topbar \.top-brand\{position:absolute;left:50%;transform:translateX\(-50%\)/);
 assert.match(m,/\.layout\.guest \.topbar \.home-btn\{display:inline-flex!important/);
 assert.match(m,/\.hn-brand\{position:absolute;left:50%;transform:translateX\(-50%\)/);
 assert.match(app,/class="guest-login" href="\/accedi">Accedi<\/a>/,'Accedi nel menu del telefono');
});
