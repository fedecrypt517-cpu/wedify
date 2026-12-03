import test from 'node:test';
import assert from 'node:assert/strict';
import {makeProviders} from '../deploy/providers.production.mjs';
import {makeInvitation} from '../src/domain/catalog.mjs';

const env={SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'anon-key',SUPABASE_SERVICE_ROLE_KEY:'service-key',APP_ORIGIN:'https://app.example'};
const row={id:'11111111-1111-4111-8111-111111111111',owner_id:'u1',org_id:null,slug:'anna-marco-0123456789',status:'draft',revision:1,document:makeInvitation('amalfi-botanico'),created_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:00:00Z',expires_at:null,white_label_event:false,extra_months:0,private_license:null,published_versions:null};
function fakeFetch(routes){
 const calls=[];
 const f=async(url,opts={})=>{calls.push({url,method:opts.method||'GET',auth:opts.headers?.authorization,apikey:opts.headers?.apikey,body:opts.body});
  for(const [match,reply] of routes){if(match(url,opts)){const {status=200,body=null}=typeof reply==='function'?reply(url,opts):reply;return new Response(body===null?null:JSON.stringify(body),{status,headers:{'content-type':'application/json'}})}}
  return new Response('{"message":"unexpected"}',{status:500})};
 f.calls=calls;return f;
}

test('provider requires its environment variables',async()=>{
 await assert.rejects(makeProviders({SUPABASE_URL:'https://x'}),/SUPABASE_ANON_KEY/);
});

test('private queries carry the user JWT, never the service role',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/projects'),{body:[row]}]]);
 const p=await makeProviders({...env,fetch});const store=(await p.storeFactory()).as({id:'u1',token:'user-jwt'});
 const list=await store.listProjects('u1');
 assert.equal(list.length,1);assert.equal(list[0].owner,'u1');assert.equal(list[0].published,null);
 assert.ok(fetch.calls.length>0);for(const c of fetch.calls)assert.equal(c.auth,'Bearer user-jwt');
});

test('missing row maps to 404 and quota error maps to 402',async()=>{
 const fetch=fakeFetch([
  [(u,o)=>u.includes('/rest/v1/projects')&&(o.method||'GET')==='GET',{body:[]}],
  [(u,o)=>u.includes('/rest/v1/projects')&&o.method==='POST',{status:400,body:{code:'P0001',message:'quota'}}]]);
 const store=(await (await makeProviders({...env,fetch})).storeFactory()).as({id:'u1',token:'t'});
 await assert.rejects(store.getProject(row.id,'u1'),e=>e.status===404);
 await assert.rejects(store.createProject('u1',makeInvitation('amalfi-botanico')),e=>e.status===402);
});

test('publish checks access with the user JWT then uses the service role only for the RPC',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/projects'),{body:[row]}],[u=>u.includes('/rpc/publish_project'),{status:204}]]);
 const store=(await (await makeProviders({...env,fetch})).storeFactory()).as({id:'u1',token:'user-jwt'});
 await store.publishProject(row.id,'u1',{expiresAt:'2027-01-01T23:59:59+01:00',revision:7});
 const rpc=fetch.calls.find(c=>c.url.includes('/rpc/publish_project'));assert.equal(rpc.apikey,'service-key');assert.equal(rpc.auth,undefined);
 assert.equal(fetch.calls[0].auth,'Bearer user-jwt');
 // The RPC publishes only the exact revision the server validated (no swap between check and publish).
 assert.deepEqual(JSON.parse(rpc.body),{p_id:row.id,p_revision:7,p_expires_at:'2027-01-01T23:59:59+01:00'});
 await assert.rejects(store.publishProject(row.id,'u1',{expiresAt:'x'}),e=>e.status===400);
});

test('a stale revision at publish time is a 409 conflict',async()=>{
 const {mapError}=await import('../deploy/supabase.mjs');
 assert.equal(mapError(400,{code:'P0001',message:'stale_revision'}).status,409);
});

