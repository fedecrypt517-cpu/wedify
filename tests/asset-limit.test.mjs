import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('grafiche /v/: tetto largo per indirizzo contro lo scaricamento in massa',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-vlim-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const hit=()=>fetch(base+'/v/zzz').then(r=>{r.body?.cancel();return r.status});
  for(let i=0;i<1500;i+=100)assert.ok((await Promise.all(Array.from({length:100},hit))).every(s=>s!==429),'uso normale mai bloccato');
  assert.equal(await hit(),429,'oltre 1500 in 10 minuti');
  assert.notEqual((await fetch(base+'/')).status,429,'il resto del sito non è toccato');
 }finally{server.close();await rm(dir,{recursive:true,force:true})}
});
