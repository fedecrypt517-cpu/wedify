import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const fn=n=>app.slice(app.indexOf(n),app.indexOf('\n}\n',app.indexOf(n)));

test('ogni pagina ha il tasto per tornare alla home (tranne la home stessa)',()=>{
 assert.match(app,/const HOME_BTN='<button class="home-btn" data-nav="\/" aria-label="Torna alla home">/);
 assert.match(fn('function shell('),/\$\{p==='studio'\?'':HOME_BTN\}/);
 assert.match(fn('function authPage('),/\$\{HOME_BTN\}/);
 assert.match(app,/class="fatal-error">\$\{HOME_BTN\}/);
 assert.match(css,/\.home-btn\{/);
});
