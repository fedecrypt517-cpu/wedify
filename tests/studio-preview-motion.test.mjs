import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');

test('nell\'anteprima dello studio i testi modificabili mantengono le loro animazioni di comparsa',()=>{
 const rule=css.match(/\.tb-editing \.atelier \[data-tb\]\{[^}]*\}/)[0];
 assert.doesNotMatch(rule,/transition\s*:/,'una transition qui cancella quella di comparsa (testi che compaiono di colpo)');
});

test('ciò che cade si vede subito: il primo gruppo nasce già dentro lo schermo',()=>{
 const at=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
 assert.match(at,/y:top\?Math\.random\(\)\*innerHeight\*\.9-40:-40/);
});
