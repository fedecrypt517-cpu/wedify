/**
 * Provider di produzione su Supabase. Nessun segreto qui: tutto arriva da variabili d'ambiente.
 * Query private con il JWT dell'utente (RLS); service role solo per pubblicazione e URL firmati.
 */
import {randomBytes,createHash} from 'node:crypto';
import {supabaseClient} from './supabase.mjs';
import {validateConfig} from '../src/domain/catalog.mjs';
import {generateToken,tokenHash} from '../src/domain/invitations.mjs';
import {verifyStripeSignature,handleEvent,createCheckout} from '../src/server/billing.mjs';
import {priceCatalog} from '../config/plans.mjs';
import {slugOf} from '../src/server/store.mjs';
import {readCookie,createLimiter} from '../src/server/auth-routes.mjs';

const fail=(status,message)=>Object.assign(new Error(message),{status});
const MIME={'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PROJECT_SELECT='select=*,published_versions(document,revision,published_at)';
const enc=encodeURIComponent;


const toProject=r=>({id:r.id,slug:r.slug,owner:r.owner_id,orgId:r.org_id,status:r.status,revision:r.revision,document:r.document,
 published:r.published_versions?{document:r.published_versions.document,publishedAt:r.published_versions.published_at,revision:r.published_versions.revision}:null,
 createdAt:r.created_at,updatedAt:r.updated_at,expiresAt:r.expires_at,whiteLabelEvent:r.white_label_event,extraMonths:r.extra_months,privateLicense:r.private_license,lockedCouple:r.locked_couple||null});
const toAccess=r=>({email:r.email,code:r.code,kind:r.kind,plan:r.plan,status:r.status,userId:r.user_id,createdAt:r.created_at,activatedAt:r.activated_at});
const toGuest=r=>({id:r.id,projectId:r.project_id,label:r.label,maxGuests:r.max_guests,tokenHash:r.token_hash,createdAt:r.created_at});
const toRsvp=r=>({id:r.id,projectId:r.project_id,name:r.name,email:r.email,attending:r.attending,adults:r.adults,children:r.children,dietary:r.dietary,notes:r.notes,consent:r.consent,people:r.people||[],side:r.side||'',linkId:r.guest_link_id||null,updatedAt:r.updated_at});

export async function makeProviders(env){
 // SUPABASE_SERVICE_ROLE_KEY is optional: without it publishing, signed media and payments answer 503.
 for(const k of ['SUPABASE_URL','SUPABASE_ANON_KEY','APP_ORIGIN'])if(!env[k])throw new Error(`${k} mancante: vedi .env.example`);
 const db=supabaseClient({url:env.SUPABASE_URL.replace(/\/$/,''),anonKey:env.SUPABASE_ANON_KEY,serviceKey:env.SUPABASE_SERVICE_ROLE_KEY,fetch:env.fetch||globalThis.fetch});

 const authProvider={
  async verifyRequest(req){
   const token=readCookie(req,'wedify_at');if(!token)throw fail(401,'Accesso richiesto');
   // shortcut: una chiamata ad Auth per richiesta; passare a verifica JWKS locale se la latenza diventa un problema.
   let user;try{user=await db.auth('user',{token})}catch{throw fail(401,'Sessione scaduta')}
   if(!user?.id)throw fail(401,'Accesso richiesto');
   return {id:user.id,token};
  },
  signUp:({email,password,accountKind})=>db.auth('signup',{method:'POST',body:{email,password,data:{account_kind:accountKind==='pro'?'pro':'private'}},headers:{}}).then(()=>({ok:true})),
  signIn:({email,password})=>db.auth('token?grant_type=password',{method:'POST',body:{email,password}}),
  // Codici di accesso: l'account nasce già confermato (nessuna email) e si sospende con il ban di Supabase Auth.
  createUser:({email,password,accountKind})=>db.auth('admin/users',{method:'POST',service:true,body:{email,password,email_confirm:true,user_metadata:{account_kind:accountKind==='pro'?'pro':'private'}}}),
  setBanned:(id,on)=>db.auth(`admin/users/${enc(id)}`,{method:'PUT',service:true,body:{ban_duration:on?'876000h':'none'}}),
  refresh:refreshToken=>db.auth('token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refreshToken}}),
  signOut:token=>db.auth('logout',{method:'POST',token}).catch(()=>null),
  recover:email=>db.auth('recover',{method:'POST',body:{email},headers:{}}).catch(()=>null).then(()=>({ok:true})),
  // Cancellazione account (GDPR): prima i file nella cartella dell'utente, poi l'utente; il DB elimina il resto a cascata.
  async deleteAccount(id){
   if(!/^[0-9a-f-]{36}$/.test(id))throw fail(400,'Utente non valido');
   for(;;){
    const files=await db.storage('object/list/media',{method:'POST',service:true,body:{prefix:id,limit:1000,offset:0}});
    if(!files?.length)break;
    await db.storage('object/media',{method:'DELETE',service:true,body:{prefixes:files.map(f=>`${id}/${f.name}`)}});
    if(files.length<1000)break;
   }
   await db.auth(`admin/users/${id}`,{method:'DELETE',service:true});
  },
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
   // Area admin: il profilo si legge col JWT dell'utente (RLS: solo la propria riga); le scritture passano dalle policy is_admin.
   async isAdmin(){const r=await rest(`profiles?select=is_admin&id=eq.${enc(uid)}`);return !!r?.[0]?.is_admin},
   async saveSiteTemplate({id,name,description='',collection,document}){
    await rest('site_templates?on_conflict=id',{method:'POST',body:{id,name,description,collection,document,created_by:uid,updated_by:uid,updated_at:new Date().toISOString()},headers:{prefer:'resolution=merge-duplicates,return=minimal'}})},
   async deleteSiteTemplate(id){await rest(`site_templates?id=eq.${enc(id)}`,{method:'DELETE'})},
   async saveSiteSettings(partial){
    const rows=Object.entries(partial).map(([key,value])=>({key,value,updated_by:uid,updated_at:new Date().toISOString()}));
    if(rows.length)await rest('site_settings?on_conflict=key',{method:'POST',body:rows,headers:{prefer:'resolution=merge-duplicates,return=minimal'}})},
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
   async publishProject(id,owner,{expiresAt,revision}){
    if(!Number.isInteger(revision))throw fail(400,'Revisione mancante');
    await getProject(id);
    // Publishes exactly the revision the API validated; a concurrent edit makes the RPC fail (409).
    await db.rpc('publish_project',{p_id:id,p_revision:revision,p_expires_at:expiresAt},{service:true});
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
   // Wedding Organizer: riga unica per progetto (RLS: solo il proprietario), revisione controllata nel filtro.
   async getOrganizer(id){await getProject(id);const r=await rest(`organizers?select=data,revision,updated_at&project_id=eq.${enc(id)}`);return r?.[0]?{data:r[0].data,revision:r[0].revision,updatedAt:r[0].updated_at}:null},
   async saveOrganizer(id,owner,data,expectedRevision){
    await getProject(id);const conflict=()=>fail(409,'L’organizer è stato modificato in un’altra sessione: ricarica prima di salvare');
    const rows=expectedRevision===0
     ?await rest('organizers',{method:'POST',body:{project_id:id,data,revision:1},headers:{prefer:'return=representation'}}).catch(e=>{throw e.status===409?conflict():e})
     :await rest(`organizers?project_id=eq.${enc(id)}&revision=eq.${Number(expectedRevision)}`,{method:'PATCH',body:{data,revision:expectedRevision+1,updated_at:new Date().toISOString()},headers:{prefer:'return=representation'}});
    if(!rows?.length)throw conflict();return {data:rows[0].data,revision:rows[0].revision,updatedAt:rows[0].updated_at};
   },
   listGuestLinks:async id=>{await getProject(id);return (await rest(`guest_links?project_id=eq.${enc(id)}&order=created_at.asc`)).map(toGuest)},
   listRSVP:async id=>{await getProject(id);return (await rest(`rsvp_responses?project_id=eq.${enc(id)}&order=updated_at.desc`)).map(toRsvp)},
   async entitlement(){
    const rows=await rest(`entitlements?account_id=eq.${enc(uid)}`);const e=rows?.[0];
    return e?{kind:e.kind,plan:e.plan,active:e.active,whiteLabel:e.white_label,periodStart:e.period_start,currentPeriodEnd:e.current_period_end}:{kind:'private',plan:'none',active:false,whiteLabel:false};
   },
   // Matrimoni dei professionisti: consumo atomico nel database (use_wedding), conteggio dalle righe dell'account.
   async useWedding(owner,projectId){try{return await db.rpc('use_wedding',{p_account:uid,p_project:projectId},{service:true})===true}catch(e){if(/wedding_quota|plan_inactive|plan_expired/.test(e.message||''))throw fail(402,'Limite di matrimoni del piano raggiunto o piano non attivo');throw e}},
   async weddingsUsed(owner,since){return (await rest(`wedding_credits?select=project_id&account_id=eq.${enc(uid)}&used_at=gte.${enc(since)}`)).length},
   async stats(){
    const [projects,rsvps]=await Promise.all([rest('projects?select=id,status'),rest('rsvp_responses?select=attending,adults,children')]);
    return {projects:projects.length,live:projects.filter(p=>p.status==='published').length,confirmed:rsvps.filter(r=>r.attending).reduce((s,r)=>s+r.adults+r.children,0),responses:rsvps.length};
   },
  };
 }

 const store={
  as:scoped,
  async getPublished(slug){
   const p=await db.rpc('public_invitation',{p_slug:slug},{service:true});
   return p?{id:p.id,slug:p.slug,document:p.document,publishedAt:p.publishedAt,expiresAt:p.expiresAt,branding:p.document?.branding}:null;
  },
  async findGuest(projectId,token){
   if(!token)return null;
   return (await db.rpc('public_guest',{p_project:projectId,p_token_hash:tokenHash(token)},{service:true}))||null;
  },
  async addRSVP(projectId,response,slug){
   const {tokenHash:hash,...payload}=response;
   const id=await db.rpc('submit_rsvp',{p_slug:slug,p_token_hash:hash||null,p_payload:payload},{service:true});
   return {id,updatedAt:new Date().toISOString()};
  },
  // Catalogo del sito: letto dal server con la service role. Senza chiave o con Supabase giù si torna ai valori di codice.
  async siteData(){
   try{const [rows,sets]=await Promise.all([db.rest('site_templates?select=id,name,description,collection,document',{service:true}),db.rest('site_settings?select=key,value',{service:true})]);
    return {rows:rows||[],settings:Object.fromEntries((sets||[]).map(s=>[s.key,s.value]))}}
   catch{return null}   // il server distingue il guasto dai dati vuoti
  },
  // Codici di accesso: tabella senza permessi per anon/authenticated, solo service role dopo il controllo admin del server.
  accessList:async()=>(await svc('access_codes?select=*&order=created_at.desc')).map(toAccess),
  accessGet:async email=>{const r=await svc(`access_codes?email=eq.${enc(email)}`);return r?.[0]?toAccess(r[0]):null},
  accessCreate:async row=>toAccess((await svc('access_codes',{method:'POST',body:{email:row.email,code:row.code,kind:row.kind,plan:row.plan,status:row.status,created_by:row.createdBy},headers:{prefer:'return=representation'}}))[0]),
  async accessUpdate(email,patch,from){
   const body={...(patch.status?{status:patch.status}:{}),...(patch.userId?{user_id:patch.userId}:{}),...(patch.activatedAt?{activated_at:patch.activatedAt}:{})};
   const r=await svc(`access_codes?email=eq.${enc(email)}&status=in.(${from.join(',')})`,{method:'PATCH',body,headers:{prefer:'return=representation'}});
   return r?.[0]?toAccess(r[0]):null;
  },
  grantAccess:(id,{kind,plan,active,periodStart,currentPeriodEnd})=>svc(`entitlements?account_id=eq.${enc(id)}`,{method:'PATCH',body:{...(kind?{kind}:{}),...(plan?{plan}:{}),active,...(periodStart?{period_start:periodStart}:{}),...(currentPeriodEnd?{current_period_end:currentPeriodEnd}:{}),updated_at:new Date().toISOString()}}),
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
 const patchOwned=async(projectId,accountId,body)=>{
  const rows=await svc(`projects?id=eq.${enc(projectId)}&owner_id=eq.${enc(accountId)}`,{method:'PATCH',body,headers:{prefer:'return=representation'}});
  if(!rows?.length)throw fail(404,'Progetto del pagamento non trovato');
 };
 const apply={
  recordEvent:async(id,type)=>(await svc('webhook_events',{method:'POST',body:{id,type},headers:{prefer:'return=representation,resolution=ignore-duplicates'}})).length>0,
  forgetEvent:id=>svc(`webhook_events?id=eq.${enc(id)}`,{method:'DELETE'}),
  recordOrder:({accountId,projectId,product,providerRef,status})=>svc('orders?on_conflict=provider_ref',{method:'POST',body:{account_id:accountId,project_id:projectId,product,provider:'stripe',provider_ref:providerRef,status},headers:{prefer:'resolution=ignore-duplicates'}}),
  setPrivateLicense:(projectId,accountId,plan)=>patchOwned(projectId,accountId,{private_license:{plan,active:true,activatedAt:new Date().toISOString(),mode:'stripe'}}),
  setWhiteLabelEvent:(projectId,accountId)=>patchOwned(projectId,accountId,{white_label_event:true}),
  // White Label account and plan subscriptions are tracked separately (sub id + Stripe event time) so neither overwrites the other.
  entitlement:async accountId=>{const e=(await svc(`entitlements?account_id=eq.${enc(accountId)}`))?.[0];return e?{kind:e.kind,plan:e.plan,active:e.active,periodStart:e.period_start,currentPeriodEnd:e.current_period_end}:null},
  setEntitlement:(accountId,{plan,active,periodStart,currentPeriodEnd,whiteLabel},{subscriptionId,eventAt,onlyCurrent})=>{
   const [idCol,atCol]=whiteLabel!==undefined?['wl_subscription_id','wl_event_at']:['subscription_id','subscription_event_at'];
   const t=Number(eventAt)||0;
   const filter=`account_id=eq.${enc(accountId)}&or=(${atCol}.is.null,${atCol}.lte.${t})`+(onlyCurrent?`&${idCol}=eq.${enc(subscriptionId)}`:'');
   return svc(`entitlements?${filter}`,{method:'PATCH',body:{...(plan!==undefined?{plan}:{}),...(active!==undefined?{active}:{}),...(periodStart!==undefined?{period_start:periodStart}:{}),...(currentPeriodEnd!==undefined?{current_period_end:currentPeriodEnd}:{}),...(whiteLabel!==undefined?{white_label:whiteLabel}:{}),[idCol]:subscriptionId,[atCol]:t,updated_at:new Date().toISOString()}});
  },
 };
 const catalog=priceCatalog(env);
 const paymentProvider=env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET&&env.SUPABASE_SERVICE_ROLE_KEY?{
  apply,
  verify:(raw,header)=>verifyStripeSignature(raw,header,env.STRIPE_WEBHOOK_SECRET),
  handle:event=>handleEvent(event,{catalog,apply}),
  checkout:({priceId,accountId,accountKind,projectId})=>createCheckout({secretKey:env.STRIPE_SECRET_KEY,catalog,priceId,accountId,accountKind,projectId,origin:env.APP_ORIGIN,fetch:env.fetch||globalThis.fetch}),
 }:null;

 // Limite condiviso tra le istanze serverless: contatore atomico in Postgres (rate_hit), chiavi hashate (niente IP/email in chiaro).
 // Se il database non risponde si ricade sul limite locale, mai su nessun limite.
 const localLimit=createLimiter();
 const rateLimit=env.SUPABASE_SERVICE_ROLE_KEY?async(key,max,windowMs)=>{
  try{return await db.rpc('rate_hit',{p_key:createHash('sha256').update(key).digest('hex'),p_max:max,p_window_seconds:Math.ceil(windowMs/1000)},{service:true})===true}
  catch{return localLimit(key,max,windowMs)}}:localLimit;
 return {authProvider,storeFactory:async()=>store,storageProvider,paymentProvider,domainProvider:null,rateLimit};
}
