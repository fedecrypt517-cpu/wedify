import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {protect,ENGINE} from '../scripts/protect.mjs';

const exportsOf=code=>[...code.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+as\s+/).pop())).sort();
test('motore offuscato online: stessi export, nomi interni e testi non più leggibili',async()=>{
 const src=await readFile('src/web/atelier.js'),out=(await protect('src/web/atelier.js',src)).toString();
 assert.ok(['invite-runtime','app','organizer','organizer-calc'].every(f=>ENGINE.test(`src/web/${f}.js`))&&!ENGINE.test('src/web/seal3d.js'));
 assert.deepEqual(exportsOf(out),['APPEAR_ORDERS','CLOCK_SEPS','DESIGN_W','FULL_SCENES','JOURNEY_STOPS','atelierAssets','columnZoom','journeyY','monoHtml','mountAtelier','renderAtelier','sceneSrc','shapeOf']);
 assert.match(out,/parseInt\(/,'tabella dei testi ruotata');
 assert.ok(!/function\s+renderAtelier/.test(out),'nomi interni accorciati');
});

test('secondo livello: col dominio del sito impostato, il codice si spegne su ogni altro dominio',async()=>{
 const before=process.env.LOCK_HOSTS;process.env.LOCK_HOSTS='wedify.example';
 const src=await readFile('src/web/invite-runtime.js');
 try{const locked=(await protect('src/web/invite-runtime.js',src)).toString();delete process.env.LOCK_HOSTS;const open=(await protect('src/web/invite-runtime.js',src)).toString();
  assert.ok(locked.length>open.length+300,'controllo del dominio aggiunto');assert.ok(!locked.includes('wedify.example'),'il dominio non compare in chiaro')}
 finally{if(before===undefined)delete process.env.LOCK_HOSTS;else process.env.LOCK_HOSTS=before}
});

test('copia protetta col dominio impostato: il server la importa senza errori (moduli condivisi senza blocco)',async()=>{
 const {mkdtemp,writeFile,mkdir,rm,readdir}=await import('node:fs/promises');const {join}=await import('node:path');const {tmpdir}=await import('node:os');const {pathToFileURL}=await import('node:url');
 const {readFileSync}=await import('node:fs');
 const server=readFileSync('src/server/api.mjs','utf8')+readFileSync('src/domain/catalog.mjs','utf8');
 const shared=[...new Set([...server.matchAll(/from '\.\.\/web\/([a-z-]+\.js)'/g)].map(m=>m[1]))];
 const dir=await mkdtemp(join(tmpdir(),'wedify-prot-'));const before=process.env.LOCK_HOSTS;process.env.LOCK_HOSTS='wedify.example';
 try{
  for(const f of (await readdir('src/web')).filter(f=>f.endsWith('.js')))await writeFile(join(dir,f),await protect(`src/web/${f}`,await readFile(`src/web/${f}`)));
  for(const f of shared)await import(pathToFileURL(join(dir,f)).href);
 }finally{if(before===undefined)delete process.env.LOCK_HOSTS;else process.env.LOCK_HOSTS=before;await rm(dir,{recursive:true,force:true})}
});
