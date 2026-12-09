import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('Riduci movimento: tutte le sezioni compaiono subito (prima: $(...).forEach non è una funzione, invito vuoto)',()=>{
 const line=js.split('\n').find(l=>l.includes('if(reduce){'));
 assert.ok(line,'ramo reduce in startScroll');
 assert.match(line,/if\(reduce\)\{\$\$\(`main section/,'serve la lista di elementi ($$), non il primo ($)');
});
