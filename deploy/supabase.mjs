/** Client HTTP minimale per Supabase (PostgREST, Auth, Storage) senza dipendenze npm. */
const fail=(status,message)=>Object.assign(new Error(message),{status});

// Traduce gli errori del DB in risposte HTTP senza esporre dettagli interni.
export function mapError(status,data){
 const code=data?.code,msg=String(data?.message||data?.msg||data?.error_description||'');
 if(code==='P0001'&&msg==='stale_revision')return fail(409,'Il progetto è cambiato durante la pubblicazione: riprova');
 if(code==='P0001'&&msg==='quota')return fail(402,'Limite di progetti raggiunto per questo piano');
 if(code==='P0002')return fail(404,'Risorsa non trovata');
 if(code==='22023'||code==='22P02'||code==='23514')return fail(400,'Dati non validi');
 if(code==='42501'){
  const reasons={rsvp_closed:'RSVP non disponibile',rsvp_deadline:'Termine RSVP scaduto',personal_disabled:'Link personale disattivato',general_disabled:'Richiesto link personale',bad_token:'Link personale non valido'};
  return reasons[msg]?fail(403,reasons[msg]):fail(404,'Risorsa non trovata');
 }
 if(code==='23505')return fail(409,'Elemento già esistente');
 if(code==='54000')return fail(429,'Limite di risposte raggiunto per questo invito');
 if(data?.error_code==='user_banned'||/banned/i.test(msg))return fail(403,'Account sospeso: contattate Wedify');
 if(data?.error_code==='email_exists'||/already (been )?registered/i.test(msg))return fail(409,'Esiste già un account con questa email');
 if(status===401||status===403)return fail(401,'Sessione non valida');
 if(status===400&&/invalid login|invalid_credentials/i.test(msg))return fail(401,'Email o password non corretti');
 if(status===422||status===400)return fail(400,msg&&msg.length<200?msg:'Richiesta non valida');
 if(status===429)return fail(429,'Troppe richieste, riprova più tardi');
 return fail(502,'Servizio dati temporaneamente non disponibile');
}

export function supabaseClient({url,anonKey,serviceKey,fetch=globalThis.fetch}){
 async function call(path,{method='GET',token,service=false,body,headers={},raw=false}={}){
  if(service&&!serviceKey)throw fail(503,'Funzione non ancora attiva su questo ambiente (chiave server Supabase mancante)');
  const key=service?serviceKey:anonKey;
  const res=await fetch(url+path,{method,headers:{apikey:key,...(token&&!service?{authorization:`Bearer ${token}`}:{}),...(body!==undefined&&!raw?{'content-type':'application/json'}:{}),...headers},body:raw?body:(body===undefined?undefined:JSON.stringify(body))});
  const text=await res.text();let data=null;try{data=text?JSON.parse(text):null}catch{data=text}
  if(!res.ok)throw mapError(res.status,data);
  return data;
 }
 return {
  call,
  rest:(path,opts)=>call('/rest/v1/'+path,opts),
  rpc:(name,args,opts={})=>call('/rest/v1/rpc/'+name,{...opts,method:'POST',body:args}),
  auth:(path,opts)=>call('/auth/v1/'+path,opts),
  storage:(path,opts)=>call('/storage/v1/'+path,opts),
 };
}
