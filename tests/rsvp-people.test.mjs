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
 assert.match(rt,/data-add-person/);assert.match(rt,/Aggiungi un partecipante/);assert.match(rt,/name="pdiet"/);
 assert.doesNotMatch(rt,/name="adults"/);
 const sql=read('supabase/migrations/20261203000011_rsvp_person_dietary.sql');
 assert.match(sql,/- 'name' - 'child' - 'dietary'/);assert.match(sql,/'general:'\s*\|\|\s*v_edit/);
});
