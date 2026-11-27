import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('la home mostra il logo Wedify ufficiale in grande (sfumato: illeggibile a misura di intestazione)',()=>{
 assert.ok(statSync(new URL('../src/web/assets/wedify-logo.webp',import.meta.url)).size<120000);
 const home=app.slice(app.indexOf('async function homePage('),app.indexOf('async function createPage('));
 assert.match(home,/<img class="home-logo" src="\/assets\/wedify-logo\.webp" alt="Wedify"/);
 assert.match(readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8'),/\.home-logo\{[^}]*width:min\(/);
});
