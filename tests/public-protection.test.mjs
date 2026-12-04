import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

const J={'content-type':'application/json'};
async function published(rateLimit){
 const dir=await mkdtemp(join(tmpdir(),'wedify-pub-'));
 const server=await createServer({dataPath:join(dir,'db.json'),root:process.cwd(),demo:true,...(rateLimit?{rateLimit}:{})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const p=await (await fetch(base+'/api/projects',{method:'POST',headers:J,body:JSON.stringify({templateId:'modern-classic'})})).json();
 await fetch(base+`/api/projects/${p.id}/activate-demo`,{method:'POST',headers:J,body:JSON.stringify({plan:'premium'})});
 assert.equal((await fetch(base+`/api/projects/${p.id}/publish`,{method:'POST'})).status,200);
 return {base,p,close:async()=>{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};
}
const rsvp=(extra={})=>({name:'Mario Rossi',email:'',attending:true,adults:1,children:0,side:'sposo',people:[{name:'Mario Rossi',child:false}],dietary:'',notes:'',consent:true,...extra});

test('link generale: chi conosce il nome di un invitato non può sovrascriverne la risposta; la chiave di modifica sì',async()=>{
 const f=await published();
 try{
  const send=b=>fetch(f.base+`/api/public/${f.p.slug}/rsvp`,{method:'POST',headers:J,body:JSON.stringify(b)}).then(async r=>({status:r.status,body:await r.json()}));
  const first=await send(rsvp());assert.equal(first.status,200);assert.match(first.body.editKey,/^[A-Za-z0-9_-]{24,}$/);
  assert.equal((await send(rsvp({attending:false,adults:0,people:[{name:'Mario Rossi'}]}))).status,200);
  let list=(await (await fetch(f.base+`/api/projects/${f.p.id}/rsvp`)).json()).responses;
  assert.equal(list.length,2);assert.ok(list.some(r=>r.attending&&r.name==='Mario Rossi'),'la risposta originale resta intatta');
  assert.equal((await send(rsvp({editKey:first.body.editKey,adults:2,people:[{name:'Mario Rossi'},{name:'Anna Bianchi'}]}))).status,200);
  list=(await (await fetch(f.base+`/api/projects/${f.p.id}/rsvp`)).json()).responses;
  assert.equal(list.length,2);assert.ok(list.some(r=>r.adults===2),'con la propria chiave l’invitato aggiorna la sua risposta');
  assert.ok(list.every(r=>!('edit' in r)&&!('editKey' in r)),'la chiave non viene mostrata agli sposi');
  assert.equal((await send(rsvp({editKey:'corta'}))).status,400);
 }finally{await f.close()}
});

test('limiti pubblici: lettura dell’invito per indirizzo e conferme per invito, oltre al limite per indirizzo',async()=>{
 const seen=[];let block='';
 const f=await published(async(key,max)=>{seen.push([key,max]);return !key.startsWith(block||'\0')});
 try{
  assert.equal((await fetch(f.base+`/api/public/${f.p.slug}`)).status,200);
  await fetch(f.base+`/api/public/${f.p.slug}/rsvp`,{method:'POST',headers:J,body:JSON.stringify(rsvp())});
  assert.ok(seen.some(([k])=>k.startsWith('pub:')),'lettura pubblica limitata per indirizzo');
  assert.ok(seen.some(([k,m])=>k===`rsvp-slug:${f.p.slug}`&&m>=200),'tetto di conferme per invito');
  block='pub:';const r=await fetch(f.base+`/api/public/${f.p.slug}`);assert.equal(r.status,429);
  block='rsvp-slug:';const s=await fetch(f.base+`/api/public/${f.p.slug}/rsvp`,{method:'POST',headers:J,body:JSON.stringify(rsvp())});assert.equal(s.status,429);
 }finally{await f.close()}
});

test('l’export dei dati include l’Organizer di ogni matrimonio',async()=>{
 const f=await published();
 try{
  const o=await (await fetch(f.base+`/api/projects/${f.p.id}/organizer`)).json();
  o.data.notes='prova export';assert.equal((await fetch(f.base+`/api/projects/${f.p.id}/organizer`,{method:'PUT',headers:J,body:JSON.stringify({data:o.data,revision:o.revision})})).status,200);
  const ex=await (await fetch(f.base+'/api/account/export')).json();
  assert.equal(ex.projects.find(p=>p.id===f.p.id).organizer.data.notes,'prova export');
 }finally{await f.close()}
});

test('database: identità generale dalla chiave di modifica e partecipanti con soli campi ammessi',async()=>{
 const sql=await readFile(new URL('../supabase/migrations/20261203000010_rsvp_protection.sql',import.meta.url),'utf8');
 assert.match(sql,/'general:'\s*\|\|\s*v_edit/);assert.match(sql,/\^\[a-f0-9\]\{64\}\$/);
 assert.match(sql,/- 'name' - 'child'/);assert.match(sql,/not v_attending and jsonb_array_length\(v_people\) > 1/);
 const js=await readFile(new URL('../src/web/invite-runtime.js',import.meta.url),'utf8');
 assert.match(js,/localStorage/);assert.match(js,/editKey/);
});

test('il foglio strappato non copre sigillo RSVP, modulo e indirizzo',async()=>{
 const css=await readFile(new URL('../src/web/atelier.css',import.meta.url),'utf8');
 assert.match(css,/\.atelier main section>:is\(\.rsvp-seal,\.tap,\.rsvp-form-wrap,\.address\)\{position:relative;z-index:4\}/);
});
test('ricetta pubblica: niente dati interni del progetto, invito completo (04/12/2026)',async()=>{
 const f=await published();
 try{
  const j=await (await fetch(f.base+`/api/public/${f.p.slug}`)).json();
  for(const k of ['projectId','expiresAt','adminTemplateId','title','templateId','templateVersion','favorite'])assert.ok(!(k in j),k);
  for(const k of ['couple','venue','design','sections','rsvp','music','slug','guestToken','schemaVersion'])assert.ok(k in j,k);
 }finally{await f.close()}
});
