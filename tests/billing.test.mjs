import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {verifyStripeSignature,handleEvent,createCheckout} from '../src/server/billing.mjs';
import {priceCatalog} from '../config/plans.mjs';

const SECRET='whsec_test';
const sign=(raw,t=Math.floor(Date.now()/1000),secret=SECRET)=>`t=${t},v1=${createHmac('sha256',secret).update(`${t}.${raw}`).digest('hex')}`;
const env={STRIPE_PRICE_PREMIUM:'price_prem',STRIPE_PRICE_STUDIO_MONTH:'price_studio_m',STRIPE_PRICE_EXTENSION_6:'price_ext6',STRIPE_PRICE_WHITE_LABEL_EVENT:'price_wle',STRIPE_PRICE_WHITE_LABEL_ACCOUNT_MONTH:'price_wla'};
function fakeApply(){const seen=new Set(),log=[];return {log,
 recordEvent:async(id)=>{if(seen.has(id))return false;seen.add(id);return true},
 setPrivateLicense:async(...a)=>log.push(['license',...a]),setWhiteLabelEvent:async(...a)=>log.push(['wle',...a]),
 addExtension:async(...a)=>log.push(['ext',...a]),setEntitlement:async(...a)=>log.push(['ent',...a]),recordOrder:async(...a)=>log.push(['order',...a])}}
const completed=(price,extra={})=>({id:'evt_1',type:'checkout.session.completed',data:{object:{id:'cs_1',payment_status:'paid',metadata:{account_id:'u1',project_id:'p1',price_id:price},...extra}}});

test('prices come only from environment variables',()=>{
 const c=priceCatalog(env);assert.deepEqual(c.price_prem,{product:'private_event',plan:'premium'});
 assert.equal(Object.keys(priceCatalog({})).length,0);
});

test('webhook signature: valid passes, tampered or stale is rejected',()=>{
 const raw=JSON.stringify(completed('price_prem'));
 assert.equal(verifyStripeSignature(raw,sign(raw),SECRET).id,'evt_1');
 assert.throws(()=>verifyStripeSignature(raw+' ',sign(raw),SECRET),e=>e.status===400);
 assert.throws(()=>verifyStripeSignature(raw,sign(raw,Math.floor(Date.now()/1000)-3600),SECRET),e=>e.status===400);
 assert.throws(()=>verifyStripeSignature(raw,sign(raw,undefined,'whsec_other'),SECRET),e=>e.status===400);
 assert.throws(()=>verifyStripeSignature(raw,'',SECRET),e=>e.status===400);
});

test('a paid private checkout activates that wedding only, once even if the event is repeated',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);
 await handleEvent(completed('price_prem'),{catalog,apply});await handleEvent(completed('price_prem'),{catalog,apply});
 assert.deepEqual(apply.log.filter(x=>x[0]==='license'),[['license','p1','u1','premium']]);
});

test('unpaid sessions and unknown prices change nothing',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);
 assert.equal((await handleEvent(completed('price_unknown'),{catalog,apply})).ignored,true);
 assert.equal((await handleEvent({...completed('price_prem',{payment_status:'unpaid'}),id:'evt_2'},{catalog,apply})).ignored,true);
 assert.equal(apply.log.filter(x=>x[0]!=='order').length,0);
});

test('extensions and white label per event apply to the project',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);
 await handleEvent({...completed('price_ext6'),id:'e3'},{catalog,apply});await handleEvent({...completed('price_wle'),id:'e4'},{catalog,apply});
 assert.deepEqual(apply.log.filter(x=>x[0]!=='order'),[['ext','p1','u1',6],['wle','p1','u1']]);
});

