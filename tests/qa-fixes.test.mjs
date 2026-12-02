import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8'),css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');

test('controllo qualità: logo con nome accessibile, icona Panoramica, modulo link senza sbordare',()=>{
 assert.equal((app.match(/class="(?:auth-)?brand[^"]*"[^>]*aria-label="Wedify · home"/g)||[]).length,3);
 assert.match(app,/const d=\{home:'⌂',studio:'⌂',/);
 assert.match(css,/\.guest-link-form\{display:grid;grid-template-columns:minmax\(0,1fr\) 100px;/);
 assert.match(css,/\.guest-link-form \.primary-button\{grid-column:1\/-1\}/);
});
