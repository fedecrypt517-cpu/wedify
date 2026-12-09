import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {DRAFTS,TEMPLATES} from '../src/domain/catalog.mjs';

// Bozze (richiesta utente 09/12/2026): i template in lavorazione si vedono solo in progettazione, non sul sito pubblico.
const run=async(opts,fn)=>{const dir=await mkdtemp(join(tmpdir(),'wedify-drafts-'));const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd(),...opts});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await fn(`http://127.0.0.1:${server.address().port}`)}finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};

test('Fiaba e Océan sono bozze',()=>{assert.deepEqual([...DRAFTS].sort(),['castello-lago','ocean']);for(const id of DRAFTS)assert.ok(TEMPLATES.some(t=>t.id===id))});

test('pubblico (predefinito): bozze assenti dal catalogo e non apribili per indirizzo',()=>run({},async base=>{
 const ids=(await (await fetch(base+'/api/catalog')).json()).templates.map(t=>t.id);
 for(const id of DRAFTS)assert.ok(!ids.includes(id),id);assert.equal(ids.length,TEMPLATES.length-DRAFTS.size);
 for(const id of DRAFTS)assert.notEqual((await (await fetch(base+'/api/demo-document?template='+id)).json()).document.templateId,id);
}));

test('progettazione: bozze visibili e apribili',()=>run({drafts:true},async base=>{
 const ids=(await (await fetch(base+'/api/catalog')).json()).templates.map(t=>t.id);
 for(const id of DRAFTS)assert.ok(ids.includes(id),id);
 assert.equal((await (await fetch(base+'/api/demo-document?template=ocean')).json()).document.templateId,'ocean');
}));

test('Vercel: bozze solo nelle anteprime, mai in produzione; in locale sempre',()=>{
 assert.match(readFileSync('api/index.mjs','utf8'),/drafts:process\.env\.VERCEL_ENV==='preview'/);
 assert.match(readFileSync('src/server/index.mjs','utf8'),/drafts:true/);
});
