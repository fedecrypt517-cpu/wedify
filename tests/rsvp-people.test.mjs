import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeRSVP} from '../src/domain/invitations.mjs';
import {people} from '../src/web/organizer-calc.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('RSVP: ogni partecipante può avere le sue intolleranze, conservate per l’Organizer',()=>{
 const r=normalizeRSVP({name:'Anna Russo',attending:true,adults:2,children:1,side:'sposa',consent:true,
  people:[{name:'Anna Russo',dietary:'  Celiachia '},{name:'Luca Neri',dietary:''},{name:'Sofia Neri',child:true,dietary:'x'.repeat(200),extra:'no'}]},{maxGuests:3});
 assert.deepEqual(r.people,[{name:'Anna Russo',child:false,dietary:'Celiachia'},{name:'Luca Neri',child:false},{name:'Sofia Neri',child:true,dietary:'x'.repeat(120)}]);
});

test('Organizer: intolleranze per persona; le risposte vecchie usano quelle del gruppo',()=>{
 const list=people([{id:'r1',attending:true,dietary:'Anna Russo: Celiachia',people:[{name:'Anna Russo',dietary:'Celiachia'},{name:'Luca Neri'}]},{id:'r2',attending:true,dietary:'Vegano',people:[{name:'Bea'}]}]);
 assert.deepEqual(list.map(p=>p.dietary),['Celiachia','','Vegano']);
});

test('modulo: pulsante per aggiungere partecipanti con bambino e intolleranze, senza contatori',()=>{
 const rt=read('src/web/invite-runtime.js');
 assert.match(rt,/data-add-person/);assert.match(rt,/Aggiungi persona/);assert.match(rt,/name="pdiet"/);
 assert.doesNotMatch(rt,/name="adults"/);
 const sql=read('supabase/migrations/20261203000011_rsvp_person_dietary.sql');
 assert.match(sql,/- 'name' - 'child' - 'dietary'/);assert.match(sql,/'general:'\s*\|\|\s*v_edit/);
});

test('nessun numero massimo di partecipanti per invito: resta solo il tetto tecnico di 30 per risposta',async()=>{
 const many=n=>({name:'P0',attending:true,adults:n,children:0,side:'sposo',consent:true,people:Array.from({length:n},(_,i)=>({name:'P'+i}))});
 assert.equal(normalizeRSVP(many(12)).people.length,12);
 assert.throws(()=>normalizeRSVP(many(31)),/massimo|troppi/i);
 const {mkdtemp,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{createServer}=await import('../src/server/api.mjs');
 const dir=await mkdtemp(join(tmpdir(),'wedify-max-'));const server=await createServer({dataPath:join(dir,'db.json'),root:process.cwd(),demo:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=`http://127.0.0.1:${server.address().port}`,J={'content-type':'application/json'};
 try{
  const p=await (await fetch(b+'/api/projects',{method:'POST',headers:J,body:JSON.stringify({templateId:'modern-classic'})})).json();
  await fetch(b+`/api/projects/${p.id}/activate-demo`,{method:'POST',headers:J,body:JSON.stringify({plan:'premium'})});await fetch(b+`/api/projects/${p.id}/publish`,{method:'POST'});
  const link=await (await fetch(b+`/api/projects/${p.id}/guest-links`,{method:'POST',headers:J,body:JSON.stringify({label:'Famiglia Rossi'})})).json();
  assert.equal((await fetch(b+`/api/public/${p.slug}/rsvp`,{method:'POST',headers:J,body:JSON.stringify(many(6))})).status,200,'link generale');
  assert.equal((await fetch(b+`/api/public/${p.slug}/rsvp`,{method:'POST',headers:J,body:JSON.stringify({...many(5),guestToken:new URL(link.link,b).searchParams.get('guest')})})).status,200,'link personale');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
 assert.doesNotMatch(read('src/web/invite-runtime.js'),/Massimo \$\{/);assert.doesNotMatch(read('src/web/invite.js'),/Massimo \$\{/);
 const app=read('src/web/app.js');assert.doesNotMatch(app,/Ospiti massimi|Massimo ospiti per link generale|max \$\{x\.maxGuests\}/);
 assert.doesNotMatch(read('src/web/organizer.js'),/fino a \$\{l\.maxGuests\}/);
 assert.match(read('supabase/migrations/20261203000011_rsvp_person_dietary.sql'),/v_max := 30;/);
});

test('l’invitato ritrova la sua conferma sullo stesso dispositivo e può modificarla',()=>{
 const rt=read('src/web/invite-runtime.js');
 assert.match(rt,/function fillSaved\(form,saved\)/);assert.match(rt,/wedify-rsvp-data-\$\{slug\}/);
 assert.match(rt,/Hai già risposto da questo dispositivo/);assert.match(rt,/Aggiorna la conferma/);
});
