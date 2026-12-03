import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

// Safari (iPhone, iPad) riproduce e fa saltare l'audio solo se il server risponde a pezzi (Range → 206).
test('l\'audio si serve a pezzi: Safari può riprodurlo e saltare al punto scelto', async ()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-range-'));
 const server=await createServer({demo:false,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/assets/music/green-fields.mp3`;
 try{
  const full=await fetch(base);assert.equal(full.status,200);assert.equal(full.headers.get('accept-ranges'),'bytes');const size=(await full.arrayBuffer()).byteLength;
  const part=await fetch(base,{headers:{range:'bytes=0-99'}});assert.equal(part.status,206);assert.equal(part.headers.get('content-range'),`bytes 0-99/${size}`);assert.equal((await part.arrayBuffer()).byteLength,100);
  const tail=await fetch(base,{headers:{range:'bytes=-10'}});assert.equal(tail.status,206);assert.equal((await tail.arrayBuffer()).byteLength,10);
  const open=await fetch(base,{headers:{range:`bytes=${size-5}-`}});assert.equal(open.status,206);assert.equal((await open.arrayBuffer()).byteLength,5);
  const bad=await fetch(base,{headers:{range:`bytes=${size}-`}});assert.equal(bad.status,416);await bad.arrayBuffer();
 }finally{server.close()}
});
