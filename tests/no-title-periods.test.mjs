import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
// Richiesta 2/12: nessun punto alla fine dei titoli (h1/h2) di sito e studio.
test('i titoli non finiscono con un punto',()=>{const s=readFileSync('src/web/app.js','utf8');
 assert.doesNotMatch(s,/gold-point">\.</);assert.doesNotMatch(s,/\.(<\/em>|<\/span>)?<\/h[12]>/)});
