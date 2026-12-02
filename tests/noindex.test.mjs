import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('solo la home pubblica è indicizzabile: inviti, studio e API hanno noindex; robots.txt esiste',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-robots-'));
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  for(const p of ['/','/home'])assert.equal((await fetch(base+p)).headers.get('x-robots-tag'),null,p);
  for(const p of ['/i/qualcosa','/editor','/settings','/admin','/api/status','/preview'])assert.equal((await fetch(base+p)).headers.get('x-robots-tag'),'noindex, nofollow',p);
  const r=await fetch(base+'/robots.txt');assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/text\/plain/);
  const t=await r.text();assert.match(t,/User-agent: \*/);assert.match(t,/Disallow: \/api\//);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
