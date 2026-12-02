import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import http from 'node:http';
import {createServer} from '../src/server/api.mjs';
import {createStore} from '../src/server/store.mjs';

test('su Vercel il vecchio indirizzo rimanda (308) a APP_ORIGIN mantenendo percorso e query',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-host-'));
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:'https://nuovo.example',trustProxy:true,storeFactory:async()=>createStore(join(dir,'db.json'))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
 const get=(path,host)=>new Promise((ok,ko)=>http.get({host:'127.0.0.1',port,path,headers:{host}},r=>{r.resume();ok(r)}).on('error',ko));
 try{
  const r=await get('/i/anna-marco?guest=abc','vecchio.example');
  assert.equal(r.statusCode,308);assert.equal(r.headers.location,'https://nuovo.example/i/anna-marco?guest=abc');
  assert.equal((await get('/robots.txt','nuovo.example')).statusCode,200);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
