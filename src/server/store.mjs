import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomUUID,randomBytes} from 'node:crypto';
import {makeInvitation,validateConfig} from '../domain/catalog.mjs';
import {generateToken,tokenHash,guestDataDeadline} from '../domain/invitations.mjs';

const clone=x=>structuredClone(x);
export function slugOf(doc){
 const base=`${doc.couple.one}-${doc.couple.two}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,45)||'invito';
 return `${base}-${randomBytes(12).toString('hex')}`;
}
const initial=()=>({version:1,projects:[],guestLinks:[],rsvps:[],entitlements:{'couple-demo':{kind:'private',plan:'none',active:false,whiteLabel:false},'studio-demo':{kind:'pro',plan:'pro50',active:true,whiteLabel:false,periodStart:'2026-01-01T00:00:00.000Z',currentPeriodEnd:'2099-01-01T00:00:00.000Z'}},credits:[],activity:[],site:{templates:[],settings:{}}});
export async function createStore(filePath,{seed=false}={}){
 let db;let fresh=false;
 try{db=JSON.parse(await readFile(filePath,'utf8'))}catch(err){if(err.code!=='ENOENT')throw err;db=initial();fresh=true}
 db.site??={templates:[],settings:{}};   // file salvati prima dell'area admin
 db.access??=[];   // codici di accesso (file salvati prima dei codici)
 await mkdir(dirname(filePath),{recursive:true});
 let writing=Promise.resolve();
 async function persist(){const serialized=JSON.stringify(db,null,2);writing=writing.catch(()=>{}).then(async()=>{const path=`${filePath}.${randomUUID()}.tmp`;await writeFile(path,serialized,{mode:0o600});await rename(path,filePath)});return writing}
 function access(projectId,owner){const p=db.projects.find(p=>p.id===projectId && p.owner===owner);if(!p)throw Object.assign(new Error('Progetto non trovato'),{status:404});return p}
 function unsafeProject(projectId){return db.projects.find(p=>p.id===projectId)}
 async function createProject(owner,document){
  const check=validateConfig(document);if(!check.valid)throw Object.assign(new Error(check.errors.join('; ')),{status:400});
  const now=new Date().toISOString(),p={id:randomUUID(),slug:slugOf(document),owner,status:'draft',revision:1,document:clone(document),published:null,createdAt:now,updatedAt:now,expiresAt:null,whiteLabelEvent:false,extraMonths:0,privateLicense:null};
  db.projects.push(p);await persist();return clone(p);
 }
 async function updateProject(id,owner,doc,expectedRevision){
  const p=access(id,owner),check=validateConfig(doc);if(!check.valid)throw Object.assign(new Error(check.errors.join('; ')),{status:400});
  if(expectedRevision!==undefined && expectedRevision!==p.revision)throw Object.assign(new Error('Il progetto è stato modificato in un’altra sessione: ricarica prima di salvare'),{status:409});
  p.document=clone(doc);p.revision++;p.updatedAt=new Date().toISOString();await persist();return clone(p);
 }
 async function publishProject(id,owner,{publishedAt=new Date().toISOString(),expiresAt}){
  const p=access(id,owner);p.lockedCouple??={one:p.document.couple.one,two:p.document.couple.two};p.published={document:clone(p.document),publishedAt,revision:p.revision};p.status='published';p.expiresAt=expiresAt;p.updatedAt=new Date().toISOString();await persist();return clone(p);
 }
 async function createGuestLink(projectId,owner,{label,maxGuests=2}){
  access(projectId,owner);
  if(!String(label??'').trim()||String(label).length>120||!Number.isInteger(maxGuests)||maxGuests<1||maxGuests>30)throw Object.assign(new Error('Gruppo ospiti non valido'),{status:400});
  const token=generateToken();const guest={id:randomUUID(),projectId,label:String(label).trim(),maxGuests,tokenHash:tokenHash(token),createdAt:new Date().toISOString()};
  db.guestLinks.push(guest);await persist();return {...clone(guest),token};
 }
 async function revokeGuestLink(projectId,owner,id){access(projectId,owner);const g=db.guestLinks.find(x=>x.id===id&&x.projectId===projectId);if(!g)throw Object.assign(new Error('Link non trovato'),{status:404});db.guestLinks=db.guestLinks.filter(x=>x.id!==id);await persist();}
 async function addRSVP(projectId,{edit,...response}){
  if(!unsafeProject(projectId))throw Object.assign(new Error('Progetto non trovato'),{status:404});
  // Personalized tokens identify a guest group; general links use name/email as a best-effort dedupe key.
  const normalizedName=response.name.toLocaleLowerCase('it-IT').trim(),normalizedEmail=(response.email||'').toLowerCase().trim();
  const identity=response.tokenHash?'personal:'+response.tokenHash:'general:'+(edit||normalizedName+'|'+normalizedEmail);
  const existing=db.rsvps.find(r=>r.projectId===projectId&&r.identity===identity);
  const now=new Date().toISOString();const record={...response,projectId,identity,updatedAt:now,id:existing?.id||randomUUID()};
  if(existing)db.rsvps[db.rsvps.indexOf(existing)]=record;else db.rsvps.push(record);
  await persist();return {id:record.id,updatedAt:now};
 }
 async function changeEntitlement(owner,patch){const e=db.entitlements[owner];if(!e)throw Object.assign(new Error('Account assente'),{status:404});db.entitlements[owner]={...e,...patch};await persist();return clone(db.entitlements[owner]);}
 async function activatePrivatePlan(id,owner,plan){const p=access(id,owner);if(!['essential','premium','luxury'].includes(plan))throw Object.assign(new Error('Piano privato non valido'),{status:400});p.privateLicense={plan,active:true,activatedAt:new Date().toISOString(),mode:'demo'};await persist();return clone(p)}
 async function grantWhiteLabelEvent(id,owner,enabled=true){const p=access(id,owner);p.whiteLabelEvent=!!enabled;await persist();return clone(p)}
 // Matrimoni dei professionisti: una riga alla prima pubblicazione, che resta anche se il progetto viene eliminato.
 async function useWedding(owner,projectId){db.credits??=[];if(db.credits.some(c=>c.owner===owner&&c.projectId===projectId))return false;db.credits.push({owner,projectId,usedAt:new Date().toISOString()});await persist();return true}
 const weddingsUsed=async(owner,since)=>(db.credits||[]).filter(c=>c.owner===owner&&c.usedAt>=since).length;
 // Dati degli invitati (risposte e link personali) cancellati RETENTION_DAYS dopo il matrimonio.
 async function purgeGuestData(now=new Date()){
  const today=now.toISOString().slice(0,10),gone=new Set(db.projects.filter(p=>today>guestDataDeadline((p.published?.document||p.document).couple.dateLocal)).map(p=>p.id));
  const hit=new Set([...db.rsvps,...db.guestLinks].filter(x=>gone.has(x.projectId)).map(x=>x.projectId));
  if(!hit.size)return 0;
  db.rsvps=db.rsvps.filter(x=>!hit.has(x.projectId));db.guestLinks=db.guestLinks.filter(x=>!hit.has(x.projectId));await persist();return hit.size;
 }
 // Codici di accesso: righe per email; l'aggiornamento parte solo dagli stati indicati (niente doppio uso dello stesso codice).
 const accessGet=async email=>clone(db.access.find(r=>r.email===email)||null);
 async function accessCreate(row){if(db.access.some(r=>r.email===row.email))throw Object.assign(new Error('Elemento già esistente'),{status:409});db.access.push(clone(row));await persist();return clone(row)}
 async function accessUpdate(email,patch,from){const r=db.access.find(x=>x.email===email&&from.includes(x.status));if(!r)return null;Object.assign(r,patch);await persist();return clone(r)}
 async function grantAccess(owner,patch){db.entitlements[owner]={kind:'private',plan:'none',active:false,whiteLabel:false,...db.entitlements[owner],...patch};await persist()}
 // Area admin (demo): studio-demo è l'amministratore; template e impostazioni nello stesso file.
 const isAdmin=async owner=>owner==='studio-demo';
 async function saveSiteTemplate(row,by){const now=new Date().toISOString(),old=db.site.templates.find(t=>t.id===row.id),next={...clone(row),createdBy:old?.createdBy||by,createdAt:old?.createdAt||now,updatedBy:by,updatedAt:now};
  db.site.templates=old?db.site.templates.map(t=>t.id===row.id?next:t):[...db.site.templates,next];await persist();return clone(next)}
 async function deleteSiteTemplate(id){db.site.templates=db.site.templates.filter(t=>t.id!==id);await persist()}
 async function saveSiteSettings(partial,by){db.site.settings={...db.site.settings,...clone(partial)};await persist();return clone(db.site.settings)}
 async function deleteProject(id,owner){access(id,owner);db.projects=db.projects.filter(x=>x.id!==id);db.rsvps=db.rsvps.filter(x=>x.projectId!==id);db.guestLinks=db.guestLinks.filter(x=>x.projectId!==id);delete db.organizers?.[id];await persist();}
 // Wedding Organizer: un documento per progetto, con revisione come il progetto.
 async function getOrganizer(id,owner){access(id,owner);const o=db.organizers?.[id];return o?clone(o):null}
 async function saveOrganizer(id,owner,data,expectedRevision){access(id,owner);const o=db.organizers?.[id],rev=o?.revision||0;if(expectedRevision!==rev)throw Object.assign(new Error('L’organizer è stato modificato in un’altra sessione: ricarica prima di salvare'),{status:409});(db.organizers??={})[id]={data:clone(data),revision:rev+1,updatedAt:new Date().toISOString()};await persist();return clone(db.organizers[id])}
 if(fresh&&seed){
  const couple=await createProject('couple-demo',makeInvitation('limoni-toscana'));await activatePrivatePlan(couple.id,'couple-demo','premium');
  const proDoc=makeInvitation('velluto-notte');proDoc.couple.one='Giulia';proDoc.couple.two='Riccardo';proDoc.title='Giulia & Riccardo — Noir Velvet';
  await createProject('studio-demo',proDoc);
 }
 if(fresh)await persist();
 return {
   accessList:async()=>clone([...db.access].sort((x,y)=>y.createdAt.localeCompare(x.createdAt))),accessGet,accessCreate,accessUpdate,grantAccess,
   isAdmin,saveSiteTemplate,deleteSiteTemplate,saveSiteSettings,siteData:async()=>clone({rows:db.site.templates.map(({id,name,description,collection,document})=>({id,name,description,collection,document})),settings:db.site.settings}),
   createProject,updateProject,publishProject,activatePrivatePlan,createGuestLink,revokeGuestLink,addRSVP,getOrganizer,saveOrganizer,changeEntitlement,grantWhiteLabelEvent,useWedding,weddingsUsed,purgeGuestData,deleteProject,
   getProject:(id,owner)=>clone(access(id,owner)),
   listProjects:(owner)=>db.projects.filter(p=>p.owner===owner).map(clone),
   getPublished:(slug)=>{const p=db.projects.find(x=>x.slug===slug&&x.published);if(!p)return null;if(p.expiresAt&&Date.parse(p.expiresAt)<Date.now())return null;return clone({id:p.id,slug:p.slug,document:p.published.document,publishedAt:p.published.publishedAt,expiresAt:p.expiresAt,branding:p.published.document.branding})},
   listGuestLinks:(id,owner)=>{access(id,owner);return db.guestLinks.filter(x=>x.projectId===id).map(clone)},
   findGuest:(id,token)=>{if(!token)return null;return clone(db.guestLinks.find(x=>x.projectId===id&&x.tokenHash===tokenHash(token))||null)},
   listRSVP:(id,owner)=>{access(id,owner);return db.rsvps.filter(x=>x.projectId===id).map(r=>({...clone(r),linkId:r.tokenHash?db.guestLinks.find(g=>g.tokenHash===r.tokenHash)?.id||null:null}))},
   entitlement:(owner)=>clone(db.entitlements[owner]||{kind:'private',plan:'essential',active:false,whiteLabel:false}),
   stats:(owner)=>{const projects=db.projects.filter(x=>x.owner===owner);const ids=new Set(projects.map(x=>x.id));const rsvps=db.rsvps.filter(x=>ids.has(x.projectId));return{projects:projects.length,live:projects.filter(x=>x.published).length,confirmed:rsvps.filter(r=>r.attending).reduce((s,r)=>s+r.adults+r.children,0),responses:rsvps.length}},
   allRawForTests:()=>clone(db)
 };
}
