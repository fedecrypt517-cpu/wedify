import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStore} from '../src/server/store.mjs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {makeProviders} from '../deploy/providers.production.mjs';

const tmp=()=>join(mkdtempSync(join(tmpdir(),'velora-site-')),'db.json');
const row=id=>({id,name:'Mio tema',description:'',collection:"Buste d'autore",document:makeInvitation('salvia-oro')});

test('store demo: solo studio-demo è amministratore', async()=>{
 const s=await createStore(tmp());
 assert.equal(await s.isAdmin('studio-demo'),true);assert.equal(await s.isAdmin('couple-demo'),false);
});

test('store demo: template salvati, aggiornati per id ed eliminati', async()=>{
 const s=await createStore(tmp());
 await s.saveSiteTemplate(row('mio-tema'),'studio-demo');
 await s.saveSiteTemplate({...row('mio-tema'),name:'Nuovo nome'},'studio-demo');
 let d=await s.siteData();
 assert.equal(d.rows.length,1);assert.equal(d.rows[0].name,'Nuovo nome');
 await s.deleteSiteTemplate('mio-tema');
 d=await s.siteData();assert.equal(d.rows.length,0);
});

test('store demo: impostazioni unite per chiave', async()=>{
 const s=await createStore(tmp());
 await s.saveSiteSettings({bestseller:'salvia-oro'},'studio-demo');
 await s.saveSiteSettings({order:['salvia-oro','rosa-avorio']},'studio-demo');
 assert.deepEqual((await s.siteData()).settings,{bestseller:'salvia-oro',order:['salvia-oro','rosa-avorio']});
});

test('store demo: un file salvato prima di questa versione si apre senza dati del sito', async()=>{
 const f=tmp();writeFileSync(f,JSON.stringify({version:1,projects:[],guestLinks:[],rsvps:[],entitlements:{},extensions:[],activity:[]}));
 const s=await createStore(f);
 assert.deepEqual(await s.siteData(),{rows:[],settings:{}});
});

test('store produzione: lettura con service role, admin dal profilo, e ripiego se Supabase non risponde', async()=>{
 const calls=[];
 const fetch=async(url,opts)=>{calls.push({url,key:opts.headers.apikey,auth:opts.headers.authorization||''});
  if(url.includes('/site_templates'))return new Response(JSON.stringify([{id:'mio-tema',name:'Mio tema',description:'',collection:"Buste d'autore",document:{}}]),{status:200});
  if(url.includes('/site_settings'))return new Response(JSON.stringify([{key:'bestseller',value:'salvia-oro'}]),{status:200});
  if(url.includes('/profiles'))return new Response(JSON.stringify([{is_admin:true}]),{status:200});
  return new Response('[]',{status:200})};
 const {storeFactory}=await makeProviders({SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',APP_ORIGIN:'https://app.test',fetch});
 const store=await storeFactory();
 const d=await store.siteData();
 assert.equal(d.rows[0].id,'mio-tema');assert.deepEqual(d.settings,{bestseller:'salvia-oro'});
 assert.ok(calls.filter(c=>/site_/.test(c.url)).every(c=>c.key==='service'),'catalogo letto con la service role');
 assert.equal(await store.as({id:'u1',token:'jwt'}).isAdmin('u1'),true);
 assert.ok(calls.some(c=>c.url.includes('/profiles')&&c.auth==='Bearer jwt'),'admin verificato col JWT dell\'utente');
 const down=await makeProviders({SUPABASE_URL:'https://x.supabase.co',SUPABASE_ANON_KEY:'anon',APP_ORIGIN:'https://app.test',fetch:async()=>{throw new Error('rete')}});
 assert.equal(await (await down.storeFactory()).siteData(),null,'guasto segnalato, non scambiato per dati vuoti');
});
