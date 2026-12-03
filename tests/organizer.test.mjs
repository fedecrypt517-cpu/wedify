import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {normalizeRSVP,csv} from '../src/domain/invitations.mjs';
import {validateOrganizer} from '../src/domain/organizer.mjs';
import {createServer} from '../src/server/api.mjs';
import {emptyOrganizer,expenseStatus,moneySummary,seatingIssues,reminders,taskPhase,people} from '../src/web/organizer-calc.js';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('RSVP: nomi di tutti i partecipanti, lato (sposo, sposa, amici) e presa visione', ()=>{
 const r=normalizeRSVP({name:'Anna Russo',attending:true,adults:2,children:1,side:'sposa',people:[{name:'Anna Russo'},{name:'Luca Neri'},{name:'Sofia Neri',child:true}],consent:true},{maxGuests:3});
 assert.deepEqual(r.people,[{name:'Anna Russo',child:false},{name:'Luca Neri',child:false},{name:'Sofia Neri',child:true}]);
 assert.equal(r.side,'sposa');
 assert.throws(()=>normalizeRSVP({name:'Anna',attending:true,adults:2,children:0,people:[{name:'Anna'}],consent:true},{maxGuests:3}),/nome/i,'serve un nome per ogni partecipante');
 assert.throws(()=>normalizeRSVP({name:'Anna',attending:true,adults:1,children:0,side:'cugini',consent:true}),/lato|parte/i);
 assert.throws(()=>normalizeRSVP({name:'Anna',attending:true,adults:1,children:1,people:[{name:'Anna'},{name:'Bo'}],consent:true},{maxGuests:3}),/bambin/i,'i bambini indicati devono corrispondere');
 const no=normalizeRSVP({name:'Marta Ricci',attending:false,adults:0,children:0,side:'amici',consent:true});
 assert.deepEqual(no.people,[{name:'Marta Ricci',child:false}]);
 assert.match(csv([{...r,updatedAt:'x'}]),/Partecipanti.*Lato[\s\S]*Anna Russo, Luca Neri, Sofia Neri \(bambino\).*Sposa/);
});

test('il modulo di conferma chiede nomi, lato e la presa visione sull’uso dei dati solo per il matrimonio', ()=>{
 const rt=read('src/web/invite-runtime.js');
 assert.match(rt,/name="side" value="sposo"/);assert.match(rt,/name="side" value="sposa"/);assert.match(rt,/name="side" value="amici"/);
 assert.match(rt,/data-people/);
 assert.match(rt,/esclusivamente per l’organizzazione del matrimonio/);
 assert.match(rt,/people:/);
});

test('la migrazione aggiunge partecipanti e lato all’RSVP e una tabella organizer protetta per proprietario', ()=>{
 const sql=read('supabase/migrations/20261203000009_organizer.sql');
 assert.match(sql,/alter table public\.rsvp_responses add column people jsonb/);
 assert.match(sql,/side text not null default ''/);
 assert.match(sql,/create table public\.organizers/);
 assert.match(sql,/alter table public\.organizers enable row level security/);
 assert.match(sql,/create policy organizers_\w+ on public\.organizers[\s\S]*owner_id = auth\.uid\(\)/);
 assert.match(sql,/create or replace function public\.submit_rsvp[\s\S]*people[\s\S]*side/);
});

test('validazione dell’organizer: struttura, limiti e valori ammessi', ()=>{
 const ok=emptyOrganizer('2027-09-12');
 assert.ok(validateOrganizer(ok).valid,validateOrganizer(ok).errors.join());
 assert.ok(ok.tasks.length>=30,'checklist iniziale precompilata');
 assert.ok(!validateOrganizer({...ok,tasks:[{...ok.tasks[0],priority:'altissima'}]}).valid);
 assert.ok(!validateOrganizer({...ok,expenses:[{id:'e1',cat:'location',desc:'Villa',payments:[{id:'p',amount:-5,date:'2027-01-01',kind:'acconto'}]}]}).valid);
 assert.ok(!validateOrganizer({...ok,extra:1}).valid,'niente campi sconosciuti');
 assert.ok(!validateOrganizer({...ok,notes:'x'.repeat(400000)}).valid);
});

