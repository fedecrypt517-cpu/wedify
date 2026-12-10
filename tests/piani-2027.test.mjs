import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {planLimits,PRICE_LIST,upgradePrice,weddingCreditProblem,guestDataDeadline,rsvpOpen,coupleChanged} from '../src/domain/invitations.mjs';
import {planTier} from '../src/web/atelier-tiers.js';
import {priceCatalog,PRICE_ENV_KEYS} from '../config/plans.mjs';
import {handleEvent} from '../src/server/billing.mjs';
import {createStore} from '../src/server/store.mjs';
import {makeInvitation} from '../src/domain/catalog.mjs';
const api=readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8');

test('piani: sposi un matrimonio con tutte le collezioni; agenzie 10, 20 o 50 matrimoni; nessuna durata',()=>{
 assert.equal(planLimits('luxury').weddings,1);
 for(const [p,n] of [['pro10',10],['pro20',20],['pro50',50]]){assert.equal(planLimits(p).weddings,n);assert.equal(planTier(p),'luxury')}
 assert.equal(planLimits('pro10').durationMonths,undefined);
 assert.doesNotMatch(api,/expiryDate|durationMonths|sub==='extend'/);
});

test('listino: 89 € sposi, 199/299/499 € agenzie, passaggio di piano = differenza + 30 €',()=>{
 assert.deepEqual(PRICE_LIST,{event:89,pro10:199,pro20:299,pro50:499,upgradeFee:30});
 assert.equal(upgradePrice('pro10','pro20'),130);assert.equal(upgradePrice('pro10','pro50'),330);assert.equal(upgradePrice('pro20','pro50'),230);
 assert.equal(upgradePrice('pro50','pro10'),null);assert.equal(upgradePrice('pro20','pro20'),null);
});

test('Stripe: un prezzo per gli sposi, tre pacchetti annuali e tre passaggi di piano; niente proroghe',()=>{
 const env={STRIPE_PRICE_EVENT:'p_e',STRIPE_PRICE_PRO_10:'p10',STRIPE_PRICE_UPGRADE_10_20:'u1020'};
 const c=priceCatalog(env);
 assert.deepEqual(c.p_e,{product:'private_event',plan:'luxury'});
 assert.deepEqual(c.p10,{product:'pro_plan',plan:'pro10'});
 assert.deepEqual(c.u1020,{product:'pro_upgrade',from:'pro10',plan:'pro20'});
 assert.ok(!PRICE_ENV_KEYS.some(k=>/EXTENSION|ESSENTIAL|PREMIUM|STUDIO|AGENCY/.test(k)));
});

test('webhook: il pacchetto vale 12 mesi dal pagamento; il passaggio di piano tiene la stessa scadenza',async()=>{
 const catalog=priceCatalog({STRIPE_PRICE_PRO_10:'p10',STRIPE_PRICE_UPGRADE_10_20:'u1020'});
 const calls=[];let ent={kind:'pro',plan:'none',active:false};
 const apply={recordEvent:async()=>true,recordOrder:async()=>{},entitlement:async()=>ent,setEntitlement:async(id,patch)=>{calls.push(patch);ent={...ent,...patch}}};
 const paid=(id,price,created)=>({id,type:'checkout.session.completed',created,data:{object:{id:'cs_'+id,payment_status:'paid',metadata:{account_id:'u1',price_id:price}}}});
 const t0=Date.UTC(2027,0,15)/1000;
 await handleEvent(paid('e1','p10',t0),{catalog,apply});
 assert.equal(ent.plan,'pro10');assert.equal(ent.active,true);
 assert.equal(ent.periodStart,new Date(t0*1000).toISOString());
 assert.equal(ent.currentPeriodEnd.slice(0,10),'2028-01-15');
 await handleEvent(paid('e2','u1020',t0+86400*60),{catalog,apply});
 assert.equal(ent.plan,'pro20');assert.equal(ent.currentPeriodEnd.slice(0,10),'2028-01-15');
 const r=await handleEvent(paid('e3','u1020',t0+86400*90),{catalog,apply});
 assert.ok(r.ignored,'passaggio da un piano diverso da quello attivo: ignorato');
});

test('agenzie: si conta il matrimonio alla prima pubblicazione, nel periodo del pacchetto',()=>{
 const now=new Date('2027-03-01T10:00:00Z'),e={kind:'pro',plan:'pro10',active:true,periodStart:'2027-01-15T00:00:00Z',currentPeriodEnd:'2028-01-15T00:00:00Z'};
 assert.equal(weddingCreditProblem(e,9,now),null);
 assert.match(weddingCreditProblem(e,10,now),/10 matrimoni/);
 assert.match(weddingCreditProblem({...e,currentPeriodEnd:'2027-02-01T00:00:00Z'},0,now),/scaduto/);
 assert.match(weddingCreditProblem({...e,active:false},0,now),/non attivo/);
});

