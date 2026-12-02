import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,mkdir} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {TABLES,backup,restore} from '../scripts/backup.mjs';

const ok=(body,type='application/json')=>new Response(typeof body==='string'||body instanceof Uint8Array?body:JSON.stringify(body),{status:200,headers:{'content-type':type}});
test('il backup salva tutte le tabelle (a pagine) e i file media, con la chiave server solo in apikey',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-bk-'));const calls=[];
 const fetch=async(url,o={})=>{calls.push({url,o});
  if(url.includes('/rest/v1/projects')&&url.includes('offset=0'))return ok(Array.from({length:1000},(_,i)=>({id:i})));
  if(url.includes('/rest/v1/projects'))return ok([{id:1000}]);
  if(url.includes('/rest/v1/'))return ok([]);
  if(url.endsWith('/object/list/media')){const b=JSON.parse(o.body);return ok(b.prefix===''?[{name:'u1',id:null}]:[{name:'a.webp',id:'x'}])}
  if(url.endsWith('/object/media/u1/a.webp'))return ok(new Uint8Array([1,2,3]),'image/webp');
  return new Response('{}',{status:500})};
 try{
  const r=await backup({url:'https://db.example',key:'sb_secret_x',fetch,out:dir});
  assert.equal(r.rows.projects,1001);assert.equal(r.files,1);
  assert.equal(JSON.parse(await readFile(join(dir,'tables/projects.json'),'utf8')).length,1001);
  assert.deepEqual([...await readFile(join(dir,'media/u1/a.webp'))],[1,2,3]);
  for(const t of TABLES)assert.ok(calls.some(c=>c.url.includes(`/rest/v1/${t}?`)),t);
  for(const c of calls){assert.equal(c.o.headers.apikey,'sb_secret_x');assert.equal(c.o.headers.authorization,undefined)}
  assert.ok(!TABLES.includes('rate_limits'),'i contatori temporanei non servono');
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('il ripristino reinserisce senza cancellare (upsert), nell\'ordine delle dipendenze, e ricarica i file',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-rs-'));const calls=[];
 await mkdir(join(dir,'tables'),{recursive:true});await mkdir(join(dir,'media/u1'),{recursive:true});
 for(const t of TABLES)await writeFile(join(dir,'tables',t+'.json'),JSON.stringify(t==='projects'||t==='rsvp_responses'?[{id:1}]:[]));
 await writeFile(join(dir,'media/u1/a.webp'),Buffer.from([1,2,3]));
 const fetch=async(url,o={})=>{calls.push({url,o});return new Response(null,{status:201})};
 try{
  await restore({url:'https://db.example',key:'k',fetch,from:dir});
  const posts=calls.filter(c=>c.url.includes('/rest/v1/'));
  assert.deepEqual(posts.map(c=>c.url.split('/rest/v1/')[1]),['projects','rsvp_responses']);
  for(const c of posts){assert.equal(c.o.method,'POST');assert.match(c.o.headers.prefer,/resolution=merge-duplicates/)}
  assert.ok(!calls.some(c=>c.o.method==='DELETE'));
  const up=calls.find(c=>c.url.endsWith('/storage/v1/object/media/u1/a.webp'));assert.equal(up.o.headers['x-upsert'],'true');
 }finally{await rm(dir,{recursive:true,force:true})}
});