test('calcoli: spese distinte dai pagamenti, residuo, stato e scadenze', ()=>{
 const e={id:'e',cat:'location',desc:'Villa',estimated:15000,agreed:14000,actual:0,dueDate:'2027-08-12',payments:[{id:'a',amount:5000,date:'2027-01-10',kind:'acconto'},{id:'b',amount:2000,date:'2027-03-01',kind:'intermedio'}]};
 assert.deepEqual(expenseStatus(e,'2027-04-01'),{total:14000,paid:7000,due:7000,status:'parziale'});
 assert.equal(expenseStatus({...e,payments:[]},'2027-09-01').status,'ritardo');
 assert.equal(expenseStatus({...e,payments:[{id:'x',amount:14000,date:'2027-05-01',kind:'saldo'}]},'2027-09-01').status,'pagato');
 const m=moneySummary({info:{budget:38000},expenses:[e]},'2027-04-01');
 assert.equal(m.committed,14000);assert.equal(m.paid,7000);assert.equal(m.due,7000);assert.equal(m.left,24000);assert.equal(m.deposits,5000);
 assert.equal(taskPhase('2026-08-01','2027-09-12'),'12+');assert.equal(taskPhase('2027-09-12','2027-09-12'),'giorno');
});

test('tavoli: chi manca, posti in eccesso e famiglie separate', ()=>{
 const rsvps=[{id:'r1',attending:true,side:'sposa',people:[{name:'Anna'},{name:'Luca'}],dietary:'Celiachia'},{id:'r2',attending:true,side:'amici',people:[{name:'Bea'}]},{id:'r3',attending:false,people:[{name:'No'}]}];
 assert.equal(people(rsvps).length,3);
 const org={tables:[{id:'t1',name:'Limoni',shape:'round',seats:1}],seating:{'r1:0':'t1','r1:1':'t2x','r2:0':'t1'}};
 const iss=seatingIssues(org,rsvps);
 assert.deepEqual(iss.over.map(t=>t.id),['t1']);
 assert.deepEqual(iss.unseated.map(p=>p.key),['r1:1']);
 assert.deepEqual(iss.split.map(f=>f.id),[]);
 const r=reminders({...emptyOrganizer('2027-09-12'),tables:org.tables,seating:org.seating},rsvps,[{id:'l1',label:'Famiglia Rossi'}],'2027-04-01');
 assert.ok(r.some(x=>/senza tavolo/.test(x.text)));assert.ok(r.some(x=>/Famiglia Rossi|non hanno risposto/.test(x.text)));
});

test('API organizer: solo il proprietario legge e salva, con controllo di revisione', async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-org-'));let user='owner-1';
 const server=await createServer({dataPath:join(dir,'db.json'),root:process.cwd(),authProvider:{verifyRequest:async()=>({id:user})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const p=await (await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({templateId:'modern-classic'})})).json();
  const g=await (await fetch(`${base}/api/projects/${p.id}/organizer`)).json();
  assert.equal(g.revision,0);assert.ok(g.data.tasks.length>=30);
  const data={...g.data,info:{...g.data.info,budget:30000}};
  const s=await fetch(`${base}/api/projects/${p.id}/organizer`,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({data,revision:0})});
  assert.equal(s.status,200);assert.equal((await s.json()).revision,1);
  const stale=await fetch(`${base}/api/projects/${p.id}/organizer`,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({data,revision:0})});
  assert.equal(stale.status,409);
  const bad=await fetch(`${base}/api/projects/${p.id}/organizer`,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({data:{...data,tasks:'x'},revision:1})});
  assert.equal(bad.status,400);
  user='intruder';
  assert.equal((await fetch(`${base}/api/projects/${p.id}/organizer`)).status,404);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('l’Organizer è una pagina dello studio con le sue sezioni', ()=>{
 const app=read('src/web/app.js'),org=read('src/web/organizer.js'),api=read('src/server/api.mjs');
 assert.match(app,/\['organizer','Organizer'\]/);assert.match(app,/organizer:'\/organizer'/);
 assert.match(api,/'\/organizer\.js'/);assert.match(api,/'\/organizer-calc\.js'/);
 for(const s of ['overview','guests','tables','budget','vendors','tasks','day'])assert.match(org,new RegExp(`\\['${s}',`),s);
 assert.match(org,/Wedding Day Mode/);assert.match(org,/window\.print\(\)/);
});

test('contatore delle esigenze alimentari: prima per famiglia, poi generale', async ()=>{
 const {dietaryCount}=await import('../src/web/organizer-calc.js');
 const rsvps=[{id:'r1',attending:true,people:[{name:'Anna',dietary:'Celiachia, lattosio'},{name:'Luca'},{name:'Sofia',dietary:'celiachia'}]},{id:'r2',attending:true,dietary:'Vegano',people:[{name:'Bea'}]},{id:'r3',attending:false,people:[{name:'No',dietary:'Noci'}]}];
 assert.deepEqual(dietaryCount(people(rsvps).filter(p=>p.family==='r1')),[['Celiachia',2],['Lattosio',1]]);
 assert.deepEqual(dietaryCount(people(rsvps)),[['Celiachia',2],['Lattosio',1],['Vegano',1]]);
 const org=read('src/web/organizer.js');
 assert.match(org,/dietaryCount\(pp\)/);assert.match(org,/dietaryCount\(pp\.filter\(p=>p\.family===r\.id\)\)/);
});
