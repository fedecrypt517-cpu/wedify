import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES,FEATURED,makeInvitation} from '../src/domain/catalog.mjs';
import {requiredTier} from '../src/web/atelier-tiers.js';
import {DEFAULT_SETTINGS,effectiveCatalog,validateSiteSettings,validateAdminTemplate,templateDocument} from '../src/domain/site-catalog.mjs';

const row=(id,from='salvia-oro',extra={})=>({id,name:'Mio tema',description:'Prova',collection:"Buste d'autore",document:makeInvitation(from),...extra});
const ids=effectiveCatalog({}).all.map(t=>t.id);
const ctx={codeIds:TEMPLATES.map(t=>t.id),collections:[...new Set(TEMPLATES.map(t=>t.collection))]};
const MEDIA='I template possono usare solo decori ed elementi del catalogo, non file caricati';

test('default senza database = catalogo attuale', ()=>{
 const c=effectiveCatalog({});
 assert.equal(c.templates.length,21);
 assert.deepEqual(c.templates.filter(t=>t.bestseller).map(t=>t.id),['rosa-avorio']);
 assert.equal(c.homeVideo,'rosa-avorio');
 assert.deepEqual(c.templates.filter(t=>t.featured).map(t=>t.id).sort(),[...FEATURED].sort());
 assert.deepEqual(DEFAULT_SETTINGS,{bestseller:'rosa-avorio',homeVideo:'rosa-avorio',hidden:[],featured:[...FEATURED],order:[]});
 assert.ok(c.templates.every(t=>t.origin==='code'&&t.modified===false&&t.atelier));
});

test('nascosti esclusi dai pubblici ma presenti in all', ()=>{
 const c=effectiveCatalog({settings:{hidden:['limoni-toscana']}});
 assert.ok(!c.templates.some(t=>t.id==='limoni-toscana'));
 assert.equal(c.all.find(t=>t.id==='limoni-toscana').hidden,true);
});

test('ordine: elencati prima, mancanti in coda in ordine di codice, sconosciuti ignorati', ()=>{
 const c=effectiveCatalog({settings:{order:['salvia-oro','xxx','rosa-avorio']}});
 assert.deepEqual(c.templates.slice(0,2).map(t=>t.id),['salvia-oro','rosa-avorio']);
 assert.ok(!c.all.some(t=>t.id==='xxx'));
 assert.equal(c.templates.length,21);
 const rest=c.templates.slice(2).map(t=>t.id),code=TEMPLATES.map(t=>t.id).filter(i=>!['salvia-oro','rosa-avorio'].includes(i));
 assert.deepEqual(rest,code);
});

test('versione modificata sostituisce il codice', ()=>{
 const r=row('rosa-avorio','salvia-oro',{name:'Rosa Nuova'});
 const t=effectiveCatalog({rows:[r]}).all.find(x=>x.id==='rosa-avorio');
 assert.equal(t.origin,'code');assert.equal(t.modified,true);assert.equal(t.name,'Rosa Nuova');
 assert.deepEqual(t.design,r.document.design);
 assert.equal(effectiveCatalog({rows:[r]}).all.length,21);
});

test('template nuovo dal database', ()=>{
 const r=row('mio-tema');const t=effectiveCatalog({rows:[r]}).all.find(x=>x.id==='mio-tema');
 assert.equal(t.origin,'db');assert.equal(t.tier,requiredTier(r.document.design).tier);assert.deepEqual(t.design,r.document.design);
});

test('bestseller o video nascosti o inesistenti tornano ai default', ()=>{
 const c=effectiveCatalog({settings:{bestseller:'nope',homeVideo:'limoni-toscana',hidden:['limoni-toscana']}});
 assert.deepEqual(c.templates.filter(t=>t.bestseller).map(t=>t.id),['rosa-avorio']);
 assert.equal(c.homeVideo,'rosa-avorio');
});

test('validateSiteSettings', ()=>{
 assert.ok(validateSiteSettings({bestseller:'nope'},{ids}).length);
 assert.ok(validateSiteSettings({homeVideo:'limoni-toscana',hidden:['limoni-toscana']},{ids}).length);
 assert.ok(validateSiteSettings({homeVideo:'limoni-toscana'},{ids,hidden:['limoni-toscana']}).length,'nascosto già salvato');
 assert.match(validateSiteSettings({hidden:ids},{ids}).join(' '),/almeno un template/);
 assert.deepEqual(validateSiteSettings({order:['salvia-oro']},{ids}),[]);
});

test('validateAdminTemplate', ()=>{
 assert.ok(validateAdminTemplate(row('A b'),ctx).length);
 assert.ok(validateAdminTemplate(row('mio-tema','salvia-oro',{name:'x'.repeat(61)}),ctx).length);
 assert.ok(validateAdminTemplate(row('mio-tema','salvia-oro',{collection:'Inventata'}),ctx).length);
 const img=row('mio-tema');img.document.venue.images=['/media/11111111-2222-3333-4444-555555555555/'+'a'.repeat(36)+'.jpg'];
 assert.deepEqual(validateAdminTemplate(img,ctx),[MEDIA]);
 const mus=row('mio-tema');mus.document.music.src='/media/11111111-2222-3333-4444-555555555555/'+'b'.repeat(36)+'.mp3';
 assert.deepEqual(validateAdminTemplate(mus,ctx),[MEDIA]);
 assert.deepEqual(validateAdminTemplate(row('mio-tema'),ctx),[]);
 assert.deepEqual(validateAdminTemplate(row('rosa-avorio'),ctx),[]);
});

test('templateDocument', ()=>{
 const nuovo=templateDocument('mio-tema',{rows:[row('mio-tema','salvia-oro')]});
 assert.equal(nuovo.templateId,'salvia-oro');assert.equal('adminTemplateId' in nuovo,false);
 const mod=templateDocument('rosa-avorio',{rows:[row('rosa-avorio','salvia-oro')]});
 assert.equal(mod.templateId,'rosa-avorio');
 assert.equal(templateDocument('sconosciuto',{rows:[]}),null);
 const r=row('mio-tema');r.document.adminTemplateId='mio-tema';
 assert.equal('adminTemplateId' in templateDocument('mio-tema',{rows:[r]}),false);
});