test('public invite, guest and RSVP functions run only with the server key and hash personal tokens',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rpc/submit_rsvp'),{body:'x'}],[u=>u.includes('/rpc/public_guest'),{body:{id:'g',label:'Rossi',maxGuests:3,tokenHash:'h'}}],[u=>u.includes('/rpc/public_invitation'),{body:'null'}]]);
 const store=await (await makeProviders({...env,fetch})).storeFactory();
 const guest=await store.findGuest(row.id,'secret-token');assert.equal(guest.label,'Rossi');
 const g=JSON.parse(fetch.calls[0].body);assert.notEqual(g.p_token_hash,'secret-token');assert.match(g.p_token_hash,/^[a-f0-9]{64}$/);
 await store.addRSVP(row.id,{name:'Mario',attending:true,adults:1,children:0,email:'',dietary:'',notes:'',consent:true,tokenHash:null},row.slug);
 assert.equal(fetch.calls[0].apikey,'service-key');const call=fetch.calls[1];assert.equal(call.apikey,'service-key');assert.equal(call.auth,undefined);assert.equal(JSON.parse(call.body).p_slug,row.slug);
 await store.getPublished(row.slug);assert.equal(fetch.calls[2].apikey,'service-key');
});

test('verifyRequest reads the HttpOnly session cookie and validates it with Supabase Auth',async()=>{
 const fetch=fakeFetch([[u=>u.endsWith('/auth/v1/user'),(u,o)=>o.headers.authorization==='Bearer good'?{body:{id:'u1'}}:{status:401,body:{}}]]);
 const {authProvider}=await makeProviders({...env,fetch});
 assert.deepEqual(await authProvider.verifyRequest({headers:{cookie:'x=1; wedify_at=good'}}),{id:'u1',token:'good'});
 await assert.rejects(authProvider.verifyRequest({headers:{cookie:'wedify_at=bad'}}),e=>e.status===401);
 await assert.rejects(authProvider.verifyRequest({headers:{}}),e=>e.status===401);
});

test('uploads go to the private bucket under the owner folder with the user JWT',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/storage/v1/object/media/'),{body:{Key:'k'}}]]);
 const {storageProvider}=await makeProviders({...env,fetch});
 const out=await storageProvider.upload({kind:'image',ext:'.png',content:Buffer.from('x'),owner:'11111111-1111-4111-8111-111111111111',token:'user-jwt'});
 assert.match(out.url,/^\/media\/11111111-1111-4111-8111-111111111111\/[a-f0-9]{36}\.png$/);
 assert.equal(fetch.calls[0].auth,'Bearer user-jwt');
});

test('payments are off without Stripe keys; with keys, licenses are written with the service role and owner filter',async()=>{
 assert.equal((await makeProviders({...env,fetch:fakeFetch([])})).paymentProvider,null);
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/webhook_events'),{status:201,body:[]}],[u=>u.includes('/rest/v1/projects'),{body:[{id:row.id}]}]]);
 const {paymentProvider}=await makeProviders({...env,fetch,STRIPE_SECRET_KEY:'sk_test_x',STRIPE_WEBHOOK_SECRET:'whsec_x',STRIPE_PRICE_PREMIUM:'price_prem'});
 assert.equal(await paymentProvider.apply.recordEvent('evt_1','x'),false,'empty insert = duplicate');
 await paymentProvider.apply.setPrivateLicense(row.id,'u1','premium');
 const patch=fetch.calls.find(c=>c.method==='PATCH');
 assert.equal(patch.apikey,'service-key');assert.match(patch.url,/owner_id=eq\.u1/);assert.equal(JSON.parse(patch.body).private_license.plan,'premium');
});

test('extensions increment atomically and use the published wedding date, never the editable draft',async()=>{
 const fetch=fakeFetch([
  [u=>u.includes('/rpc/add_extra_months'),{body:{extra:6,published:{couple:{dateLocal:'2027-06-12T16:00',timezone:'Europe/Rome'}},privateLicense:{plan:'essential'},kind:'private',plan:'none'}}],
  [u=>u.includes('/rest/v1/projects'),{body:[{id:row.id}]}]]);
 const {paymentProvider}=await makeProviders({...env,fetch,STRIPE_SECRET_KEY:'sk_test_x',STRIPE_WEBHOOK_SECRET:'whsec_x'});
 await paymentProvider.apply.addExtension(row.id,'u1',6);
 const rpc=fetch.calls.find(c=>c.url.includes('/rpc/add_extra_months'));assert.equal(rpc.apikey,'service-key');
 assert.deepEqual(JSON.parse(rpc.body),{p_id:row.id,p_owner:'u1',p_months:6});
 assert.ok(!fetch.calls.some(c=>c.method==='GET'&&c.url.includes('document')),'draft must not be read');
 const patch=fetch.calls.find(c=>c.method==='PATCH');assert.match(patch.url,/extra_months=eq\.6/);
 assert.match(JSON.parse(patch.body).expires_at,/^2028-06-12T23:59:59\+02:00$/);
});

