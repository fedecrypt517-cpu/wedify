import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {protect,ENGINE} from '../scripts/protect.mjs';

const exportsOf=code=>[...code.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+as\s+/).pop())).sort();
test('motore offuscato online: stessi export, nomi interni e testi non più leggibili',async()=>{
 const src=await readFile('src/web/atelier.js'),out=(await protect('src/web/atelier.js',src)).toString();
 const plain=(await protect('src/web/app.js',await readFile('src/web/app.js'))).toString();
 assert.ok(ENGINE.test('src/web/invite-runtime.js')&&!ENGINE.test('src/web/app.js'));
 assert.deepEqual(exportsOf(out),['APPEAR_ORDERS','CLOCK_SEPS','DESIGN_W','atelierAssets','columnZoom','monoHtml','mountAtelier','renderAtelier']);
 assert.match(out,/parseInt\(/,'tabella dei testi ruotata');
 assert.ok(!/function\s+renderAtelier/.test(out),'nomi interni accorciati');
 assert.ok(plain.length<120000&&!plain.includes('parseInt(S'),'il resto è solo minificato');
});
