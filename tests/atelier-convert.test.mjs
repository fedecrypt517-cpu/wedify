import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvitation,convertToAtelier,validateConfig} from '../src/domain/catalog.mjs';
import {requiredTier} from '../src/web/atelier-tiers.js';

const oldClassic=()=>{const d=makeInvitation('velluto-notte');d.templateId='noir-velvet';d.design.engine='classic';
 d.couple.one='Anna';d.couple.two='Luca';d.schedule=[{time:'11:00',title:'Rito civile',detail:'Sala consiliare'}];d.design.monogram='A · L';return d};

test('una bozza del vecchio motore diventa Limoni di Toscana (Essential) mantenendo i contenuti',()=>{
 const {doc,changed}=convertToAtelier(oldClassic());
 assert.equal(changed,true);assert.equal(doc.templateId,'limoni-toscana');
 assert.equal(doc.design.engine,'atelier');assert.equal(doc.design.art.envelope,'classic');assert.equal(doc.design.monogram,'A · L');
 assert.equal(requiredTier(doc.design).tier,'essential','la conversione non deve chiedere un piano più alto');
 assert.equal(doc.couple.one,'Anna');assert.deepEqual(doc.schedule,[{time:'11:00',title:'Rito civile',detail:'Sala consiliare'}]);
 assert.equal(validateConfig(doc).valid,true);
});

test('una bozza Atelier con id nuovo resta identica',()=>{
 const d=makeInvitation('ortensie-lago');const r=convertToAtelier(d);
 assert.equal(r.changed,false);assert.equal(r.doc,d);
});

test('una bozza Atelier con id vecchio cambia solo l\'id e conserva le scelte',()=>{
 const d=makeInvitation('ortensie-lago');d.templateId='lago-sereno';d.design.art.paper='kraft';
 const r=convertToAtelier(d);
 assert.equal(r.changed,true);assert.equal(r.doc.templateId,'ortensie-lago');assert.equal(r.doc.design.art.paper,'kraft');
});

test('il server consegna già convertita una bozza vecchia, senza modificarla nel database',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {createServer}=await import('../src/server/api.mjs');const {createStore}=await import('../src/server/store.mjs');
 const dir=await mkdtemp(join(tmpdir(),'wedify-conv-')),inner=await createStore(join(dir,'db.json'));
 const asyncify=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,async(...x)=>f(...x)]));
 const server=await createServer({demo:false,root:process.cwd(),storeFactory:async()=>({...asyncify(inner),as(){return asyncify(inner)}}),
  authProvider:{async verifyRequest(){return{id:'user-a',token:'jwt-a'}}},storageProvider:{upload:async()=>({url:'https://x/y'})}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const p=await inner.createProject('user-a',oldClassic());
  const got=await (await fetch(base+'/api/projects/'+p.id)).json();
  assert.equal(got.converted,true);assert.equal(got.document.design.engine,'atelier');assert.equal(got.document.couple.one,'Anna');
  assert.equal((await inner.getProject(p.id,'user-a')).document.design.engine,'classic');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('lo studio avvisa in modo visibile quando un invito online con la grafica vecchia viene convertito',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 assert.match(app,/class="convert-notice"/);assert.match(app,/ripubblicando/i);
});
