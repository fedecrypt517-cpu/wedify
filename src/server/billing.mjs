/** Pagamenti Stripe: checkout creato dal server, licenze attivate solo da webhook firmati e idempotenti. */
import {createHmac,timingSafeEqual} from 'node:crypto';
const fail=(status,message)=>Object.assign(new Error(message),{status});

export function verifyStripeSignature(rawBody,header,secret,toleranceSec=300,nowMs=Date.now()){
 const parts=Object.fromEntries(String(header||'').split(',').map(p=>p.split('=')).filter(p=>p.length===2).map(([k,v])=>[k.trim(),v]));
 const sigs=String(header||'').split(',').filter(p=>p.startsWith('v1=')).map(p=>p.slice(3));
 const t=Number(parts.t);
 if(!t||!sigs.length)throw fail(400,'Firma webhook mancante');
 if(Math.abs(nowMs/1000-t)>toleranceSec)throw fail(400,'Firma webhook scaduta');
 const expected=createHmac('sha256',secret).update(`${t}.${rawBody}`).digest();
 if(!sigs.some(s=>{const b=Buffer.from(s,'hex');return b.length===expected.length&&timingSafeEqual(b,expected)}))throw fail(400,'Firma webhook non valida');
 try{return JSON.parse(String(rawBody))}catch{throw fail(400,'Evento non valido')}
}

const ACTIVE=new Set(['active','trialing']);

export async function handleEvent(event,{catalog,apply}){
 if(!(await apply.recordEvent(event.id,event.type)))return {duplicate:true};
 try{return await applyEvent(event,{catalog,apply})}
 catch(e){await apply.forgetEvent?.(event.id).catch(()=>{});throw e}
}

async function applyEvent(event,{catalog,apply}){
 const obj=event.data?.object||{};
 if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
  const {account_id:accountId,project_id:projectId,price_id:priceId}=obj.metadata||{};
  const item=catalog[priceId];
  if(!item||!accountId||obj.payment_status!=='paid')return {ignored:true};
  await apply.recordOrder({accountId,projectId:projectId||null,product:item.product,providerRef:obj.id,status:'paid'});
  if(item.product==='private_event'&&projectId)await apply.setPrivateLicense(projectId,accountId,item.plan);
  else if(item.product==='white_label_event'&&projectId)await apply.setWhiteLabelEvent(projectId,accountId);
  else if(item.product==='pro_plan'){   // pacchetto annuale: 12 mesi dal pagamento
   const start=new Date((Number(event.created)||Date.now()/1000)*1000),end=new Date(start);end.setUTCFullYear(end.getUTCFullYear()+1);
   await apply.setEntitlement(accountId,{plan:item.plan,active:true,periodStart:start.toISOString(),currentPeriodEnd:end.toISOString()},{subscriptionId:obj.id,eventAt:event.created});
  }else if(item.product==='pro_upgrade'){   // passaggio di piano: stessa scadenza, solo dal piano attivo indicato
   const e=await apply.entitlement(accountId);
   if(!e?.active||e.plan!==item.from)return {ignored:true};
   await apply.setEntitlement(accountId,{plan:item.plan},{subscriptionId:obj.id,eventAt:event.created});
  }
  else return {ignored:true};
  return {applied:item.product};
 }
 if(event.type.startsWith('customer.subscription.')){
  const accountId=obj.metadata?.account_id;const item=catalog[obj.items?.data?.[0]?.price?.id];
  if(!accountId||!item)return {ignored:true};
  const deleted=event.type==='customer.subscription.deleted',active=!deleted&&ACTIVE.has(obj.status);
  // Stripe may deliver events out of order: the store applies only newer events, and a deletion only to the current subscription.
  const guard={subscriptionId:obj.id,eventAt:event.created,onlyCurrent:deleted};
  if(item.product==='white_label_account')await apply.setEntitlement(accountId,{whiteLabel:active},guard);
  else if(item.product==='organization_subscription')await apply.setEntitlement(accountId,{plan:item.plan,active,currentPeriodEnd:obj.current_period_end?new Date(obj.current_period_end*1000).toISOString():null},guard);
  else return {ignored:true};
  return {applied:item.product};
 }
 // shortcut: rimborsi e contestazioni (charge.refunded, charge.dispute.*) sono solo registrati; revoca automatica da definire con l'utente.
 return {ignored:true};
}

// Products that actually change something for each account kind (pro publish uses entitlements, private uses the project license).
const PRODUCTS_FOR={private:['private_event','white_label_event'],pro:['pro_plan','pro_upgrade','white_label_account','white_label_event']};
export async function createCheckout({secretKey,catalog,priceId,accountId,accountKind,projectId,origin,fetch=globalThis.fetch}){
 const item=catalog[priceId];if(!item)throw fail(400,'Prodotto non disponibile');
 if(!PRODUCTS_FOR[accountKind]?.includes(item.product))throw fail(400,'Prodotto non disponibile per questo tipo di account');
 const subscription=item.product==='white_label_account',perAccount=subscription||item.product==='pro_plan'||item.product==='pro_upgrade';
 if(!perAccount&&!projectId)throw fail(400,'Seleziona il matrimonio');
 const meta={account_id:accountId,price_id:priceId,...(projectId?{project_id:projectId}:{})};
 const form=new URLSearchParams({mode:subscription?'subscription':'payment','line_items[0][price]':priceId,'line_items[0][quantity]':'1',success_url:`${origin}/plans?checkout=ok`,cancel_url:`${origin}/plans?checkout=annullato`,client_reference_id:accountId});
 for(const [k,v] of Object.entries(meta)){form.set(`metadata[${k}]`,v);if(subscription)form.set(`subscription_data[metadata][${k}]`,v)}
 const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{authorization:`Bearer ${secretKey}`,'content-type':'application/x-www-form-urlencoded'},body:form.toString()});
 const data=await res.json().catch(()=>({}));
 if(!res.ok||!data.url)throw fail(502,'Checkout non disponibile');
 return {url:data.url};
}
