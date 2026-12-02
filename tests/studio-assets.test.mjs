import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

test('editor preview is frameable only by its own origin and artwork is served',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-studio-ui-'));
 const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const preview=await fetch(base+'/preview');
  assert.equal(preview.status,200);
  assert.equal(preview.headers.get('x-frame-options'),'SAMEORIGIN');
  assert.match(preview.headers.get('content-security-policy'),/frame-ancestors 'self'/);
  const home=await fetch(base+'/');
  assert.equal(home.headers.get('x-frame-options'),'DENY');
  const art=await fetch(base+'/assets/mockup/envelope-closed.webp');
  assert.equal(art.status,200);
  assert.match(art.headers.get('content-type'),/image\/webp/);
  const css=await fetch(base+'/studio.css');
  assert.equal(css.status,200);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true});}
});
