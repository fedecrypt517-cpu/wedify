import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const fn=n=>app.slice(app.indexOf(n),app.indexOf('\n}\n',app.indexOf(n)));

test('ogni pagina ha il tasto per tornare alla home (tranne la home stessa)',()=>{
 assert.match(app,/const HOME_BTN='<button class="home-btn" data-nav="\/home" aria-label="Torna alla home">/);
 assert.match(fn('function shell('),/\$\{p==='home'\|\|g&&p==='studio'\?'':homeBtn\}/);
 assert.match(fn('function authPage('),/\$\{HOME_BTN\}/);
 assert.match(app,/class="fatal-error">\$\{HOME_BTN\}/);
 assert.match(css,/\.home-btn\{/);
});

test('chi ha fatto l\'accesso torna alla home pubblica (/home) restando collegato',async()=>{
 assert.match(app,/home:'\/home'/);
 assert.match(fn('async function route('),/currentPage\(\)==='home'\)return await homePage\(true\)/);
 // home pubblica: chi è collegato vede "Il mio studio" al posto di Accedi / Crea account
 assert.match(fn('async function homePage('),/state\.signedIn=signedIn&&!!\(state\.me=await api\('\/api\/me'\)\.catch\(\(\)=>null\)\)/);
 assert.match(fn('function shell('),/state\.signedIn\?`<button class="primary-button" data-nav="\/">Il mio studio<\/button>`/);
 // tasto Home: anche nella Panoramica, porta alla home pubblica
 assert.match(fn('function shell('),/p==='home'\|\|g&&p==='studio'\?'':homeBtn/);
 const {createServer}=await import('../src/server/api.mjs');assert.ok(createServer);
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/'\/admin','\/home'(,'\/termini')?(,'\/privacy')?(,'\/prezzi')?\]\.includes\(pathname\)/);
});
