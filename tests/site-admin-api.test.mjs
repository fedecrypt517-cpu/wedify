import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {MEDIA_ERROR} from '../src/domain/site-catalog.mjs';

async function boot(){
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(mkdtempSync(join(tmpdir(),'wedify-adm-')),'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(who,method,path,body)=>{const r=await fetch(base+path,{method,headers:{'x-demo-actor':who,...(body!==undefined?{'content-type':'application/json'}:{})},body:body!==undefined?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch{}return {status:r.status,body:j}};
 const project=async(who,templateId='salvia-oro')=>(await call(who,'POST','/api/projects',{templateId})).body;
 return {server,call,project};
}
const META={name:'Mio tema',description:'Prova',collection:"Buste d'autore"};

test('ogni API admin rifiuta chi non è amministratore (403)', async()=>{
 const {server,call}=await boot();
 try{
  for(const [m,p,b] of [['GET','/api/admin/site'],['PUT','/api/admin/settings',{bestseller:'salvia-oro'}],['POST','/api/admin/templates',{...META,projectId:'x'}],['PUT','/api/admin/templates/rosa-avorio',{name:'x'}],['DELETE','/api/admin/templates/rosa-avorio'],['POST','/api/admin/templates/rosa-avorio/edit',{}]])
   assert.equal((await call('couple-demo',m,p,b)).status,403,`${m} ${p}`);
  assert.equal((await call('couple-demo','GET','/api/me')).body.isAdmin,false);
  assert.equal((await call('studio-demo','GET','/api/me')).body.isAdmin,true);
 }finally{server.close()}
});

test('impostazioni: nascosti, Bestseller unico, video; video nascosto rifiutato', async()=>{
 const {server,call}=await boot();
 try{
  assert.equal((await call('studio-demo','PUT','/api/admin/settings',{hidden:['limoni-toscana'],bestseller:'salvia-oro'})).status,200);
  const c=(await call('couple-demo','GET','/api/catalog')).body;
  assert.ok(!c.templates.some(t=>t.id==='limoni-toscana'));
  assert.deepEqual(c.templates.filter(t=>t.bestseller).map(t=>t.id),['salvia-oro']);
  assert.equal(c.homeVideo,'rosa-avorio');
  assert.equal((await call('studio-demo','PUT','/api/admin/settings',{homeVideo:'limoni-toscana'})).status,400);
  assert.equal((await call('studio-demo','PUT','/api/admin/settings',{homeVideo:'salvia-oro'})).status,200);
  assert.equal((await call('couple-demo','GET','/api/catalog')).body.homeVideo,'salvia-oro');
  assert.equal((await call('studio-demo','GET','/api/admin/site')).body.templates.find(t=>t.id==='limoni-toscana').hidden,true);
 }finally{server.close()}
});

test('salva come template, usato dagli sposi, progetti esistenti invariati dopo l\'eliminazione', async()=>{
 const {server,call,project}=await boot();
 try{
  const src=await project('studio-demo','salvia-oro');
  const created=await call('studio-demo','POST','/api/admin/templates',{...META,projectId:src.id});
  assert.equal(created.status,201);const id=created.body.id;assert.match(id,/^mio-tema/);
  assert.equal((await call('studio-demo','POST',`/api/admin/templates/${id}/approve`,{})).status,200,'nasce bozza: va approvato');
  const c=(await call('couple-demo','GET','/api/catalog')).body.templates.find(t=>t.id===id);
  assert.equal(c.origin,'db');assert.ok(c.design);
  const p=await project('couple-demo',id);
  assert.equal(p.document.templateId,'salvia-oro');assert.equal('adminTemplateId' in p.document,false);
  assert.deepEqual(p.document.design.palette,src.document.design.palette);
  assert.equal((await call('studio-demo','PUT','/api/admin/settings',{bestseller:id})).status,200);
  assert.equal((await call('studio-demo','DELETE',`/api/admin/templates/${id}`)).status,200);
  const again=(await call('couple-demo','GET',`/api/projects/${p.id}`)).body;
  assert.deepEqual(again.document.design,p.document.design,'progetto esistente invariato');
  const cat=(await call('couple-demo','GET','/api/catalog')).body;
  assert.ok(!cat.templates.some(t=>t.id===id));
  assert.deepEqual(cat.templates.filter(t=>t.bestseller).map(t=>t.id),['rosa-avorio'],'Bestseller eliminato: torna il default');
  assert.equal((await call('couple-demo','POST','/api/projects',{templateId:'salvia-oro'})).status,201,'bozza ospite nata dal template eliminato');
 }finally{server.close()}
});

test('template con foto caricate rifiutato', async()=>{
 const {server,call,project}=await boot();
 try{
  const src=await project('studio-demo');src.document.venue.images=['/media/11111111-2222-3333-4444-555555555555/'+'a'.repeat(36)+'.jpg'];
  const saved=await call('studio-demo','PUT',`/api/projects/${src.id}`,{document:src.document,revision:src.revision});
  assert.equal(saved.status,200);
  const r=await call('studio-demo','POST','/api/admin/templates',{...META,projectId:src.id});
  assert.equal(r.status,400);assert.match(r.body.error,new RegExp(MEDIA_ERROR));
  assert.equal((await call('studio-demo','GET','/api/admin/site')).body.templates.filter(t=>t.origin==='db').length,0);
 }finally{server.close()}
});

test('modifica di un template di codice e ripristino dell\'originale', async()=>{
 const {server,call}=await boot();
 try{
  const ed=await call('studio-demo','POST','/api/admin/templates/rosa-avorio/edit',{});
  assert.equal(ed.status,201);
  const proj=(await call('studio-demo','GET',`/api/projects/${ed.body.projectId}`)).body;
  assert.equal(proj.document.adminTemplateId,'rosa-avorio');
  proj.document.design.palette.accent='#123456';
  await call('studio-demo','PUT',`/api/projects/${proj.id}`,{document:proj.document,revision:proj.revision});
  assert.equal((await call('studio-demo','PUT','/api/admin/templates/rosa-avorio',{projectId:proj.id})).status,200);
  let t=(await call('couple-demo','GET','/api/catalog')).body.templates.find(x=>x.id==='rosa-avorio');
  assert.equal(t.modified,true);assert.equal(t.design.palette.accent,'#123456');
  const p=(await call('couple-demo','POST','/api/projects',{templateId:'rosa-avorio'})).body;
  assert.equal(p.document.templateId,'rosa-avorio');assert.equal(p.document.design.palette.accent,'#123456');
  assert.equal((await call('studio-demo','DELETE','/api/admin/templates/rosa-avorio')).status,200);
  t=(await call('couple-demo','GET','/api/catalog')).body.templates.find(x=>x.id==='rosa-avorio');
  assert.equal(t.modified,false);
 }finally{server.close()}
});

test('un utente normale non ottiene nulla mettendo adminTemplateId nel proprio progetto', async()=>{
 const {server,call,project}=await boot();
 try{
  const p=await project('couple-demo');p.document.adminTemplateId='rosa-avorio';
  await call('couple-demo','PUT',`/api/projects/${p.id}`,{document:p.document,revision:p.revision});
  assert.equal((await call('couple-demo','PUT','/api/admin/templates/rosa-avorio',{projectId:p.id})).status,403);
  assert.equal((await call('couple-demo','GET','/api/catalog')).body.templates.find(x=>x.id==='rosa-avorio').modified,false);
 }finally{server.close()}
});

test('duplica: il progetto di partenza non è legato al template originale', async()=>{
 const {server,call}=await boot();
 try{
  const r=await call('studio-demo','POST','/api/admin/templates/rosa-avorio/edit',{duplicate:true});
  assert.equal(r.status,201);
  const p=(await call('studio-demo','GET',`/api/projects/${r.body.projectId}`)).body;
  assert.equal('adminTemplateId' in p.document,false);
  assert.equal((await call('studio-demo','GET','/api/admin/site')).body.homeVideo,'rosa-avorio');
 }finally{server.close()}
});

test('demo-document di un template eliminato: torna il default, mai un errore', async()=>{
 const {server,call,project}=await boot();
 try{
  const src=await project('studio-demo');const id=(await call('studio-demo','POST','/api/admin/templates',{...META,projectId:src.id})).body.id;
  await call('studio-demo','DELETE',`/api/admin/templates/${id}`);
  const r=await call('couple-demo','GET',`/api/demo-document?template=${id}`);
  assert.equal(r.status,200);assert.equal(r.body.document.templateId,'rosa-avorio');
 }finally{server.close()}
});

test('Supabase giù: il catalogo usa i default senza memorizzarli, le API admin rispondono 503', async()=>{
 let fail=true;
 const {createStore}=await import('../src/server/store.mjs');
 const real=await createStore(join(mkdtempSync(join(tmpdir(),'wedify-503-')),'db.json'),{seed:true});
 const flaky={...real,siteData:async()=>fail?null:{rows:[],settings:{hidden:['limoni-toscana']}}};
 const server=await createServer({demo:true,root:process.cwd(),storeFactory:async()=>flaky});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const c1=await (await fetch(base+'/api/catalog')).json();assert.equal(c1.templates.length,19);
  assert.equal((await fetch(base+'/api/admin/site',{headers:{'x-demo-actor':'studio-demo'}})).status,503);
  fail=false;
  const c2=await (await fetch(base+'/api/catalog')).json();
  assert.ok(!c2.templates.some(t=>t.id==='limoni-toscana'),'il guasto non è rimasto in cache');
 }finally{server.close()}
});