test('license writes that match no project fail loudly so the event is retried, not silently lost',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/projects'),{body:[]}]]);
 const {paymentProvider}=await makeProviders({...env,fetch,STRIPE_SECRET_KEY:'sk_test_x',STRIPE_WEBHOOK_SECRET:'whsec_x'});
 await assert.rejects(paymentProvider.apply.setPrivateLicense(row.id,'someone-else','premium'));
 await assert.rejects(paymentProvider.apply.setWhiteLabelEvent(row.id,'someone-else'));
});

test('entitlement updates ignore older Stripe events and deletions of other subscriptions',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/entitlements'),{body:[{account_id:'u1'}]}]]);
 const {paymentProvider}=await makeProviders({...env,fetch,STRIPE_SECRET_KEY:'sk_test_x',STRIPE_WEBHOOK_SECRET:'whsec_x'});
 await paymentProvider.apply.setEntitlement('u1',{plan:'agency',active:true},{subscriptionId:'sub_2',eventAt:1800000000,onlyCurrent:false});
 let p=fetch.calls.at(-1);assert.match(decodeURIComponent(p.url),/or=\(subscription_event_at\.is\.null,subscription_event_at\.lte\.1800000000\)/);
 assert.equal(JSON.parse(p.body).subscription_id,'sub_2');
 await paymentProvider.apply.setEntitlement('u1',{plan:'studio',active:false},{subscriptionId:'sub_1',eventAt:1800000100,onlyCurrent:true});
 p=fetch.calls.at(-1);assert.match(p.url,/subscription_id=eq\.sub_1/);
 await paymentProvider.apply.setEntitlement('u1',{whiteLabel:true},{subscriptionId:'sub_w',eventAt:5,onlyCurrent:false});
 p=fetch.calls.at(-1);assert.match(decodeURIComponent(p.url),/wl_event_at\.lte\.5/);assert.equal(JSON.parse(p.body).wl_subscription_id,'sub_w');
});

test('without the secret key the studio works and service-only features answer 503',async()=>{
 const fetch=fakeFetch([[u=>u.includes('/rest/v1/projects'),{body:[row]}]]);
 const {SUPABASE_SERVICE_ROLE_KEY,...noSecret}=env;
 const p=await makeProviders({...noSecret,fetch,STRIPE_SECRET_KEY:'sk_test_x',STRIPE_WEBHOOK_SECRET:'whsec_x'});
 assert.equal(p.paymentProvider,null,'payments need the service role');
 const store=(await p.storeFactory()).as({id:'u1',token:'t'});
 assert.equal((await store.listProjects()).length,1);
 await assert.rejects(store.publishProject(row.id,'u1',{expiresAt:'x',revision:1}),e=>e.status===503);
 await assert.rejects(p.storageProvider.signedUrl('a/b.png'),e=>e.status===503);
 assert.ok(!fetch.calls.some(c=>c.url.includes('/rpc/publish_project')),'no service call attempted');
});

test('database: le funzioni pubbliche dell’invito non sono più chiamabili con la chiave pubblica',async()=>{
 const {readFile}=await import('node:fs/promises');
 const sql=await readFile(new URL('../supabase/migrations/20261203000012_public_rpc_server_only.sql',import.meta.url),'utf8');
 for(const f of ['public_invitation(text)','public_guest(uuid, text)','submit_rsvp(text, text, jsonb)']){
  assert.ok(sql.includes(`revoke execute on function public.${f} from public, anon, authenticated;`),f);
  assert.ok(sql.includes(`grant execute on function public.${f} to service_role;`),f);
 }
});
