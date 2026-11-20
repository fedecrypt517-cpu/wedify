import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {normalizeRSVP,csv} from '../src/domain/invitations.mjs';
import {createStore} from '../src/server/store.mjs';

async function fixture(options={}) {
 const dir=await mkdtemp(join(tmpdir(),'velora-audit-'));
 const server=await createServer({dataPath:join(dir,'store.json'),root:process.cwd(),demo:false,
  authProvider:{verifyRequest:async()=>({id:'audit-user'})},...options});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {base:`http://127.0.0.1:${server.address().port}`,
  close:async()=>{await new Promise(resolve=>server.close(resolve));await rm(dir,{force:true,recursive:true})}};
}

test('RSVP CSV cannot execute spreadsheet formulas from names or messages',()=>{
 const payload=csv([{name:'=HYPERLINK("https://bad.example")',email:' +1+1',attending:true,adults:1,children:0,dietary:'\t@SUM(1,2)',notes:'-2+3',updatedAt:'2026-11-20'}]);
 assert.match(payload,/"'=HYPERLINK\(""https:\/\/bad\.example""\)"/);
 assert.match(payload,/"' \+1\+1"/);
 assert.match(payload,/"'\t@SUM\(1,2\)"/);
 assert.match(payload,/"'-2\+3"/);
});

test('malformed event and RSVP documents produce validation errors, not crashes',()=>{
 const invalids=[
  d=>{d.schedule=[null]},
  d=>{delete d.rsvp},
  d=>{d.rsvp.maxGeneralGuests=0},
  d=>{d.rsvp.maxGeneralGuests=100000},
  d=>{d.couple.dateLocal='2027-13-98T99:99'},
  d=>{d.design.palette.paper='red; background-image:url(https://bad.example/track)'},
  d=>{d.rsvp.deadline='2027-02-31'},
 ];
 for(const mutate of invalids){const d=makeInvitation();mutate(d);let result;
  assert.doesNotThrow(()=>{result=validateConfig(d)});
  assert.equal(result.valid,false,JSON.stringify(d).slice(0,250));
 }
});

test('RSVP presence must be a boolean, not silently interpreted as absent',()=>{
 assert.throws(()=>normalizeRSVP({name:'Giulia',attending:'yes',adults:1,consent:true}),/partecipazione|presenza/i);
});

test('production enforces per-account project limit on create and duplicate',async()=>{
 const f=await fixture();
 try{
  const first=await fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{"templateId":"modern-classic"}'});
  assert.equal(first.status,201);const p=await first.json();
  const second=await fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{"templateId":"modern-classic"}'});
  assert.equal(second.status,402);
  const dup=await fetch(f.base+`/api/projects/${p.id}/duplicate`,{method:'POST'});
  assert.equal(dup.status,402);
 } finally{await f.close()}
});

test('project URL slug uses at least 80 unpredictable bits',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'velora-slug-'));
 try{const store=await createStore(join(dir,'db.json'));
  const p=await store.createProject('owner',makeInvitation());
  assert.match(p.slug,/-[a-f0-9]{20,}$/);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('public invitation does not leak personalized guest tokens in Referer',async()=>{
 const f=await fixture();
 try{
  const r=await fetch(f.base+'/preview');
  assert.equal(r.headers.get('referrer-policy'),'no-referrer');
  const csp=r.headers.get('content-security-policy');
  assert.ok(!csp.includes('img-src \'self\' https: http:'),'insecure HTTP imagery disallowed in production');
 }finally{await f.close()}
});

test('demo refuses externally exposed bind address',()=>{
 const result=spawnSync(process.execPath,['src/server/index.mjs'],{cwd:process.cwd(),env:{...process.env,NODE_ENV:'development',DEMO_MODE:'true',HOST:'0.0.0.0',PORT:'0'},encoding:'utf8',timeout:5000});
 assert.equal(result.status,1,`expected immediate refusal, got ${result.signal||result.status}`);
 assert.match(result.stderr,/demo.*(localhost|loopback|127\.0\.0\.1)/i);
});

test('oversized JSON returns an explicit 413 rather than aborting the connection',async()=>{
 const f=await fixture();
 try{
  const oversized='{"templateId":"'+('x'.repeat(140000))+'"}';
  const response=await fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:oversized});
  assert.equal(response.status,413);
 }finally{await f.close()}
});

test('unknown template IDs and malformed URL encoding fail as 400, not 500',async()=>{
 const f=await fixture();
 try{
  const badTemplate=await fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({templateId:'does-not-exist'})});
  assert.equal(badTemplate.status,400);
  for(const route of ['/api/public/%ZZ','/i/%ZZ','/api/public/%ZZ/rsvp']){
   const method=route.endsWith('/rsvp')?'POST':'GET';
   const res=await fetch(f.base+route,{method,headers:method==='POST'?{'content-type':'application/json'}:{},body:method==='POST'?'{}':undefined});
   assert.equal(res.status,400,route);
  }
 }finally{await f.close()}
});

test('project data and guest list stay isolated between authenticated tenants',async()=>{
 const f=await fixture({authProvider:{verifyRequest:async(req)=>({id:req.headers['x-test-user']||'alice'})}});
 try{
  const a=await fetch(f.base+'/api/projects',{method:'POST',headers:{'x-test-user':'alice','content-type':'application/json'},body:JSON.stringify({templateId:'modern-classic'})});
  assert.equal(a.status,201);const p=await a.json();
  const urls=[`/api/projects/${p.id}`,`/api/projects/${p.id}/rsvp`,`/api/projects/${p.id}/guest-links`,`/api/projects/${p.id}/rsvp.csv`];
  for(const path of urls){const r=await fetch(f.base+path,{headers:{'x-test-user':'bob'}});assert.equal(r.status,404,path)}
  const del=await fetch(f.base+`/api/projects/${p.id}`,{method:'DELETE',headers:{'x-test-user':'bob'}});assert.equal(del.status,404);
  const patch=await fetch(f.base+`/api/projects/${p.id}`,{method:'PUT',headers:{'x-test-user':'bob','content-type':'application/json'},body:JSON.stringify({document:p.document,revision:p.revision})});assert.equal(patch.status,404);
 }finally{await f.close()}
});

test('CSS colors inserted into visual editor are strict hex values',async()=>{
 const {safeCssColor}=await import('../src/web/shared.js');
 assert.equal(safeCssColor('#abcDEF','#ffffff'),'#abcDEF');
 assert.equal(safeCssColor('#123456; background-image:url(https://bad.example)','#ffffff'),'#ffffff');
 assert.equal(safeCssColor('red','#000000'),'#000000');
});

test('concurrent project creations cannot bypass the per-account quota',async()=>{
 const f=await fixture();
 try{
  const request=()=>fetch(f.base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({templateId:'modern-classic'})});
  const responses=await Promise.all([request(),request(),request()]);
  assert.deepEqual(responses.map(r=>r.status).sort((a,b)=>a-b),[201,402,402]);
 }finally{await f.close()}
});
