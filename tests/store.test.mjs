import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import {tmpdir} from 'node:os'; import {join} from 'node:path';
import { createStore } from '../src/server/store.mjs';
import { makeInvitation } from '../src/domain/catalog.mjs';

test('projects are isolated per owner and snapshots never mutate with drafts', async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-'));
 try {const store=await createStore(join(dir,'db.json'));const owner='couple-demo';
  const p=await store.createProject(owner,makeInvitation('amalfi-botanico'));
  assert.ok((await store.listProjects(owner)).find(x=>x.id===p.id));
  assert.equal((await store.listProjects('studio-demo')).find(x=>x.id===p.id),undefined);
  await store.publishProject(p.id,owner,{publishedAt:'2026-11-20T15:00:00.000Z',expiresAt:'2028-06-20T00:00:00.000Z'});
  const snap=await store.getPublished(p.slug);
  const d=structuredClone(p.document);d.couple.one='Cambio';await store.updateProject(p.id,owner,d);
  assert.equal((await store.getPublished(p.slug)).document.couple.one,snap.document.couple.one);
 } finally {await rm(dir,{recursive:true,force:true})}
});
test('guest RSVP stores only event-scoped response and deduplicates personalized link',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-'));
 try {const store=await createStore(join(dir,'db.json')); const p=await store.createProject('couple-demo',makeInvitation('amalfi-botanico'));
  const l=await store.createGuestLink(p.id,'couple-demo',{label:'Famiglia Blu',maxGuests:3});
  await store.addRSVP(p.id,{tokenHash:l.tokenHash,name:'Mario',attending:true,adults:2,children:1,consent:true});
  await store.addRSVP(p.id,{tokenHash:l.tokenHash,name:'Mario',attending:false,adults:0,children:0,consent:true});
  const responses=await store.listRSVP(p.id,'couple-demo'); assert.equal(responses.length,1); assert.equal(responses[0].attending,false);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('una bozza modificata non cambia l’invito pubblicato, che non scade; i nomi restano quelli della prima pubblicazione',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-ext-'));
 try{const s=await createStore(join(dir,'db.json'));const p=await s.createProject('couple-demo',makeInvitation());
  await s.publishProject(p.id,'couple-demo',{expiresAt:null});
  const draft=structuredClone(p.document);draft.couple.one='Bozza';await s.updateProject(p.id,'couple-demo',draft);
  assert.equal((await s.getPublished(p.slug)).document.couple.one,'Sofia');
  assert.equal((await s.getPublished(p.slug)).expiresAt,null);
  await s.publishProject(p.id,'couple-demo',{expiresAt:null});
  assert.equal((await s.getProject(p.id,'couple-demo')).lockedCouple.one,'Sofia');
 }finally{await rm(dir,{recursive:true,force:true})}
});
