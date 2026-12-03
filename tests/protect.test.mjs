import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {protect,ENGINE} from '../scripts/protect.mjs';

const exportsOf=code=>[...code.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+as\s+/).pop())).sort();
test('motore offuscato online: stessi export, nomi interni e testi non più leggibili',async()=>{
 const src=await readFile('src/web/atelier.js'),out=(await protect('src/web/atelier.js',src)).toString();
 assert.ok(['invite-runtime','app','organizer','organizer-calc'].every(f=>ENGINE.test(`src/web/${f}.js`))&&!ENGINE.test('src/web/seal3d.js'));
 assert.deepEqual(exportsOf(out),['APPEAR_ORDERS','CLOCK_SEPS','DESIGN_W','atelierAssets','columnZoom','monoHtml','mountAtelier','renderAtelier']);
 assert.match(out,/parseInt\(/,'tabella dei testi ruotata');
 assert.ok(!/function\s+renderAtelier/.test(out),'nomi interni accorciati');
});

test('secondo livello: col dominio del sito impostato, il codice si spegne su ogni altro dominio',async()=>{
 const before=process.env.APP_ORIGIN;process.env.APP_ORIGIN='https://wedify.example';
 const src=await readFile('src/web/invite-runtime.js');
 try{const locked=(await protect('src/web/invite-runtime.js',src)).toString();delete process.env.APP_ORIGIN;const open=(await protect('src/web/invite-runtime.js',src)).toString();
  assert.ok(locked.length>open.length+300,'controllo del dominio aggiunto');assert.ok(!locked.includes('wedify.example'),'il dominio non compare in chiaro')}
 finally{if(before===undefined)delete process.env.APP_ORIGIN;else process.env.APP_ORIGIN=before}
});