test('subscriptions set the pro entitlement from Stripe status',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);
 const sub=(status,id,price='price_studio_m')=>({id,created:1800000000,type:'customer.subscription.updated',data:{object:{id:'sub_1',status,current_period_end:1900000000,metadata:{account_id:'u1'},items:{data:[{price:{id:price}}]}}}});
 await handleEvent(sub('active','e5'),{catalog,apply});await handleEvent(sub('past_due','e6'),{catalog,apply});await handleEvent(sub('active','e7','price_wla'),{catalog,apply});
 assert.deepEqual(apply.log,[['ent','u1',{plan:'studio',active:true,currentPeriodEnd:'2030-03-17T17:46:40.000Z'},{subscriptionId:'sub_1',eventAt:1800000000,onlyCurrent:false}],['ent','u1',{plan:'studio',active:false,currentPeriodEnd:'2030-03-17T17:46:40.000Z'},{subscriptionId:'sub_1',eventAt:1800000000,onlyCurrent:false}],['ent','u1',{whiteLabel:true},{subscriptionId:'sub_1',eventAt:1800000000,onlyCurrent:false}]]);
});

test('checkout is created server-side with metadata binding account, project and price',async()=>{
 const calls=[];const fetch=async(url,o)=>{calls.push({url,o});return new Response(JSON.stringify({url:'https://checkout.stripe.com/c/x'}),{status:200})};
 const out=await createCheckout({secretKey:'sk_test_x',catalog:priceCatalog(env),priceId:'price_prem',accountId:'u1',accountKind:'private',projectId:'p1',origin:'https://app.example',fetch});
 assert.equal(out.url,'https://checkout.stripe.com/c/x');
 const body=new URLSearchParams(calls[0].o.body);assert.equal(body.get('mode'),'payment');assert.equal(body.get('metadata[price_id]'),'price_prem');assert.equal(body.get('metadata[project_id]'),'p1');
 assert.equal(calls[0].o.headers.authorization,'Bearer sk_test_x');
 await assert.rejects(createCheckout({secretKey:'k',catalog:priceCatalog(env),priceId:'price_evil',accountId:'u1',accountKind:'private',origin:'x',fetch}),e=>e.status===400);
});

test('a failed application forgets the event so the Stripe retry is processed',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);let forgotten=null;
 apply.setPrivateLicense=async()=>{throw new Error('db down')};apply.forgetEvent=async id=>{forgotten=id};
 await assert.rejects(handleEvent({...completed('price_prem'),id:'e9'},{catalog,apply}));
 assert.equal(forgotten,'e9');
});

test('webhook route: 503 when payments are not configured, 400 on bad signature, 200 when signed',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {createServer}=await import('../src/server/api.mjs');const {createStore}=await import('../src/server/store.mjs');
 const dir=await mkdtemp(join(tmpdir(),'wedify-wh-'));const inner=await createStore(join(dir,'db.json'));
 const handled=[];
 const common={demo:false,root:process.cwd(),appOrigin:'https://app.example',storeFactory:async()=>inner,authProvider:{verifyRequest:async()=>({id:'u1',token:'t'})},storageProvider:{upload:async()=>({url:'https://x'})}};
 const off=await createServer(common);
 const on=await createServer({...common,paymentProvider:{verify:(raw,h)=>verifyStripeSignature(raw,h,SECRET),handle:async e=>{handled.push(e.id);return{}}}});
 const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',()=>r(`http://127.0.0.1:${s.address().port}`)));
 const [a,b]=await Promise.all([listen(off),listen(on)]);
 try{
  const raw=JSON.stringify(completed('price_prem'));
  assert.equal((await fetch(a+'/api/billing/webhook',{method:'POST',body:raw,headers:{'stripe-signature':sign(raw)}})).status,503);
  assert.equal((await fetch(b+'/api/billing/webhook',{method:'POST',body:raw,headers:{'stripe-signature':'t=1,v1=00'}})).status,400);
  assert.equal((await fetch(b+'/api/billing/webhook',{method:'POST',body:raw,headers:{'stripe-signature':sign(raw)}})).status,200);
  assert.deepEqual(handled,['evt_1']);
 }finally{await Promise.all([off,on].map(s=>new Promise(r=>s.close(r))));await rm(dir,{recursive:true,force:true})}
});

