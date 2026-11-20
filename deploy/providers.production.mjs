/**
 * Provider di produzione su Supabase. Nessun segreto qui: tutto arriva da variabili d'ambiente.
 * Query private con il JWT dell'utente (RLS); service role solo per pubblicazione e URL firmati.
 */
import {randomBytes} from 'node:crypto';
import {supabaseClient} from './supabase.mjs';
import {validateConfig} from '../src/domain/catalog.mjs';
import {generateToken,tokenHash,expiryDate,planLimits} from '../src/domain/invitations.mjs';
import {verifyStripeSignature,handleEvent,createCheckout} from '../src/server/billing.mjs';
import {priceCatalog} from '../config/plans.mjs';
import {slugOf} from '../src/server/store.mjs';
import {readCookie} from '../src/server/auth-routes.mjs';

const fail=(status,message)=>Object.assign(new Error(message),{status});
const MIME={'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PROJECT_SELECT='select=*,published_versions(document,revision,published_at)';
const enc=encodeURIComponent;


const toProject=r=>({id:r.id,slug:r.slug,owner:r.owner_id,orgId:r.org_id,status:r.status,revision:r.revision,document:r.document,
 published:r.published_versions?{document:r.published_versions.document,publishedAt:r.published_versions.published_at,revision:r.published_versions.revision}:null,
 createdAt:r.created_at,updatedAt:r.updated_at,expiresAt:r.expires_at,whiteLabelEvent:r.white_label_event,extraMonths:r.extra_months,privateLicense:r.private_license});
const toGuest=r=>({id:r.id,projectId:r.project_id,label:r.label,maxGuests:r.max_guests,tokenHash:r.token_hash,createdAt:r.created_at});
const toRsvp=r=>({id:r.id,projectId:r.project_id,name:r.name,email:r.email,attending:r.attending,adults:r.adults,children:r.children,dietary:r.dietary,notes:r.notes,consent:r.consent,updatedAt:r.updated_at});

export async function makeProviders(env){
 for(const k of ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','APP_ORIGIN'])if(!env[k])throw new Error(`${k} mancante: vedi .env.example`);
 const db=supabaseClient({url:env.SUPABASE_URL.replace(/\/$/,''),anonKey:env.SUPABASE_ANON_KEY,serviceKey:env.SUPABASE_SERVICE_ROLE_KEY,fetch:env.fetch||globalThis.fetch});

 const authProvider={
  async verifyRequest(req){
   const token=readCookie(req,'velora_at');if(!token)throw fail(401,'Accesso richiesto');
   // shortcut: una chiamata ad Auth per richiesta; passare a verifica JWKS locale se la latenza diventa un problema.
   let user;try{user=await db.auth('user',{token})}catch{throw fail(401,'Sessione scaduta')}
   if(!user?.id)throw fail(401,'Accesso richiesto');
   return {id:user.id,token};
  },
  signUp:({email,password,accountKind})=>db.auth('signup',{method:'POST',body:{email,password,data:{account_kind:accountKind==='pro'?'pro':'private'}},headers:{}}).then(()=>({ok:true})),
  signIn:({email,password})=>db.auth('token?grant_type=password',{method:'POST',body:{email,password}}),
  refresh:refreshToken=>db.auth('token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refreshToken}}),
  signOut:token=>db.auth('logout',{method:'POST',token}).catch(()=>null),
  recover:email=>db.auth('recover',{method:'POST',body:{email},headers:{}}).catch(()=>null).then(()=>({ok:true})),
  updatePassword:(token,password)=>db.auth('user',{method:'PUT',token,body:{password}}).then(()=>({ok:true})),
 };

 function scoped({id:uid,token}){
  const rest=(path,opts={})=>db.rest(path,{...opts,token});
  async function getProject(id){
   const rows=await rest(`projects?${PROJECT_SELECT}&id=eq.${enc(id)}`);
   if(!rows?.length)throw fail(404,'Progetto non trovato');
   return toProject(rows[0]);
  }
  return {
   getProject:id=>getProject(id),
   listProjects:async()=>(await rest(`projects?${PROJECT_SELECT}&order=updated_at.desc`)).map(toProject),
   async createProject(owner,document){
    const check=validateConfig(document);if(!check.valid)throw fail(400,check.errors.join('; '));
    const rows=await rest(`projects?${PROJECT_SELECT}`,{method:'POST',body:{owner_id:uid,slug:slugOf(document),document},headers:{prefer:'return=representation'}});
    return toProject(rows[0]);
   },
   async updateProject(id,owner,doc,expectedRevision){
    const check=validateConfig(doc);if(!check.valid)throw fail(400,check.errors.join('; '));
    const current=await getProject(id);
    if(expectedRevision!==undefined&&expectedRevision!==current.revision)throw fail(409,'Il progetto è stato modificato in un’altra sessione: ricarica prima di salvare');
    const rows=await rest(`projects?${PROJECT_SELECT}&id=eq.${enc(id)}&revision=eq.${current.revision}`,{method:'PATCH',body:{document:doc,revision:current.revision+1,updated_at:new Date().toISOString()},headers:{prefer:'return=representation'}});
    if(!rows?.length)throw fail(409,'Il progetto è stato modificato in un’altra sessione: ricarica prima di salvare');
    return toProject(rows[0]);
   },
   async deleteProject(id){
    const rows=await rest(`projects?id=eq.${enc(id)}`,{method:'DELETE',headers:{prefer:'return=representation'}});
    if(!rows?.length)throw fail(404,'Progetto non trovato');
   },
   async publishProject(id,owner,{expiresAt}){
    await getProject(id);
    await db.rpc('publish_project',{p_id:id,p_expires_at:expiresAt},{service:true});
    return getProject(id);
   },
   async createGuestLink(projectId,owner,{label,maxGuests=2}={}){
    if(!String(label??'').trim()||String(label).length>120||!Number.isInteger(maxGuests)||maxGuests<1||maxGuests>30)throw fail(400,'Gruppo ospiti non valido');
    await getProject(projectId);
    const token=generateToken();
    const rows=await rest('guest_links',{method:'POST',body:{project_id:projectId,label:String(label).trim(),max_guests:maxGuests,token_hash:tokenHash(token)},headers:{prefer:'return=representation'}});
    return {...toGuest(rows[0]),token};
   },
   async revokeGuestLink(projectId,owner,id){
    const rows=await rest(`guest_links?id=eq.${enc(id)}&project_id=eq.${enc(projectId)}`,{method:'DELETE',headers:{prefer:'return=representation'}});
    if(!rows?.length)throw fail(404,'Link non trovato');
   },
   listGuestLinks:async id=>{await getProject(id);return (await rest(`guest_links?project_id=eq.${enc(id)}&order=created_at.asc`)).map(toGuest)},
   listRSVP:async id=>{await getProject(id);return (await rest(`rsvp_responses?project_id=eq.${enc(id)}&order=updated_at.desc`)).map(toRsvp)},
   async entitlement(){
    const rows=await rest(`entitlements?account_id=eq.${enc(uid)}`);const e=rows?.[0];
    return e?{kind:e.kind,plan:e.plan,active:e.active,whiteLabel:e.white_label,currentPeriodEnd:e.current_period_end}:{kind:'private',plan:'none',active:false,whiteLabel:false};
   },
   async stats(){
    const [projects,rsvps]=await Promise.all([rest('projects?select=id,status'),rest('rsvp_responses?select=attending,adults,children')]);
    return {projects:projects.length,live:projects.filter(p=>p.status==='published').length,confirmed:rsvps.filter(r=>r.attending).reduce((s,r)=>s+r.adults+r.children,0),responses:rsvps.length};
   },
  };
 }

 const store={
  as:scoped,
  async getPublished(slug){
   const p=await db.rpc('public_invitation',{p_slug:slug});
   return p?{id:p.id,slug:p.slug,document:p.document,publishedAt:p.publishedAt,expiresAt:p.expiresAt,branding:p.document?.branding}:null;
  },
  async findGuest(projectId,token){
   if(!token)return null;
   return (await db.rpc('public_guest',{p_project:projectId,p_token_hash:tokenHash(token)}))||null;
  },
  async addRSVP(projectId,response,slug){
   const {tokenHash:hash,...payload}=response;
   const id=await db.rpc('submit_rsvp',{p_slug:slug,p_token_hash:hash||null,p_payload:payload});
   return {id,updatedAt:new Date().toISOString()};
  },
  // Usati da pagamenti/media: sempre lato server, dopo i controlli.
  service:db,
 };

 const storageProvider={
  async upload({ext,content,owner,token}){
   if(!MIME[ext])throw fail(400,'Formato non consentito');
   const path=`${owner}/${randomBytes(18).toString('hex')}${ext}`;
   await db.storage(`object/media/${path}`,{method:'POST',token,body:content,raw:true,headers:{'content-type':MIME[ext],'x-upsert':'false'}});
   return {url:`/media/${path}`};
  },
  async signedUrl(path,seconds=3600){
   const out=await db.storage(`object/sign/media/${path}`,{method:'POST',service:true,body:{expiresIn:seconds}});
   return env.SUPABASE_URL.replace(/\/$/,'')+'/storage/v1'+out.signedURL;
  },
  mediaIsPublic:path=>db.rpc('media_is_public',{p_path:path},{service:true}),
 };

 // Scritture di licenza: solo da webhook Stripe firmato, con service role e filtro sul proprietario.
 const svc=(path,opts={})=>db.rest(path,{...opts,service:true});
 const apply={
  recordEvent:async(id,type)=>(await svc('webhook_events',{method:'POST',body:{id,type},headers:{prefer:'return=representation,resolution=ignore-duplicates'}})).length>0,
  forgetEvent:id=>svc(`webhook_events?id=eq.${enc(id)}`,{method:'DELETE'}),
  recordOrder:({accountId,projectId,product,providerRef,status})=>svc('orders?on_conflict=provider_ref',{method:'POST',body:{account_id:accountId,project_id:projectId,product,provider:'stripe',provider_ref:providerRef,status},headers:{prefer:'resolution=ignore-duplicates'}}),
  setPrivateLicense:(projectId,accountId,plan)=>svc(`projects?id=eq.${enc(projectId)}&owner_id=eq.${enc(accountId)}`,{method:'PATCH',body:{private_license:{plan,active:true,activatedAt:new Date().toISOString(),mode:'stripe'}}}),
  setWhiteLabelEvent:(projectId,accountId)=>svc(`projects?id=eq.${enc(projectId)}&owner_id=eq.${enc(accountId)}`,{method:'PATCH',body:{white_label_event:true}}),
  async addExtension(projectId,accountId,months){
   const [p]=await svc(`projects?select=extra_months,status,document,private_license&id=eq.${enc(projectId)}&owner_id=eq.${enc(accountId)}`);if(!p)return;
   const extra=p.extra_months+months,patch={extra_months:extra};
   if(p.status==='published'){
    const [e]=await svc(`entitlements?select=kind,plan&account_id=eq.${enc(accountId)}`);
    const plan=e?.kind==='pro'?e.plan:p.private_license?.plan;
    patch.expires_at=expiryDate(p.document.couple.dateLocal,p.document.couple.timezone,planLimits(plan).durationMonths,extra);
   }
   await svc(`projects?id=eq.${enc(projectId)}&owner_id=eq.${enc(accountId)}`,{method:'PATCH',body:patch});
  },
  setEntitlement:(accountId,{plan,active,currentPeriodEnd,whiteLabel})=>svc(`entitlements?account_id=eq.${enc(accountId)}`,{method:'PATCH',body:{...(plan!==undefined?{plan}:{}),...(active!==undefined?{active}:{}),...(currentPeriodEnd!==undefined?{current_period_end:currentPeriodEnd}:{}),...(whiteLabel!==undefined?{white_label:whiteLabel}:{}),updated_at:new Date().toISOString()}}),
 };
 const catalog=priceCatalog(env);
 const paymentProvider=env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET?{
  apply,
  verify:(raw,header)=>verifyStripeSignature(raw,header,env.STRIPE_WEBHOOK_SECRET),
  handle:event=>handleEvent(event,{catalog,apply}),
  checkout:({priceId,accountId,projectId})=>createCheckout({secretKey:env.STRIPE_SECRET_KEY,catalog,priceId,accountId,projectId,origin:env.APP_ORIGIN,fetch:env.fetch||globalThis.fetch}),
 }:null;

 return {authProvider,storeFactory:async()=>store,storageProvider,paymentProvider,domainProvider:null};
}
