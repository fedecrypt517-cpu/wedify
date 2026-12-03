// Isolamento tra account: B (e un estraneo senza sessione) non tocca nulla dei progetti di A, su nessuna API privata.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

async function fixture(){
 const dir=await mkdtemp(join(tmpdir(),'wedify-iso-'));
 const server=await createServer({dataPath:join(dir,'store.json'),root:process.cwd(),demo:false,
  authProvider:{verifyRequest:async req=>{const id=req.headers['x-test-user'];if(!id)throw Object.assign(new Error('Accesso richiesto'),{status:401});return {id}}}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=(user,method,path,body)=>fetch(base+path,{method,headers:{...(user?{'x-test-user':user}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 return {call,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{force:true,recursive:true})}};
}

test('account B e visitatore anonimo non leggono, modificano, pubblicano o esportano i dati di A',async()=>{
 const {call,close}=await fixture();
 try{
  const p=await (await call('alice','POST','/api/projects',{templateId:'modern-classic'})).json();
  const link=await call('alice','POST',`/api/projects/${p.id}/guest-links`,{label:'Famiglia Rossi',maxGuests:3});assert.equal(link.status,201);
  const linkId=(await (await call('alice','GET',`/api/projects/${p.id}/guest-links`)).json()).links[0].id;
  const P=`/api/projects/${p.id}`;
  const attempts=[['GET',P],['PUT',P,{document:p.document,revision:p.revision}],['DELETE',P],['POST',P+'/duplicate'],['POST',P+'/publish'],
   ['GET',P+'/guest-links'],['POST',P+'/guest-links',{label:'Intruso',maxGuests:2}],['DELETE',P+'/guest-links/'+linkId],
   ['GET',P+'/rsvp'],['GET',P+'/rsvp.csv'],['GET',P+'/organizer'],['PUT',P+'/organizer',{data:{},revision:0}]];
  for(const [m,path,body] of attempts){
   const b=await call('bob',m,path,body);assert.ok([403,404].includes(b.status),`bob ${m} ${path}: ${b.status}`);
   const anon=await call(null,m,path,body);assert.equal(anon.status,401,`anonimo ${m} ${path}`);
  }
  // L'esportazione GDPR di B contiene solo i suoi progetti.
  const exp=await (await call('bob','GET','/api/account/export')).json();assert.equal(exp.projects.length,0);
  assert.equal((await (await call('bob','GET','/api/projects')).json()).projects.length,0);
  // Area admin chiusa a chi non è amministratore.
  for(const [m,path,body] of [['GET','/api/admin/site'],['PUT','/api/admin/settings',{}],['POST','/api/admin/templates',{}]])assert.equal((await call('bob',m,path,body)).status,403,path);
  // Dopo tutti i tentativi i dati di A sono intatti.
  const still=await call('alice','GET',P);assert.equal(still.status,200);
  assert.equal((await (await call('alice','GET',P+'/guest-links')).json()).links.length,1);
 }finally{await close()}
});
