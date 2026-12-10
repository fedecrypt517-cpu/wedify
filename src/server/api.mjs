import http from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {join,resolve,extname,dirname,sep} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createStore} from './store.mjs';
import {createAuthRoutes,createLimiter,clearCookies,readCookie} from './auth-routes.mjs';
import {createShield} from './shield.mjs';
import {unveilPath,veilPath} from '../web/veil.js';
import {CATALOG,TEMPLATES,DRAFTS,makeInvitation,blankInvitation,validateConfig,templateById,convertToAtelier} from '../domain/catalog.mjs';
import {canPublish,csv,guestView,normalizeRSVP,coupleChanged,rsvpOpen,weddingCreditProblem,PRO_PLANS} from '../domain/invitations.mjs';
import {validateOrganizer} from '../domain/organizer.mjs';
import {ACCESS_PLANS,ACCESS_ACTIONS,newAccessCode} from '../domain/access.mjs';
import {emptyOrganizer} from '../web/organizer-calc.js';
import {HERO,FAQ,pricesBody,termsBody,privacyBody} from '../web/public-texts.js';
import {DEFAULT_SETTINGS,effectiveCatalog,validateSiteSettings,validateAdminTemplate,templateDocument} from '../domain/site-catalog.mjs';

const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.json':'application/json','.woff2':'font/woff2'};
const send=(res,status,body,headers={})=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers});res.end(typeof body==='string'?body:JSON.stringify(body))};
const err=(res,error)=>send(res,error.status||500,{error:error.status?error.message:'Errore interno. Controlla i log del server.'});
const invalid=(message,status=400)=>Object.assign(new Error(message),{status});
const decodePathSegment=segment=>{try{return decodeURIComponent(segment)}catch{throw invalid('Codifica URL non valida')}};
function readBody(req,limit=130000){return new Promise((resolve,reject)=>{
 const chunks=[];let size=0,tooLarge=false;
 const declared=Number(req.headers['content-length']);
 if(Number.isFinite(declared)&&declared>limit){req.resume();reject(invalid('File o richiesta troppo grande',413));return;}
 req.on('data',part=>{if(tooLarge)return;size+=part.length;
  if(size>limit){tooLarge=true;req.resume();reject(invalid('File o richiesta troppo grande',413));return;}
  chunks.push(part);
 });
 req.on('end',()=>{if(!tooLarge)resolve(Buffer.concat(chunks))});req.on('error',reject);
});}
async function jsonBody(req){const ct=req.headers['content-type']||'';if(!/^application\/json(?:\s*;|\s*$)/i.test(ct))throw invalid('Content-Type JSON richiesto',415);const raw=await readBody(req);let parsed;try{parsed=JSON.parse(raw.toString('utf8'))}catch{throw invalid('JSON non valido')};if(parsed===null||typeof parsed!=='object'||Array.isArray(parsed))throw invalid('Oggetto JSON richiesto');return parsed;}
function detectMedia(buf,kind){
 if(kind==='image'){
  if(buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return'.png';
  if(buf.subarray(0,3).equals(Buffer.from([255,216,255])))return'.jpg';
  if(buf.subarray(0,4).toString()==='RIFF'&&buf.subarray(8,12).toString()==='WEBP')return'.webp';
 }
 if(kind==='audio'){
  if(buf.subarray(0,3).toString()==='ID3'||(buf[0]===255&&(buf[1]&0xe0)===0xe0))return'.mp3';
  if(buf.subarray(0,4).toString()==='RIFF'&&buf.subarray(8,12).toString()==='WAVE')return'.wav';
  if(buf.subarray(0,4).toString()==='OggS')return'.ogg';
 }
 return null;
}
const FONT_HINTS=['cormorant','cormorant-italic','inter'].map(f=>['font',`/assets/${f}.woff2`,' type="font/woff2" crossorigin']);
const HOME_HINTS=[['image','/assets/home-photo.webp',' fetchpriority="high"'],...['home-olive-a','home-olive-b','home-olive-c','wedify-mark'].map(f=>['image',`/assets/${f}.webp`,''])];
// Title e description per pagina, con canonical e Open Graph per le anteprime dei link (WhatsApp, Facebook).
const HOME_META=['Inviti di matrimonio digitali con busta e ceralacca · Wedify','Inviti di matrimonio da aprire dal telefono: busta, sigillo in ceralacca e musica. Gli ospiti rispondono dall’invito e voi vedete chi viene.'];
export const PAGE_META={'/':HOME_META,'/home':HOME_META,
 '/prezzi':['Prezzi degli inviti di matrimonio digitali · Wedify','Un pagamento per matrimonio: 89 € con tutte le collezioni e l’invito online anche dopo le nozze. Pacchetti annuali per wedding planner da 10, 20 o 50 matrimoni.'],
 '/termini':['Termini d’uso · Wedify','Le regole per usare Wedify: licenza degli inviti, musica, dati degli invitati e legge applicabile.'],
 '/privacy':['Informativa privacy · Wedify','Quali dati tratta Wedify per gli account e per le risposte degli invitati, chi li vede e come chiederne la cancellazione.'],
 '/crea':['Create il vostro invito · Wedify','Partite da zero o da una delle collezioni Wedify: busta, carta, sigillo e decori restano modificabili.'],
 '/prova':['Editor dell’invito · Wedify','Provate l’editor di Wedify senza account: busta, carta, sigillo, testi e musica, con l’anteprima sul telefono.'],
 '/accedi':['Accedi · Wedify','Accedete a Wedify per riprendere il vostro invito e vedere le risposte degli ospiti.']};
function pageMeta(pathname,origin){
 const m=PAGE_META[pathname];if(!m)return '';
 const url=origin+(pathname==='/home'?'/':pathname);
 return `<title>${m[0]}</title><meta name="description" content="${m[1]}"/><link rel="canonical" href="${url}"/><meta property="og:type" content="website"/><meta property="og:site_name" content="Wedify"/><meta property="og:locale" content="it_IT"/><meta property="og:url" content="${url}"/><meta property="og:title" content="${m[0]}"/><meta property="og:description" content="${m[1]}"/><meta property="og:image" content="${origin}/og-wedify.jpg"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta name="twitter:card" content="summary_large_image"/>`;
}
// Pagine pubbliche già scritte nell’HTML: le leggono motori di ricerca e chi non esegue JavaScript; l’app poi le ridisegna.
const link=(href,label,cls)=>`<a class="${cls}" href="${href}">${label}</a>`;
function publicBody(pathname,home){
 const body=pathname=='/prezzi'?pricesBody(link):pathname==='/termini'?termsBody():pathname==='/privacy'?privacyBody():home?`<section class="page-head"><div><p class="kicker">INVITI DI MATRIMONIO DIGITALI</p><h1>${HERO.title}</h1><p class="lead">${HERO.lead}</p><p>${link('/crea','Create il vostro invito','primary-button')}</p></div></section><div class="white-card terms"><h2>Domande frequenti</h2>${FAQ.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')}</div>`:'';
 return body&&`<main class="ssr-page"><nav class="ssr-nav"><a href="/">Wedify</a><a href="/prezzi">Prezzi</a><a href="/termini">Termini</a><a href="/privacy">Privacy</a></nav>${body}</main>`;
}
export async function createServer({dataPath=resolve('data/local-dev.json'),demo=false,root=process.cwd(),authProvider=null,paymentProvider=null,storageProvider=null,domainProvider=null,storeFactory=null,appOrigin=null,trustProxy=false,rateLimit=null,shieldKey=null,drafts=false}={}){
 const store=storeFactory?await storeFactory():await createStore(dataPath,{seed:demo});
 // Archivio locale: cancellazione dei dati degli invitati 30 giorni dopo il matrimonio (su Supabase la fa pg_cron).
 if(store.purgeGuestData){const run=()=>Promise.resolve(store.purgeGuestData()).catch(e=>console.error('Pulizia dati invitati',e));run();setInterval(run,6*3600000).unref()}
 const rootAbs=resolve(root),webDir=join(rootAbs,'src/web'),mediaDir=join(rootAbs,'public/media');
 // Local media folder only when files are stored on disk (demo); serverless filesystems are read-only.
 if(demo||!storageProvider)await mkdir(mediaDir,{recursive:true});
 async function actor(req){
  if(demo){const id=req.headers['x-demo-actor']||'couple-demo';if(!['couple-demo','studio-demo'].includes(id))throw invalid('Utente demo sconosciuto',403);return{id};}
  if(!authProvider)throw invalid('Autenticazione da configurare: vedi INTEGRATIONS.md',503);
  const user=await authProvider.verifyRequest(req);if(!user?.id)throw invalid('Accesso richiesto',401);return user;
 }
 // Scudo attivo solo con una chiave (online): la demo locale e i test restano aperti.
 const shield=shieldKey?createShield(shieldKey,{secure:!demo}):null,hidden=req=>!!shield&&!shield.fromSite(req),pageCookie=()=>shield?{'set-cookie':shield.cookie()}:{},veilPage=shield?t=>t.replace('<html lang="it">','<html lang="it" data-veil>'):null;
 const limit=rateLimit||createLimiter();   // condiviso tra istanze se il provider lo fornisce (Supabase)
 // Behind a trusted proxy (Vercel) the socket address is the proxy: use the first forwarded address.
 // Grafiche: tetto in memoria per istanza (nessuna attesa sul DB); ferma i download ripetuti, non una singola copia completa (449 file).
 const assetLimit=createLimiter();
 const clientIp=req=>(trustProxy&&String(req.headers['x-forwarded-for']||'').split(',')[0].trim())||req.socket?.remoteAddress||'unknown';
 const authRoutes=createAuthRoutes({authProvider,limit,clientIp,actor,store});
 // Private operations run with the caller identity so a database store can enforce row-level security.
 const S=a=>store.as?store.as(a):store;
 // Area admin: catalogo del sito in cache per 30 s (svuotata a ogni scrittura admin su questa istanza).
 let siteCache=null,siteAt=0;
 // Se il database non risponde (siteData() === null): il sito usa i valori di codice senza memorizzarli, l'area admin risponde 503.
 const siteData=async(fresh=false)=>{if(fresh||!siteCache||Date.now()-siteAt>30000){const d=store.siteData?await store.siteData():{rows:[],settings:{}};if(!d){if(fresh)throw invalid('Dati del sito non disponibili in questo momento, riprova tra poco',503);return {rows:[],settings:{}}}siteCache=d;siteAt=Date.now()}return siteCache};
 // Bozze: quelle di codice (DRAFTS) finché l'admin non le approva, più i template creati dall'admin e non ancora approvati.
 const draftIds=d=>{const st=d?.settings||{},ok=new Set(st.approved||[]);return new Set([...[...DRAFTS].filter(id=>!ok.has(id)),...(st.drafts||[])])};
 const pub=d=>{if(drafts)return d;const x=draftIds(d);return {...d,code:TEMPLATES.filter(t=>!x.has(t.id)),rows:(d?.rows||[]).filter(r=>!x.has(r.id))}};
 const startDoc=async(id,admin=false)=>{const d=await siteData();if(!drafts&&!admin&&draftIds(d).has(id))return null;return templateDocument(id,d)??(templateById(id)?makeInvitation(id):null)};
 const COLLECTIONS=[...new Set(TEMPLATES.map(t=>t.collection))];
 async function requireAdmin(req){const a=await actor(req);if(!(await S(a).isAdmin?.(a.id)))throw invalid('Riservato agli amministratori',403);return a}
 const slugify=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,34)||'template';
 async function projectDoc(a,projectId){const d=structuredClone((await S(a).getProject(String(projectId||''),a.id)).document);delete d.adminTemplateId;return d}
 async function enforceProjectQuota(a){
  if(demo||await S(a).isAdmin?.(a.id))return;   // gli amministratori non hanno limite di progetti
  // Sposi: un progetto per account (un acquisto per matrimonio). Professionisti: bozze libere, si contano i matrimoni pubblicati.
  const license=await S(a).entitlement(a.id);
  const max=license.kind==='pro'?200:1;
  if((await S(a).listProjects(a.id)).length>=max)throw invalid(`Limite di ${max} progetti raggiunto per questo piano`,402);
 }

 async function serveFile(res,file,cache='no-cache',extra={},edit=null){
  const f=resolve(file);if(!f.startsWith(rootAbs+sep))return send(res,403,{error:'Percorso non consentito'});
  try{const raw=await readFile(f),data=edit?Buffer.from(edit(raw.toString('utf8'))):raw,size=data.length,head={'content-type':MIME[extname(f)]||'application/octet-stream','cache-control':cache,'x-content-type-options':'nosniff','accept-ranges':'bytes',...extra};
   // Stessa versione già nel browser: 304 senza corpo (il codice, oltre i 60 s di cache, non si riscarica intero).
   head.etag='"'+createHash('sha1').update(data).digest('base64url')+'"';
   if(!res.req?.headers?.range&&res.req?.headers?.['if-none-match']===head.etag){res.writeHead(304,{'cache-control':cache,etag:head.etag,...extra});return res.end()}
   // Richieste a pezzi (Range): Safari su iPhone e iPad le usa per riprodurre l'audio e saltare al punto scelto.
   const m=/^bytes=(\d*)-(\d*)$/.exec(res.req?.headers?.range||'');
   if(m&&(m[1]||m[2])){const a=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),b=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
    if(a>b||a>=size){res.writeHead(416,{...head,'content-range':`bytes */${size}`});return res.end()}
    res.writeHead(206,{...head,'content-range':`bytes ${a}-${b}/${size}`,'content-length':b-a+1});return res.end(data.subarray(a,b+1))}
   res.writeHead(200,head);res.end(data)}catch(e){send(res,404,{error:'Risorsa non trovata'})}
 }
 return http.createServer(async(req,res)=>{
  // Su Vercel la risposta può non conoscere la richiesta: serveFile la usa per le richieste a pezzi (Range).
  if(!res.req)res.req=req;
  const method=req.method||'GET';let u;
  try{u=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`)}catch{return send(res,400,{error:'Indirizzo non valido'})}
  // Grafiche con nome illeggibile (/v/<codice>): da qui in poi seguono le stesse regole di /assets/.
  const pathname=method==='GET'&&u.pathname.startsWith('/v/')?unveilPath(u.pathname.slice(3))||'/v/':u.pathname;
  // Un solo indirizzo pubblico: su Vercel ogni altro host (es. il vecchio nome del progetto) rimanda ad APP_ORIGIN.
  if(trustProxy&&appOrigin&&['GET','HEAD'].includes(method)&&req.headers.host!==new URL(appOrigin).host){res.writeHead(308,{location:appOrigin+pathname+u.search});return res.end()}
  // Defense in depth. Host-controlled origins in production must be configured by the reverse proxy.
  res.setHeader('referrer-policy','no-referrer');
  // La stessa risorsa risponde in modo diverso alla pagina e alla barra degli indirizzi: le cache non devono confonderle.
  if(shield)res.setHeader('vary','sec-fetch-site, sec-fetch-dest, cookie');
  // Solo la home pubblica va nei motori di ricerca: inviti, studio e API restano fuori dall'indice.
  if(!['/','/home','/robots.txt','/sitemap.xml','/prezzi','/termini','/privacy'].includes(pathname))res.setHeader('x-robots-tag','noindex, nofollow');
  if(!demo)res.setHeader('strict-transport-security','max-age=31536000; includeSubDomains');
  const editorPreview=pathname==='/preview';
  // La cartina Google dell'invito Atelier (caricata all'apertura della sezione Mappa) è ammessa solo sulle pagine invito.
  const invitePage=editorPreview||/^\/i\/[^/]+$/.test(pathname);
  res.setHeader('x-frame-options',editorPreview?'SAMEORIGIN':'DENY');
  // Grafiche, musiche e codice non si incorporano da altri siti; la pagina non chiede camera, microfono o posizione.
  res.setHeader('cross-origin-resource-policy','same-origin');res.setHeader('permissions-policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  // Dynamic paper and wax properties are inline CSS variables; executable scripts remain self-only.
  res.setHeader('content-security-policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https:"+(demo?' http:':'')+" data:; media-src 'self' https:"+(demo?' http:':'')+"; connect-src 'self'; font-src 'self';"+(invitePage?" frame-src https://www.google.com;":"")+" form-action 'self'; base-uri 'none'; frame-ancestors '"+(editorPreview?'self':'none')+"'; object-src 'none'");
  try{
   const mutation=['POST','PUT','PATCH','DELETE'].includes(method);
   if(mutation&&appOrigin&&!demo){
    // CSRF: with cookie sessions every mutation must come from our own origin (webhooks are signed instead).
    if(pathname!=='/api/billing/webhook'&&req.headers.origin!==appOrigin)throw invalid('Richiesta cross-origin non consentita',403);
   }else if(mutation&&req.headers.origin){
    const origin=new URL(req.headers.origin);const host=req.headers.host;
    if(origin.host!==host)throw invalid('Richiesta cross-origin non consentita',403);
   }
   if(await authRoutes(req,res,{pathname,method,send,jsonBody}))return;
   if(method==='POST'&&pathname==='/api/billing/webhook'){
    if(!paymentProvider)return send(res,503,{error:'Pagamenti non configurati'});
    const raw=await readBody(req,1000000);
    const event=paymentProvider.verify(raw.toString('utf8'),req.headers['stripe-signature']);
    await paymentProvider.handle(event);return send(res,200,{received:true});
   }
   if(method==='POST'&&pathname==='/api/billing/checkout'){
    const a=await actor(req),b=await jsonBody(req);
    if(!paymentProvider)throw invalid('Pagamenti non ancora attivi',503);
    if(b.projectId&&(await S(a).getProject(String(b.projectId),a.id)).owner!==a.id)throw invalid('Solo il proprietario del matrimonio può acquistarne le licenze',403);
    const kind=(await S(a).entitlement(a.id)).kind;
    return send(res,200,await paymentProvider.checkout({priceId:String(b.priceId||''),accountId:a.id,accountKind:kind,projectId:b.projectId?String(b.projectId):null}));
   }
   if(method==='GET'&&pathname==='/api/status')return send(res,200,{demo,auth:!!authProvider,payments:!!paymentProvider,storage:!!storageProvider,customDomain:!!domainProvider,version:'0.1.0',warning:demo?'Ambiente dimostrativo, non esporre su Internet senza autenticazione.':'Servizi esterni da configurare'});
   // Solo le musiche restano un catalogo pubblico: il resto risponde alle sole pagine del sito.
   if(method==='GET'&&hidden(req)&&(['/api/catalog','/api/demo-document'].includes(pathname)||pathname.startsWith('/api/public/')))return send(res,404,{error:'API sconosciuta'});
   if(method==='GET'&&pathname==='/api/catalog'){const c=effectiveCatalog(pub(await siteData()));return send(res,200,{catalog:CATALOG,templates:c.templates,homeVideo:c.homeVideo})}
   // Demo senza account: l'invito di partenza nasce dal template, nessuna scrittura sul server.
   if(method==='GET'&&pathname==='/api/demo-document'){if(u.searchParams.get('start')==='zero')return send(res,200,{document:blankInvitation()});const doc=await startDoc(u.searchParams.get('template')||'limoni-toscana')??makeInvitation(DEFAULT_SETTINGS.homeVideo);return send(res,200,{document:doc})}   // template eliminato o sconosciuto: quello di default
   if(method==='GET'&&pathname==='/api/me'){const a=await actor(req);return send(res,200,{id:a.id,entitlement:await S(a).entitlement(a.id),stats:await S(a).stats(a.id),isAdmin:!!(await S(a).isAdmin?.(a.id))});}
   // GDPR: l'utente scarica tutti i suoi dati (portabilità) o cancella l'account (oblio).
   if(method==='GET'&&pathname==='/api/account/export'){
    const a=await actor(req),projects=[];
    for(const p of await S(a).listProjects(a.id))projects.push({...p,guestLinks:(await S(a).listGuestLinks(p.id,a.id)).map(({tokenHash,...g})=>g),rsvps:await S(a).listRSVP(p.id,a.id),organizer:await S(a).getOrganizer(p.id,a.id)});
    const body=JSON.stringify({exportedAt:new Date().toISOString(),account:{id:a.id,entitlement:await S(a).entitlement(a.id)},projects},null,2);
    res.writeHead(200,{'content-type':'application/json; charset=utf-8','content-disposition':`attachment; filename="wedify-dati-${new Date().toISOString().slice(0,10)}.json"`,'cache-control':'no-store'});return res.end(body);
   }
   if(method==='POST'&&pathname==='/api/account/delete'){
    const a=await actor(req);if(!authProvider?.deleteAccount)throw invalid('Non disponibile in questa modalità',404);
    const b=await jsonBody(req),email=String(b.email??'').trim().toLowerCase();
    if(!await limit('account:delete:'+a.id,5,15*60000))throw invalid('Troppi tentativi, riprova tra qualche minuto',429);
    // Riconferma con la password: una sessione rubata o lasciata aperta non basta a cancellare tutto.
    const s=await authProvider.signIn({email,password:String(b.password??'')});
    if(s?.user?.id!==a.id)throw invalid('Le credenziali non corrispondono a questo account',403);
    await authProvider.deleteAccount(a.id);
    return send(res,200,{ok:true},{'set-cookie':clearCookies()});
   }
   if(method==='GET'&&pathname==='/api/projects'){const a=await actor(req);return send(res,200,{projects:await S(a).listProjects(a.id)});}
   if(method==='POST'&&pathname==='/api/projects'){
    const a=await actor(req),b=await jsonBody(req);await enforceProjectQuota(a);const doc=await startDoc(String(b.templateId||'limoni-toscana'));if(!doc)throw invalid('Template non disponibile');
    const p=await S(a).createProject(a.id,doc);return send(res,201,p);
   }
   if(method==='GET'&&pathname.startsWith('/api/public/')){
    // Larga per le reti condivise (wifi della location, operatori mobili), ma ferma lo scaricamento in massa.
    if(!await limit('pub:'+clientIp(req),600,600000))return send(res,429,{error:'Troppe richieste, riprova più tardi'});
    const slug=decodePathSegment(pathname.split('/')[3]||'');const p=await store.getPublished(slug);
    if(!p)return send(res,404,{error:'Invito non pubblicato o scaduto'});
    const token=u.searchParams.get('guest')||'';const guest=await store.findGuest(p.id,token);
    // Unknown tokens must not impersonate a personalized guest.
    if(token&&!guest)return send(res,404,{error:'Collegamento ospite non valido'});
    const doc=p.document;
    if(!doc.rsvp.personal&&token)return send(res,404,{error:'Link personalizzati non attivi'});
    if(!doc.rsvp.general&&!token)return send(res,403,{error:'Invito accessibile solo con link personale'});
    return send(res,200,{...guestView(doc,guest),slug:p.slug,guestToken:guest?token:''});
   }
   const publicRsvp=/^\/api\/public\/([^/]+)\/rsvp$/.exec(pathname);
   if(publicRsvp&&method==='POST'){
    const slug=decodePathSegment(publicRsvp[1]),p=await store.getPublished(slug);if(!p)return send(res,404,{error:'Invito scaduto o inesistente'});
    const doc=p.document;if(!doc.rsvp.enabled)return send(res,403,{error:'RSVP non disponibile'});
    if(doc.rsvp.deadline && doc.rsvp.deadline < new Date().toISOString().slice(0,10))return send(res,403,{error:'Termine RSVP scaduto'});
    if(!await limit('rsvp:'+clientIp(req)+':'+slug,15,3600000))return send(res,429,{error:'Troppe richieste, riprova più tardi'});
    // Tetto per invito: molti indirizzi diversi non riescono a riempire le risposte del matrimonio in poco tempo.
    if(!await limit('rsvp-slug:'+slug,300,3600000))return send(res,429,{error:'Troppe risposte in poco tempo, riprova più tardi'});
    const b=await jsonBody(req);if(b.website)return send(res,200,{ok:true});
    const guest=b.guestToken?await store.findGuest(p.id,b.guestToken):null;
    if(b.guestToken&&!guest)throw invalid('Link personale non valido',403);
    if(!rsvpOpen(doc.couple?.dateLocal,doc.couple?.timezone))throw invalid('Le risposte sono chiuse: il matrimonio è già stato celebrato',410);
    if(!b.guestToken&&!doc.rsvp.general)throw invalid('Richiesto link personale',403);
    if(b.guestToken&&!doc.rsvp.personal)throw invalid('Link personale disattivato',403);
    // Link generale: la risposta è legata a una chiave casuale tenuta dal browser dell'invitato, non al nome (che altri potrebbero conoscere).
    const editKey=guest?'':b.editKey===undefined?randomBytes(18).toString('base64url'):String(b.editKey);
    if(!guest&&!/^[A-Za-z0-9_-]{24,64}$/.test(editKey))throw invalid('Chiave di modifica non valida',400);
    let response;try{response=normalizeRSVP(b);}catch(e){throw invalid(e.message,400)}
    await store.addRSVP(p.id,{...response,tokenHash:guest?.tokenHash||null,edit:guest?null:createHash('sha256').update(editKey).digest('hex')},slug);
    return send(res,200,{ok:true,message:'Conferma registrata',...(editKey?{editKey}:{})});
   }
   // Area amministratore: ogni rotta verifica sul server che l'account sia admin.
   if(pathname==='/api/admin/access'){
    const a=await requireAdmin(req);
    if(method==='GET')return send(res,200,{rows:await store.accessList()});
    if(method==='POST'){
     const b=await jsonBody(req),email=String(b.email??'').trim().toLowerCase(),plan=ACCESS_PLANS[b.plan];
     if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>160)throw invalid('Email non valida');if(!plan||!Object.hasOwn(ACCESS_PLANS,b.plan))throw invalid('Tipo di accesso non valido');
     if(await store.accessGet(email))throw invalid('Questa email ha già un codice',409);
     const row={email,code:newAccessCode(),kind:plan.kind,plan:plan.plan,status:'pending',userId:null,createdAt:new Date().toISOString(),activatedAt:null,createdBy:a.id};
     return send(res,201,await store.accessCreate(row));
    }
   }
   if(pathname==='/api/admin/access/action'&&method==='POST'){
    await requireAdmin(req);const b=await jsonBody(req),rule=Object.hasOwn(ACCESS_ACTIONS,b.action)&&ACCESS_ACTIONS[b.action];if(!rule)throw invalid('Azione non valida');
    const row=await store.accessGet(String(b.email??'').trim().toLowerCase());if(!row)throw invalid('Email non trovata',404);
    if(!rule.from.includes(row.status))throw invalid(row.status==='revoked'?'Autorizzazione già revocata: non si può riattivare':'Azione non possibile in questo stato',409);
    // Prima l'account su Auth (sospeso/riattivato), poi lo stato: se Auth non risponde la tabella non mente.
    if(row.userId){await authProvider.setBanned(row.userId,b.action!=='unblock');if(b.action==='revoke')await store.grantAccess(row.userId,{active:false})}
    const out=await store.accessUpdate(row.email,{status:rule.to||(row.userId?'active':'pending')},rule.from);if(!out)throw invalid('Stato cambiato nel frattempo: ricaricate',409);
    return send(res,200,out);
   }
   if(pathname==='/api/admin/site'&&method==='GET'){await requireAdmin(req);const d=await siteData(true),c=effectiveCatalog(pub(d)),x=draftIds(d);return send(res,200,{templates:effectiveCatalog(d).all.map(t=>({...t,draft:x.has(t.id)})),settings:d.settings,homeVideo:c.homeVideo})}
   if(pathname==='/api/admin/settings'&&method==='PUT'){
    const a=await requireAdmin(req),b=await jsonBody(req),d=await siteData(true),ids=effectiveCatalog(pub(d)).all.map(t=>t.id);
    const patch=Object.fromEntries(['bestseller','homeVideo','hidden','featured','order'].filter(k=>k in b).map(k=>[k,b[k]]));
    const errors=validateSiteSettings(patch,{ids,hidden:d.settings.hidden||[]});if(errors.length)throw invalid(errors.join('; '));
    await S(a).saveSiteSettings(patch,a.id);siteCache=null;return send(res,200,{settings:(await siteData(true)).settings});
   }
   const adminTpl=/^\/api\/admin\/templates(?:\/([a-z0-9-]{1,60})(?:\/(edit|approve|draft))?)?$/.exec(pathname);
   if(adminTpl){
    const a=await requireAdmin(req),[,id,edit]=adminTpl,d=await siteData(true),row=id&&d.rows.find(r=>r.id===id),code=id&&TEMPLATES.find(t=>t.id===id);
    const save=async r=>{const errors=validateAdminTemplate(r,{collections:COLLECTIONS});if(errors.length)throw invalid(errors.join('; '));await S(a).saveSiteTemplate(r,a.id);siteCache=null};
    if(!id&&method==='POST'){
     const b=await jsonBody(req),taken=new Set(effectiveCatalog(d).all.map(t=>t.id));let tid=b.id?String(b.id):slugify(b.name);
     if(b.id&&taken.has(tid))throw invalid('Esiste già un template con questo codice',409);
     for(let n=2,base=tid;taken.has(tid);n++)tid=`${base}-${n}`;
     const r={id:tid,name:b.name,description:b.description||'',collection:b.collection,document:await projectDoc(a,b.projectId)},errors=validateAdminTemplate(r,{collections:COLLECTIONS});if(errors.length)throw invalid(errors.join('; '));
     // nasce bozza: prima si segna in bozza, poi si salva, così un errore non lascia mai un template nuovo già pubblico
     await S(a).saveSiteSettings({drafts:[...new Set([...(d.settings.drafts||[]),tid])]},a.id);await save(r);return send(res,201,{id:tid});
    }
    if(id&&(edit==='approve'||edit==='draft')&&method==='POST'){
     if(!row&&!code)throw invalid('Template inesistente',404);
     const st=d.settings,on=edit==='draft',dr=new Set(st.drafts||[]),ok=new Set(st.approved||[]);
     if(DRAFTS.has(id))on?ok.delete(id):ok.add(id);else on?dr.add(id):dr.delete(id);
     await S(a).saveSiteSettings({drafts:[...dr],approved:[...ok]},a.id);siteCache=null;return send(res,200,{id,draft:on});
    }
    if(id&&edit==='edit'&&method==='POST'){const b=await jsonBody(req),doc=await startDoc(id,true);if(!doc)throw invalid('Template inesistente',404);if(!b.duplicate)doc.adminTemplateId=id;   // Duplica: progetto libero, si salva come template nuovo
    const p=await S(a).createProject(a.id,doc);return send(res,201,{projectId:p.id})}
    if(id&&!edit&&method==='PUT'){
     if(!row&&!code)throw invalid('Template inesistente',404);
     const b=await jsonBody(req),cur=row||{id,name:code.name,description:code.description||'',collection:code.collection,document:await startDoc(id,true)};
     await save({id,name:b.name??cur.name,description:b.description??cur.description,collection:b.collection??cur.collection,document:b.projectId?await projectDoc(a,b.projectId):cur.document});return send(res,200,{id});
    }
    // Template nuovo: eliminato. Template di codice modificato: torna all'originale.
    if(id&&!edit&&method==='DELETE'){if(!row)throw invalid('Nessuna versione salvata da eliminare',404);await S(a).deleteSiteTemplate(id);siteCache=null;return send(res,200,{ok:true,restored:!!code})}
    throw invalid('Operazione non disponibile',405);
   }
   const projMatch=/^\/api\/projects\/([a-f0-9-]+)(?:\/(.*))?$/.exec(pathname);
   if(projMatch){
    const a=await actor(req),id=projMatch[1],sub=projMatch[2]||'';
    if(method==='GET'&&!sub){const p=await S(a).getProject(id,a.id),c=convertToAtelier(p.document);return send(res,200,c.changed?{...p,document:c.doc,converted:true}:p)}   // bozze vecchie aperte già convertite
    if(method==='PUT'&&!sub){const b=await jsonBody(req);const p=await S(a).updateProject(id,a.id,b.document,b.revision);return send(res,200,p);}
    if(method==='DELETE'&&!sub){await S(a).deleteProject(id,a.id);return send(res,200,{ok:true});}
    if(method==='POST'&&sub==='duplicate'){
     const original=await S(a).getProject(id,a.id);await enforceProjectQuota(a);const p=await S(a).createProject(a.id,original.document);return send(res,201,p);
    }
    if(method==='POST'&&sub==='publish'){
      const p=await S(a).getProject(id,a.id),license=await S(a).entitlement(a.id);
      // Amministratore: pubblica senza piano, con tutte le opzioni (Luxury, White Label) e la durata più lunga.
      const entitlement=await S(a).isAdmin?.(a.id)?{kind:'pro',plan:'luxury',active:true,whiteLabel:true}:license.kind==='private'?{kind:'private',...(p.privateLicense||(license.active?{plan:license.plan,active:true}:{plan:'none',active:false})),whiteLabelEvent:p.whiteLabelEvent}:{...license,whiteLabelEvent:p.whiteLabelEvent};
      const check=validateConfig(p.document);if(!check.valid)throw invalid(check.errors.join('; '));
      if(p.document.branding?.watermark&&!(await S(a).isAdmin?.(a.id)))throw invalid('La filigrana Wedify è riservata agli amministratori',403);
      const outcome=canPublish(p.document,entitlement);if(!outcome.allowed)return send(res,402,{error:'Per pubblicare occorre aggiornare il piano',details:outcome.problems});
      const admin=await S(a).isAdmin?.(a.id),locked=p.lockedCouple||p.published?.document?.couple;
      if(!admin&&locked&&coupleChanged(locked,p.document.couple))throw invalid('I nomi degli sposi non si cambiano dopo la pubblicazione: per un altro matrimonio create un nuovo invito',409);
      // shortcut: due prime pubblicazioni simultanee possono superare il limite di una; in produzione il controllo atomico è nel database.
      if(!admin&&license.kind==='pro'&&!p.published){const problem=weddingCreditProblem(license,await S(a).weddingsUsed(a.id,license.periodStart||'1970-01-01T00:00:00.000Z'));if(problem)throw invalid(problem,402)}
      // L'invito pubblicato non scade: restano online finché gli sposi non lo eliminano.
      // Prima il credito (atomico nel database, una volta sola per invito), poi la pubblicazione: un rifiuto non lascia l'invito online.
      if(license.kind==='pro'&&!admin)await S(a).useWedding(a.id,id);
      const published=await S(a).publishProject(id,a.id,{expiresAt:null,revision:p.revision});
      return send(res,200,published);
    }
    if(method==='GET'&&sub==='guest-links')return send(res,200,{links:(await S(a).listGuestLinks(id,a.id)).map(({tokenHash,...rest})=>rest)});
    if(method==='POST'&&sub==='guest-links'){
      const b=await jsonBody(req);const p=await S(a).getProject(id,a.id),g=await S(a).createGuestLink(id,a.id,b);return send(res,201,{id:g.id,label:g.label,maxGuests:g.maxGuests,link:`/i/${p.slug}?guest=${g.token}`});
    }
    if(method==='DELETE'&&sub.startsWith('guest-links/')){await S(a).revokeGuestLink(id,a.id,sub.slice('guest-links/'.length));return send(res,200,{ok:true});}
    if(sub==='organizer'&&method==='GET'){const o=await S(a).getOrganizer(id,a.id);if(o)return send(res,200,o);const p=await S(a).getProject(id,a.id);return send(res,200,{data:emptyOrganizer(String(p.document.couple?.dateLocal||'').slice(0,10)||null),revision:0})}
    if(sub==='organizer'&&method==='PUT'){const b=await jsonBody(req);const v=validateOrganizer(b?.data);if(!v.valid)throw invalid(v.errors.join('; '),400);if(!Number.isInteger(b.revision))throw invalid('Revisione mancante',400);return send(res,200,await S(a).saveOrganizer(id,a.id,b.data,b.revision))}
    if(method==='GET'&&sub==='rsvp')return send(res,200,{responses:await S(a).listRSVP(id,a.id)});
    if(method==='GET'&&sub==='rsvp.csv'){const data=csv(await S(a).listRSVP(id,a.id));res.writeHead(200,{'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="ospiti-rsvp.csv"','cache-control':'no-store'});res.end(data);return}
    if(method==='POST'&&sub==='activate-demo'){
      if(!demo)throw invalid('Acquisto: collegare checkout e webhook verificati',503);
      const license=await S(a).entitlement(a.id);if(license.kind!=='private')throw invalid('Solo acquisti privati per evento',403);
      const b=await jsonBody(req);return send(res,200,await S(a).activatePrivatePlan(id,a.id,b.plan));
    }
    if(method==='POST'&&sub==='white-label'){
      if(!demo)throw invalid('Attivazione White Label: collegare un checkout verificato',503);
      const b=await jsonBody(req);return send(res,200,await S(a).grantWhiteLabelEvent(id,a.id,b.enabled));
    }
    return send(res,404,{error:'Operazione progetto sconosciuta'});
   }
   if(method==='POST'&&pathname==='/api/demo/entitlement'){
    if(!demo)throw invalid('Questa operazione esiste solo nella demo',404);
    const a=await actor(req),b=await jsonBody(req),pro=a.id==='studio-demo';
    const allowed=pro?PRO_PLANS:['essential','premium','luxury'];
    if(!allowed.includes(b.plan))throw invalid('Piano non consentito');
    return send(res,200,await S(a).changeEntitlement(a.id,{plan:b.plan,whiteLabel:pro?!!b.whiteLabel:false}));
   }
   if(method==='POST'&&pathname==='/api/uploads'){
    const uploader=await actor(req);
    if(!demo&&!storageProvider)throw invalid('Configurare object storage prima dei caricamenti',503);
    const kind=u.searchParams.get('kind');if(!['image','audio'].includes(kind))throw invalid('Tipo file non consentito');
    const content=await readBody(req,kind==='audio'?12582912:8388608);
    const ext=detectMedia(content,kind);if(!ext)throw invalid('Formato file non supportato (JPG, PNG, WEBP, MP3, WAV, OGG)');
    // Local uploads are for isolated demos; connect storageProvider in production.
    if(!demo){const uploaded=await storageProvider.upload({kind,ext,content,owner:uploader.id,token:uploader.token});if(!uploaded||typeof uploaded.url!=='string'||!(/^https:\/\/[^\s]+$/.test(uploaded.url)||/^\/media\/[a-f0-9-]{36}\/[a-f0-9]{36}\.(png|jpg|webp|mp3|wav|ogg)$/.test(uploaded.url)))throw invalid('Il provider storage deve restituire un URL valido',502);return send(res,201,{url:uploaded.url});}
    const name=randomBytes(18).toString('hex')+ext;await writeFile(join(mediaDir,name),content,{flag:'wx',mode:0o600});return send(res,201,{url:'/media/'+name});
   }
   const cloudMedia=/^\/media\/([a-f0-9-]{36})\/([a-f0-9]{36}\.(?:png|jpg|webp|mp3|wav|ogg))$/.exec(pathname);
   if(method==='GET'&&cloudMedia&&storageProvider?.signedUrl){
    // Private bucket: owner always, guests only while the file belongs to a live published invitation.
    const path=cloudMedia[1]+'/'+cloudMedia[2];
    const owner=await actor(req).then(a=>a.id===cloudMedia[1]).catch(()=>false);
    if(!owner&&!(await storageProvider.mediaIsPublic(path)))return send(res,404,{error:'File assente'});
    res.writeHead(302,{location:await storageProvider.signedUrl(path,3600),'cache-control':'private, max-age=300'});return res.end();
   }
   if(method==='GET'&&pathname.startsWith('/media/')){
    const filename=pathname.split('/')[2];if(!/^[a-f0-9]{36}\.(png|jpg|webp|mp3|wav|ogg)$/.test(filename||''))return send(res,404,{error:'File assente'});
    return serveFile(res,join(mediaDir,filename),'private, max-age=300');
   }
   if(method==='GET'&&pathname.startsWith('/api/'))return send(res,404,{error:'API sconosciuta'});
   if(method==='GET'&&u.pathname.startsWith('/v/')&&!assetLimit('v:'+clientIp(req),1500,600000))return send(res,429,{error:'Troppe richieste, riprova più tardi'});
   if(method==='GET'&&hidden(req)&&(pathname.startsWith('/assets/')&&!pathname.startsWith('/assets/music/')||/^\/[a-z0-9-]+\.(?:js|css)$/.test(pathname)))return send(res,404,{error:'Risorsa non trovata'});
   if(method==='GET'&&pathname==='/preview')return serveFile(res,join(webDir,'invite.html'),'no-cache',pageCookie(),veilPage);
   if(method==='GET'&&pathname==='/og-wedify.jpg')return serveFile(res,join(webDir,'og-wedify.jpg'),'public, max-age=86400');   // fuori da /assets/: i siti delle anteprime non hanno il cookie del sito
   if(method==='GET'&&pathname==='/favicon.svg')return serveFile(res,join(webDir,'favicon.svg'),'public, max-age=3600');
   if(method==='GET'&&/^\/assets\/mockup\/[a-z0-9-]+\.webp$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=3600');
   if(method==='GET'&&/^\/assets\/atelier\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?[a-z0-9-]+\.(?:webp|png)$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=3600');
   if(method==='GET'&&/^\/assets\/music\/[a-z0-9-]+\.mp3$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=86400');
   if(method==='GET'&&/^\/assets\/fonts\/[a-z-]+\.woff2$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=31536000, immutable');
   if(method==='GET'&&/^\/assets\/handwriting\/[a-z]+\.json$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=86400');
   if(method==='GET'&&drafts&&pathname==='/scrittura')return serveFile(res,join(webDir,'handwriting-demo.html'),'no-cache');   // prototipo: solo dove si vedono le bozze
   if(method==='GET'&&drafts&&['/handwriting-demo.js','/handwriting-demo.css'].includes(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'no-cache');
   if(method==='GET'&&/^\/assets\/wax\/seal-[a-z]+\.webp$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=3600');
   if(method==='GET'&&/^\/assets\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|svg|woff2)$/.test(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=3600');
   if(method==='GET'&&['/app.js','/public-texts.js','/invite.js','/style.css','/studio.css','/invite.css','/shared.js','/seal3d.js','/wax-assets.js','/atelier.js','/atelier-tiers.js','/atelier-thumb.js','/text-boxes.js','/envelope-colors.js','/invite-runtime.js','/organizer.js','/organizer-calc.js','/atelier.css','/editor-tour.js','/veil.js','/handwriting.js'].includes(pathname))return serveFile(res,join(webDir,pathname.slice(1)),'public, max-age=60');
   if(method==='GET'&&pathname==='/robots.txt'){res.writeHead(200,{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=86400'});return res.end(`User-agent: *\nDisallow: /api/\nSitemap: ${appOrigin||`http://${req.headers.host}`}/sitemap.xml\n`)}
   if(method==='GET'&&pathname==='/sitemap.xml'){const o=appOrigin||`http://${req.headers.host}`;res.writeHead(200,{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=86400'});return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/','/prezzi','/termini','/privacy'].map(p=>`<url><loc>${o}${p}</loc></url>`).join('')}</urlset>`)}
   if(method==='GET'&&/^\/i\/[^/]+$/.test(pathname)){
    const p=await store.getPublished(decodePathSegment(pathname.slice(3)));
    if(!p)return send(res,404,{error:'Invito non pubblicato o scaduto'});
    return serveFile(res,join(webDir,'invite.html'),'no-cache',pageCookie(),veilPage);
   }
   if(method==='GET'&&(['/','/studio','/editor','/guests','/organizer','/plans','/settings','/templates','/prova','/accedi','/crea','/admin','/home','/termini','/privacy','/prezzi'].includes(pathname)||(drafts||demo)&&pathname==='/anteprima-home')){
    // Font e (solo per la home dei visitatori) immagini della parte alta partono con l'HTML, non dopo il codice che disegna la pagina.
    const home=pathname==='/home'||pathname==='/'&&!readCookie(req,'wedify_at')&&!readCookie(req,'wedify_rt');
    const v=shield?veilPath:x=>x,hints=[...FONT_HINTS,...(home?HOME_HINTS:[])].map(([as,path,extra])=>`<link rel="preload" as="${as}" href="${v(path)}"${extra}/>`).join('');
    const head=hints+pageMeta(pathname,appOrigin||`http://${req.headers.host}`);
    return serveFile(res,join(webDir,'index.html'),'no-cache',pageCookie(),t=>{t=(veilPage?veilPage(t):t);if(PAGE_META[pathname])t=t.replace(/<title>[^<]*<\/title>/,'').replace(/<meta name="description"[^>]*>/,'');t=t.replace('</head>',head+'</head>');const ssr=publicBody(pathname,home);if(ssr)t=t.replace(/<div class="app-loading">[^<]*<\/div>/,m=>m+'<noscript><style>.app-loading{display:none}</style>'+ssr+'</noscript>');/* versione semplice solo per chi non ha JavaScript (motori di ricerca): altrimenti lampeggia prima della pagina vera */return drafts?t.replace('<html lang="it"','<html lang="it" data-env="progettazione"'):t});   // ambiente bozze riconoscibile
   }
   // Pagine inesistenti: una pagina vera (stato 404) per le persone, JSON solo per le API.
   if(method==='GET'&&!pathname.startsWith('/api/')){res.writeHead(404,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});return res.end('<!doctype html><html lang="it"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="robots" content="noindex"/><title>Pagina non trovata · Wedify</title><link rel="stylesheet" href="/style.css"/></head><body><main class="nf-page"><p class="kicker">WEDIFY</p><h1>Questa pagina non esiste</h1><p>L’indirizzo potrebbe essere sbagliato o l’invito è stato eliminato.</p><p><a href="/">Torna alla home</a> · <a href="/home#collezioni">Le collezioni</a></p></main></body></html>')}
   if(method==='GET')return send(res,404,{error:'Pagina non trovata'});
   return send(res,405,{error:'Metodo non consentito'});
  }catch(error){if(!error.status)console.error('Server error',error);if(!res.headersSent)err(res,error)}
 });
}