test('.env.example documents every Stripe price variable',async()=>{
 const {readFileSync}=await import('node:fs');const {PRICE_ENV_KEYS}=await import('../config/plans.mjs');
 const s=readFileSync(new URL('../.env.example',import.meta.url),'utf8');
 for(const k of [...PRICE_ENV_KEYS,'SUPABASE_SERVICE_ROLE_KEY','APP_ORIGIN','STRIPE_WEBHOOK_SECRET'])assert.ok(s.includes(k),k);
});

test('checkout refuses products that would have no effect for this account kind',async()=>{
 const fetch=async()=>new Response(JSON.stringify({url:'https://checkout.stripe.com/c/x'}),{status:200});
 const base={secretKey:'k',catalog:priceCatalog(env),accountId:'u1',origin:'https://app.example',fetch};
 await assert.rejects(createCheckout({...base,accountKind:'pro',priceId:'price_prem',projectId:'p1'}),e=>e.status===400);
 await assert.rejects(createCheckout({...base,accountKind:'private',priceId:'price_studio_m'}),e=>e.status===400);
 await assert.rejects(createCheckout({...base,accountKind:'private',priceId:'price_wla'}),e=>e.status===400);
 assert.ok((await createCheckout({...base,accountKind:'pro',priceId:'price_studio_m'})).url);
 assert.ok((await createCheckout({...base,accountKind:'pro',priceId:'price_ext6',projectId:'p1'})).url);
});

test('checkout route: only the project owner can pay for it and the account kind is passed on',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {createServer}=await import('../src/server/api.mjs');const {createStore}=await import('../src/server/store.mjs');
 const dir=await mkdtemp(join(tmpdir(),'wedify-co-'));const inner=await createStore(join(dir,'db.json'));
 const p=await inner.createProject('owner-1',(await import('../src/domain/catalog.mjs')).makeInvitation('amalfi-botanico'));
 let seen=null;const asyncify=o=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,async(...x)=>f(...x)]));
 // The collaborator can read the project (org membership) but is not its owner.
 const scoped=who=>({...asyncify(inner),getProject:async id=>inner.getProject(id,'owner-1'),entitlement:async()=>({kind:'private',plan:'none'})});
 let who='collab-2';
 const server=await createServer({demo:false,root:process.cwd(),appOrigin:'https://app.example',storeFactory:async()=>({...asyncify(inner),as:()=>scoped(who)}),
  authProvider:{verifyRequest:async()=>({id:who,token:'t'})},storageProvider:{upload:async()=>({url:'https://x'})},
  paymentProvider:{verify:()=>{},handle:async()=>{},checkout:async o=>{seen=o;return{url:'https://checkout.stripe.com/c/x'}}}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const post=()=>fetch(base+'/api/billing/checkout',{method:'POST',headers:{'content-type':'application/json',origin:'https://app.example'},body:JSON.stringify({priceId:'price_prem',projectId:p.id})});
 try{
  assert.equal((await post()).status,403);assert.equal(seen,null);
  who='owner-1';assert.equal((await post()).status,200);assert.equal(seen.accountKind,'private');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('a deleted subscription only switches off the subscription it refers to',async()=>{
 const apply=fakeApply(),catalog=priceCatalog(env);
 await handleEvent({id:'e10',created:1800000100,type:'customer.subscription.deleted',data:{object:{id:'sub_old',status:'canceled',metadata:{account_id:'u1'},items:{data:[{price:{id:'price_studio_m'}}]}}}},{catalog,apply});
 assert.deepEqual(apply.log.at(-1),['ent','u1',{plan:'studio',active:false,currentPeriodEnd:null},{subscriptionId:'sub_old',eventAt:1800000100,onlyCurrent:true}]);
});
