import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');

test('i bordi verticali non si stirano: due copie consecutive con le proporzioni originali', ()=>{
 const d=makeInvitation('salvia-oro');
 const html=renderAtelier(d);
 assert.match(html,/<div class="vborder l"[^>]*><img src="[^"]+border\.webp" alt=""><img src="[^"]+border\.webp" alt=""><\/div>/);
 assert.doesNotMatch(css,/\.vborder img\{height:100%/,'altezza forzata = immagine stirata');
 assert.match(css,/\.atelier \.vborder img\{[^}]*object-fit:contain/);
});
