import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const asset=f=>new URL('../src/web/assets/'+f,import.meta.url);

test('il marchio W scontornato sostituisce la W in alto a sinistra in ogni pagina',()=>{
 assert.ok(statSync(asset('wedify-mark.webp')).size<60000);
 assert.doesNotMatch(app,/class="brand-glyph"/);
 assert.equal(app.match(/<img class="brand-mark" src="\/assets\/wedify-mark\.webp" alt=""/g).length,2);
 assert.match(css,/\.brand-mark\{[^}]*height:/);
});