test('store: un matrimonio pubblicato resta contato anche se si elimina il progetto, e conta una volta sola',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-credits-'));
 try{
  const s=await createStore(join(dir,'db.json'));
  const p=await s.createProject('studio-demo',makeInvitation('limoni-toscana'));
  assert.equal(await s.useWedding('studio-demo',p.id),true);
  assert.equal(await s.useWedding('studio-demo',p.id),false,'ripubblicare non consuma');
  await s.deleteProject(p.id,'studio-demo');
  assert.equal(await s.weddingsUsed('studio-demo','2000-01-01T00:00:00Z'),1);
  assert.equal(await s.weddingsUsed('studio-demo','2999-01-01T00:00:00Z'),0);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('nomi degli sposi bloccati dopo la prima pubblicazione: si correggono i refusi, non si cambia coppia',()=>{
 const a={one:'Sofia',two:'Leonardo'};
 assert.equal(coupleChanged(a,{one:'Sofia',two:'Leonardo'}),false);
 assert.equal(coupleChanged(a,{one:'Sophia',two:'Leonardo'}),false,'refuso');
 assert.equal(coupleChanged(a,{one:'Leonardo',two:'Sofia'}),false,'ordine invertito');
 assert.equal(coupleChanged(a,{one:'Giulia',two:'Riccardo'}),true);
 assert.match(api,/coupleChanged\(/);
});

test('dopo il matrimonio: risposte chiuse dal giorno dopo, dati degli invitati cancellati dopo 30 giorni',async()=>{
 assert.equal(guestDataDeadline('2027-06-20'),'2027-07-20');
 assert.equal(rsvpOpen('2027-06-20','Europe/Rome',new Date('2027-06-20T21:00:00Z')),true);
 assert.equal(rsvpOpen('2027-06-20','Europe/Rome',new Date('2027-06-21T08:00:00Z')),false);
 const dir=await mkdtemp(join(tmpdir(),'wedify-purge-'));
 try{
  const s=await createStore(join(dir,'db.json'));
  const d=makeInvitation('limoni-toscana');d.couple.dateLocal='2027-06-20T16:00';
  const p=await s.createProject('couple-demo',d);
  await s.createGuestLink(p.id,'couple-demo',{label:'Famiglia Rossi',maxGuests:3});
  await s.addRSVP(p.id,{name:'Anna',email:'',attending:true,adults:1,children:0,people:[{name:'Anna',child:false,dietary:'celiachia'}],consent:true});
  assert.equal(await s.purgeGuestData(new Date('2027-07-20T10:00:00Z')),0);
  assert.equal(await s.purgeGuestData(new Date('2027-07-21T10:00:00Z')),1);
  assert.equal((await s.listRSVP(p.id,'couple-demo')).length,0);
  assert.equal((await s.listGuestLinks(p.id,'couple-demo')).length,0);
 }finally{await rm(dir,{recursive:true,force:true})}
 assert.match(api,/rsvpOpen\(/);
});

test('pagina piani e pannello Gestione: prezzi del listino, niente scadenze né proroghe, data di cancellazione dei dati',()=>{
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8')+readFileSync(new URL('../src/web/public-texts.js',import.meta.url),'utf8');
 assert.match(app,/const PRICES=\{event:89,pro10:199,pro20:299,pro50:499,upgradeFee:30\}/,'uguale a PRICE_LIST');
 assert.doesNotMatch(app,/data-manage-extend|Prezzo da definire|Durata inclusa|Estensioni:/);
 assert.match(app,/Dati degli invitati:/);
 for(const p of ["'pro10'","'pro20'","'pro50'"])assert.ok(app.includes(p),p);
});

test('agenzie: il credito si scala prima di pubblicare, così un rifiuto non lascia l’invito online',()=>{
 const api=readFileSync('src/server/api.mjs','utf8'),publish=api.slice(api.indexOf("sub==='publish'"),api.indexOf("sub==='guest-links'"));
 assert.ok(publish.indexOf('useWedding(')>0&&publish.indexOf('useWedding(')<publish.indexOf('publishProject('));
});

test('informativa: la durata dei cookie d’accesso è quella vera (1 ora e 30 giorni)',async()=>{
 const {privacyBody}=await import('../src/web/public-texts.js'),auth=readFileSync('src/server/auth-routes.mjs','utf8');
 assert.match(auth,/cookie\('wedify_rt',s\.refresh_token,2592000/);
 assert.match(privacyBody(),/wedify_at dura un’ora, wedify_rt 30 giorni/);
});
