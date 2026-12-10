import {timingSafeEqual} from 'node:crypto';
import {ACCESS_PLANS} from '../domain/access.mjs';
/** Sessione via cookie HttpOnly: i token Supabase non arrivano mai al JavaScript del browser. */
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const invalid=(message,status=400)=>Object.assign(new Error(message),{status});

export function readCookie(req,name){
 for(const part of String(req.headers?.cookie||'').split(';')){const i=part.indexOf('=');if(i>0&&part.slice(0,i).trim()===name)return decodeURIComponent(part.slice(i+1).trim())}
 return '';
}
const cookie=(name,value,maxAge,path='/')=>`${name}=${encodeURIComponent(value)}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
const sessionCookies=s=>[cookie('wedify_at',s.access_token,Math.min(Number(s.expires_in)||3600,86400)),cookie('wedify_rt',s.refresh_token,2592000,'/api/auth')];
export const clearCookies=()=>[cookie('wedify_at','',0),cookie('wedify_rt','',0,'/api/auth')];

// Limite in memoria per istanza: usato in locale e come riserva se il limite condiviso (Supabase rate_hit) non risponde.
export function createLimiter(){
 const hits=new Map();
 return (key,max,windowMs)=>{const now=Date.now();const list=(hits.get(key)||[]).filter(t=>now-t<windowMs);list.push(now);hits.set(key,list);if(hits.size>50000)for(const [k,v] of hits)if(now-v.at(-1)>=windowMs)hits.delete(k);return list.length<=max};
}

function checkPassword(password){
 if(typeof password!=='string'||password.length<10||password.length>72)throw invalid('La password deve avere tra 10 e 72 caratteri');
}

const sameCode=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const addMonths=(d,n)=>{const x=new Date(d);x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString()};

export function createAuthRoutes({authProvider,limit,clientIp,actor,store}){
 const AUTH_PATHS=new Set(['code','signup','login','logout','refresh','recover','session','password']);
 return async function handle(req,res,{pathname,method,send,jsonBody}){
  const m=/^\/api\/auth\/([a-z]+)$/.exec(pathname);if(!m||!AUTH_PATHS.has(m[1]))return false;
  if(!authProvider?.signIn)return send(res,404,{error:'Non disponibile in questa modalità'}),true;
  if(method!=='POST')return send(res,405,{error:'Metodo non consentito'}),true;
  const op=m[1],b=await jsonBody(req),ip=clientIp(req);
  const email=String(b.email??'').trim().toLowerCase();
  if(['code','signup','login','recover'].includes(op)&&(!await limit(`auth:${op}:${ip}`,30,15*60000)||!await limit(`auth:${op}:${ip}:${email}`,10,15*60000)))throw invalid('Troppi tentativi, riprova tra qualche minuto',429);
  // Pagamenti sospesi: gli account nascono solo da un codice di accesso dato dall'amministratore.
  if(op==='signup')throw invalid('La registrazione è su invito: inserite l’email e il codice di accesso ricevuto',403);
  if(op==='code'){
   // Stessa risposta per email sconosciuta, codice sbagliato o codice già usato/bloccato: non si scopre chi è registrato.
   const code=String(b.code??'').trim().toUpperCase(),row=EMAIL.test(email)&&await store.accessGet?.(email);
   if(!row||row.status!=='pending'||!sameCode(code,row.code))throw invalid('Email o codice di accesso non validi');
   if(b.password===undefined)return send(res,200,{ok:true,needPassword:true}),true;
   checkPassword(b.password);
   const plan=Object.values(ACCESS_PLANS).find(p=>p.plan===row.plan)||ACCESS_PLANS.sposi;
   const user=await authProvider.createUser({email,password:b.password,accountKind:plan.kind});
   const now=new Date().toISOString();
   if(!await store.accessUpdate(email,{status:'active',userId:user.id,activatedAt:now},['pending']))throw invalid('Codice già usato',409);
   await store.grantAccess(user.id,{kind:plan.kind,plan:plan.plan,active:true,...(plan.kind==='pro'?{periodStart:now,currentPeriodEnd:addMonths(now,12)}:{})});
   const s=await authProvider.signIn({email,password:b.password});
   return send(res,200,{ok:true},{'set-cookie':sessionCookies(s)}),true;
  }
  if(op==='login'){
   if(!EMAIL.test(email)||typeof b.password!=='string')throw invalid('Email o password non corretti',401);
   const s=await authProvider.signIn({email,password:b.password});
   return send(res,200,{ok:true},{'set-cookie':sessionCookies(s)}),true;
  }
  if(op==='refresh'){
   const rt=readCookie(req,'wedify_rt');
   if(!rt||!await limit(`auth:refresh:${ip}`,60,15*60000))return send(res,401,{error:'Sessione scaduta'},{'set-cookie':clearCookies()}),true;
   try{const s=await authProvider.refresh(rt);return send(res,200,{ok:true},{'set-cookie':sessionCookies(s)}),true}
   catch{return send(res,401,{error:'Sessione scaduta'},{'set-cookie':clearCookies()}),true}
  }
  if(op==='logout'){
   const at=readCookie(req,'wedify_at');if(at)await authProvider.signOut(at);
   return send(res,200,{ok:true},{'set-cookie':clearCookies()}),true;
  }
  if(op==='recover'){
   if(EMAIL.test(email))await authProvider.recover(email);
   return send(res,200,{ok:true,message:'Se l’indirizzo è registrato riceverai un’email'}),true;
  }
  if(op==='session'){
   // Token arrivati dal link email (conferma o recupero password): validati prima di diventare cookie.
   if(typeof b.access_token!=='string'||typeof b.refresh_token!=='string'||!await limit(`auth:session:${ip}`,20,15*60000))throw invalid('Collegamento non valido',401);
   try{await authProvider.verifyRequest({headers:{cookie:`wedify_at=${encodeURIComponent(b.access_token)}`}})}catch{throw invalid('Collegamento non valido o scaduto',401)}
   return send(res,200,{ok:true},{'set-cookie':sessionCookies({access_token:b.access_token,refresh_token:b.refresh_token,expires_in:3600})}),true;
  }
  if(op==='password'){
   const a=await actor(req);checkPassword(b.password);
   await authProvider.updatePassword(a.token,b.password);
   return send(res,200,{ok:true}),true;
  }
  return false;
 };
}
