import './veil.js';   // per primo: maschera i nomi delle grafiche prima di ogni disegno
import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {atelierThumb} from './atelier-thumb.js';
import {TIER_LABEL,OPTION_TIERS,OPTION_LABELS,requiredTier,includedAlternatives,planTier,tierRank} from './atelier-tiers.js';
import {escapeHtml as h,safeLink,safeCssColor,renderQRCodeSvg} from './shared.js';
import {TEXT_ANIMS,TEXT_BOXES,FONT_LABELS,stepBox,CUSTOM_SECTIONS,newCustomId,DECO_PIECES,decoSrc,STD_DECOS,EXTRA_PIECES,LOOK_LABELS,FADE_LABELS,DECO_CATALOG,DECO_CATEGORIES,TEXT_STYLE_LABELS,isScriptFont,lookOf,isPhotoSrc,PHOTO_LIMIT,STYLE_FIELDS,TEXT_FONTS,boxStyle} from './text-boxes.js';
import {atelierAssets,shapeOf} from './atelier.js';
import {ENVELOPE_COLORS} from './envelope-colors.js';
import {createMusic} from './invite-runtime.js';
import {startTour} from './editor-tour.js';
import {mountOrganizer} from './organizer.js';
import {PRICES,LEGAL,legalLine,FAQ,HERO,pricesBody,termsBody,privacyBody} from './public-texts.js';

const app=document.getElementById('app');
const state={panelW:Number(localStorage.getItem('wedify_panel_w'))||null,actor:localStorage.getItem('wedify_actor')||'couple-demo',catalog:null,templates:[],projects:[],me:null,server:null,current:null,tab:'content',activePage:'studio',filter:'Tutte',dirty:false,saving:false,saveTimer:null,undo:[],redo:[],lastLink:'',toast:'',openDialog:false,previewReady:false,step:'collection',sheetClosed:true,openGroups:{},previewMode:false,deviceMode:'tablet',selectedScene:3};
const PATH={studio:'/',templates:'/templates',editor:'/editor',guests:'/guests',organizer:'/organizer',plans:'/plans',settings:'/settings',demo:'/prova',login:'/accedi',create:'/crea',admin:'/admin',home:'/home',homeNew:'/anteprima-home',terms:'/termini',privacy:'/privacy',prices:'/prezzi'};
// Bozza della prova senza account: resta solo nel browser finché il visitatore non si iscrive.
const GUEST_KEY='wedify_guest_draft';
const isPro=()=>state.me?.entitlement?.kind==='pro';
const R=(data)=>String(data??'');
async function api(path,{method='GET',body,raw=false,retried=false}={}){
 const res=await fetch(path,{method,credentials:'same-origin',headers:{'x-demo-actor':state.actor,...(body&&!raw?{'content-type':'application/json'}:{})},body:body?(raw?body:JSON.stringify(body)):undefined});
 // Session cookies are HttpOnly: on expiry try the refresh cookie once, otherwise ask to sign in.
 if(res.status===401&&!path.startsWith('/api/auth/')){
  if(!retried&&(await fetch('/api/auth/refresh',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:'{}'})).ok)return api(path,{method,body,raw,retried:true});
  throw Object.assign(new Error('Accedi per continuare'),{auth:true});
 }
 if(res.headers.get('content-type')?.includes('text/csv'))return res.text();
 let data;try{data=await res.json()}catch{data={error:'Risposta del server non valida'}}
 if(!res.ok){const message=[data.error,...(data.details||[])].filter(Boolean).join(' · ');throw Object.assign(new Error(message||'Richiesta non riuscita'),{status:res.status})}
 return data;
}
// Ogni cambio di pagina o scheda riparte dall'alto, anche tornando indietro col browser.
history.scrollRestoration='manual';
// Anche i pannelli dell'editor che scorrono per conto loro (sul telefono il pannello del passaggio).
const toTop=()=>{scrollTo({top:0,left:0,behavior:'instant'});document.querySelectorAll('.step-panel,.inspector-scroll').forEach(e=>{e.scrollTop=0})};
// Indirizzo con #sezione (navbar della home): si scende alla sezione appena la pagina è disegnata, altrimenti si parte dall'alto.
const toHash=()=>{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView({behavior:'instant',block:'start'});return !!t};
const navigate=async(path)=>{history.pushState({},'',path);await route();toHash()||toTop()};
const query=()=>new URLSearchParams(location.search);
const icon=(n)=>{const d={home:'⌂',studio:'⌂',templates:'▦',editor:'✒',guests:'♧',organizer:'✓',plans:'◇',settings:'⚙',plus:'＋',arrow:'↗',check:'✓',seal:'✷',music:'♫',photo:'▧',star:'✦',save:'◫'};return d[n]||'•'};
const statusBadge=(p)=>p.status==='published'?'<span class="status-pill published">● Pubblicato</span>':'<span class="status-pill draft">● Bozza</span>';
function toast(message,type='success'){let node=document.getElementById('toast');if(node)node.remove();node=document.createElement('div');node.id='toast';node.className='toast '+type;node.textContent=message;document.body.append(node);setTimeout(()=>node.remove(),4500);}
const getByPath=(o,path)=>path.split('.').reduce((a,b)=>a?.[b],o);
function setByPath(o,path,value){const bits=path.split('.');let node=o;for(let i=0;i<bits.length-1;i++)node=node[bits[i]]??={};node[bits.at(-1)]=value;}
function escapeAttr(s){return h(s).replaceAll('`','&#96;')}
function currentPage(){return Object.entries(PATH).find(([,v])=>v===location.pathname)?.[0]||'studio'}
function selectedTemplate(id){return state.templates.find(t=>t.id===id)}
// Menu laterale: icone a linea, voce attiva evidenziata, contatore RSVP.
const SIDE_ICONS={admin:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',studio:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',templates:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 editor:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',organizer:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14l2 2 4-4"/>',guests:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.8-4-5.6"/>',
 plans:'<path d="M12 3l8 4v5c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V7z"/><path d="M9 12l2 2 4-4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'};
function sideItem(page,label,count=0){const on=currentPage()===page;return `<button class="nav-link side-item ${on?'active':''}" data-nav="${PATH[page]}"${on?' aria-current="page"':''}><svg class="side-icon" viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS[page]}</svg><span>${label}</span>${count?`<span class="side-count">${count}</span>`:on?'':'<svg class="side-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'}</button>`}
function navItem(page,label){const on=currentPage()===page;return `<button class="nav-link ${on?'active':''}" data-nav="${PATH[page]}"${on?' aria-current="page"':''}><span>${label}</span></button>`}
const CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
// Barra principale dello studio (03/12/2026): Home, progetti a tendina, poi le altre voci.
function topNav(){const p=currentPage(),items=navItems();return `<nav class="topnav" aria-label="Sezioni dello studio"><button class="nav-link nav-home" data-nav="/home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11L12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5"/></svg><span>Home</span></button><details class="nav-drop"><summary class="nav-link${p==='studio'?' active':''}">${items[0][1]}${CHEV}</summary><div class="drop-menu"><button data-nav="/">Tutti i progetti</button>${(state.projects||[]).map(x=>`<button data-open-project="${x.id}">${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}</button>`).join('')}</div></details>${items.slice(1).map(([k,l])=>navItem(k,l)).join('')}</nav>`}
// Voce "Gestione sito" solo per gli amministratori (il server controlla comunque ogni operazione).
const navItems=()=>[...NAV_ITEMS,...(state.me?.isAdmin?[['admin','Gestione sito']]:[])];
const NAV_ITEMS=[['studio','I miei progetti'],['templates','Collezioni'],['editor','Editor inviti'],['guests','Link'],['organizer','Organizer'],['plans','Piani e licenze'],['settings','Impostazioni']];
// Tasto per tornare alla home, in ogni pagina tranne la home.
const HOME_BTN='<button class="home-btn" data-nav="/home" aria-label="Torna alla home"><span aria-hidden="true">←</span><span class="home-btn-label">Home</span></button>';
// Un solo menu per tutto lo studio: in alto su PC, a sinistra sotto i 1200 px, a pannello (☰) su telefono.
function shell(content){
 const p=currentPage(),g=state.guest,editing=p==='editor'||p==='demo';
 document.body.classList.toggle('studio-mode',editing);document.body.classList.toggle('landing',g&&(p==='studio'||p==='home'));document.body.classList.remove('menu-open');
 const brand=`<img class="brand-mark" src="/assets/wedify-mark.webp" alt="" width="187" height="160"><span>${g?'<strong>WEDIFY</strong><small>INVITATION STUDIO</small>':'<strong>WEDIFY STUDIO</strong>'}</span>`;
 const homeBtn=HOME_BTN,hp='/home';   // «/» con l'accesso fatto apre i progetti: la home del sito è /home (canonical verso /)
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),ent=state.me?.entitlement,plan=h(cap(String(isPro()?ent?.plan||'Professionista':'Per evento'))),wl=ent?.whiteLabel?' · WHITE LABEL':'',rsvp=state.me?.stats?.responses||0;
 const avatarMenu=ed=>`<details class="avatar-menu"><summary class="avatar" aria-label="Account e piano">${isPro()?'P':'S'}</summary><div class="drop-menu right"><div class="drop-head"><strong>${isPro()?'Account professionista':'Account sposi'}</strong><span>${plan}${wl}</span></div>${state.server?.demo?`<div class="server-status"><span class="status-dot"></span> DEMO LOCALE</div><div class="account-toggle"><button data-actor="couple-demo" class="${!isPro()?'selected':''}">Sposi</button><button data-actor="studio-demo" class="${isPro()?'selected':''}">Professionisti</button></div>`:''}<button data-nav="/plans">Gestisci piano</button>${ed?'<button data-tour>Guida dell’editor</button>':''}<button data-logout>Esci dall’account</button></div></details>`;
 const actions=g?(state.signedIn?`<button class="primary-button" data-nav="/">Il mio studio</button>`:`<button class="outline-button" data-nav="/accedi">Accedi</button><button class="primary-button" data-signup>Crea account</button>`)
  :avatarMenu(editing);
 const sidebar=g?'':`<aside class="sidebar" id="studio-menu"><div class="side-head"><div class="side-brand"><button class="brand" aria-label="Wedify · home" data-nav="/">${brand}</button><button class="side-close" data-menu-toggle aria-label="Chiudi il menu">✕</button></div>
  <div class="side-user"><span class="side-avatar" aria-hidden="true">${isPro()?'P':'S'}</span><div><strong>${isPro()?'Account professionista':'Account sposi'}</strong><span class="side-badge">✦ ${plan.toUpperCase()}${wl}</span></div></div></div>
  <div class="sidebar-label">WORKSPACE</div><nav>${NAV_ITEMS.slice(0,5).map(([k,l])=>sideItem(k,l,k==='guests'&&rsvp?rsvp:0)).join('')}</nav>
  <div class="sidebar-label">ACCOUNT &amp; BUSINESS</div><nav>${navItems().slice(5).map(([k,l])=>sideItem(k,l)).join('')}</nav>
  <div class="side-bottom"><div class="plan-info"><span class="tiny-label">PIANO ATTIVO</span><strong>${plan}</strong>${ent?.whiteLabel?'<span>White Label Plus incluso</span>':''}<button data-nav="/plans" class="text-link">Gestisci piano ↗</button></div>
  <button class="side-logout" data-logout><svg class="side-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg>Esci dall’account</button></div></aside>`;
 app.innerHTML=`<div class="layout ${g?'guest':''}">${sidebar}<div class="body-shell"><header class="topbar">${`<button class="menu-toggle" data-menu-toggle aria-controls="${g?'guest-nav':'studio-menu'}" aria-expanded="false" aria-label="Apri il menu">☰</button>`}<button class="brand top-brand" aria-label="Wedify · home" data-nav="${g&&editing?'/prova':g?'/home':'/'}">${brand}</button>${p==='home'||g&&p==='studio'?'':homeBtn}${g?`<nav class="guest-nav" id="guest-nav" aria-label="Sezioni del sito"><details class="guest-drop"><summary>Collezioni</summary><div><a href="${hp}#collezioni">Tutte le collezioni</a><a href="/crea?da=template">Parti da un template</a><a href="/prova?start=zero">Crea da zero</a></div></details><a href="${hp}#servizi">Servizi</a><a href="${hp}#chi-siamo">Chi siamo</a><a href="/prezzi">Prezzi</a><a href="${hp}#contatti">Contatti</a></nav>`:''}${g?'':topNav()}<div class="top-actions">${actions}</div></header><main class="content${editing||p==='guests'||!g&&SECTION_PAGES.has(p)?' content-editor':''}" id="content">${content}</main></div><div class="menu-scrim" data-menu-toggle></div></div>`;
}
// Design Atelier di un template (stesso schema di templateDesign nel catalogo, lato studio).
// Decori extra del template (come decoPreset nel catalogo): sostituiscono i decori presenti, le posizioni dei testi restano.
// Cosa mostrare nell'anteprima dopo una scelta di stile: busta chiusa o la sezione dove si vede l'elemento.
// Modifiche visibili sulla busta chiusa o appena aperta (colori, busta, sigillo, testi dell'apertura): l'anteprima riparte dalla busta chiusa.
// Solo ciò che si vede a busta chiusa la richiude; per il resto l'invito resta aperto (c'è il tasto per rivederlo dall'inizio).
const closesEnvelope=p=>/^design\.(wax|art\.envelope)|^design\.textBoxes\.intro-/.test(p);
const PREVIEW_FOCUS={'design.art.envelope':'closed','design.art.envelopeColor':'closed','design.wax':'closed','design.rsvpWax':'rsvp','design.art.florals':'hero','design.art.landscape':'hero','design.art.venueArt':'location','design.art.landscapeLook':'hero','design.layout.hero':'hero','design.layout.frame':'hero','design.layout.countdown':'countdown'};
function templateDecos(t,boxes={}){const id=i=>`custom-tpl${i}`,l=t.decos||[],keep=Object.fromEntries(Object.entries(boxes||{}).filter(([k])=>!k.startsWith('custom-')));if(t.design){const dl=t.design.decorations||[],tb=t.design.textBoxes||{};return{decorations:structuredClone(dl),textBoxes:{...keep,...Object.fromEntries(dl.filter(c=>tb[c.id]).map(c=>[c.id,{...tb[c.id]}]))}}}return{decorations:l.map((c,i)=>({id:id(i),piece:c.piece,mirror:c.mirror,section:c.section})),textBoxes:{...keep,...Object.fromEntries(l.map((c,i)=>[id(i),{...c.box}]))}}}
// Template salvato dall'admin: porta il suo design completo; i testi aggiunti restano quelli dell'invito che lo riceve.
function templatePreview(t){if(t.design)return structuredClone({...t.design,customTexts:undefined});const base=atelierDefaults(t.atelier.theme);return{...base,wax:t.atelier.wax,palette:{...t.palette},art:{...base.art,...t.atelier.art},effects:{...base.effects,...t.atelier.effects},layout:{...base.layout,...t.atelier.layout}}}
function dashboard(){
 const p=state.projects,stats=state.me?.stats||{},welcome=isPro()?'Il tuo atelier digitale':'Il vostro grande giorno';
 const rail=railGroup('PANORAMICA',railItem('data-scroll-to="dash-top"','home','Riepilogo',true))+(p.length?railGroup('I TUOI INVITI',p.map(x=>railItem(`data-open-project="${x.id}"`,'envelope',`${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}`,false,x.status==='published'?'●':'')).join('')):'')+railGroup('INIZIA',railItem('data-nav="/templates"','plus','Nuovo invito'));
 shell(sectionPage(rail,`<div class="dash-flor dash-flor-ribbon" aria-hidden="true"></div><div class="dash-flor dash-flor-top" aria-hidden="true"></div><section class="page-head dashboard-head" id="dash-top"><div><p class="kicker">BENVENUTO IN WEDIFY</p><h1>${welcome}</h1><p class="lead">Dall'apertura della busta all'ultimo ringraziamento. Ogni dettaglio racconta una storia.</p></div><button class="primary-button" data-nav="/templates">＋ Crea un nuovo invito</button></section><section class="stat-grid"><div class="metric"><i class="metric-ic">${ico('envelope')}</i><span>PROGETTI TOTALI</span><strong>${stats.projects||0}</strong><small>I tuoi inviti</small></div><div class="metric"><i class="metric-ic">${ico('globe')}</i><span>INVITI ONLINE</span><strong>${stats.live||0}</strong><small>Pubblicati</small></div><div class="metric"><i class="metric-ic">${ico('rsvp')}</i><span>RSVP RICEVUTI</span><strong>${stats.responses||0}</strong><small>Risposte registrate</small></div><div class="metric"><i class="metric-ic">${ico('users')}</i><span>OSPITI CONFERMATI</span><strong>${stats.confirmed||0}</strong><small>Adulti e bambini</small></div></section><div class="section-heading"><div><p class="kicker">I TUOI PROGETTI</p><h2>Inviti in lavorazione</h2></div><button class="simple-button" data-nav="/templates">Esplora collezioni ↗</button></div><div class="project-grid">${[...p].sort((a,b)=>(b.document.favorite===true)-(a.document.favorite===true)).map(project=>`<article class="project-card"><div class="project-cover">${atelierThumb(project.document?.design)}</div><div class="project-details">${statusBadge(project)}<h3>${project.document.favorite?'<span class="fav-star" title="Preferito" aria-label="Preferito">★</span> ':''}${h(project.document.couple.one)} &amp; ${h(project.document.couple.two)}</h3><p>${h(project.document.title||selectedTemplate(project.document.templateId)?.name||'Invito su misura')}</p><div class="project-buttons"><button data-open-project="${project.id}" class="outline-button">Apri editor</button><button data-view-project="${project.id}" class="outline-button">Guarda invito</button>${project.status==='published'?`<button data-open-link="/i/${h(project.slug)}" class="icon-button" title="Apri invito">↗</button>`:''}<details class="card-menu"><summary aria-label="Altre azioni per il progetto">⋯</summary><div class="card-menu-list" role="menu"><button type="button" role="menuitem" data-project-fav="${project.id}">${project.document.favorite?'☆ Togli dai preferiti':'★ Aggiungi ai preferiti'}</button><button type="button" role="menuitem" data-project-rename="${project.id}">✎ Rinomina</button><button type="button" role="menuitem" data-project-delete="${project.id}" class="danger">✕ Elimina</button></div></details></div></div></article>`).join('')||'<div class="empty-state">Nessun progetto. Scegli una collezione per iniziare.</div>'}</div><section class="studio-banner"><div><p class="kicker">IL TUO STUDIO, SENZA LIMITI</p><h2>Carte materiche. Ceralacca viva.<br/>Emozioni digitali</h2><p>${state.templates?.length||'Tante'} collezioni, buste e sigilli fotografati dal vero e un editor che segue ogni vostra idea.</p><button class="banner-link" data-nav="/templates">Scopri le collezioni →</button></div><div class="banner-ornament">W</div></section>`,'studio'));
}
// Conferma nello stile del sito (al posto di confirm()): Annulla è selezionato, Esc o un tocco fuori annullano.
function confirmDialog(title,text,okLabel){return new Promise(res=>{document.body.insertAdjacentHTML('beforeend',`<dialog class="confirm-dialog" aria-labelledby="confirm-title"><div class="confirm-box"><h2 id="confirm-title">${h(title)}</h2><p>${h(text)}</p><div class="confirm-actions"><button type="button" class="outline-button" value="cancel" autofocus>Annulla</button><button type="button" class="primary-button danger" value="ok">${h(okLabel)}</button></div></div></dialog>`);const d=document.body.lastElementChild;d.addEventListener('click',e=>{const b=e.target.closest('button');if(b)d.close(b.value);else if(e.target===d)d.close('cancel')});d.addEventListener('close',()=>{res(d.returnValue==='ok');d.remove()});d.showModal()})}
// Menu a 3 punti delle schede progetto: preferito e rinomina salvano il documento (PUT con revisione), elimina chiede conferma.
async function projectAction(el){
 const id=el.dataset.projectFav||el.dataset.projectRename||el.dataset.projectDelete,p=state.projects.find(x=>x.id===id);if(!p)return;
 el.closest('details')?.removeAttribute('open');
 const name=p.document.title||`${p.document.couple.one} & ${p.document.couple.two}`;
 try{
  if(el.dataset.projectDelete!==undefined){
   if(!await confirmDialog('Eliminare questo progetto?',`«${name}» e tutte le sue risposte RSVP verranno cancellate. Non si può annullare.`,'Elimina definitivamente'))return;
   await api(`/api/projects/${id}`,{method:'DELETE'});if(state.current?.id===id)state.current=null;toast('Progetto eliminato');
  }else{
   const document=structuredClone(p.document);
   if(el.dataset.projectRename!==undefined){const t=prompt('Nuovo nome del progetto',document.title||'');if(t===null)return;const v=t.trim().slice(0,120);if(!v)return toast('Il nome non può essere vuoto');document.title=v}
   else document.favorite=!document.favorite;
   await api(`/api/projects/${id}`,{method:'PUT',body:{document,revision:p.revision}});
  }
  await route();
 }catch(e){toast(e.message)}
}
app.addEventListener('click',e=>{e.target.closest('.card-menu-list [role=menuitem]')?.closest('details').removeAttribute('open');const b=e.target.closest('[data-project-fav],[data-project-rename],[data-project-delete]');if(b){e.preventDefault();projectAction(b);return}for(const d of document.querySelectorAll('details.card-menu[open]'))if(!d.contains(e.target))d.removeAttribute('open')});
app.addEventListener('keydown',e=>{const d=e.key==='Escape'&&e.target.closest?.('details.card-menu[open]');if(d){d.removeAttribute('open');d.querySelector('summary').focus()}});
function templateGallery(){
 const filters=['Tutte',...new Set(state.templates.map(x=>x.collection))];
 const cards=state.templates.filter(t=>state.filter==='Tutte'||t.collection===state.filter);
 // Pagina Collezioni come il mockup del 03/12/2026: tutta larghezza, decori floreali, filtri a pillola, card a 6 colonne.
 shell(`<div class="tpl-page"><div class="tpl-flor tpl-flor-tr" aria-hidden="true"></div><div class="tpl-flor tpl-flor-tl" aria-hidden="true"></div><div class="page-head"><div><p class="kicker">LA NOSTRA BIBLIOTECA</p><h1>Collezioni d’autore</h1><p class="lead">Ogni template è un punto di partenza: busta, carta, decori ed effetti si scambiano liberamente tra le varianti.</p></div></div><div class="filter-strip">${filters.map(x=>`<button data-filter="${escapeAttr(x)}" class="filter-pill ${state.filter===x?'active':''}" aria-pressed="${state.filter===x}">${h(x)}</button>`).join('')}</div><div class="template-grid">${cards.map(t=>`<article class="template-card">${atelierThumb(templatePreview(t))}<div class="template-details"><div class="template-row"><span class="kicker">${h(t.collection)}</span><span class="tier-label ${t.tier}">${h(TIER_LABEL[t.tier])}</span></div><h3>${h(t.name)}</h3><p>${h(t.description)}</p><button class="outline-button" data-view-template="${t.id}">Guarda invito</button><button class="outline-button" data-new-template="${t.id}">Personalizza questo invito ${ico('ext')}</button></div></article>`).join('')}</div></div>`);
}
const fields=(title,path,value,type='text',extras='')=>`<label class="prop-field"><span>${h(title)}</span>${type==='textarea'?`<textarea data-field="${escapeAttr(path)}" rows="3" ${extras}>${h(value)}</textarea>`:`<input data-field="${escapeAttr(path)}" type="${type}" value="${escapeAttr(value)}" ${extras}/>`}</label>`;
const checkbox=(title,path,value,note='')=>`<label class="prop-check"><span><strong>${h(title)}</strong>${note?`<small>${h(note)}</small>`:''}</span><input data-field="${escapeAttr(path)}" type="checkbox" ${value?'checked':''}/></label>`;
function sectionToggle(name,label){const a=state.current.document.sections.includes(name);return `<div class="section-control"><label><input type="checkbox" data-section="${name}" ${a?'checked':''}/> ${label}</label><div><button type="button" data-section-move="${name}:up" title="Sposta su">↑</button><button type="button" data-section-move="${name}:down" title="Sposta giù">↓</button></div></div>`}
const listSelect=(title,path,options)=>{const v=getByPath(state.current.document,path);return `<label class="prop-field"><span>${h(title)}</span><select data-field="${path}">${options.map(([id,label])=>`<option value="${id}" ${v===id?'selected':''}>${h(label)}</option>`).join('')}</select></label>`};
function atelierDefaults(themeId){const th=state.catalog.themes.find(x=>x.id===themeId)||state.catalog.themes[0];
 return{engine:'atelier',theme:th.id,wax:th.wax,palette:{...th.palette},art:{landscape:th.landscape,florals:th.florals,envelope:'classic',paper:'theme'},layout:{hero:'bottom',countdown:'above',location:'oval',frame:'none'},effects:{falling:'petals',traveler:true,grain:true,torn:true,paintReveal:true,travelerArt:'set',amount:'normal'}}}
function editorInspector(tab){const doc=state.current.document;
 switch(tab){
  case 'content':return `<h3>Il vostro invito</h3><p class="inspector-note">Ogni testo compare nella pagina interattiva.</p>${fields('Nome partner 1','couple.one',doc.couple.one)}${fields('Nome partner 2','couple.two',doc.couple.two)}${fields('Titolo del progetto','title',doc.title)}${fields('Data e ora','couple.dateLocal',doc.couple.dateLocal,'datetime-local')}${fields('Fuso orario','couple.timezone',doc.couple.timezone)}${fields('Testo introduttivo','couple.intro',doc.couple.intro,'textarea')}${fields('Testo finale','couple.closing',doc.couple.closing,'textarea')}${fields('Ringraziamenti','thankYou',doc.thankYou,'textarea')}`;
  case 'location':return `<h3>Luogo della cerimonia</h3>${fields('Nome location','venue.name',doc.venue.name)}${fields('Indirizzo','venue.address',doc.venue.address)}${fields('Descrizione','venue.description',doc.venue.description,'textarea')}${fields('Link Google Maps','venue.mapsUrl',doc.venue.mapsUrl,'url')}<label class="prop-field"><span>Fotografie (JPG, PNG, WEBP)</span><input type="file" data-upload="venue" accept="image/jpeg,image/png,image/webp"/></label><div class="upload-stack">${doc.venue.images.map((img,i)=>`<div class="upload-item"><img src="${h(safeLink(img))}" alt="Foto ${i+1}"/><button data-remove-image="${i}">×</button></div>`).join('')}</div>`;
  case 'schedule':return `<h3>Tappe</h3><p class="inspector-note">Tocca una tappa per cambiarla. Compaiono una alla volta scorrendo.</p><div class="event-editor">${doc.schedule.map((x,i)=>`<details class="event-edit-card" data-group="ev${i}"${state.openGroups['ev'+i]?' open':''}><summary><strong>${h(x.time||'--:--')}</strong><span>${h(x.title||'Nuova tappa')}</span></summary>${fields('Orario',`schedule.${i}.time`,x.time,'time')}${fields('Titolo',`schedule.${i}.title`,x.title)}${fields('Descrizione',`schedule.${i}.detail`,x.detail)}<button type="button" class="text-link event-remove" data-remove-event="${i}">Elimina tappa</button></details>`).join('')}</div><button class="secondary-button full" data-add-event>＋ Aggiungi tappa</button>`;
  case 'dress':{const g=doc.dressCode||{};return `<h3>Dress code</h3><p class="inspector-note">Facoltativo. La sezione compare nell’invito solo se scrivete qualcosa.</p>${fields('Dress code (es. Black tie, Elegante)','dressCode.code',g.code||'','text','maxlength="80"')}${fields('Indicazioni (facoltativo)','dressCode.note',g.note||'','textarea','maxlength="300"')}`}
  case 'gifts':{const g=doc.gifts||{};return `<h3>Regalo · IBAN</h3><p class="inspector-note">Facoltativo. Nell’invito compare una sezione con i dati e il tasto «Copia IBAN»; i dati saranno visibili a chiunque abbia il link dell’invito. Un IBAN con errori non viene mostrato.</p>${fields('Intestatario','gifts.holder',g.holder||'','text','maxlength="80" autocomplete="off"')}${fields('IBAN','gifts.iban',g.iban||'','text','maxlength="42" autocomplete="off" spellcheck="false" placeholder="IT00 X000 0000 0000 0000 0000 000"')}${fields('Banca (facoltativo)','gifts.bank',g.bank||'','text','maxlength="80"')}${fields('Messaggio (facoltativo)','gifts.note',g.note||'','textarea','maxlength="300"')}`}
  case 'album':return `<h3>Album fotografico</h3><p class="inspector-note">Collega un album Google Foto condiviso e genera automaticamente il QR sulla pagina dell'invito.</p>${fields('Link album Google Foto','albumUrl',doc.albumUrl,'url')}<div class="help-panel">Il QR è scansionabile per collegamenti brevi (massimo 106 byte). La possibilità di caricare foto dipende dai permessi dell'album Google.</div>`;
  case 'music':return `<h3>Colonna sonora</h3><p class="inspector-note">Una sola musica in loop durante tutto l'invito. Parte al tocco del sigillo.</p>${musicLibrary(doc.music)}<label class="prop-field"><span>Oppure carica un tuo brano (MP3, WAV, OGG)</span><input type="file" data-upload="music" accept="audio/mpeg,audio/wav,audio/ogg"/></label><p class="property-footnote music-rights">Carica solo brani di cui hai i diritti o una licenza: le canzoni famose sono protette da copyright e i brani segnalati vengono rimossi.</p><div class="audio-range"><label>Volume · ${Math.round(doc.music.volume*100)}% <input type="range" data-field="music.volume" data-ratio="true" min="0" max="100" value="${Math.round(doc.music.volume*100)}"/></label></div>${musicPicker(doc.music)}<p class="property-footnote">Musiche di base da Pixabay, libere per uso commerciale: ${(state.catalog?.music||[]).map(m=>`${h(m.label)} di ${h(m.author)}`).join(', ')}.</p>`;
  case 'rsvp':return `<h3>Risposte RSVP</h3>${checkbox('Attiva conferme','rsvp.enabled',doc.rsvp.enabled)}${checkbox('Link generale','rsvp.general',doc.rsvp.general,'Tutti possono confermare inserendo il nome')}${checkbox('Link personale','rsvp.personal',doc.rsvp.personal,'Un token per invitato o famiglia')}${fields('Scadenza RSVP','rsvp.deadline',doc.rsvp.deadline,'date')}<div class="help-panel">I link personali sono gestiti nella sezione Invitati, senza invii WhatsApp o email automatici.</div>`;
  case 'branding':return `<h3>Identità e White Label</h3>${checkbox('White Label Plus','branding.whiteLabel',doc.branding.whiteLabel,'Richiede un add-on per evento oppure un add-on account')}${fields('Nome agenzia','branding.brandName',doc.branding.brandName)}${fields('Logo (URL immagine)','branding.logoUrl',doc.branding.logoUrl,'url')}<label class="prop-field"><span>Carica logo</span><input type="file" data-upload="logo" accept="image/jpeg,image/png,image/webp"/></label>${fields('Dominio personalizzato','branding.customDomain',doc.branding.customDomain)}<div class="help-panel">Il DNS e la verifica HTTPS saranno attivati dopo il collegamento del provider domini. Il campo non pubblica automaticamente un dominio.</div>`;
  case 'management':return `<h3>Gestione dell'invito</h3><p class="inspector-note">Licenza, pubblicazione e White Label.</p><div class="manage-info"><p><strong>Stato:</strong> ${doc.title}</p><p><strong>Licenza:</strong> ${h(isPro()?state.me.entitlement.plan:state.current.privateLicense?.plan||'Non attiva')}</p><p><strong>Online:</strong> anche dopo il matrimonio</p><p><strong>Dati degli invitati:</strong> cancellati il ${dataDeadline(doc.couple.dateLocal)}; prima scaricate le risposte dall’Organizer («Scarica per Excel o Fogli»)</p></div><button class="outline-button full" data-manage-label> ${state.current.whiteLabelEvent?'Disattiva':'Attiva'} White Label evento (DEMO)</button><button class="outline-button full" data-manage-duplicate>Duplica progetto</button><button class="outline-button full danger" data-manage-delete>Elimina progetto</button><div class="help-panel">L'acquisto reale degli add-on richiederà un checkout con webhook verificato.</div>`;
  case 'sections':return `<h3>Composizione scorrevole</h3><p class="inspector-note">Attiva, disattiva o riordina le sezioni. La busta è sempre la prima scena.</p>${[['hero','Copertina'],['countdown','Countdown'],['location','Location e galleria'],['map','Mappa'],['schedule','Timeline'],['dressCode','Dress code'],['photoAlbum','QR album foto'],['gifts','Regalo · IBAN'],['rsvp','RSVP'],['thankYou','Ringraziamenti']].map(([key,label])=>sectionToggle(key,label)).join('')}`;
  default:return'';
 }
}
// Livello concesso al progetto: abbonamento professionista oppure licenza privata dell'evento.
function projectPlanTier(){return planTier(isPro()?state.me?.entitlement?.plan:state.current?.privateLicense?.plan)}
const tierBadge=(field,id)=>{const t=OPTION_TIERS[field]?.[id]||'essential';return tierRank(t)>tierRank(projectPlanTier())?`<i class="tier-badge">${TIER_LABEL[t]}</i>`:''};
// Paesaggi e location: da computer si trascinano anche nell'anteprima.
const DRAG_ART=['design.art.landscape','design.art.venueArt'],ART_KEYS=['hero-vista','countdown-art','location-art'];
function realTile(path,id,label,inner,badge='',on){const active=on??getByPath(state.current.document,path)===id;
 return `<button class="real-tile ${active?'active':''}" draggable="${DRAG_ART.includes(path)}" data-choose="${escapeAttr(path)}" data-value="${escapeAttr(id)}" aria-pressed="${active}"><span class="real-art">${inner}</span><small>${h(label)}</small>${badge}</button>`}
function tierSummary(doc){const r=requiredTier(doc.design);if(tierRank(r.tier)<=tierRank(projectPlanTier()))return'';
 return `<div class="tier-summary" role="status">Questo invito richiede <strong>${TIER_LABEL[r.tier]}</strong> per: ${r.items.filter(i=>tierRank(i.tier)>tierRank(projectPlanTier())).map(i=>h(OPTION_LABELS[i.field][i.id])).join(', ')}.
  <button data-replace-included>Sostituisci con alternative incluse</button></div>`}
// Passo Stile: elenco orizzontale degli elementi dell'invito, si mostra solo quello scelto.
const STYLE_TABS=[['template','Template'],['envelope','Busta'],['paper','Carta'],['colors','Colori'],['seal','Sigillo'],['florals','Decori'],['landscape','Paesaggio'],['layout','Disposizione']];
// Colore della busta, sotto la scelta della busta.
const envelopeColorPicker=d=>{const v=d.art?.envelopeColor||'natural';return `<div class="studio-group"><div class="studio-field-caption">Colore della busta</div><div class="envc-row">${ENVELOPE_COLORS.map(([id,l,hex])=>`<button data-choose="design.art.envelopeColor" data-value="${id}" class="${v===id?'active':''}" aria-pressed="${v===id}"><i style="--c:${hex||'linear-gradient(135deg,#f6efe2,#e4d6bf)'}"></i>${l}</button>`).join('')}</div></div>`};
// Scelte delle immagini dello stile, usate nelle schede e nel menu «Sostituisci immagine» dell'elemento selezionato.
const ATL='/assets/atelier',themeOf=doc=>doc.design.theme||'avorio-bordeaux';
const floralTiles=doc=>state.catalog.florals.map(f=>realTile('design.art.florals',f.id,f.label,`<img src="${ATL}/florals/${f.id}/corner-tl.webp" alt="" loading="lazy">`,tierBadge('florals',f.id))).join('');
const landTiles=doc=>state.catalog.landscapes.map(l=>realTile('design.art.landscape',l.id,l.label,`<img src="${atelierAssets({...doc.design,art:{...doc.design.art,landscape:l.id}}).vista}" alt="" loading="lazy">`)).join('');
const duskTiles=doc=>state.catalog.landscapes.map(l=>realTile('design.art.duskArt',l.id,l.label,`<img src="${atelierAssets({...doc.design,art:{...doc.design.art,duskArt:l.id}}).dusk}" alt="" loading="lazy">`)).join('');
const venueTiles=doc=>{const th=themeOf(doc);return state.catalog.venueArts.map(v=>realTile('design.art.venueArt',v.id,v.label,`<img src="${v.id==='villa'?`${ATL}/${th}/villa.webp`:`${ATL}/venues/${v.id}.webp`}" alt="" loading="lazy">`)).join('')};
function studioStylePane(doc,only){const d=doc.design,th=d.theme||'avorio-bordeaux',A='/assets/atelier';
 const group=(title,body,cls='')=>`<div class="studio-group"><div class="studio-field-caption">${title}</div><div class="real-tiles ${cls}">${body}</div></div>`;
 const parts={template:()=>templatePicker(doc),
  envelope:()=>group('Busta',Object.keys(OPTION_TIERS.envelope).map(id=>realTile('design.art.envelope',id,OPTION_LABELS.envelope[id],atelierThumb({...d,art:{...d.art,envelope:id}}),tierBadge('envelope',id))).join(''))+envelopeColorPicker(d),
  paper:()=>group('Carta',Object.keys(OPTION_TIERS.paper).map(id=>realTile('design.art.paper',id,OPTION_LABELS.paper[id].replace(/^Carta /,''),`<span class="swatch" style="background-image:url(${id==='theme'?`${A}/${th}/paper.webp`:`${A}/papers/${id}.webp`})"></span>`,tierBadge('paper',id))).join(''),'small')+listSelect('Colore della carta','design.art.paperTone',[['double','Due tinte'],['single','Tinta unica']]),
  colors:()=>`<div class="studio-group"><div class="studio-field-caption">Stile e colori</div><div class="atelier-themes">${state.catalog.themes.map(t=>`<button data-choose="design.theme" data-value="${t.id}" class="${th===t.id?'active':''}" aria-pressed="${th===t.id}" style="--a:${t.palette.paper};--b:${t.palette.accentSoft};--c:${t.palette.accent}"><span></span>${h(t.label)}</button>`).join('')}</div>
   <div class="studio-field-caption">Palette di colori</div><div class="atelier-themes">${(state.catalog.palettes||[]).map(p=>{const on=['paper','ink','accent','accentSoft','background'].every(k=>doc.design.palette?.[k]===p.palette[k]);return `<button data-palette="${p.id}" class="${on?'active':''}" aria-pressed="${on}" style="--a:${p.palette.paper};--b:${p.palette.accentSoft};--c:${p.palette.accent}"><span></span>${h(p.label)}</button>`}).join('')}</div></div>`,
  seal:()=>group('Ceralacca',state.catalog.waxes.map(w=>realTile('design.wax',w.id,w.label,`<img src="${waxSealAsset(w.id)}" alt="" loading="lazy">`)).join(''),'small')+group('Ceralacca del sigillo RSVP',state.catalog.waxes.map(w=>realTile('design.rsvpWax',w.id,w.label,`<img src="${waxSealAsset(w.id)}" alt="" loading="lazy">`,'',(d.rsvpWax||d.wax)===w.id)).join(''),'small')+fields('Monogramma del sigillo','design.monogram',d.monogram),
  florals:()=>boxEditor(doc,true)+decoPicker(doc)+group('Fiori e decori',floralTiles(doc)),
  landscape:()=>boxEditor(doc,true)+group('Paesaggio',landTiles(doc))
   +group('Illustrazione della location',venueTiles(doc))+`<p class="inspector-note">Se carichi una foto della location (Testi → Luogo), nell’invito si vede la foto.</p>`
   +`<div class="studio-field-caption">Stile del paesaggio e della location</div><div class="envc-row">${Object.entries(LOOK_LABELS).map(([v,l])=>`<button data-choose="design.art.landscapeLook" data-value="${v}" class="${lookOf(d.art?.landscapeLook)===v?'active':''}" aria-pressed="${lookOf(d.art?.landscapeLook)===v}">${h(l)}</button>`).join('')}</div>`,
  effects:()=>studioEffectsPane(doc),
  layout:()=>`<label class="prop-field"><span>Sfondo fuori dall'invito sul computer</span><input type="color" value="${safeCssColor(doc.design.layout?.outer,'#ffffff')}" data-field="design.layout.outer"></label>${listSelect('Stile del countdown','design.layout.clock',[['classic','Classico'],['tiles','Tessere a ribalta'],['pearls','Perle'],['frame','Cornice con decoro'],['tags','Cartellini appesi']])}${listSelect('Separatori del countdown','design.layout.clockSep',[['none','Nessuno'],['template','Come il template'],['line','Linea sottile'],['diamond','Rombo'],['colon','Due punti'],['heart','Cuoricino'],['dot','Punto']])}${listSelect('Cornice della prima pagina','design.layout.frame',[['gold','Cornice dorata'],['none','Senza cornice']])}<div class="studio-field-caption">Posizione delle illustrazioni</div>
  ${listSelect('Prima pagina','design.layout.hero',[['bottom','Paesaggio in basso'],['top','Paesaggio in alto'],['none','Solo fiori agli angoli']])}
  ${listSelect('Conto alla rovescia','design.layout.countdown',[['above','Illustrazione sopra i numeri'],['below','Illustrazione sotto i numeri'],['none','Senza illustrazione']])}
  ${listSelect('Programma (timeline)','design.layout.timeline',[['left','Linea a sinistra'],['right','Linea a destra'],['path','Sentiero curvo verticale'],['oblique','Sentiero curvo obliquo'],['illustrated','Illustrato con figure'],['icons','Linea con icone acquerello']])}`};
 const tabs=[...STYLE_TABS,['effects','Effetti']].filter(([id])=>only.includes(id)),cur=tabs.some(([id])=>id===state.styleTab)?state.styleTab:tabs[0][0];
 return `<div class="style-tabs" role="tablist" aria-label="Elementi dell’invito">${tabs.map(([id,l])=>`<button role="tab" data-style-tab="${id}" class="${id===cur?'active':''}" aria-selected="${id===cur}">${l}</button>`).join('')}</div><div class="studio-pane">${parts[cur]()}</div>`}
function studioEffectsPane(doc){const e=doc.design.effects||{};
 return `<div class="studio-group"><div class="studio-field-caption">Effetti allo scorrimento</div>
  ${listSelect('Cosa cade allo scorrimento','design.effects.falling',[['petals','Petali e foglie'],['leaves','Foglie del set di decori'],['green','Foglie verdi'],['gold',"Foglie d'oro"],['peony','Peonie e rose'],['salvia','Eucalipto e foglie d’oro'],['edelweiss','Stella alpina e pino'],['pearls','Perle e ginkgo'],['stars','Polvere di stelle'],['none','Nessuno']])}
  ${listSelect('Quantità','design.effects.amount',[['normal','Normale'],['light','Leggera'],['rich','Abbondante']])}
  ${listSelect('Ordine di comparsa','design.effects.order',[['decor-text-image','Decori, testi, immagini'],['decor-image-text','Decori, immagini, testi'],['text-decor-image','Testi, decori, immagini'],['text-image-decor','Testi, immagini, decori'],['image-decor-text','Immagini, decori, testi'],['image-text-decor','Immagini, testi, decori'],['together','Tutto insieme']])}
  ${listSelect('Animazione di comparsa','design.effects.anim',[['rise','Sale dal basso'],['fade','Dissolvenza'],['zoom','Ingrandimento leggero']])}
  ${listSelect('Comparsa dei testi','design.effects.textAnim',[['same','Come gli altri elementi'],['typewriter','Macchina da scrivere'],['handwriting','Scritti a mano'],['writeon','Scritti a mano · penna invisibile'],['stroke','Tracciati a filo'],['calligraphy','Calligrafia lenta e marcata']])}
  <p class="inspector-note">Le comparse «scritti a mano», «penna invisibile», «tracciati» e «calligrafia» valgono per i testi con un carattere calligrafico (Great Vibes, Pinyon Script, Parisienne, Allura, Italianno, Alex Brush, Monsieur La Doulaise, Mrs Saint Delafield), non in grassetto; in queste comparse il corsivo aggiunto dal modello a quei testi viene tolto. Gli altri testi compaiono come gli altri elementi.</p>
  ${checkbox('Elemento lungo il programma','design.effects.traveler',e.traveler,'Scende seguendo lo scorrimento')}
  ${listSelect('Quale elemento','design.effects.travelerArt',[['set','Quello del set di decori'],['salviarose','Rosa bianca (salvia)'],['rosebud','Bocciolo di rosa'],['peonybud','Bocciolo di peonia'],['rose','Rosa'],['wildrose','Rosa canina'],['edelweiss','Stella alpina'],['pearlflower','Fiore di perle'],['goldleaf',"Foglia d'oro"],['ginkgo','Ginkgo'],['jasmine','Gelsomino'],['leaf','Foglia'],['lucciola','Lanterna luminosa'],['none','Nessuno']])}
  ${checkbox('Sezioni a cartoncini','design.layout.cards',!!doc.design.layout?.cards,'Ogni sezione su un biglietto con cornice sottile')}${checkbox('Grana pellicola','design.effects.grain',e.grain)}${checkbox('Fogli con bordi strappati','design.effects.torn',e.torn)}
  ${checkbox('Illustrazioni che si dipingono','design.effects.paintReveal',e.paintReveal,'Compaiono come colore che si spande')}</div>`}
// Parti dell'invito, da aprire nell'ordine che si vuole; la pubblicazione resta nella barra in alto.
const EDITOR_PARTS=[['collection','Collezione'],['details','Dati matrimonio'],['envelope','Busta e sigillo'],['sections','Sezioni dell’invito'],['style','Stile generale'],['music','Musica']];
// Menu sinistro (mockup 03/12/2026): le sezioni dell'invito sono voci proprie, Link porta alla pagina dei link.
const EDITOR_GROUPS=[['PROGETTO',['collection','details','envelope']],['INVITO','sections'],['PERSONALIZZAZIONE',['style','music']],['CONDIVISIONE',['link']]];
const PART_TITLE=Object.fromEntries([...EDITOR_PARTS,['publish','Pubblica e condividi']]);
// Scorciatoie (data-panel) dalle altre pagine verso la parte che contiene quell'impostazione.
const PANEL_STEP={envelope:'envelope',content:'details',location:'details',schedule:'details',album:'sections',sections:'sections',music:'music',rsvp:'sections',branding:'publish',management:'publish'};
const fold=(id,title,body,open=false)=>{const o=state.openGroups[id]??open;return `<details class="step-group" data-group="${id}"${o?' open':''}><summary>${title}</summary><div class="step-group-body">${body}</div></details>`};
function templatePicker(doc){return `<div class="studio-group"><div class="studio-field-caption">Template di partenza</div><div class="real-tiles">${state.templates.map(t=>`<button class="real-tile ${doc.templateId===t.id?'active':''}" data-select-template="${t.id}" aria-pressed="${doc.templateId===t.id}"><span class="real-art">${atelierThumb(templatePreview(t))}</span><small>${h(t.name)}</small></button>`).join('')}</div><p class="inspector-note">Cambiare template sostituisce busta, carta e decori; i testi restano.</p></div>`}
function stepBody(step,doc){
 // Proprietà contestuali: con un testo o un decoro selezionato il pannello mostra solo quello.
 const sel=boxEditor(doc);
 if(sel&&step!=='sections')return `<button class="simple-button back-part" data-deselect>← ${PART_TITLE[step]}</button>${sel}`;
 if(step==='collection')return (state.fromScratch?'<p class="inspector-note">Stai creando l’invito da zero: busta, carta e decori si scelgono nelle altre parti.</p>':templatePicker(doc));
 if(step==='details')return fold('content','Coppia, data e testi',editorInspector('content'),true)+fold('location','Luogo e fotografie',editorInspector('location'))+fold('schedule','Programma della giornata',editorInspector('schedule'))+fold('dress','Dress code',editorInspector('dress'))+fold('gifts','Regalo · IBAN',editorInspector('gifts'));
 if(step==='envelope')return studioStylePane(doc,['envelope','seal']);
 if(step==='sections')return panelTabs()+(state.panelTab==='layers'?`<div class="sec-cards">${sectionCards(doc)}</div>`+fold('sections','Sezioni visibili e ordine',editorInspector('sections')):state.panelTab==='styles'?stylesTab(doc):sel||sectionProps(doc,state.viewSection||'hero'));
 if(step==='style')return studioStylePane(doc,['paper','colors','florals','landscape','layout','effects']);
 if(step==='music')return editorInspector('music');
 if(state.guest)return `<div class="share-card"><h3>Ti piace il tuo invito?</h3><p class="inspector-note">Per pubblicarlo, condividere il link con gli invitati, ricevere le conferme o scaricarlo serve un account Wedify. La bozza che hai creato passa nel tuo account.</p><button class="primary-button full" data-signup>Crea il tuo account gratuito</button><button class="outline-button full" data-nav="/accedi">Ho già un account · Accedi</button></div>`;
 const p=state.current;
 return `<div class="share-card"><h3>${p.status==='published'?'Il tuo invito è online':'Pubblica quando vuoi'}</h3><p class="inspector-note">${p.status==='published'?'Ripubblica per mostrare agli invitati le ultime modifiche.':'Puoi modificare l’invito tutte le volte che vuoi. Pubblicando si attiva il link per gli invitati.'}</p><button class="primary-button full" data-publish>➤ ${p.status==='published'?'Ripubblica':'Pubblica'} l’invito</button><button class="outline-button full" data-guests-project="${p.id}">♧ Link dell’invito</button>${state.me?.isAdmin?checkbox('Filigrana Wedify','branding.watermark',!!doc.branding.watermark,'Scritta Wedify ripetuta sull’invito pubblicato. Solo amministratori.'):''}</div>`+fold('branding','Marchio e White Label',editorInspector('branding'))+fold('management','Gestione del progetto',editorInspector('management'))+(state.me?.isAdmin?adminSaveBlock(doc):'');
}

// Area amministratore: salva l'invito aperto come template del sito, o aggiorna quello da cui è stato aperto.
function adminSaveBlock(doc){const all=state.adminSite?.templates||state.templates,cols=[...new Set(all.map(t=>t.collection))],cur=all.find(t=>t.id===doc.adminTemplateId);   // elenco completo: anche i template nascosti
 return `<div class="share-card admin-save"><h3>Template del sito</h3><p class="inspector-note">Solo amministratori. Salva questo invito come template: si possono usare solo decori ed elementi del catalogo, non foto o musiche caricate.</p>
  <label class="prop-field"><span>Nome</span><input data-admin-name maxlength="60" value="${escapeAttr(cur?.name||'')}"></label>
  <label class="prop-field"><span>Descrizione breve</span><input data-admin-desc maxlength="160" value="${escapeAttr(cur?.description||'')}"></label>
  <label class="prop-field"><span>Collezione</span><select data-admin-col>${cols.map(c=>`<option${c===cur?.collection?' selected':''}>${h(c)}</option>`).join('')}</select></label>
  <div class="admin-actions"><button type="button" class="admin-btn on" data-admin-save>Salva come template nuovo</button>${doc.adminTemplateId?`<button type="button" class="admin-btn" data-admin-update="${escapeAttr(doc.adminTemplateId)}">Aggiorna template</button>`:''}</div></div>`}
async function adminPage(){
 if(!state.me?.isAdmin)return shell(`<div class="page-head"><div><p class="kicker">GESTIONE SITO</p><h1>Accesso riservato</h1><p class="lead">Questa pagina è disponibile solo per gli amministratori del sito.</p></div></div>`);
 const [site,access]=await Promise.all([api('/api/admin/site'),api('/api/admin/access')]);state.adminSite=site;
 const pub=site.templates.filter(t=>!t.hidden),best=site.templates.find(t=>t.bestseller)?.id,opts=sel=>pub.map(t=>`<option value="${escapeAttr(t.id)}"${t.id===sel?' selected':''}>${h(t.name)}</option>`).join('');
 const rail=railGroup('GESTIONE SITO',railItem('data-scroll-to="admin-template"','grid','Template pubblici',true,site.templates.length)+railItem('data-scroll-to="admin-home"','home','Home del sito')+railItem('data-scroll-to="admin-access"','users','Accessi',false,access.rows.length));
 shell(sectionPage(rail,`<div class="ad-flor ad-flor-top" aria-hidden="true"></div><div class="page-head"><div><p class="kicker">AREA AMMINISTRATORE</p><h1>Gestione sito</h1><p class="lead">Template pubblici, ordine, Bestseller e video della home: le modifiche sono subito visibili a tutti.</p></div></div>
  <div class="admin-settings" id="admin-home"><label class="prop-field"><span>Bestseller</span><select data-admin-setting="bestseller">${opts(best)}</select></label><label class="prop-field"><span>Template della home (video e schermi)</span><select data-admin-setting="homeVideo">${opts(site.homeVideo)}</select></label></div>
  <div class="admin-list" id="admin-template">${site.templates.map((t,i,l)=>adminCard(t,i,l.length)).join('')}</div>${accessSection(access.rows)}`,'admin'));
}
// Accessi su invito: l'admin genera il codice, lo consegna di persona, poi può bloccare (reversibile) o revocare (definitivo).
const ACCESS_LABEL={luxury:'Sposi',pro10:'Agenzia · 10',pro20:'Agenzia · 20',pro50:'Agenzia · 50'},ACCESS_STATUS={pending:'In attesa',active:'Attivo',blocked:'Bloccato',revoked:'Revocato'};
const dateIt=d=>d?new Date(d).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'}):'—';
function accessSection(rows){
 const act=(r,a,l)=>`<button type="button" class="admin-btn" data-access-action="${a}" data-email="${escapeAttr(r.email)}">${l}</button>`;
 const row=r=>`<tr><td>${h(r.email)}</td><td><code>${h(r.code)}</code></td><td>${ACCESS_LABEL[r.plan]||h(r.plan)}</td><td><span class="access-st st-${r.status}">${ACCESS_STATUS[r.status]||h(r.status)}</span></td><td>${dateIt(r.createdAt)}</td><td>${dateIt(r.activatedAt)}</td><td class="access-act">${r.status==='blocked'?act(r,'unblock','Sblocca'):r.status!=='revoked'?act(r,'block','Blocca'):''}${r.status!=='revoked'?act(r,'revoke','Revoca'):''}</td></tr>`;
 return `<section class="admin-access" id="admin-access"><h2>Accessi</h2><p class="muted">Ogni email riceve un codice di 6 caratteri da consegnare voi: con email e codice la persona sceglie la password e l’account si attiva.</p>
  <form class="access-new" data-access-new><label class="prop-field"><span>Email</span><input name="email" type="email" required maxlength="160"/></label><label class="prop-field"><span>Accesso</span><select name="plan"><option value="sposi">Sposi · un matrimonio</option><option value="pro10">Agenzia · 10 matrimoni</option><option value="pro20">Agenzia · 20 matrimoni</option><option value="pro50">Agenzia · 50 matrimoni</option></select></label><button type="submit" class="primary-button">Genera codice</button></form>
  ${rows.length?`<div class="access-wrap"><table class="access-table"><thead><tr><th>Email</th><th>Codice</th><th>Accesso</th><th>Stato</th><th>Creato il</th><th>Autenticata il</th><th></th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`:'<p class="muted">Nessun codice generato.</p>'}</section>`;
}
app.addEventListener('submit',async e=>{const f=e.target.closest?.('[data-access-new]');if(!f)return;e.preventDefault();const b=f.querySelector('button');b.disabled=true;
 try{const r=await api('/api/admin/access',{method:'POST',body:Object.fromEntries(new FormData(f))});toast(`Codice per ${r.email}: ${r.code}`);await adminPage();document.getElementById('admin-access')?.scrollIntoView({block:'start'})}catch(x){toast(x.message,'error');b.disabled=false}});
app.addEventListener('click',async e=>{const b=e.target.closest('[data-access-action]');if(!b||b.disabled)return;const {accessAction:action,email}=b.dataset;
 if(action==='revoke'&&!confirm(`Revocare l’accesso di ${email}? L’account viene sospeso e il piano disattivato; non si può riattivare.`))return;
 b.disabled=true;try{await api('/api/admin/access/action',{method:'POST',body:{email,action}});toast({block:'Accesso bloccato',unblock:'Accesso sbloccato',revoke:'Accesso revocato'}[action]);await adminPage();document.getElementById('admin-access')?.scrollIntoView({block:'start'})}catch(x){toast(x.message,'error');b.disabled=false}});
function adminCard(t,i,n){const origin=t.origin==='db'?'Creato da te':t.modified?'Modificato':'Originale';
 return `<article class="admin-card${t.hidden?' is-hidden':''}${t.draft?' is-draft':''}"><div class="admin-thumb">${atelierThumb(templatePreview(t),{label:t.name})}</div><div class="admin-info"><strong>${h(t.name)}</strong><small>${h(t.collection)} · ${h(TIER_LABEL[t.tier]||'')} · ${origin}${t.bestseller?' · Bestseller':''}${t.draft?' · <b class="admin-draft">Bozza: non visibile sul sito</b>':''}</small>
  <div class="admin-actions">
   <button type="button" class="admin-btn${t.hidden?'':' on'}" data-admin-toggle="hidden" data-id="${escapeAttr(t.id)}" aria-pressed="${!t.hidden}">${t.hidden?'Nascosto':'Pubblico'}</button>
   <button type="button" class="admin-btn${t.featured?' on':''}" data-admin-toggle="featured" data-id="${escapeAttr(t.id)}" aria-pressed="${t.featured}">In evidenza</button>
   <button type="button" class="admin-btn" data-admin-move="up" data-id="${escapeAttr(t.id)}" aria-label="Sposta ${escapeAttr(t.name)} più su"${i===0?' disabled':''}>↑</button>
   <button type="button" class="admin-btn" data-admin-move="down" data-id="${escapeAttr(t.id)}" aria-label="Sposta ${escapeAttr(t.name)} più giù"${i===n-1?' disabled':''}>↓</button>
   ${t.draft?`<button type="button" class="admin-btn on" data-admin-approve="${escapeAttr(t.id)}">Approva e pubblica</button>`:`<button type="button" class="admin-btn" data-admin-redraft="${escapeAttr(t.id)}">Rimetti in bozza</button>`}
   <button type="button" class="admin-btn" data-admin-edit="${escapeAttr(t.id)}">Modifica</button>
   <button type="button" class="admin-btn" data-admin-duplicate="${escapeAttr(t.id)}">Duplica</button>
   ${t.origin==='db'?`<button type="button" class="admin-btn danger" data-admin-delete="${escapeAttr(t.id)}">Elimina</button>`:t.modified?`<button type="button" class="admin-btn" data-admin-restore="${escapeAttr(t.id)}">Ripristina originale</button>`:''}
  </div></div></article>`}
async function adminSettings(patch,msg='Impostazione salvata'){await api('/api/admin/settings',{method:'PUT',body:patch});toast(msg);await adminPage()}
async function adminAction(b){
 const site=state.adminSite,id=b.dataset.id;
 if(b.dataset.adminToggle){const k=b.dataset.adminToggle,list=new Set(site.templates.filter(t=>t[k]).map(t=>t.id));list.has(id)?list.delete(id):list.add(id);return adminSettings({[k]:[...list]},k==='hidden'?(list.has(id)?'Template nascosto':'Template pubblico'):'In evidenza aggiornato')}
 if(b.dataset.adminMove){const ids=site.templates.map(t=>t.id),i=ids.indexOf(id),j=i+(b.dataset.adminMove==='up'?-1:1);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];return adminSettings({order:ids},'Ordine aggiornato')}
 if(b.dataset.adminApprove||b.dataset.adminRedraft){const tid=b.dataset.adminApprove||b.dataset.adminRedraft;
  if(b.dataset.adminApprove&&!confirm('Pubblicare questo template? Sarà subito visibile a tutti sul sito.'))return;
  await api(`/api/admin/templates/${encodeURIComponent(tid)}/${b.dataset.adminApprove?'approve':'draft'}`,{method:'POST',body:{}});toast(b.dataset.adminApprove?'Template pubblicato':'Template rimesso in bozza');return adminPage()}
 if(b.dataset.adminEdit||b.dataset.adminDuplicate){const tid=b.dataset.adminEdit||b.dataset.adminDuplicate,r=await api(`/api/admin/templates/${encodeURIComponent(tid)}/edit`,{method:'POST',body:{duplicate:!!b.dataset.adminDuplicate}});
  toast(b.dataset.adminDuplicate?'Copia aperta: salvala con «Salva come template nuovo» nel pannello Pubblica':'Modificalo e poi tocca «Aggiorna template» nel pannello Pubblica');state.step='publish';return navigate(`/editor?id=${r.projectId}`)}
 if(b.dataset.adminDelete||b.dataset.adminRestore){const tid=b.dataset.adminDelete||b.dataset.adminRestore;
  if(!confirm(b.dataset.adminDelete?'Eliminare questo template? Gli inviti già creati non cambiano.':'Ripristinare la versione originale? Le tue modifiche a questo template andranno perse.'))return;
  await api(`/api/admin/templates/${encodeURIComponent(tid)}`,{method:'DELETE'});toast(b.dataset.adminDelete?'Template eliminato':'Versione originale ripristinata');return adminPage()}
 // data-admin-save non ha valore: si controlla la presenza dell'attributo.
 const save='adminSave' in b.dataset;
 if(save||b.dataset.adminUpdate){
  const cur=(state.adminSite?.templates||state.templates).find(t=>t.id===b.dataset.adminUpdate),box=b.closest('.admin-save'),name=box.querySelector('[data-admin-name]').value.trim(),description=box.querySelector('[data-admin-desc]').value.trim(),collection=box.querySelector('[data-admin-col]').value;
  if(save&&!name)return toast('Scrivi un nome per il template','error');
  if(!save&&cur&&!cur.draft&&!confirm('Questo template è già pubblico: la modifica sarà subito visibile sul sito. Per lavorarci senza toccare il sito usa «Salva come template nuovo» (nasce in bozza). Continuare?'))return;
  await flushSave();
  if(save){const r=await api('/api/admin/templates',{method:'POST',body:{name,description,collection,projectId:state.current.id}});toast(`Template creato in bozza (${r.id}): approvalo da Gestione sito per pubblicarlo`)}
  else{await api(`/api/admin/templates/${encodeURIComponent(b.dataset.adminUpdate)}`,{method:'PUT',body:{projectId:state.current.id,...(name&&name!==cur?.name&&{name}),...(description!==(cur?.description||'')&&{description}),...(collection!==cur?.collection&&{collection})}});toast('Template aggiornato: è già visibile sul sito')}
  const catalog=await api('/api/catalog');state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;
 }
}
app.addEventListener('click',async e=>{const b=e.target.closest('[data-admin-toggle],[data-admin-move],[data-admin-edit],[data-admin-duplicate],[data-admin-delete],[data-admin-restore],[data-admin-save],[data-admin-update],[data-admin-approve],[data-admin-redraft]');if(!b||b.disabled)return;e.preventDefault();b.disabled=true;try{await adminAction(b)}catch(x){toast(x.message,'error')}finally{b.disabled=false}});
app.addEventListener('change',async e=>{const s=e.target.closest?.('[data-admin-setting]');if(!s)return;try{await adminSettings({[s.dataset.adminSetting]:s.value},s.dataset.adminSetting==='bestseller'?'Bestseller aggiornato':'Video della home aggiornato')}catch(x){toast(x.message,'error');adminPage()}});
// Casella di testo selezionata nell'anteprima: carattere, dimensione, rotazione, colore e ripristino della sola casella.
const stepper=(label,f,v,min,max,unit)=>`<div class="prop-field"><span>${label}</span><div class="tb-stepper"><button type="button" class="icon-button" data-tb-step="${f}" data-delta="5" aria-label="${label}: più">+</button><input type="number" min="${min}" max="${max}" step="5" value="${v}" data-tb-num="${f}" aria-label="${label} in ${unit==='%'?'percentuale':'gradi'}"><span class="tb-unit">${unit}</span><button type="button" class="icon-button" data-tb-step="${f}" data-delta="-5" aria-label="${label}: meno">−</button></div></div>`;
// Etichetta di una casella: testi del template oppure testi aggiunti dall'utente.
const decoOf=(doc,id)=>(doc.design.decorations||[]).find(c=>c.id===id);
// Immagini a cui si può dare una forma: illustrazioni di sezione e immagini/foto aggiunte (non i decori ritagliati).
const isImageBox=(doc,k)=>ART_KEYS.includes(k)||/^(landscapes|venues)\/|^photo$/.test(decoOf(doc,k)?.piece||'');
const contextOf=(doc,k)=>!k?null:isImageBox(doc,k)?'image':decoOf(doc,k)||isStdDeco(k)?'deco':'text';
const SETTINGS_OF={text:'style',image:'sections',deco:'sections',opening:'envelope',section:'sections'};
const SHAPE_OPTS=[['none','Nessuna'],['oval','Ovale'],['fade','Sfumata'],['soft','Bordi sfumati'],['polaroid','Polaroid'],['collage','Collage']];
const ALL_PIECES=[...DECO_CATALOG,...DECO_PIECES,...EXTRA_PIECES];
const decoLabel=c=>`Decoro · ${ALL_PIECES.find(([k])=>k===c.piece)?.[1]||''}${c.mirror?' (speculare)':''} · ${CUSTOM_SECTIONS.find(([s])=>s===c.section)?.[1]||''}`;
// Decori aggiunti: ogni pezzo del set scelto, normale o speculare, in una parte dell'invito; poi si sposta nell'anteprima come i testi.
// Catalogo unico dei decori, una categoria alla volta; poi si spostano nell'anteprima come i testi.
function decoPicker(doc){
 const list=doc.design.decorations||[],cat=DECO_CATEGORIES.some(([c])=>c===state.decoCat)?state.decoCat:DECO_CATEGORIES[0][0];
 return `<div class="share-card deco-add"><div class="studio-field-caption">Aggiungi decori</div><p class="inspector-note deco-where">Si aggiunge in <strong id="deco-add-section">${h(sectionLabel(state.viewSection))}</strong>, la parte che vedi nell’anteprima. Da computer puoi anche trascinarlo nell’anteprima.</p>
  <div class="envc-row deco-cats">${DECO_CATEGORIES.map(([c,l])=>`<button data-deco-cat="${c}" class="${c===cat?'active':''}" aria-pressed="${c===cat}">${h(l)}</button>`).join('')}</div>
  <div class="deco-grid">${DECO_CATALOG.filter(x=>x[2]===cat).map(([k,l])=>`<button class="deco-btn" draggable="true" data-deco-add="${k}" data-mirror="0" title="Aggiungi ${h(l)}"><img src="${decoSrc({},k)}" alt="" loading="lazy"><span>${h(l)}</span></button>`).join('')}</div>
  ${list.length?`<div class="tb-moved">${list.map(c=>`<div class="tb-row"><button class="simple-button" data-tb-select="${c.id}">${h(decoLabel(c))}</button><button class="icon-button" data-deco-delete="${c.id}" title="Elimina" aria-label="Elimina ${h(decoLabel(c))}">✕</button></div>`).join('')}</div>`:''}
  <p class="inspector-note">Nell’anteprima: trascinalo (col dito tienilo premuto) per spostarlo, doppio clic o doppio tocco per sostituirlo, angoli per la dimensione, ↻ per ruotarlo. Stile, dimensione e verso si cambiano qui sopra quando è selezionato.</p></div>`;
}
const sectionLabel=s=>CUSTOM_SECTIONS.find(([id])=>id===s)?.[1]||'Apertura';
// Decoro nuovo nella parte dell'invito che si sta guardando, o dove è stato lasciato trascinandolo (box: spostamento in cqw).
function addDeco(piece,mirror,section,box=null,src=null){
 const doc=state.current?.document,photo=piece==='photo';if(!doc||!(photo?isPhotoSrc(src):ALL_PIECES.some(([k])=>k===piece)))return;
 if(!CUSTOM_SECTIONS.some(([s])=>s===section))section='hero';
 const d=doc.design;d.decorations??=[];const used=d.decorations.filter(c=>(c.piece==='photo')===photo).length;
 if(photo&&used>=PHOTO_LIMIT){toast(`Puoi aggiungere al massimo ${PHOTO_LIMIT} immagini`,'error');return}
 if(!photo&&used>=20){toast('Puoi aggiungere al massimo 20 decori','error');return}
 state.undo.push(structuredClone(doc));if(state.undo.length>40)state.undo.shift();state.redo=[];
 const id=newCustomId(),n=v=>Number.isFinite(v)?Math.round(Math.min(100,Math.max(-100,v))*10)/10:0;d.decorations.push(photo?{id,piece,src,mirror:!!mirror,section}:{id,piece,mirror:!!mirror,section});
 if(box){d.textBoxes??={};d.textBoxes[id]={dx:n(box.dx),dy:n(box.dy)}}
 // Busta ancora chiusa: l'anteprima si apre sulla sezione; altrimenti resta dove si stava guardando.
 if(!state.viewOpen)state.previewFocus=section;
 state.selectedBox=id;state.decoOpen=false;markModified();editorPage();toast(photo?'Immagine aggiunta: spostala nell’anteprima':'Decoro aggiunto: spostalo nell’anteprima');
}
// Paesaggio o location lasciati nell'anteprima: si aggiungono come immagine libera nella sezione e nel punto del rilascio;
// quelli senza file proprio (colline, lago, villa dello stile) diventano l'immagine principale come dal catalogo.
// Musiche di base: un tocco la sceglie e riparte dall'inizio.
function musicLibrary(m){const list=state.catalog?.music||[];if(!list.length)return '';
 return `<div class="studio-field-caption">Musiche di base</div><div class="music-lib">${list.map(x=>`<button type="button" class="music-lib-item ${x.src===m.src?'active':''}" data-music-pick="${x.id}" aria-pressed="${x.src===m.src}"><strong>${h(x.label)}</strong><small>${h(x.author)}</small></button>`).join('')}</div>`}
app.addEventListener('click',e=>{const b=e.target.closest('[data-music-pick]');if(!b)return;const m=(state.catalog?.music||[]).find(x=>x.id===b.dataset.musicPick);if(!m||!state.current)return;
 MP.a?.pause();stopTrial();updateDocField('music.src',m.src);updateDocField('music.startAtSeconds',0);editorPage();toast(`Musica scelta: ${m.label}`)});
// Momento di partenza della musica: si ascolta il brano, si tocca «Parti da qui» e si prova l'apertura come la sentirà l'invitato.
const mmss=s=>`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`,MP={a:null,src:'',dur:0,trial:null};
function musicPicker(m){const s=Number(m.startAtSeconds)||0,f=(Number(m.fadeInMs)||0)/1000,on=!!MP.a&&!MP.a.paused&&MP.src===m.src;
 return `<div class="music-pick"><div class="studio-field-caption">Quando parte la musica</div><p class="inspector-note">Al tocco sul sigillo il brano parte da qui, con la dissolvenza scelta. Ascoltalo e tocca «Parti da qui» nel momento giusto.</p>
  <label class="prop-field"><span>Partenza · <strong data-music-start-label>${mmss(s)}</strong></span><input type="range" data-music-start min="0" max="${Math.max(Math.ceil(s),Math.ceil(MP.src===m.src?MP.dur:0)||600)}" step="0.1" value="${s}"></label>
  <div class="music-pick-row"><button type="button" class="simple-button" data-music-listen>${on?'❚❚ Pausa':'▶ Ascolta'}</button><button type="button" class="simple-button" data-music-here${on?'':' disabled'}>Parti da qui · <span data-music-now>${mmss(on?MP.a.currentTime:s)}</span></button><button type="button" class="simple-button" data-music-try>${MP.trial?'■ Ferma':'✷ Prova l’apertura'}</button></div>
  <label class="prop-field"><span>Dissolvenza · <strong data-music-fade-label>${f.toFixed(1)} s</strong></span><input type="range" data-music-fade min="0" max="10" step="0.1" value="${f}"></label></div>`}
// Lettore di prova dello studio: uno solo, segue il brano scelto e aggiorna i comandi anche dopo un nuovo disegno della pagina.
function musicAudio(src){if(MP.src!==src){MP.a?.pause();MP.a=new Audio(src);MP.a.preload='metadata';MP.src=src;MP.dur=0;
 MP.a.addEventListener('loadedmetadata',()=>{MP.dur=Number.isFinite(MP.a.duration)?MP.a.duration:0;const r=document.querySelector('[data-music-start]');if(r&&MP.dur)r.max=Math.ceil(MP.dur)});
 MP.a.addEventListener('timeupdate',()=>{const n=document.querySelector('[data-music-now]');if(n)n.textContent=mmss(MP.a.currentTime)})}return MP.a}
const stopTrial=()=>{MP.trial?.m.stop();clearTimeout(MP.trial?.t);MP.trial=null};
function musicAction(b){const m=state.current?.document.music;if(!m?.src)return toast('Carica prima un brano','error');
 const a=musicAudio(m.src),btns=()=>{const l=document.querySelector('[data-music-listen]'),h=document.querySelector('[data-music-here]'),t=document.querySelector('[data-music-try]');if(l)l.textContent=a.paused?'▶ Ascolta':'❚❚ Pausa';if(h)h.disabled=a.paused;if(t)t.textContent=MP.trial?'■ Ferma':'✷ Prova l’apertura'};
 if(b.matches('[data-music-listen]')){stopTrial();if(a.paused){try{a.currentTime=Number(m.startAtSeconds)||0}catch{}a.volume=Math.min(1,m.volume);a.play().catch(()=>toast('Il brano non si riesce a riprodurre','error')).finally(btns)}else{a.pause();btns()}return}
 if(b.matches('[data-music-here]')){const t=Math.round(a.currentTime*10)/10;updateDocField('music.startAtSeconds',t);const r=document.querySelector('[data-music-start]'),l=document.querySelector('[data-music-start-label]');if(r)r.value=t;if(l)l.textContent=mmss(t);toast(`La musica partirà da ${mmss(t)}`);return}
 // Prova: lo stesso lettore dell'invito, dal punto scelto e con la dissolvenza; si ferma da sola dopo la dissolvenza più 8 secondi.
 if(MP.trial){stopTrial();btns();return}a.pause();const tm=createMusic({music:m});MP.trial={m:tm,t:setTimeout(()=>{stopTrial();btns()},m.fadeInMs+8000)};tm.play();btns()}
app.addEventListener('click',e=>{const b=e.target.closest('[data-music-listen],[data-music-here],[data-music-try]');if(b)musicAction(b)});
app.addEventListener('input',e=>{const t=e.target;
 if(t.matches?.('[data-music-start]')){const v=Number(t.value),l=document.querySelector('[data-music-start-label]');if(l)l.textContent=mmss(v);if(MP.a&&!MP.a.paused)try{MP.a.currentTime=v}catch{}}
 if(t.matches?.('[data-music-fade]')){const l=document.querySelector('[data-music-fade-label]');if(l)l.textContent=Number(t.value).toFixed(1)+' s'}});
app.addEventListener('change',e=>{const t=e.target;
 if(t.matches?.('[data-music-start]'))updateDocField('music.startAtSeconds',Math.round(Number(t.value)*10)/10);
 if(t.matches?.('[data-music-fade]'))updateDocField('music.fadeInMs',Math.round(Number(t.value)*1000))});
function dropArt(field,value,section,box){
 const piece=`${field==='design.art.landscape'?'landscapes':'venues'}/${value}`;if(ALL_PIECES.some(([k])=>k===piece))return addDeco(piece,false,section,box);
 const list=field==='design.art.landscape'?state.catalog?.landscapes:field==='design.art.venueArt'?state.catalog?.venueArts:null;
 if(!state.current||!list?.some(x=>x.id===value))return;
 const L=state.current.document.design.layout;updateDocField(field,value);
 if(field==='design.art.landscape'&&L?.hero==='none')L.hero='bottom';if(field==='design.art.venueArt'&&L?.location==='none')L.location='oval';
 state.previewFocus=PREVIEW_FOCUS[field];editorPage();toast(field==='design.art.landscape'?'Paesaggio cambiato':'Illustrazione della location cambiata');
}
const isStdDeco=id=>STD_DECOS.some(([k])=>k===id);
const boxLabel=(doc,id)=>(decoOf(doc,id)&&decoLabel(decoOf(doc,id)))||STD_DECOS.find(([k])=>k===id)?.[1]||TEXT_BOXES.find(([k])=>k===id)?.[1]||((c)=>c&&`Testo aggiunto · ${CUSTOM_SECTIONS.find(([s])=>s===c.section)?.[1]||''}`)((doc.design.customTexts||[]).find(c=>c.id===id));
// Titoli e righe predefiniti riscrivibili (non i nomi, i numeri del countdown e le tappe, che hanno campi propri).
const REWRITABLE=k=>TEXT_BOXES.some(([id])=>id===k)&&!/^(hero-names|countdown-clock|step-)/.test(k);
const previewText=k=>(t=>[...(t?.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim())(document.getElementById('invite-preview')?.contentDocument?.querySelector(`[data-tb="${k}"]`));
// Comandi della casella selezionata; per i decori anche lo stile. decoOnly: solo se è un decoro (scheda Decori).
// Proprietà dell'elemento selezionato, nell'ordine del mockup: contenuto, tipografia, dimensione, allineamento, poi le voci richiudibili.
function boxEditor(doc,decoOnly=false){
 const boxes=doc.design.textBoxes||{},customs=doc.design.customTexts||[],k=state.selectedBox,b=boxes[k]||{},label=k&&boxLabel(doc,k),ci=customs.findIndex(c=>c.id===k),deco=!!k&&(!!decoOf(doc,k)||isStdDeco(k));
 if(!label||decoOnly&&!deco)return '';
 const cur=ci>=0?customs[ci].text:b.text||'';
 const content=ci>=0||REWRITABLE(k)?`<div class="pp-h">Contenuto</div><textarea class="pp-text" rows="3" maxlength="300" data-count ${ci>=0?`data-field="design.customTexts.${ci}.text"`:`data-field="design.textBoxes.${k}.text" placeholder="${escapeAttr(previewText(k))}"`}>${h(cur)}</textarea><div class="pp-count"><span data-count-for>${[...cur].length}</span>/300${ci>=0?'':' · vuoto: resta il testo del template'}</div>`:'';
 const pct=Math.round((b.scale??1)*100),acc=(t,body)=>`<details class="pp-acc"><summary>${ico('chevR','ic pp-arrow')}<span>${t}</span>${ico('chev','ic pp-chev')}</summary><div class="pp-acc-body">${body}</div></details>`;
 const typo=deco?'':`<div class="pp-h">Tipografia</div><select class="pp-font" data-field="design.textBoxes.${k}.font"${b.font&&TEXT_FONTS[b.font]?` style="font-family:${TEXT_FONTS[b.font]}"`:''}><option value="">Come il template</option>${Object.entries(FONT_LABELS).map(([v,l])=>`<option value="${v}" style="font-family:${TEXT_FONTS[v]}"${b.font===v?' selected':''}>${l.split(' · ')[0]}</option>`).join('')}</select>
  <div class="pp-biu"><button data-tb-toggle="bold" class="${b.bold?'active':''}" aria-pressed="${!!b.bold}" aria-label="Grassetto" title="Grassetto"><b>B</b></button><button data-tb-toggle="italic" class="${b.italic?'active':''}" aria-pressed="${!!b.italic}" aria-label="Corsivo" title="Corsivo"><i>I</i></button><button data-tb-toggle="underline" class="${b.underline?'active':''}" aria-pressed="${!!b.underline}" aria-label="Sottolineato" title="Sottolineato"><u>U</u></button><label class="pp-color"><span>Colore testo</span><input type="color" value="${safeCssColor(b.color,safeCssColor(doc.design.palette?.ink,'#3a2e26'))}" data-field="design.textBoxes.${k}.color"></label></div>
  <div class="pp-h">Comparsa</div><select class="pp-font" data-field="design.textBoxes.${k}.anim" aria-label="Come compare questo testo">${Object.entries(TEXT_ANIMS).map(([v,l])=>`<option value="${v}"${(b.anim||'')===v?' selected':''}>${l}</option>`).join('')}</select>${['handwriting','writeon','stroke','calligraphy'].includes(b.anim)&&b.font&&!isScriptFont(b.font)?'<p class="inspector-note">Scritto a mano solo con un carattere calligrafico (Great Vibes, Pinyon Script, Parisienne, Allura…): con questo carattere il testo compare come gli altri elementi.</p>':''}`;
 const size=`<div class="pp-h">Dimensione</div><div class="pp-size"><input type="range" min="40" max="300" step="5" value="${pct}" data-tb-num="scale" aria-label="Dimensione"><label class="pp-num"><input type="number" min="40" max="300" value="${pct}" data-tb-num="scale" aria-label="Dimensione in percentuale"><small>%</small></label></div>`;
 const align=deco?'':`<div class="pp-align"><span>Allineamento</span><div>${ALIGN_OPTS.map(([v,l])=>`<button data-tb-align="${v}" class="${(b.align||'center')===v?'active':''}" aria-pressed="${(b.align||'center')===v}" aria-label="${l}" title="${l}">${ico(v)}</button>`).join('')}</div></div>`;
 const effects=deco?`<div class="envc-row">${Object.entries(LOOK_LABELS).map(([v,l])=>`<button data-choose="design.textBoxes.${k}.look" data-value="${v}" class="${lookOf(b.look)===v?'active':''}" aria-pressed="${lookOf(b.look)===v}">${h(l)}</button>`).join('')}</div><div class="pp-h">Sfumatura</div><div class="envc-row">${Object.entries(FADE_LABELS).map(([v,l])=>`<button data-choose="design.textBoxes.${k}.fade" data-value="${v}" class="${(b.fade||'')===v?'active':''}" aria-pressed="${(b.fade||'')===v}">${h(l)}</button>`).join('')}</div>`
  :`<div class="envc-row">${Object.entries(TEXT_STYLE_LABELS).map(([v,l])=>{const off=['caps','smallcaps','spaced'].includes(v)&&(b.font?isScriptFont(b.font):['hero-names','thanks-sign'].includes(k));return `<button data-choose="design.textBoxes.${k}.style" data-value="${v}" class="${(b.style||'')===v?'active':''}" aria-pressed="${(b.style||'')===v}"${off?' disabled title="Non adatto ai caratteri calligrafici"':''}>${h(l)}</button>`}).join('')}</div>`;
 const pos=`${stepper('Rotazione','rot',Math.round(b.rot??0),-180,180,'°')}<div class="tb-row2"><button class="outline-button" data-tb-reset="${k}"${boxes[k]&&!(Object.keys(boxes[k]).length===1&&boxes[k].hidden)?'':' disabled'}>↺ Rimetti al suo posto</button>${decoOf(doc,k)?`<button class="outline-button" data-deco-mirror="${k}" aria-pressed="${!!decoOf(doc,k).mirror}">↔ Specchia</button>`:''}</div>`;
 const layer=`<div class="envc-row">${[['back','Secondo piano'],['','Normale'],['front','Primo piano']].map(([v,l])=>`<button data-choose="design.textBoxes.${k}.layer" data-value="${v}" class="${(b.layer||'')===v?'active':''}" aria-pressed="${(b.layer||'')===v}">${l}</button>`).join('')}</div>`;
 const dc=decoOf(doc,k),rcat=DECO_CATEGORIES.some(([c])=>c===state.decoCat)?state.decoCat:DECO_CATEGORIES[0][0];
 const stdSwap=(note,tiles)=>`<div class="deco-replace"><div class="pp-h">Sostituisci immagine</div><p class="inspector-note">${note}</p><div class="real-tiles">${tiles}</div></div>`;
 const swap=!dc?(k==='hero-vista'?stdSwap('Paesaggio della prima pagina.',landTiles(doc)):k==='countdown-art'?stdSwap('Illustrazione del conto alla rovescia.',duskTiles(doc)):k==='location-art'?stdSwap('Illustrazione della location.',venueTiles(doc)):isStdDeco(k)?stdSwap('Cambia tutti i fiori e i decori del set.',floralTiles(doc)):''):dc.piece==='photo'?`<div class="deco-replace"><div class="pp-h">Sostituisci immagine</div><label class="outline-button tool-file">${ico('img')}Scegli un’altra foto<input type="file" accept="image/png,image/jpeg,image/webp" data-upload="photo-replace" hidden></label></div>`
  :`<div class="deco-replace"><div class="pp-h">Sostituisci immagine</div><div class="envc-row deco-cats">${DECO_CATEGORIES.map(([c,l])=>`<button data-deco-cat="${c}" class="${c===rcat?'active':''}" aria-pressed="${c===rcat}">${h(l)}</button>`).join('')}</div><div class="deco-grid">${DECO_CATALOG.filter(x=>x[2]===rcat).map(([p,l])=>`<button class="deco-btn${p===dc.piece?' active':''}" data-deco-replace="${p}" aria-pressed="${p===dc.piece}" title="Sostituisci con ${h(l)}"><img src="${decoSrc({},p)}" alt="" loading="lazy"><span>${h(l)}</span></button>`).join('')}</div></div>`;
 // Bordi sfumati uno per uno su ogni immagine (anche un solo lato), 0 = netto.
 const edges=deco||isImageBox(doc,k)?`<label class="prop-field"><span>Tutti i bordi</span><input type="range" min="0" max="45" step="1" value="${Math.max(...['T','R','B','L'].map(e=>b['edge'+e]??0))}" data-edge-all aria-label="Sfuma tutti i bordi"></label>${[['T','Sopra'],['B','Sotto'],['L','Sinistra'],['R','Destra']].map(([e,l])=>`<label class="prop-field"><span>${l} · ${b['edge'+e]??0}%</span><input type="range" min="0" max="45" step="1" value="${b['edge'+e]??0}" data-tb-num="edge${e}" data-edge="design.textBoxes.${k}.edge${e}" aria-label="Sfuma il bordo ${l.toLowerCase()}"></label>`).join('')}`:'';
 const kill=decoOf(doc,k)?`data-deco-delete="${k}" data-confirm="Eliminare questo elemento?"`:ci>=0?`data-tb-delete="${k}" data-confirm="Eliminare questo testo?"`:`data-tb-hide="${k}"`;
 return `<div class="tb-panel"><div class="pp-sel"><strong>${h(label.split(' · ').slice(-1)[0]===label?label:label.split(' · ').slice(1).join(' · ')||label)}</strong><button type="button" class="text-link sec-close" data-deselect>✕ Chiudi</button></div>
  ${swap}${content}${typo}${size}${align}${edges?acc('Bordi sfumati',edges):''}${acc('Effetti e stile',effects)}${acc('Posizione e dimensioni',pos)}${acc('Livello',layer)}
  <button class="pp-kill" ${kill}>${ico('trash')}${b.hidden?'Mostra di nuovo':'Elimina elemento'}</button></div>`;
}
function panelTabs(){return `<div class="panel-tabs" role="tablist">${[['props','Proprietà'],['layers','Livelli'],['styles','Stili']].map(([v,l])=>`<button role="tab" data-panel-tab="${v}" class="${(state.panelTab||'props')===v?'active':''}" aria-selected="${(state.panelTab||'props')===v}">${l}</button>`).join('')}</div>`
}
// Sezione di un elemento: dai testi aggiunti e decori la loro, per quelli del template dal nome (Apertura · …).
function secOf(key){const d=state.current.document.design,c=[...(d.customTexts||[]),...(d.decorations||[])].find(x=>x.id===key);if(c)return c.section;
 const l=([...TEXT_BOXES,...STD_DECOS].find(([k])=>k===key)?.[1]||'').split(' · ')[0];return Object.entries(SEC_PREFIX).find(([,p])=>p.includes(l))?.[0]||'hero'}
// Proprietà senza nulla selezionato: le opzioni della sezione aperta, aggiungi testo e i decori.
// Altezza della sezione: 30–150% dello schermo intero, indipendente per ogni sezione (sotto il 100% taglia in fondo, vedi atelier.css).
const heightField=(d,s)=>`<label class="prop-field"><span>Altezza della sezione · ${Math.round((d.layout?.heights?.[s]??1)*100)}%</span><input type="range" min="30" max="150" step="5" value="${Math.round((d.layout?.heights?.[s]??1)*100)}" data-field="design.layout.heights.${s}" aria-label="Altezza della sezione"></label><p class="inspector-note">Sotto il 100% si taglia la carta in fondo: testi e decori restano fermi e la sezione dopo sale. Se copre qualcosa, alza il valore.</p>`;
function sectionProps(doc,s){const d=doc.design;
 const extra=s==='countdown'?listSelect('Stile del countdown','design.layout.clock',[['classic','Classico'],['tiles','Tessere a ribalta'],['pearls','Perle'],['frame','Cornice con decoro'],['tags','Cartellini appesi']])+listSelect('Separatori del countdown','design.layout.clockSep',[['none','Nessuno'],['template','Come il template'],['line','Linea sottile'],['diamond','Rombo'],['colon','Due punti'],['heart','Cuoricino'],['dot','Punto']])
  :s==='schedule'?listSelect('Disegno del programma','design.layout.timeline',[['left','Linea a sinistra'],['right','Linea a destra'],['path','Sentiero curvo verticale'],['oblique','Sentiero curvo obliquo'],['illustrated','Illustrato con figure'],['icons','Linea con icone acquerello']])+checkbox('Elemento lungo il programma','design.effects.traveler',d.effects?.traveler!==false,'Scende seguendo lo scorrimento'):'';
 const link=s==='hero'||s==='location'||s==='map'?'<button type="button" class="text-link sec-link" data-step="details">Nomi, data e luogo si cambiano in Dati matrimonio →</button>':'';
 return `<div class="pp-section"><h2 class="pp-title">${sectionLabel(s)}</h2><p class="inspector-note">Tocca un testo, un’immagine o un decoro nell’anteprima per modificarlo; in Livelli trovi tutti gli elementi.</p>${SEC_FORM[s]?`<div class="sec-form">${editorInspector(SEC_FORM[s])}</div>`:''}${heightField(d,s)}${extra}${link}${fold('sections','Sezioni dell’invito · aggiungi, togli, riordina',editorInspector('sections'))}
  <div class="pp-adds"><button class="outline-button" data-tb-add data-sec="${s}">${ico('T')} Aggiungi testo</button><button class="outline-button" data-open-decos>${ico('deco')} Aggiungi decoro</button></div>${state.decoOpen?decoPicker(doc):''}</div>`}
// Stili di testo salvati nell'invito: si creano dal testo selezionato e si applicano con un tocco.
function stylesTab(doc){const list=doc.design.textStyles||[],k=state.selectedBox,text=!!k&&!decoOf(doc,k)&&!isStdDeco(k);
 return `<div class="pp-styles">${text?`<div class="pp-style-new"><input id="style-name" maxlength="40" placeholder="Nome dello stile" aria-label="Nome del nuovo stile"><button class="outline-button" data-style-save>Salva lo stile del testo selezionato</button></div>`:'<p class="inspector-note">Tocca un testo nell’anteprima per salvarne lo stile o applicarne uno salvato.</p>'}
  ${list.length?list.map((st,i)=>{const {id,name,...f}=st;return `<div class="pp-style"><span class="pp-style-sample" style="${boxStyle({...f,scale:undefined})}">Aa</span><input class="pp-style-name" maxlength="40" value="${escapeAttr(name)}" data-field="design.textStyles.${i}.name" aria-label="Nome dello stile"><button class="sec-act" data-style-apply="${id}"${text?'':' disabled'}>Applica</button><button class="sec-act" data-style-delete="${id}" data-confirm="Eliminare questo stile?">Elimina</button></div>`}).join(''):'<p class="inspector-note">Nessuno stile salvato.</p>'}</div>`}
function applyStyle(id){const doc=state.current.document,d=doc.design,st=(d.textStyles||[]).find(x=>x.id===id),k=state.selectedBox;if(!st||!k)return;
 state.undo.push(structuredClone(doc));if(state.undo.length>40)state.undo.shift();state.redo=[];d.textBoxes??={};const b={...d.textBoxes[k]};for(const f of STYLE_FIELDS){if(st[f]===undefined)delete b[f];else b[f]=st[f]}d.textBoxes[k]=b;markModified();applyTextBox(k);toast('Stile applicato')}
function saveStyle(){const doc=state.current.document,d=doc.design,k=state.selectedBox,name=document.getElementById('style-name')?.value.trim();if(!k)return;if(!name)return toast('Dai un nome allo stile','error');
 d.textStyles??=[];if(d.textStyles.length>=20)return toast('Puoi salvare al massimo 20 stili','error');
 state.undo.push(structuredClone(doc));state.redo=[];const b=d.textBoxes?.[k]||{},st={id:newCustomId(),name:name.slice(0,40)};for(const f of STYLE_FIELDS)if(b[f]!==undefined&&b[f]!=='')st[f]=b[f];d.textStyles.push(st);markModified();applyTextBox(k);toast('Stile salvato')}
// Duplica: testi aggiunti, decori e immagini si copiano poco più in basso; un testo del template diventa un testo aggiunto uguale.
function duplicateBox(key){const doc=state.current.document,d=doc.design,b=d.textBoxes?.[key]||{},deco=(d.decorations||[]).find(c=>c.id===key),c=(d.customTexts||[]).find(x=>x.id===key);
 if(isStdDeco(key))return toast('Questo decoro del template non si può duplicare: aggiungine uno uguale da Aggiungi decoro','error');
 if(deco&&(d.decorations.filter(x=>(x.piece==='photo')===(deco.piece==='photo')).length>=(deco.piece==='photo'?PHOTO_LIMIT:20)))return toast('Hai raggiunto il massimo di elementi','error');
 if(!deco&&(d.customTexts||[]).length>=20)return toast('Puoi aggiungere al massimo 20 testi','error');
 state.undo.push(structuredClone(doc));if(state.undo.length>40)state.undo.shift();state.redo=[];
 const id=newCustomId(),nb={...b,dy:Math.min(400,(b.dy||0)+6)};delete nb.hidden;delete nb.text;
 if(deco)d.decorations.push({...deco,id});else{d.customTexts??=[];d.customTexts.push({id,section:c?c.section:secOf(key),text:(c?c.text:b.text||previewText(key)||'Il vostro testo').slice(0,300)})}
 d.textBoxes??={};d.textBoxes[id]=nb;state.selectedBox=id;state.toolMenu=null;markModified();editorPage();toast('Elemento duplicato')}
// Sezioni dell'invito: una scheda per sezione, con i suoi testi, decori e opzioni; segue lo scorrimento dell'anteprima.
const SEC_PREFIX={hero:['Apertura','Busta chiusa'],countdown:['Countdown'],location:['Luogo'],map:['Mappa'],schedule:['Programma'],dressCode:['Dress code'],photoAlbum:['Album'],gifts:['Regalo'],rsvp:['RSVP'],thankYou:['Grazie']};
const SEC_FORM={schedule:'schedule',photoAlbum:'album',gifts:'gifts',dressCode:'dress',rsvp:'rsvp'};
function sectionCards(doc){
 const d=doc.design,k=state.selectedBox,sel=boxEditor(doc);
 // Accanto al nome, il testo vero che si vede nell'anteprima: due righe non sembrano più uguali.
 const label=id=>{const c=(d.customTexts||[]).find(x=>x.id===id);if(c)return ['Testo aggiunto',c.text];
  const base=boxLabel(doc,id).replace(/^(Apertura|Countdown|Luogo|Mappa|Programma|Album|Regalo|RSVP|Grazie) · /,'').replace(/ · [^·]+$/,m=>/^Decoro/.test(boxLabel(doc,id))?'':m);
  return [base.charAt(0).toUpperCase()+base.slice(1),previewText(id)]};
 return ['hero',...doc.sections.filter(s=>s!=='hero'&&SEC_PREFIX[s])].map(s=>{
  const ids=[...TEXT_BOXES,...STD_DECOS].filter(([,l])=>SEC_PREFIX[s].includes(l.split(' · ')[0])).map(([id])=>id)
   .concat((d.customTexts||[]).filter(c=>c.section===s).map(c=>c.id),(d.decorations||[]).filter(c=>c.section===s).map(c=>c.id))
   .filter(id=>!/^step-/.test(id)||id===k);   // le tappe si cambiano dall'elenco Tappe, non una per casella
  // Con un testo o decoro toccato si apre la sua sezione, con il suo editor dentro.
  const open=sel?ids.includes(k):state.viewSection===s;
  const items=ids.map(id=>{
   const [name,t]=label(id),hid=d.textBoxes?.[id]?.hidden;
   // Testi aggiunti e decori aggiunti si eliminano (con conferma); quelli del template si nascondono e si possono rimostrare.
   const act=(d.customTexts||[]).some(c=>c.id===id)?`<button type="button" class="sec-act" data-tb-delete="${id}" data-confirm="Eliminare questo testo?">Elimina</button>`
    :decoOf(doc,id)?`<button type="button" class="sec-act" data-deco-delete="${id}" data-confirm="Eliminare questo decoro?">Elimina</button>`
    :`<button type="button" class="sec-act" data-tb-hide="${id}">${hid?'Mostra':'Nascondi'}</button>`;
   return `<div class="sec-row${hid?' is-hidden':''}${id===k?' is-selected':''}"><button class="sec-item" data-tb-select="${id}"><strong>${h(name)}</strong>${t?`<span class="sec-text">${h(t.length>40?t.slice(0,40)+'…':t)}</span>`:''}${hid?'<small>nascosto</small>':''}</button>${act}</div>`}).join('');
  const extra=s==='countdown'?listSelect('Stile del countdown','design.layout.clock',[['classic','Classico'],['tiles','Tessere a ribalta'],['pearls','Perle'],['frame','Cornice con decoro'],['tags','Cartellini appesi']])+listSelect('Separatori del countdown','design.layout.clockSep',[['none','Nessuno'],['template','Come il template'],['line','Linea sottile'],['diamond','Rombo'],['colon','Due punti'],['heart','Cuoricino'],['dot','Punto']])
   :s==='schedule'?listSelect('Disegno del programma','design.layout.timeline',[['left','Linea a sinistra'],['right','Linea a destra'],['path','Sentiero curvo verticale'],['oblique','Sentiero curvo obliquo'],['illustrated','Illustrato con figure'],['icons','Linea con icone acquerello']])+checkbox('Elemento lungo il programma','design.effects.traveler',d.effects?.traveler!==false,'Scende seguendo lo scorrimento'):'';
  const link=s==='hero'||s==='location'||s==='map'?'<button type="button" class="text-link sec-link" data-step="details">Nomi, data e luogo si cambiano in Dati del matrimonio →</button>':'';
  return `<section class="sec-card${open?' is-active':''}" data-sec-card="${s}"><button type="button" class="sec-head" data-goto-sec="${s}" aria-expanded="${open}"><h3>${sectionLabel(s)}</h3></button>${SEC_FORM[s]?`<div class="sec-form">${editorInspector(SEC_FORM[s])}</div>`:''}${heightField(d,s)}${extra}${link}<div class="studio-field-caption">Testi e decori · toccali anche nell’anteprima</div><div class="sec-items">${items}</div><button class="simple-button" data-tb-add data-sec="${s}">＋ Aggiungi testo qui</button></section>`}).join('');
}
// Telefono e tablet: la barra delle parti si nasconde scorrendo verso il basso e ricompare risalendo.
let lastY=0;addEventListener('scroll',()=>{const r=document.querySelector('.editor-rail');if(r)r.classList.toggle('rail-hidden',scrollY>lastY&&scrollY>120);lastY=scrollY},{passive:true});
// Sincronia: l'anteprima dice quale sezione si vede (WEDIFY_SECTION) e la scheda si allinea; scorrendo le schede, l'anteprima va alla sezione. Il blocco evita i rimbalzi.
let syncLock=0,syncTarget=null,syncUntil=0;
function syncCardToSection(s){if(syncTarget&&Date.now()<syncUntil){if(s===syncTarget)syncTarget=null;return}if(Date.now()<syncLock)return;const c=document.querySelector(`[data-sec-card="${s}"]`);if(!c||c.classList.contains('is-active'))return;
 openCard(s);syncLock=Date.now()+1100;c.scrollIntoView({block:'start',behavior:'smooth'})}
// Una sola scheda aperta: le altre restano in elenco, chiuse.
const openCard=s=>document.querySelectorAll('.sec-card').forEach(x=>{const on=x.dataset.secCard===s;x.classList.toggle('is-active',on);x.querySelector('.sec-head')?.setAttribute('aria-expanded',on)});
function goToSection(s,delay=0){openCard(s);syncLock=Date.now()+1100+delay;syncTarget=s;syncUntil=Date.now()+2500+delay;
 setTimeout(()=>document.getElementById('invite-preview')?.contentWindow?.postMessage({type:'WEDIFY_SCROLL_TO',section:s},location.origin),delay)}
// Cestino dell'anteprima: i decori aggiunti si eliminano, quelli del template si nascondono (si rimostrano dalla loro sezione in "Sezioni dell’invito").
function deleteDeco(key){
 if(!state.current)return;const doc=state.current.document,d=doc.design;
 if(!decoOf(doc,key)&&!isStdDeco(key))return;
 state.undo.push(structuredClone(doc));if(state.undo.length>40)state.undo.shift();state.redo=[];
 if(decoOf(doc,key)){d.decorations=d.decorations.filter(c=>c.id!==key);if(d.textBoxes)delete d.textBoxes[key]}
 else{d.textBoxes??={};d.textBoxes[key]={...d.textBoxes[key],hidden:true}}
 state.selectedBox=null;markModified();editorPage();toast('Decoro eliminato · Indietro per annullare');
}
function applyTextBox(key,patch,panel=false,opts={}){
 if(!state.current||(key!==null&&!TEXT_BOXES.some(([k])=>k===key)&&!isStdDeco(key)&&!(state.current.document.design.customTexts||[]).some(c=>c.id===key)&&!decoOf(state.current.document,key)))return;
 if(key!==state.selectedBox)state.toolMenu=null;state.selectedBox=key;
 if(key&&!Object.keys(patch||{}).length){state.panelTab='props';state.decoOpen=false;if(currentPage()==='editor'||currentPage()==='demo'){const s=secOf(key);if(state.step!=='sections'&&state.step!=='style'){state.step='sections';document.querySelector('.step-title')?.remove()}if(state.step==='sections'){state.viewSection=s;document.querySelectorAll('.editor-rail [data-goto-sec],.editor-rail [data-step]').forEach(b=>b.classList.toggle('active',b.dataset.gotoSec===s))}}}
 if(key&&patch&&Object.keys(patch).length){const d=state.current.document.design;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];d.textBoxes??={};d.textBoxes[key]={...d.textBoxes?.[key],...patch};if(panel&&/^intro-/.test(key))state.previewFocus='closed';markModified()}
 // Solo il pannello: ridisegnare tutto ricaricherebbe l'anteprima a ogni trascinamento.
 // Col dito il tocco singolo seleziona soltanto: il pannello si apre con la pressione prolungata.
 if(key&&(opts.open??true)){state.sheetClosed=false;document.querySelector('.step-panel')?.classList.remove('sheet-closed')}
 if(key&&opts.replace)return openReplace(key);
 const body=document.querySelector('.step-body');
 refreshToolbar();
 if(body){body.innerHTML=stepBody(state.step,state.current.document);state.previewFocus=null;if(key&&!Object.keys(patch||{}).length)body.querySelector('.sec-selected')?.scrollIntoView({block:'nearest'})}else if(key)editorPage()
}
// Doppio tocco o doppio clic su un'immagine: il menu dove sceglierne un'altra al suo posto.
function openReplace(key){
 const doc=state.current.document,dc=decoOf(doc,key);if(!dc&&!isStdDeco(key))return;
 state.decoCat=DECO_CATALOG.find(([k])=>k===dc?.piece)?.[2]||state.decoCat;
 state.panelTab='props';const body=document.querySelector('.step-body');if(!body)return editorPage();
 body.innerHTML=stepBody(state.step,doc);body.querySelector('.deco-replace')?.scrollIntoView({block:'start'});
}
// Colonna sinistra (barra in basso su telefono e tablet): le parti dell'invito.
const SVG_ICONS={users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><path d="M15.5 5.2a3 3 0 010 5.6M17.5 14.4c1.8.6 3 2.2 3.4 4.6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',arrowL:'<path d="M19 12H5M11 6l-6 6 6 6"/>',collection:'<path d="M12 3.5l9 4.5-9 4.5L3 8z"/><path d="M3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>',details:'<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6.2-8 11-8 11z"/>',envelope:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 6l9 7 9-7M3 19l7-6.5M21 19l-7-6.5"/>',
 hero:'<rect x="3.5" y="4" width="17" height="16" rx="1"/><path d="M3.5 8.5h17M8 8.5V20"/>',countdown:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',location:'<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',map:'<path d="M3 6.5l5.5-2.5 7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20z"/><path d="M8.5 4v13.5M15.5 6.5V20"/>',schedule:'<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 dressCode:'<path d="M12 6.5a1.8 1.8 0 113 1.4L12 10 3.5 16.5c-.8.6-.4 1.5.5 1.5h16c.9 0 1.3-.9.5-1.5L12 10"/>', photoAlbum:'<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 18l5.5-5 4 3.5 2.5-2 4 3.5"/>',gifts:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.5-5-1.2C7 9 12 9 12 9zM12 9c1.5-3 5-3.5 5-1.2C17 9 12 9 12 9z"/>',rsvp:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 6l9 7 9-7M3 19l7-6.5M21 19l-7-6.5"/>',thankYou:'<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6.2-8 11-8 11z"/>',
 style:'<path d="M12 3.5a8.5 8.5 0 000 17c1.3 0 1.8-.8 1.8-1.6 0-1.3-1-1.6-1-2.7 0-.9.7-1.4 1.6-1.4H17a3.5 3.5 0 003.5-3.6C20.5 7 16.7 3.5 12 3.5z"/><circle cx="8" cy="10" r="1"/><circle cx="11" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',music:'<path d="M9 17.5V5.5l11-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>',link:'<path d="M10 14a4.2 4.2 0 006 0l3-3a4.2 4.2 0 00-6-6l-1.2 1.2M14 10a4.2 4.2 0 00-6 0l-3 3a4.2 4.2 0 006 6l1.2-1.2"/>',
 pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',undo:'<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11"/>',redo:'<path d="M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 000 11H13"/>',eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',send:'<path d="M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
 T:'<path d="M5 6.5V4.5h14v2M12 4.5V19.5M9 19.5h6"/>',img:'<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 18l5.5-5 4 3.5 2.5-2 4 3.5"/>',deco:'<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>',left:'<path d="M4 6h16M4 10.5h10M4 15h16M4 19.5h10"/>',center:'<path d="M4 6h16M7 10.5h10M4 15h16M7 19.5h10"/>',right:'<path d="M4 6h16M10 10.5h10M4 15h16M10 19.5h10"/>',justify:'<path d="M4 6h16M4 10.5h16M4 15h16M4 19.5h16"/>',
 trash:'<path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>',dots:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',replay:'<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 dup:'<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>',front:'<path d="M12 4v12M7 9l5-5 5 5M5 20h14"/>',back:'<path d="M12 20V8M7 15l5 5 5-5M5 4h14"/>',hide:'<path d="M3 3l18 18M10.6 6.1A10 10 0 0112 6c6.4 0 10 6 10 6a17 17 0 01-3 3.6M6.3 7.6A17 17 0 002 12s3.6 6 10 6a9.6 9.6 0 004.2-.9"/>',chev:'<path d="M6 9l6 6 6-6"/>',chevR:'<path d="M9 6l6 6-6 6"/>'};
// Icone delle sezioni dello studio (menu sinistro, 03/12/2026).
Object.assign(SVG_ICONS,{euro:'<path d="M17 6.5a6.5 6.5 0 100 11M5 10h8M5 14h8"/>',coins:'<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6M6 10v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4M6 14v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/>',card:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',clip:'<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M9 13l2 2 4-4"/>',chart:'<path d="M4 20h16M7 16v-3M11 16V9M15 16v-5M19 16V5"/>',rings:'<circle cx="9" cy="14" r="5.5"/><circle cx="15" cy="14" r="5.5"/><path d="M10 5l2-2 2 2-2 2z"/>',calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',okc:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',ext:'<path d="M7 17L17 7M9 7h8v8"/>',home:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',leaf:'<path d="M5 19C5 9 11 5 20 4c-1 9-5 15-15 15zM5 19l8-8"/>',table:'<circle cx="12" cy="12" r="5"/><circle cx="12" cy="3.5" r="1.5"/><circle cx="12" cy="20.5" r="1.5"/><circle cx="3.5" cy="12" r="1.5"/><circle cx="20.5" cy="12" r="1.5"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5a3.5 3.5 0 100 7M7.5 11h6M7.5 13h6"/>',shop:'<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/>',check:'<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12l3 3 5-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',print:'<path d="M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z"/>',heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',x:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.2"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v3"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',box:'<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'});
const ico=(n,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${SVG_ICONS[n]||''}</svg>`;
// Colonna sinistra (barra in basso su telefono e tablet): gruppi come il mockup, con le sezioni dell'invito come voci.
// Sezioni dello studio nello stile della pagina Link: menu sinistro con un decoro diverso per sezione e area principale.
const SECTION_PAGES=new Set(['studio','templates','organizer','plans','settings','admin']);
function railItem(attrs,icon,label,on=false,count=''){return `<button class="rail-item${on?' active':''}" ${attrs} title="${label}"${on?' aria-current="page"':''}>${ico(icon)}<span>${label}</span>${count!==''?`<small class="rail-count">${count}</small>`:''}</button>`}
const railGroup=(label,items)=>`<div class="rail-group"><div class="rail-label">${label}</div>${items}</div>`;
function sectionPage(rail,main,flor){return `<div class="editor-shell link-shell section-shell sec-${flor}"><div class="editor-body link-body"><nav class="editor-rail" aria-label="Parti della pagina">${rail}<div class="rail-flor flor-${flor}" aria-hidden="true"></div></nav><section class="link-main section-main">${main}</section></div></div>`}
function editorRail(doc,onLink=false){
 const step=state.step,secs=['hero',...doc.sections.filter(s=>s!=='hero'&&SEC_PREFIX[s])],T=Object.fromEntries(EDITOR_PARTS);
 const item=id=>{const on=!onLink&&id===step;return `<button data-step="${id}" class="rail-item${on?' active':''}" aria-current="${on?'step':'false'}">${ico(id)}<span>${h(T[id])}</span></button>`};
 const sec=s=>{const on=!onLink&&step==='sections'&&(state.viewSection||'hero')===s;return `<button data-goto-sec="${s}" class="rail-item${on?' active':''}" aria-current="${on?'step':'false'}">${ico(s)}<span>${sectionLabel(s)}</span></button>`};
 const link=`<button data-guests-project="${state.current.id}"${onLink?' class="rail-item active" aria-current="page"':' class="rail-item"'}>${ico('link')}<span>Link</span></button>`;
 return EDITOR_GROUPS.map(([g,ids])=>`<div class="rail-group"><div class="rail-label">${g}</div>${ids==='sections'?secs.map(sec).join('')+(onLink?'':`<button data-sections-add class="rail-item rail-add">${ico('plus')}<span>Aggiungi sezione</span></button>`):ids.map(id=>id==='link'?link:item(id)).join('')}</div>`).join('')+'<div class="rail-flor flor-editor" aria-hidden="true"></div>';
}
// Barra del progetto: miniatura vera, nomi (la matita apre i dati), stato del salvataggio e azioni.
function projectBar(doc){const p=state.current,list=state.guest?[]:state.projects,name=`${h(doc.couple.one)} &amp; ${h(doc.couple.two)}`;
 const pick=list.length?`<details class="pb-switch"><summary aria-label="Scegli il progetto da modificare"><strong>${name}</strong>${CHEV}</summary><div class="drop-menu"><p class="drop-head">Progetto da modificare</p>${list.map(x=>`<button data-switch-project="${x.id}" aria-current="${x.id===p.id?'true':'false'}">${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}</button>`).join('')}<button data-nav="/">Tutti i progetti</button></div></details>`:`<strong>${name}</strong>`;
 return `<div class="editor-bar"><div class="pb-thumb" aria-hidden="true">${atelierThumb(doc.design)}</div><div class="editor-project">${pick}<button class="pb-pen" data-step="details" aria-label="Modifica nomi e dati" title="Modifica nomi e dati">${ico('pen')}</button></div><span class="studio-sync pb-saved" id="save-status">${state.guest?'Bozza nel browser':'Salvato ora'}</span>
 <div class="editor-actions"><button class="studio-top-btn pb-icon" data-undo aria-label="Annulla" title="Annulla l’ultima modifica"${state.undo.length?'':' disabled'}>${ico('undo')}</button><button class="studio-top-btn pb-icon" data-redo aria-label="Rifai" title="Rifai la modifica annullata"${state.redo.length?'':' disabled'}>${ico('redo')}</button><button class="studio-top-btn pb-icon" data-replay title="Rivedi l’apertura della busta" aria-label="Rivedi apertura">${ico('replay')}</button><span class="pb-sep" aria-hidden="true"></span><button class="pb-pill" data-open-full title="Guarda l’invito a schermo intero dalla busta chiusa">${ico('eye')}<span>Anteprima</span></button><button class="pb-pill" data-guests-project="${p.id}" title="Link, QR e condivisione">${ico('share')}<span>Condividi</span></button><button class="studio-publish" data-step="publish">${ico('send')}<span>Pubblica</span></button></div></div>`}
// Barra strumenti sopra l'anteprima: i comandi sull'elemento selezionato sono spenti finché non se ne tocca uno.
function editorToolbar(doc){
 const k=state.selectedBox,off=k?'':' disabled',d=doc.design,custom=(d.customTexts||[]).some(c=>c.id===k),deco=k&&(!!decoOf(doc,k)||isStdDeco(k)),text=k&&!deco,image=k&&isImageBox(doc,k),b=d.textBoxes?.[k]||{};
 const del=!k?'':custom?` data-tb-delete="${k}" data-confirm="Eliminare questo testo?"`:decoOf(doc,k)?` data-deco-delete="${k}" data-confirm="Eliminare questo elemento?"`:` data-tb-hide="${k}"`;
 const photo=state.guest?`<button data-guest-photo title="Aggiungi una tua immagine" aria-label="Aggiungi immagine">${ico('img')}</button>`:`<label class="tool-file" title="Aggiungi una tua immagine">${ico('img')}<span class="sr-only">Aggiungi immagine</span><input type="file" accept="image/png,image/jpeg,image/webp" data-upload="photo-deco" hidden></label>`;
 const align=state.toolMenu==='align'&&text?`<div class="tool-menu" role="menu">${ALIGN_OPTS.map(([v,l])=>`<button role="menuitem" data-tb-align="${v}" class="${(b.align||'center')===v?'active':''}" aria-label="${l}">${ico(v)}</button>`).join('')}</div>`:'';
 const shape=state.toolMenu==='shape'&&image?`<div class="tool-menu tool-menu-list" role="menu">${SHAPE_OPTS.filter(([v])=>v!=='collage'||k==='location-art'&&(doc.venue?.images||[]).length>=2).map(([v,l])=>`<button role="menuitem" data-tb-shape="${v}" class="${shapeOf(doc,k)===v?'active':''}">${l}</button>`).join('')}</div>`:'';
 const more=state.toolMenu==='more'&&k?`<div class="tool-menu tool-menu-list" role="menu"><button role="menuitem" data-more-action="duplicate">${ico('dup')}Duplica</button><button role="menuitem" data-more-action="front">${ico('front')}Porta avanti</button><button role="menuitem" data-more-action="back">${ico('back')}Porta indietro</button><button role="menuitem" data-more-action="hide">${ico('hide')}Nascondi</button></div>`:'';
 // Contesto dell'elemento: «Tutte le impostazioni» porta alla scheda giusta; senza selezione, apertura e sezione che si sta guardando.
 const ctx=k?contextOf(doc,k):null,sec=state.viewSection||'hero',all=c=>`<button role="menuitem" data-open-settings="${SETTINGS_OF[c]}">${ico('dots')}Tutte le impostazioni →</button>`;
 const secMenu=state.toolMenu==='section'?`<div class="tool-menu tool-menu-list" role="menu"><button role="menuitem" data-section-move="${sec}:up">↑ Sposta su</button><button role="menuitem" data-section-move="${sec}:down">↓ Sposta giù</button>${sec==='hero'?'':`<button role="menuitem" data-section-hide="${sec}">${ico('hide')}Nascondi sezione</button>`}${all('section')}</div>`:'';
 const ctxTools=k?`<button data-open-settings="${SETTINGS_OF[ctx]}" title="Tutte le impostazioni" aria-label="Tutte le impostazioni">${ico('settings')}</button>`:`<span class="tool-sep" aria-hidden="true"></span><button class="tool-label" data-open-settings="${SETTINGS_OF.opening}" title="Busta e sigillo dell’apertura">Busta e sigillo</button><div class="tool-pop"><button class="tool-label" data-section-menu title="Sezione che stai guardando" aria-expanded="${!!secMenu}">Sezione · ${h(sectionLabel(sec))}</button>${secMenu}</div>`;
 return `<div class="editor-toolbar" role="toolbar" aria-label="Strumenti">${ctxTools}<button data-tb-add data-sec="${state.viewSection||'hero'}" title="Aggiungi testo" aria-label="Aggiungi testo">${ico('T')}</button>${photo}<button data-open-decos title="Aggiungi decoro" aria-label="Aggiungi decoro">${ico('deco')}</button><span class="tool-sep" aria-hidden="true"></span><div class="tool-pop"><button data-align-menu title="Allineamento" aria-label="Allineamento" aria-expanded="${!!align}"${text?'':' disabled'}>${ico('left')}</button>${align}</div>${image?`<div class="tool-pop"><button data-shape-menu title="Forma dell’immagine" aria-label="Forma dell’immagine" aria-expanded="${!!shape}">${ico('img')}</button>${shape}</div>`:''}<button${del} data-tool-delete title="Elimina" aria-label="Elimina l’elemento selezionato"${off}>${ico('trash')}</button><div class="tool-pop"><button data-more title="Altre azioni" aria-label="Altre azioni" aria-expanded="${!!more}"${off}>${ico('dots')}</button>${more}</div></div>`}
const ALIGN_OPTS=[['left','Allinea a sinistra'],['center','Allinea al centro'],['right','Allinea a destra'],['justify','Giustifica']];
const refreshToolbar=()=>{const t=document.querySelector('.editor-toolbar');if(t&&state.current)t.outerHTML=editorToolbar(state.current.document)};
function editorPage(){
 const p=state.current;
 if(!p){shell('<div class="empty-state">Apri un progetto dalla dashboard o scegli un template.</div>');return;}
 if(!PART_TITLE[state.step]||state.step==='custom')state.step='collection';
 const doc=p.document,step=state.step;
 const status=state.guest?'Prova senza account':p.status==='published'?'Pubblicato':'Bozza';
 shell(`<div class="editor-shell">${projectBar(doc)}
  <div class="editor-body"${state.panelW?` style="--panel-w:${state.panelW}px"`:''}><nav class="editor-rail" aria-label="Parti dell’invito">${editorRail(doc)}</nav><section class="studio-canvas">${editorToolbar(doc)}<div class="studio-preview-stage" data-device="${state.deviceMode}"><div class="studio-live-wrap"><div class="studio-live-phone"><iframe id="invite-preview" src="/preview" title="Invito come lo vedranno gli invitati"></iframe></div></div></div></section>
  <aside class="step-panel${state.sheetClosed?' sheet-closed':''}"><div class="panel-resizer" role="separator" aria-orientation="vertical" aria-label="Trascina per allargare o stringere l’anteprima" tabindex="0"></div><button class="sheet-handle" data-sheet aria-label="Chiudi le impostazioni"></button>${state.convertNotice?'<div class="convert-notice" role="status">Questo invito è online con la grafica precedente: gli invitati continuano a vederla finché non ripubblichi. Ripubblicando, passerà allo stile illustrato.</div>':''}${state.guest?'':tierSummary(doc)}${step==='sections'?'':`<h2 class="step-title">${PART_TITLE[step]}</h2>`}<div class="step-body">${stepBody(step,doc)}</div></aside></div></div>`);
 // Il punto da mostrare va solo al nuovo iframe (markModified invia anche al vecchio).
 // Telefono e tablet: la voce aperta resta visibile nella barra in basso.
 const rail=document.querySelector('.editor-rail'),on=rail?.querySelector('.active');if(on)rail.scrollLeft=on.offsetLeft-rail.clientWidth/2+on.offsetWidth/2;
 if(!localStorage.getItem('wedify-tour-visto')){localStorage.setItem('wedify-tour-visto','1');setTimeout(startTour,900)}
 const focus=state.previewFocus;state.previewFocus=null;const iframe=document.getElementById('invite-preview');if(iframe)iframe.addEventListener('load',()=>sendPreview(focus));
}

function sendPreview(focus=null){const frame=document.getElementById('invite-preview');try{frame?.contentWindow?.postMessage({type:'WEDIFY_PREVIEW',document:state.current?.document,watermark:!!state.guest,selected:state.selectedBox,focus},location.origin)}catch{}}
// Wedding Organizer: modulo a parte (organizer.js), collegato al matrimonio scelto.
function organizerPage(){
 const id=query().get('id')||state.projects[0]?.id,p=state.projects.find(x=>x.id===id);if(!p){shell('<div class="empty-state">Crea prima un invito: l’organizer si collega al tuo matrimonio.</div>');return}
 shell('<div class="organizer" id="organizer-root"></div>');mountOrganizer(document.getElementById('organizer-root'),{project:p,projects:state.projects,api,toast,ico});
}
// QR scaricabile e Condividi (menu del telefono): l'invio resta sempre manuale.
function linkTools(url,name){const svg=renderQRCodeSvg(url,'Codice QR del link');return `<div class="link-tools"><div class="link-qr">${svg}</div><div class="link-actions">${svg.startsWith('<svg')?`<a class="simple-button" download="${name}.svg" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">${ico('down')}<span>Scarica QR</span></a>`:''}${'share' in navigator?`<button class="simple-button" data-share="${escapeAttr(url)}">${ico('link')}<span>Condividi</span></button>`:''}</div></div>`}
async function guestsPage(){
 const id=query().get('id')||state.current?.id||state.projects[0]?.id,p=state.projects.find(x=>x.id===id);if(!p){shell('<div class="empty-state">Nessun progetto disponibile.</div>');return}
 if(state.current?.id!==p.id){state.current=await api(`/api/projects/${p.id}`);state.undo=[];state.redo=[];state.dirty=false}
 let links=[];
 try{({links}=await api(`/api/projects/${p.id}/guest-links`))}catch(e){toast(e.message,'error')}
 const url=`${location.origin}/i/${p.slug}`,doc=state.current.document,live=state.current.status==='published';
 const head=(i,k,t)=>`<div class="link-card-head"><span class="link-ic">${ico(i)}</span><p class="kicker">${k}</p></div><h2>${t}</h2>`;
 shell(`<div class="editor-shell link-shell link-page"><div class="editor-body link-body"><div class="lp-flor lp-flor-bottom" aria-hidden="true"></div><nav class="editor-rail" aria-label="Parti dell’invito">${editorRail(doc,true)}</nav><section class="link-main"><div class="lp-flor lp-flor-top" aria-hidden="true"></div><div class="link-head"><div><p class="kicker link-kicker">LINK DELL’INVITO</p><h1>Link</h1><p class="link-sub">Condividi il tuo invito con amici e familiari</p></div><button class="outline-button link-back" data-open-project="${p.id}">${ico('arrowL')}<span>Torna all’editor</span></button></div><div class="link-cards"><div class="link-card">${head('link','LINK GENERALE','Un invito, tutti gli ospiti')}<p class="link-note">Copia e condividi manualmente questo collegamento. Non inviamo messaggi automaticamente.</p><div class="copy-box"><input readonly value="${escapeAttr(url)}" aria-label="Link generale"/><button class="simple-button" data-copy="${escapeAttr(url)}">${ico('copy')}<span>Copia</span></button></div><div class="link-divider" aria-hidden="true"></div><p class="link-info">${ico('info')}<span>${live?'L’invito è online: il link è attivo.':'Il link funzionerà pubblicamente dopo la pubblicazione dell’invito.'}</span></p>${linkTools(url,'qr-invito')}</div><div class="link-card link-card-flor">${head('users','LINK PERSONALIZZATI','Una busta per ogni famiglia')}<form id="new-guest-link" data-project="${p.id}" class="guest-link-form"><label>Nome invitato / famiglia<input name="label" required maxlength="120" placeholder="Famiglia Rossi"/></label><button type="submit" class="primary-button">${ico('plus')}<span>Crea link</span></button></form>${state.lastLink?`<div class="generated-link"><p>Nuovo link (copialo ora: per sicurezza non viene salvato in chiaro)</p><div class="copy-box"><input value="${escapeAttr(state.lastLink)}" readonly aria-label="Nuovo link personale"/><button class="simple-button" data-copy="${escapeAttr(state.lastLink)}">${ico('copy')}<span>Copia</span></button></div>${linkTools(state.lastLink,'qr-link-personale')}</div>`:''}<div class="guest-link-list">${links.map(x=>`<div><span>${h(x.label)} </span><button data-revoke-link="${p.id}:${x.id}" title="Revoca">Revoca</button></div>`).join('')||'<p class="link-empty">Nessun link personale creato.</p>'}</div></div></div></section></div></div>`);
}
function plansPage(){
 const pro=isPro(),eventId=query().get('project')||state.projects[0]?.id,active=pro?state.me.entitlement:{plan:state.projects.find(p=>p.id===eventId)?.privateLicense?.plan||'none',whiteLabel:false};
 const plans=pro?[['pro10','Fino a 10 matrimoni','Per chi segue qualche matrimonio l’anno'],['pro20','Fino a 20 matrimoni','Per wedding planner con una stagione piena'],['pro50','Fino a 50 matrimoni','Per agenzie strutturate e location']]:[['luxury','Un matrimonio','Tutte le collezioni, le aperture e le animazioni']];
 const items=id=>pro?['Tutte le collezioni e le aperture','Un matrimonio si conta quando lo pubblicate la prima volta','Valido 12 mesi dal pagamento, senza rinnovo automatico',`Passaggio al piano superiore: la differenza più ${PRICES.upgradeFee} €`]:['Editor completo con tutte le collezioni','L’invito resta online anche dopo il matrimonio','Risposte degli invitati in un file per Excel o Google Fogli','Pagamento unico, senza rinnovi'];
 const until=pro&&active.currentPeriodEnd?` Piano attivo fino al ${new Date(active.currentPeriodEnd).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})}.`:'';
 const selector=pro?'':`<div class="event-license-selector"><label>Seleziona il matrimonio<select id="license-project-select">${state.projects.map(x=>`<option value="${x.id}" ${x.id===eventId?'selected':''}>${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}</option>`).join('')}</select></label><p>Ogni matrimonio ha il suo acquisto: un altro invito non eredita il pagamento.</p></div>`;
 // Piani come il mockup del 03/12/2026: tutta larghezza, senza menu sinistro, decori ritagliati dal mockup.
 shell(`<div class="pl-page"><div class="pl-flor pl-flor-top" aria-hidden="true"></div><div class="pl-flor pl-flor-left" aria-hidden="true"></div><div class="page-head"><div><p class="kicker">PAGAMENTI & LICENZE</p><h1>${pro?'Piani per professionisti':'Un invito, un acquisto'}</h1><p class="lead">${pro?'Pacchetti annuali: 12 mesi dal pagamento, nessun rinnovo automatico.':'Pagamento unico per matrimonio, senza rinnovi.'}${until}</p></div></div>${selector}<div class="pricing-grid" id="piani">${plans.map(([id,name,description])=>`<div class="price-card ${id===active.plan?'is-current':''}"><div class="price-tier">${id===active.plan?'PIANO ATTIVO':'WEDIFY'}</div><h2>${name}</h2><p>${description}</p><div class="price-placeholder">${PRICES[pro?id:'event']} €${pro?' · 12 mesi':''}</div><ul>${items(id).map(x=>`<li>${x}</li>`).join('')}</ul><button class="${id===active.plan?'outline-button':'primary-button'} full" ${id===active.plan||!state.server?.demo?'disabled':''} ${pro?`data-demo-plan="${id}"`:`data-demo-eventplan="${id}" data-project-id="${eventId||''}"`}>${id===active.plan?'Selezionato':state.server?.demo?'Simula attivazione · DEMO':'Pagamenti non ancora attivi'}</button></div>`).join('')}</div><div class="white-label-banner" id="white-label"><div><p class="kicker">ADD-ON PROFESSIONALE</p><h2>White Label <em>Plus</em></h2><p>Togliete il marchio Wedify dagli inviti e usate il vostro. Disponibile per un singolo matrimonio oppure per tutto l'account professionale.</p><div class="white-label-actions">${pro&&state.server?.demo?`<button data-demo-label class="outline-button">${active.whiteLabel?'Disattiva':'Attiva'} White Label account · DEMO</button>`:'<span class="mini-muted">La licenza White Label per singolo matrimonio si gestisce nella scheda Gestione dell’editor.</span>'}</div></div><div class="white-label-monogram">W<span>+</span></div></div><div class="help-panel wide">${state.server?.demo?'Questi pulsanti simulano le licenze solo nell\x27ambiente locale. Non riscuotono denaro e non sostituiscono un checkout reale. I webhook di pagamento andranno verificati server-side.':'Pagamenti non ancora attivi: gli acquisti saranno disponibili dopo il collegamento del checkout.'}</div></div>`);
}
function settingsPage(){
 const s=state.server;
 const rail=railGroup('PIATTAFORMA',railItem('data-scroll-to="integrazioni"','plug','Integrazioni',true))+(s?.demo?'':railGroup('ACCOUNT',railItem('data-scroll-to="i-tuoi-dati"','down','I tuoi dati')+railItem('data-scroll-to="elimina-account"','x','Elimina l’account')));
 shell(sectionPage(rail,`<div class="st-flor st-flor-top" aria-hidden="true"></div><div class="st-flor st-flor-bottom" aria-hidden="true"></div><div class="page-head"><div><p class="kicker">CONFIGURAZIONE PIATTAFORMA</p><h1>Impostazioni</h1><p class="lead">Panoramica delle integrazioni. Configurale in Claude Code dopo aver collegato gli account.</p></div></div><div class="settings-grid" id="integrazioni">${[['Autenticazione','auth','Login, organizzazioni e permessi'],['Pagamenti','payments','Checkout, abbonamenti, estensioni e White Label'],['Archiviazione','storage','Texture, immagini e musica'],['Dominio personalizzato','customDomain','DNS verificato, SSL e White Label']].map(([name,key,description])=>`<div class="white-card integration-card"><div class="integration-icon">${ico({auth:'lock',payments:'coin',storage:'box',customDomain:'globe'}[key])}</div><h3>${name}</h3><p>${description}</p><span class="status-pill ${s?.[key]?'published':'draft'}">${s?.[key]?'Provider rilevato':'Da configurare'}</span></div>`).join('')}</div><div class="white-card settings-doc"><h2>Note per Claude Code</h2><p>Aprire il progetto ed eseguire i test prima di collegare i servizi. Le istruzioni sono in <code>CLAUDE.md</code>, <code>README.md</code> e <code>docs/INTEGRATIONS.md</code>. Il progetto non contiene credenziali.</p><p><strong>Importante:</strong> la demo è isolata su localhost e non ha autenticazione reale. Non esporla pubblicamente prima dell'integrazione dei servizi.</p></div>${s?.demo?'':`<div class="white-card settings-doc"><h2>Account</h2><button class="outline-button" data-logout>Esci dall’account</button></div>
 <div class="white-card settings-doc" id="i-tuoi-dati"><h2>I tuoi dati</h2><p>Scarica in un file tutti i tuoi inviti, i link degli invitati e le risposte RSVP.</p><button class="outline-button" data-export-data>Scarica i miei dati</button></div>
 <form class="white-card settings-doc" id="elimina-account" data-delete-account><h2>Elimina l’account</h2><p>Cancella per sempre account, inviti, invitati, risposte e file caricati. Gli inviti pubblicati smettono di funzionare. Non si può annullare.</p><label class="prop-field"><span>Email</span><input name="email" type="email" autocomplete="email" required maxlength="160"/></label><label class="prop-field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required maxlength="72"/></label><button class="outline-button danger" type="submit">Elimina definitivamente</button></form>`}`,'settings'));
}
// Accesso a scheda doppia su foto sfumata (variante C, 02/12/2026): logo e vantaggi a sinistra, modulo a destra.
function authPage(mode='login',notice=''){
 document.body.classList.remove('studio-mode');
 const titles={login:'Accedi',signup:'Continua',activate:'Attiva l’account',recover:'Recupera la password',reset:'Nuova password'};
 const heads={login:['Bentornati','Accedete per riprendere il vostro invito.'],signup:['Attivate il vostro account','Inserite l’email e il codice di accesso ricevuto da Wedify.'],activate:['Scegliete la password','Almeno 10 caratteri: vi servirà per accedere.'],recover:['Recupera la password','Inserisci l’email del tuo account.'],reset:['Nuova password','Scegli una password di almeno 10 caratteri.']}[mode];
 const email=mode==='reset'||mode==='activate'?'':`<label class="prop-field"><span>Email</span><input name="email" type="email" autocomplete="email" required maxlength="160"/></label>`;
 const password=mode==='recover'||mode==='signup'?'':`<label class="prop-field"><span>Password</span><input name="password" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" required minlength="${mode==='login'?1:10}" maxlength="72"/></label>`;
 const forgot=mode==='login'?`<div class="auth-forgot"><button type="button" class="auth-link" data-auth-mode="recover">Password dimenticata?</button></div>`:'';
 // Accesso su invito: codice di 6 caratteri dato dall'amministratore (pagamenti sospesi).
 const kind=mode==='signup'?`<label class="prop-field"><span>Codice di accesso</span><input name="code" required minlength="6" maxlength="6" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" pattern="[A-Za-z0-9]{6}"/></label>`:'';
 const or='<div class="auth-or">oppure</div>';
 const links={login:`${or}<button type="button" class="outline-button full" data-nav="/prova">Prova senza account</button><p class="auth-alt">Avete un codice di accesso? <button type="button" class="auth-link" data-auth-mode="signup">Attivate l’account</button></p>`,signup:`<p class="auth-legal">Creando l’account accettate i <a href="/termini" data-nav="/termini">Termini d’uso</a> e avete letto l’<a href="/privacy" data-nav="/privacy">Informativa privacy</a>.</p>${or}<button type="button" class="outline-button full" data-nav="/prova">Torna alla prova</button><p class="auth-alt">Hai già un account? <button type="button" class="auth-link" data-auth-mode="login">Accedi</button></p>`,recover:`<p class="auth-alt"><button type="button" class="auth-link" data-auth-mode="login">Torna all’accesso</button></p>`,reset:'',activate:`<p class="auth-legal">Attivando l’account accettate i <a href="/termini" data-nav="/termini">Termini d’uso</a> e avete letto l’<a href="/privacy" data-nav="/privacy">Informativa privacy</a>.</p>`}[mode];
 app.innerHTML=`<main class="auth-page">${HOME_BTN}<div class="auth-shell"><aside class="auth-pitch"><button class="auth-brand" aria-label="Wedify · home" type="button" data-auth-mode="login"><img class="brand-mark" src="/assets/wedify-mark.webp" alt="" width="187" height="160"><strong>WEDIFY</strong><small>INVITATION STUDIO</small></button><p class="auth-pitch-title">${mode==='login'?'Bentornati nel vostro studio':'Il vostro invito, in un unico studio'}</p><ul>${mode==='signup'?'<li>Salvate la bozza e riprendetela da qualsiasi telefono</li><li>Vedete chi risponde, con allergie e accompagnatori</li><li>Pubblicate il link e lo mandate voi</li>':'<li>Riprendete l’invito da dove l’avete lasciato</li><li>Seguite le conferme RSVP</li><li>Pubblicate e condividete il link</li>'}</ul></aside><div class="auth-card"><p class="kicker">ACCOUNT</p><h2>${heads[0]}</h2><p class="auth-sub">${heads[1]}</p>${notice?`<p class="muted" role="status">${h(notice)}</p>`:''}<form data-auth="${mode}">${email}${password}${forgot}${kind}<button type="submit" class="primary-button full">${titles[mode]}</button></form>${links}</div></div></main>`;
}
async function submitAuth(form){
 const mode=form.dataset.auth,data=Object.fromEntries(new FormData(form));
 const path={login:'/api/auth/login',signup:'/api/auth/code',activate:'/api/auth/code',recover:'/api/auth/recover',reset:'/api/auth/password'}[mode];
 const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{
  const out=await api(path,{method:'POST',body:mode==='activate'?{...state.codeData,password:data.password}:data});
  if(out.needPassword){state.codeData={email:data.email,code:data.code};authPage('activate');return}
  if(mode==='activate'){state.codeData=null;history.replaceState({},'','/');await route();return}
  if(mode==='login'||mode==='reset'){if(mode==='reset')toast('Password aggiornata');if(currentPage()==='login')history.replaceState({},'','/');await route();return}
  authPage('login',out.message||'Fatto.');
 }catch(e){toast(e.message,'error');button.disabled=false}
}
async function consumeAuthLink(){
 // Supabase email links carry the session in the URL fragment: exchange it for HttpOnly cookies, then drop it.
 const hash=new URLSearchParams(location.hash.slice(1));if(!hash.get('access_token'))return false;
 history.replaceState({},'',location.pathname);
 try{await api('/api/auth/session',{method:'POST',body:{access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token')||''}})}catch(e){authPage('login',e.message);return true}
 if(hash.get('type')==='recovery'){authPage('reset','Scegli una nuova password.');return true}
 return false;
}
async function logout(){state.signedIn=false;await flushSave().catch(()=>{});await api('/api/auth/logout',{method:'POST',body:{}}).catch(()=>{});state.current=null;state.projects=[];authPage('login','Sei uscito dall’account.');}
async function loadBase(){
 state.catalogP=api('/api/catalog');   // se l'accesso manca, la home riusa questa richiesta
 const [catalog,server,me,projects]=await Promise.all([state.catalogP,api('/api/status'),api('/api/me'),api('/api/projects')]);
 state.catalogP=null;state.catalog=catalog.catalog;state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;state.server=server;state.me=me;state.projects=projects.projects;
}
async function route(){
 try{
  if(await consumeAuthLink())return;
  if(currentPage()==='login')return authPage('login');
  if(currentPage()==='create')return await createPage();
  if(currentPage()==='demo')return await guestEditor();
  if(currentPage()==='home')return await homePage(true);
  if(currentPage()==='homeNew')return await homeNewPage();
  if(currentPage()==='terms')return termsPage();
  if(currentPage()==='privacy')return privacyPage();
  if(currentPage()==='prices')return pricesPage();   // home pubblica anche per chi ha fatto l'accesso
  if(state.guest||state.current?.id==='guest'){clearTimeout(state.saveTimer);state.dirty=false;state.current=null}
  state.guest=false;state.fromScratch=false;
  await loadBase();const page=currentPage();state.activePage=page;
  if(!state.importTried&&localStorage.getItem(GUEST_KEY)){state.importTried=true;if(await importGuestDraft())return}
  if(page==='studio')dashboard();else if(page==='templates')templateGallery();else if(page==='plans')plansPage();else if(page==='settings')settingsPage();else if(page==='guests')await guestsPage();else if(page==='organizer')organizerPage();else if(page==='admin')await adminPage();
  else if(page==='editor'){
   const id=query().get('id')||state.current?.id||state.projects[0]?.id;
   if(id)state.current=await api(`/api/projects/${id}`);else state.current=null;
   if(state.me?.isAdmin)state.adminSite=await api('/api/admin/site').catch(()=>null);
   state.undo=[];state.redo=[];state.dirty=false;state.convertNotice=false;editorPage();
   if(state.current?.converted){delete state.current.converted;state.convertNotice=state.current.status==='published';markModified();toast('Invito aggiornato allo stile illustrato');if(state.convertNotice)editorPage()}   // bozza vecchia: salva la conversione
  }
 }catch(e){if(e.auth)return currentPage()==='studio'?homePage():authPage('login');app.innerHTML=`<div class="fatal-error">${HOME_BTN}<h1>Impossibile caricare lo studio</h1><p>${h(e.message)}</p><button onclick="location.reload()">Riprova</button></div>`}
}
const looksLikeDraft=d=>!!(d&&typeof d==='object'&&d.design&&d.couple&&d.venue&&Array.isArray(d.venue.images)&&d.music&&Array.isArray(d.sections)&&Array.isArray(d.schedule)&&d.rsvp&&d.branding);
// Collezioni della home: scorrono da sole, lente e in cerchio (copia delle card in coda); si fermano al passaggio del mouse, al tocco o al focus.
function autoScroll(track){
 if(!track||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const c of [...track.children]){const k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.tabIndex=-1;track.append(k)}
 let pos=track.scrollLeft,last=performance.now(),hold=0;
 const pause=ms=>{hold=performance.now()+ms;pos=track.scrollLeft};
 track.addEventListener('pointerenter',()=>pause(1e9));track.addEventListener('pointerleave',()=>pause(800));
 track.addEventListener('touchstart',()=>pause(4000),{passive:true});track.addEventListener('focusin',()=>pause(1e9));track.addEventListener('focusout',()=>pause(800));
 track.addEventListener('wheel',()=>pause(3000),{passive:true});track._pause=pause;
 const step=now=>{if(!track.isConnected)return;const dt=Math.min(64,now-last);last=now;
  if(now>hold){const half=track.scrollWidth/2;pos+=dt*.028;if(pos>=half)pos-=half;track.scrollLeft=pos}else pos=track.scrollLeft;
  requestAnimationFrame(step)};
 requestAnimationFrame(step);
}
// Prima il Bestseller, poi i template con le buste nuove, poi gli altri nell'ordine del catalogo.
const byBest=l=>[...l].sort((a,b)=>!!b.bestseller-!!a.bestseller||!!b.featured-!!a.featured);
// Prima pagina per chi non ha fatto l'accesso: i template veri, provabili subito senza account.
async function homePage(signedIn=false){
 const p=state.catalogP||api('/api/catalog');state.catalogP=null;   // catalogo e accesso in parallelo
 state.signedIn=signedIn&&!!(state.me=await api('/api/me').catch(()=>null));
 const catalog=await p;state.catalog=catalog.catalog;state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;state.guest=true;state.activePage='studio';
 shell(`<section class="lp-hero"><img class="lp-leaf lp-leaf-a" src="/assets/home-olive-a.webp" alt="" width="170" height="305"><img class="lp-leaf lp-leaf-c" src="/assets/home-olive-c.webp" alt="" width="152" height="480"><img class="lp-leaf lp-leaf-b" src="/assets/home-olive-b.webp" alt="" width="236" height="210"><div class="lp-hero-text"><p class="lp-eyebrow">INVITI DI MATRIMONIO DIGITALI</p><h1>${HERO.title}</h1><svg class="lp-swash" viewBox="0 0 240 14" aria-hidden="true"><path d="M2 11C60 3 150 1 238 6"/></svg><p class="lp-lead">${HERO.lead}</p><div class="lp-cta"><button class="lp-primary" data-nav="/crea">Create il vostro invito <span aria-hidden="true">→</span></button><button class="lp-play" data-demo><span class="lp-play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg></span>Aprite un invito di esempio</button></div></div><figure class="lp-photo"><img src="/assets/home-photo.webp" alt="Cerimonia all’aperto con arco di rose bianche e sedie bianche al tramonto" width="716" height="768"><svg class="lp-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M42 0C40 6 32 11 24 16C14 23 10 32 9 44C8 58 3 72 1 84C0 92 3 98 9 100"/></svg></figure></section><ul class="lp-benefits" id="servizi"><li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg><span>${state.templates.length} collezioni, ognuna modificabile</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M8.2 7.8a6 6 0 0 0 0 8.4M15.8 7.8a6 6 0 0 1 0 8.4M5.3 5a10 10 0 0 0 0 14M18.7 5a10 10 0 0 1 0 14"/></svg><span>Ogni modifica si vede subito sul telefono</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 5.8v5.4c0 4.4 3 8 7 9.8 4-1.8 7-5.4 7-9.8V5.8L12 3Z"/><path d="m8.8 12.2 2.3 2.3 4.3-4.6"/></svg><span>Provate tutto senza registrarvi</span></li></ul><section class="lp-collections" id="collezioni"><p class="lp-eyebrow lp-center">LE COLLEZIONI</p><h2><em>Scegliete la busta da cui partire</em></h2><p class="lp-sub">Carta, ceralacca, decori e caratteri restano tutti modificabili.</p><div class="lp-carousel"><button class="lp-arrow lp-prev" data-carousel="-1" aria-label="Collezioni precedenti">‹</button><div class="lp-track">${byBest(state.templates).map(t=>`<button class="lp-card" data-nav="/prova?template=${t.id}">${t.bestseller?'<span class="lp-best">Consigliato</span>':''}${atelierThumb(templatePreview(t))}<span class="lp-pill">${h(t.name)}</span></button>`).join('')}</div><button class="lp-arrow lp-next" data-carousel="1" aria-label="Collezioni successive">›</button></div></section><section class="lp-sec" id="come-funziona"><p class="lp-eyebrow lp-center">COME FUNZIONA</p><h2>Dalla busta al messaggio su WhatsApp</h2><ol class="lp-steps"><li><strong>Scegliete una busta</strong><span>Partite da una delle ${state.templates.length} collezioni o da zero: busta, carta, sigillo e decori si cambiano uno per uno.</span></li><li><strong>Scrivete l’invito</strong><span>Nomi, data, luoghi, programma, musica. Ogni modifica compare subito nell’anteprima del telefono.</span></li><li><strong>Mandate il link</strong><span>Lo incollate voi su WhatsApp o per email, oppure stampate il QR del link sul cartaceo. Le risposte arrivano nella vostra lista.</span></li></ol></section><section class="lp-sec lp-alt" id="ospiti"><p class="lp-eyebrow lp-center">PER GLI OSPITI</p><h2>Per chi lo riceve è una lettera da aprire</h2><p class="lp-text">Il link si apre nel browser del telefono, senza app e senza registrazione. Un tocco sul sigillo lo spezza, la busta si apre e parte la vostra musica. Dentro ci sono il conto alla rovescia, i luoghi con la mappa, il programma, il QR dell’album, l’IBAN per il regalo e il modulo per rispondere.</p><button class="lp-play" data-demo><span class="lp-play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg></span>Aprite un invito di esempio</button></section><section class="lp-sec" id="risposte"><p class="lp-eyebrow lp-center">LE RISPOSTE</p><h2>Le risposte arrivano già in ordine</h2><ul class="lp-list"><li>Chi viene e chi no, con i nomi di adulti e bambini.</li><li>Allergie e intolleranze di ogni persona, in una colonna sola.</li><li>La lista in CSV da mandare al catering o alla location.</li><li>Chi non ha ancora risposto tra quelli a cui avete mandato un link personale.</li></ul><p class="lp-text lp-small">Le risposte le vedete solo voi e i professionisti che autorizzate.</p></section><section class="lp-sec lp-alt" id="faq"><p class="lp-eyebrow lp-center">DOMANDE FREQUENTI</p><h2>Prima di iniziare</h2><div class="lp-faq">${FAQ.map(([q,a])=>`<details class="lp-faq-item"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section><section class="lp-sec lp-close"><h2>Provatelo con i vostri nomi</h2><p class="lp-text">Non serve un account per comporre l’invito: vi chiediamo di registrarvi solo per pubblicare il link.</p><button class="lp-primary" data-nav="/crea">Create il vostro invito <span aria-hidden="true">→</span></button></section><footer class="lp-footer" id="contatti"><div id="chi-siamo"><h3>Chi siamo</h3><p>L’invito arriva agli ospiti settimane prima del matrimonio ed è la prima cosa della vostra giornata che vedono. Wedify è nato per renderlo personalizzabile in ogni parte: la busta, la carta, il colore della ceralacca, i caratteri e la musica che parte quando si spezza il sigillo. Buste e sigilli vengono da fotografie di materiali veri, e l’invito si apre allo stesso modo su telefono, tablet e computer.</p></div><div><h3>Wedify</h3><p><a href="#collezioni">Collezioni</a> · <a href="#come-funziona">Come funziona</a> · <a href="/prezzi">Prezzi</a> · <a href="#faq">Domande frequenti</a></p><h3 class="lp-foot-gap">Contatti</h3><p>${LEGAL.email?`<a href="mailto:${LEGAL.email}">${LEGAL.email}</a>`:'[email da inserire]'}</p><p class="lp-legal">${legalLine()} · <a href="/termini" data-nav="/termini">Termini d’uso</a> · <a href="/privacy" data-nav="/privacy">Privacy</a> · <a href="/privacy#cookie">Cookie</a></p></div></footer>`);
 autoScroll(document.querySelector(".lp-track"));
}
// Anteprima della home nuova (redesign 11/12/2026): solo dove si vedono le bozze; la home pubblica resta quella attuale finché non si approva.
async function homeNewPage(){
 const p=state.catalogP||api('/api/catalog');state.catalogP=null;
 state.signedIn=!!(state.me=await api('/api/me').catch(()=>null));
 const catalog=await p;state.catalog=catalog.catalog;state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;state.guest=true;state.activePage='homeNew';
 document.body.classList.remove('studio-mode','menu-open');document.body.classList.add('landing');
 const n=state.templates.length,arrow='<span aria-hidden="true">→</span>',ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 const check=t=>`<li>${ic('<path d="m5 12.5 4.2 4.2L19 7"/>')}${t}</li>`;
 const ask=LEGAL.email?`<a class="hn-dark" href="mailto:${LEGAL.email}?subject=Accesso%20professionisti">Richiedete l’accesso ${arrow}</a>`:`<button class="hn-dark" data-nav="/prezzi">Richiedete l’accesso ${arrow}</button>`;
 app.innerHTML=`<div class="hn">
<header class="hn-top"><button class="hn-brand" data-nav="/anteprima-home" aria-label="Wedify · home"><img src="/assets/wedify-mark.webp" alt="" width="187" height="160"><span>Wedify</span></button>
<nav class="hn-nav" aria-label="Sezioni del sito"><a href="#collezioni">Collezioni</a><a href="#come-funziona">Come funziona</a><a href="#professionisti">Per i professionisti</a><a href="#prezzi">Prezzi</a><a href="#faq">FAQ</a>
<span class="hn-nav-cta">${state.signedIn?'<button class="hn-link" data-nav="/">Il mio studio</button>':'<button class="hn-link" data-nav="/accedi">Accedi</button>'}<button class="hn-gold hn-sm" data-nav="/crea">Create il vostro invito ${arrow}</button></span></nav>
<button class="hn-burger" data-menu-toggle aria-label="Apri il menu" aria-expanded="false">☰</button></header>
<section class="hn-hero"><div class="hn-hero-text"><h1>Il vostro invito, aperto come una lettera vera</h1>
<p>Creare un invito di nozze non è mai stato così emozionante: una busta digitale, un’esperienza indimenticabile.</p>
<div class="hn-cta"><button class="hn-gold" data-nav="/crea">Iniziate ora ${arrow}</button><button class="hn-ghost" data-demo>${ic('<path d="M8 5.5v13l11-6.5z"/>')}Scoprite Wedify</button></div>
<p class="hn-note">Provate l’editor gratis, senza account.</p></div>
<img class="hn-hero-img" src="/assets/home2-hero.webp" alt="Busta color avorio con sigillo di ceralacca dorato accanto all’invito di Sofia e Leonardo, tra rose bianche" width="2816" height="1408" fetchpriority="high"></section>
<ul class="hn-benefits">
<li>${ic('<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/>')}<span><strong>Eleganza senza tempo</strong><small>${n} collezioni d’autore</small></span></li>
<li>${ic('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>')}<span><strong>Personalizzazione totale</strong><small>Ogni dettaglio è vostro</small></span></li>
<li>${ic('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>')}<span><strong>Perfetto su ogni dispositivo</strong><small>Telefono, tablet e computer</small></span></li>
<li>${ic('<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>')}<span><strong>RSVP semplice</strong><small>Le risposte già in elenco</small></span></li></ul>
<section class="hn-sec hn-coll" id="collezioni"><div class="hn-head"><div><h2>Le nostre collezioni</h2><p>Stili unici per rendere il vostro matrimonio indimenticabile</p></div><button class="hn-outline" data-nav="/crea">Esplora tutte le collezioni ${arrow}</button></div>
<div class="lp-carousel hn-carousel"><button class="lp-arrow lp-prev" data-carousel="-1" aria-label="Collezioni precedenti">‹</button>
<div class="lp-track">${byBest(state.templates).map(t=>`<button class="lp-card hn-card" data-nav="/prova?template=${t.id}">${atelierThumb(templatePreview(t))}<span class="hn-card-name">${h(t.name)}</span></button>`).join('')}</div>
<button class="lp-arrow lp-next" data-carousel="1" aria-label="Collezioni successive">›</button></div></section>
<section class="hn-sec hn-how" id="come-funziona"><div class="hn-how-text"><h2><em>Come funziona?</em></h2><p>In pochi semplici passi, il vostro invito è pronto</p>
<ol class="hn-steps"><li><b>1</b><strong>Personalizzate</strong><span>Scegliete un template e modificate testi, colori e dettagli</span></li><li><b>2</b><strong>Anteprima</strong><span>Vedete l’invito in tempo reale, anche sul telefono</span></li><li><b>3</b><strong>Pubblicate</strong><span>Condividete il link con i vostri ospiti</span></li></ol></div>
<figure class="hn-devices"><div class="hn-screen" data-screen="laptop"></div><div class="hn-screen" data-screen="phone"></div><img class="hn-how-img" src="/assets/home2-devices.webp" alt="Un invito Wedify aperto sul computer portatile e sul telefono" width="2000" height="1333" loading="lazy"></figure></section>
<section class="hn-sec hn-couple" id="prezzi"><div class="hn-couple-text"><h2>Per gli ospiti è una lettera da aprire</h2>
<p>Il link si apre nel browser del telefono, senza app. Un tocco sul sigillo lo spezza, la busta si apre e parte la vostra musica.</p>
<ul class="hn-checks">${check('Conto alla rovescia, luoghi con la mappa e programma')}${check('Risposte con adulti, bambini e allergie in un elenco')}${check('Un link per tutti o un link personale per famiglia')}</ul></div>
<div class="hn-price"><p>Per gli sposi</p><strong>89 €</strong><span>a matrimonio, pagamento unico</span><button class="hn-gold" data-nav="/crea">Create il vostro invito ${arrow}</button><button class="hn-link" data-nav="/prezzi">Tutti i prezzi</button></div></section>
<section class="hn-pro" id="professionisti"><img src="/assets/home2-pro.webp" alt="" width="1800" height="1200" loading="lazy">
<div class="hn-pro-text"><h2>Un’esperienza unica, anche per i professionisti</h2><p>Gestite più matrimoni, personalizzate gli inviti per i vostri clienti e offrite un servizio esclusivo.</p><button class="hn-outline hn-light" data-nav="/prezzi">Scoprite i piani professionali ${arrow}</button></div>
<div class="hn-pro-card"><ul class="hn-checks">${check('Dashboard dedicata')}${check('Più matrimoni in un solo account')}${check('Risposte di ogni matrimonio')}${check('White Label')}</ul>
<div class="hn-pro-price"><p>Piani da</p><strong>199 €<small>/anno</small></strong>${ask}</div></div></section>
<section class="hn-sec hn-faq" id="faq"><h2>Domande frequenti</h2><div class="lp-faq">${FAQ.map(([q,a])=>`<details class="lp-faq-item"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<footer class="hn-foot"><div class="hn-foot-brand"><span class="hn-brand"><img src="/assets/wedify-mark.webp" alt="" width="187" height="160"><span>Wedify</span></span><small>Il vostro invito, la nostra passione</small></div>
<nav aria-label="Informazioni"><a href="/privacy" data-nav="/privacy">Privacy</a><a href="/termini" data-nav="/termini">Termini e condizioni</a><a href="#faq">FAQ</a>${LEGAL.email?`<a href="mailto:${LEGAL.email}">Contatti</a>`:''}</nav>
<p class="hn-legal">${legalLine()}</p></footer></div>`;
 autoScroll(document.querySelector('.hn .lp-track'));
 liveScreens(document.querySelector('.hn-devices'));
}
// Schermi della home: l'invito scelto in Gestione sito («Template della home») si apre e scorre dal vivo dietro la foto,
// i cui schermi sono trasparenti. Angoli in frazioni della foto (alto-sx, alto-dx, basso-dx, basso-sx) e viewport simulata.
const SCREENS={laptop:{vw:1280,vh:870,q:[[.2973,.1552],[.6881,.2106],[.6490,.6474],[.2642,.5526]]},phone:{vw:390,vh:865,q:[[.7306,.4062],[.8576,.4267],[.8067,.8672],[.6801,.8280]]}};
// Omografia dal rettangolo w×h ai quattro angoli (Heckbert), come matrix3d CSS.
function quadMatrix(w,h,[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]){
 const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;
 const g=(dx3*dy2-dx2*dy3)/den,k=(dx1*dy3-dx3*dy1)/den,a=x1-x0+g*x1,b=x3-x0+k*x3,d=y1-y0+g*y1,e=y3-y0+k*y3;
 return `matrix3d(${a/w},${d/w},0,${g/w},${b/h},${e/h},0,${k/h},0,0,1,0,${x0},${y0},0,1)`;
}
function liveScreens(fig){
 if(!fig)return;const img=fig.querySelector('img'),boxes=[...fig.querySelectorAll('.hn-screen')];
 const place=()=>{const W=img.clientWidth,H=img.clientHeight;for(const b of boxes){const s=SCREENS[b.dataset.screen];Object.assign(b.style,{width:s.vw+'px',height:s.vh+'px',transform:quadMatrix(s.vw,s.vh,s.q.map(([x,y])=>[x*W,y*H]))})}};
 new ResizeObserver(place).observe(img);
 const io=new IntersectionObserver(async([e])=>{if(!e.isIntersecting)return;io.disconnect();
  const doc=await api(`/api/demo-document?template=${encodeURIComponent(state.homeVideo||'rosa-avorio')}`).then(r=>r.document).catch(()=>null);if(!doc)return;
  for(const b of boxes){b.innerHTML='<iframe src="/preview?demo=1&tour=1" tabindex="-1" aria-hidden="true" title=""></iframe>';const f=b.firstChild;
   const ready=ev=>{if(ev.source!==f.contentWindow||ev.data?.type!=='WEDIFY_PREVIEW_READY')return;removeEventListener('message',ready);f.contentWindow.postMessage({type:'WEDIFY_PREVIEW',document:doc},location.origin)};
   addEventListener('message',ready)}
 },{rootMargin:'200px'});io.observe(fig);
}
// Data di cancellazione dei dati degli invitati: RETENTION_DAYS (30) dopo il matrimonio.
const dataDeadline=d=>{const x=new Date(String(d).slice(0,10)+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+30);return x.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})};
function termsPage(){
 state.guest=true;state.activePage='terms';
 shell(termsBody());
}
function pricesPage(){
 state.guest=true;state.activePage='prices';shell(pricesBody((href,label,cls)=>`<button class="${cls}" data-nav="${href}">${label}</button>`));
}
function privacyPage(){
 state.guest=true;state.activePage='privacy';
 shell(privacyBody());
}
// Demo dalla home: l'invito vero (sola lettura, RSVP di prova) in una finestra; chiudendo si ferma anche la musica.
// Guarda invito: l'invito completo da sfogliare (anteprima demo: niente caselle modificabili); per cambiarlo si passa dall'editor.
function openViewer(el){
 const pid=el.dataset.viewProject,tid=el.dataset.viewTemplate,edit=pid?`data-open-project="${escapeAttr(pid)}"`:`data-new-template="${escapeAttr(tid)}"`;
 document.querySelector('dialog.invite-viewer')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<dialog class="lp-demo invite-viewer" aria-label="Guarda invito"><button class="iv-edit" ${edit}>Modifica nell’editor</button><button class="lp-demo-close" aria-label="Chiudi">×</button><iframe title="Invito" src="/preview?demo=1"></iframe></dialog>`);
 const d=document.querySelector('dialog.invite-viewer'),f=d.querySelector('iframe');
 const onReady=async e=>{if(e.origin!==location.origin||e.source!==f.contentWindow||e.data?.type!=='WEDIFY_PREVIEW_READY')return;removeEventListener('message',onReady);
  try{const doc=pid?state.projects.find(p=>String(p.id)===pid)?.document:(await api(`/api/demo-document?template=${encodeURIComponent(tid)}`)).document;f.contentWindow.postMessage({type:'WEDIFY_PREVIEW',document:doc,focus:'closed'},location.origin)}catch(err){toast(err.message,'error')}};
 addEventListener('message',onReady);
 d.addEventListener('click',e=>{const b=e.target.closest('.iv-edit');if(b){d.close();handleAction(b);return}if(e.target===d||e.target.closest('.lp-demo-close'))d.close()});
 d.addEventListener('close',()=>{removeEventListener('message',onReady);d.remove()});
 d.showModal();
}
function openDemo(){
 let d=document.querySelector('dialog.lp-demo');
 if(!d){
  document.body.insertAdjacentHTML('beforeend','<dialog class="lp-demo" aria-label="Demo dell’invito"><button class="lp-demo-close" aria-label="Chiudi">×</button><iframe title="Demo dell’invito" src="/preview?demo=1"></iframe></dialog>');
  d=document.querySelector('dialog.lp-demo');const f=d.querySelector('iframe');
  addEventListener('message',async e=>{if(e.origin!==location.origin||e.source!==f.contentWindow||e.data?.type!=='WEDIFY_PREVIEW_READY')return;const doc=(await api(`/api/demo-document?template=${encodeURIComponent(state.homeVideo||'rosa-avorio')}`)).document;f.contentWindow.postMessage({type:'WEDIFY_PREVIEW',document:doc,watermark:true,focus:'closed'},location.origin)});
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.lp-demo-close'))d.close()});d.addEventListener('close',()=>{f.src='/preview?demo=1'});
 }
 d.showModal();
}
// "Crea il tuo invito": da zero (si sceglie ogni componente) oppure da un template da personalizzare.
async function createPage(){
 const catalog=await api('/api/catalog');state.catalog=catalog.catalog;state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;state.guest=true;state.activePage='create';
 if(query().get('da')==='template')return shell(`<section class="page-head"><div><p class="kicker">CREATE IL VOSTRO INVITO</p><h1>Scegliete la busta da cui partire</h1><p class="lead">Ogni elemento resta modificabile: busta, carta, decori, sigillo, testi ed effetti.</p></div><button class="simple-button" data-nav="/crea">← Indietro</button></section><div class="template-grid">${byBest(state.templates).map(t=>`<article class="template-card">${t.bestseller?'<span class="lp-best">Consigliato</span>':''}${atelierThumb(templatePreview(t))}<div class="template-details"><div class="template-row"><span class="kicker">${h(t.collection)}</span><span class="tier-label ${t.tier}">${h(TIER_LABEL[t.tier])}</span></div><h3>${h(t.name)}</h3><p>${h(t.description)}</p><button class="outline-button" data-nav="/prova?template=${t.id}">Personalizza →</button></div></article>`).join('')}</div>`);
 shell(`<section class="page-head"><div><p class="kicker">CREATE IL VOSTRO INVITO</p><h1>Scegliete come iniziare</h1><p class="lead">Potete cambiare strada quando volete. L’account serve solo per pubblicare il link.</p></div></section><div class="create-choice"><button class="choice-card" data-nav="/prova?start=zero"><span class="choice-icon">✎</span><strong>Da zero</strong><span>Scegliete voi busta, carta, decori, sigillo, colori ed effetti, uno alla volta.</span></button><button class="choice-card" data-nav="/crea?da=template"><span class="choice-icon">▦</span><strong>Da una collezione</strong><span>Partite da una delle ${state.templates.length} collezioni con busta e sigillo già abbinati: ogni elemento resta modificabile.</span></button></div>`);
}
async function guestEditor(){
 state.guest=true;state.activePage='demo';state.me=null;
 const catalog=await api('/api/catalog');state.catalog=catalog.catalog;state.templates=catalog.templates;state.homeVideo=catalog.homeVideo;
 let doc=null;try{doc=JSON.parse(localStorage.getItem(GUEST_KEY)||'null')}catch{}
 const t=query().get('template');state.fromScratch=query().get('start')==='zero'||(!!state.fromScratch&&!t);
 if(!looksLikeDraft(doc)||t||query().get('start')==='zero')doc=(await api(query().get('start')==='zero'?'/api/demo-document?start=zero':`/api/demo-document?template=${encodeURIComponent(t||'limoni-toscana')}`)).document;
 state.current={id:'guest',document:doc,status:'draft'};state.undo=[];state.redo=[];state.dirty=false;
 // Bozza illeggibile (manomessa o di uno schema vecchio): la si scarta e si riparte dal template.
 try{editorPage()}catch(e){if(t||query().get('start')||!localStorage.getItem(GUEST_KEY))throw e;localStorage.removeItem(GUEST_KEY);return guestEditor()}
}
// Ospite: le azioni che pubblicano o salvano sul server portano all'iscrizione.
function guestGate(what){if(!state.guest)return false;state.step='publish';editorPage();toast(`Per ${what} crea un account gratuito: la bozza resta con te.`);return true}
async function importGuestDraft(){
 let doc=null;try{doc=JSON.parse(localStorage.getItem(GUEST_KEY)||'null')}catch{}
 if(!looksLikeDraft(doc)||!doc.templateId){localStorage.removeItem(GUEST_KEY);return false}
 if(!confirm('Hai una bozza creata nella prova senza account. Vuoi aggiungerla ai tuoi inviti?')){localStorage.removeItem(GUEST_KEY);return false}
 let created;
 try{created=await api('/api/projects',{method:'POST',body:{templateId:doc.templateId}})}catch(e){toast('La bozza della prova è ancora nel browser: '+e.message,'error');return false}
 try{await api(`/api/projects/${created.id}`,{method:'PUT',body:{document:doc,revision:created.revision}});localStorage.removeItem(GUEST_KEY);toast('La bozza della prova ora è nel tuo account')}
 catch(e){
  // Dati non validi: resta l'invito creato dal template. Errore temporaneo: si annulla e si riprova al prossimo accesso.
  if(e.status>=400&&e.status<500){localStorage.removeItem(GUEST_KEY);toast('Alcuni dati della prova non erano validi: abbiamo creato l’invito dal template scelto.','error')}
  else{await api(`/api/projects/${created.id}`,{method:'DELETE'}).catch(()=>{});toast('Non è stato possibile importare la bozza: riproveremo al prossimo accesso.','error');return false}
 }
 navigate(`/editor?id=${created.id}`);return true;
}
function markModified(){state.dirty=true;document.querySelector('[data-undo]')?.toggleAttribute('disabled',!state.undo.length);document.querySelector('[data-redo]')?.toggleAttribute('disabled',!state.redo.length);const status=document.getElementById('save-status');if(status)status.textContent='Modifiche in corso…';clearTimeout(state.saveTimer);state.saveTimer=setTimeout(()=>saveCurrent(),1050);sendPreview(state.previewFocus==='closed'?'closed':null)}
function updateDocField(path,value){if(!state.current)return;const old=getByPath(state.current.document,path);if(old===value)return;
 state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];
 setByPath(state.current.document,path,value);if(closesEnvelope(path))state.previewFocus='closed';
 // Compilando l'IBAN la sezione Regalo entra nell'invito (prima dell'RSVP), se non c'era.
 {const secs=state.current.document.sections;if(path==='gifts.iban'&&String(value).trim()&&!secs.includes('gifts')){const i=secs.indexOf('rsvp');secs.splice(i<0?secs.length:i,0,'gifts');const r=document.querySelector('.editor-body:not(.link-body)>.editor-rail');if(r)r.innerHTML=editorRail(state.current.document)}}
 if(path==='design.theme'){const def=atelierDefaults(value),d=state.current.document.design;d.palette=def.palette;d.wax=def.wax}
 if(path==='design.envelope'){
  if(value==='arch')state.current.document.design.flap='arch';
  if(value==='gate')state.current.document.design.flap='double';
  if(value==='folio')state.current.document.design.flap='straight';
  if(!['arch','gate','folio'].includes(value) && state.current.document.design.flap==='double')state.current.document.design.flap='v-classic';
 }
 markModified();
}
async function saveCurrent(){
 if(!state.current||state.saving||!state.dirty)return;
 if(state.guest){try{localStorage.setItem(GUEST_KEY,JSON.stringify(state.current.document))}catch{toast('Spazio del browser esaurito: la bozza non è stata salvata','error')}history.replaceState({},'','/prova');state.dirty=false;const el=document.getElementById('save-status');if(el)el.textContent='Bozza nel browser ✓';return}
 state.saving=true;const doc=structuredClone(state.current.document),revision=state.current.revision;state.dirty=false;
 const el=document.getElementById('save-status');if(el)el.textContent='Salvataggio…';
 try{const p=await api(`/api/projects/${state.current.id}`,{method:'PUT',body:{document:doc,revision}});
  state.current.revision=p.revision;state.current.updatedAt=p.updatedAt;
  const index=state.projects.findIndex(x=>x.id===p.id);if(index>=0)state.projects[index]=p;
  if(el)el.textContent=state.dirty?'Modifiche in attesa…':'Salvato ora';
 }catch(e){state.dirty=true;if(el)el.textContent='Errore di salvataggio';toast(e.message,'error')}
 finally{state.saving=false;if(state.dirty)clearTimeout(state.saveTimer),state.saveTimer=setTimeout(saveCurrent,700)}
}
async function flushSave(){clearTimeout(state.saveTimer);if(state.saving){await new Promise(r=>setTimeout(r,200));return flushSave()}if(state.dirty)await saveCurrent();if(state.dirty)throw new Error('Modifiche non salvate')}
async function publishCurrent(){await flushSave();const p=await api(`/api/projects/${state.current.id}/publish`,{method:'POST'});state.current=p;const at=state.projects.findIndex(x=>x.id===p.id);if(at>=0)state.projects[at]=p;toast('Invito pubblicato. Il link è attivo!');editorPage();}
async function changeActor(actor){if(!['couple-demo','studio-demo'].includes(actor))return;if(!state.server?.demo){toast('Il tipo di account (sposi o professionista) si sceglie alla registrazione');return}clearTimeout(state.saveTimer);await flushSave().catch(()=>{});state.actor=actor;state.lastLink='';state.current=null;state.undo=[];localStorage.setItem('wedify_actor',actor);navigate('/')}
function changeActiveSection(name,enabled){const arr=state.current.document.sections;state.undo.push(structuredClone(state.current.document));state.redo=[];if(enabled&&!arr.includes(name)){const ord=CUSTOM_SECTIONS.map(([s])=>s),at=arr.findIndex(x=>ord.indexOf(x)>ord.indexOf(name));arr.splice(at<0?arr.length:at,0,name)}if(!enabled){const i=arr.indexOf(name);if(i>=0)arr.splice(i,1)}if(enabled)state.previewFocus=name;markModified();editorPage();}
function reorderSection(name,direction){const arr=state.current.document.sections,i=arr.indexOf(name),to=i+(direction==='up'?-1:1);if(i<0||to<0||to>=arr.length)return;state.undo.push(structuredClone(state.current.document));[arr[i],arr[to]]=[arr[to],arr[i]];state.previewFocus=name;markModified();editorPage()}
async function copyToClipboard(v){try{await navigator.clipboard.writeText(v);toast('Link copiato')}catch{const txt=document.createElement('textarea');txt.value=v;document.body.append(txt);txt.select();document.execCommand('copy');txt.remove();toast('Link copiato')}}
async function uploadFile(input){if(guestGate('caricare foto, musica o logo')){input.value='';return}const file=input.files?.[0];if(!file)return;const kind=input.dataset.upload==='music'?'audio':'image';
 if(file.size>(kind==='audio'?12:8)*1024*1024)return toast('File troppo grande','error');
 try{const uploaded=await api(`/api/uploads?kind=${kind}`,{method:'POST',body:await file.arrayBuffer(),raw:true});
  const target=input.dataset.upload;if(target==='music')updateDocField('music.src',uploaded.url);else if(target==='logo')updateDocField('branding.logoUrl',uploaded.url);else if(target==='photo-deco')addDeco('photo',false,state.viewSection||'hero',null,uploaded.url);else if(target==='photo-replace'){const c=decoOf(state.current.document,state.selectedBox);if(!c||c.piece!=='photo'||!isPhotoSrc(uploaded.url))return;state.undo.push(structuredClone(state.current.document));c.src=uploaded.url;markModified()}else{
   state.undo.push(structuredClone(state.current.document));state.current.document.venue.images.push(uploaded.url);markModified();
  }
  editorPage();toast('File aggiunto al progetto');
 }catch(e){toast(e.message,'error')}
}
async function handleAction(el){
 if(el.dataset.confirm&&!await confirmDialog(el.dataset.confirm,'Puoi recuperarlo con Indietro.','Elimina'))return;
 if(el.dataset.carousel){const t=document.querySelector('.lp-track');t?._pause?.(5000);t?.scrollBy({left:Number(el.dataset.carousel)*t.clientWidth*.9,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
 if(el.dataset.demo!==undefined){openDemo();return}
 if(el.dataset.viewProject||el.dataset.viewTemplate){openViewer(el);return}
 if(el.dataset.menuToggle!==undefined){const open=document.body.classList.toggle('menu-open');document.querySelectorAll('button[data-menu-toggle]').forEach(b=>b.setAttribute('aria-expanded',open));return}
 if(el.dataset.signup!==undefined){await flushSave().catch(()=>{});if(currentPage()==='demo')history.replaceState({},'','/');authPage('signup','Crea il tuo account gratuito per salvare, pubblicare e scaricare l’invito: la bozza resta con te.');return}
 if(el.dataset.nav){await flushSave().catch(()=>{});navigate(el.dataset.nav);return}
 if(el.dataset.actor){await changeActor(el.dataset.actor);return}
 if(el.dataset.scrollTo){document.getElementById(el.dataset.scrollTo)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return}
 if(el.dataset.filter){state.filter=el.dataset.filter;templateGallery();return}
 if(el.dataset.newTemplate){if(guestGate('creare altri inviti'))return;try{const created=await api('/api/projects',{method:'POST',body:{templateId:el.dataset.newTemplate}});state.current=created;state.step='details';state.undo=[];navigate(`/editor?id=${created.id}`)}catch(e){toast(e.message,'error')}return}
 if(el.dataset.switchProject){await flushSave().catch(()=>{});state.selectedBox=null;navigate(`/editor?id=${el.dataset.switchProject}`);return}
 if(el.dataset.openProject){if(guestGate('aprire i progetti salvati'))return;await flushSave().catch(()=>{});state.step='details';navigate(`/editor?id=${el.dataset.openProject}`);return}
 if(el.dataset.guestsProject){if(guestGate('gestire invitati e link'))return;await flushSave().catch(()=>{});state.lastLink='';navigate(`/guests?id=${el.dataset.guestsProject}`);return}
 if(el.dataset.openLink){window.open(el.dataset.openLink,'_blank','noopener,noreferrer');return}
 if(el.dataset.step){state.step=el.dataset.step;state.selectedBox=null;state.styleTab=null;state.sheetClosed=false;if(state.step==='sections'&&!state.viewOpen)state.previewFocus='hero';currentPage()==='guests'?navigate(`/editor?id=${state.current.id}`):editorPage();toTop();return}
 if(el.dataset.tour!==undefined){startTour();return}
 if(el.dataset.deselect!==undefined){applyTextBox(null);sendPreview();return}
 if(el.dataset.sheet!==undefined){state.sheetClosed=!state.sheetClosed;document.querySelector('.step-panel')?.classList.toggle('sheet-closed',state.sheetClosed);return}
 if(el.dataset.sectionsAdd!==undefined){state.step='sections';state.selectedBox=null;state.decoOpen=false;state.panelTab='props';state.sheetClosed=false;state.openGroups.sections=true;editorPage();document.querySelector('[data-group="sections"]')?.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(el.dataset.gotoSec&&(state.step!=='sections'||currentPage()==='guests')){const s=el.dataset.gotoSec;state.step='sections';state.selectedBox=null;state.decoOpen=false;state.viewSection=s;state.previewFocus=s;currentPage()==='guests'?navigate(`/editor?id=${state.current.id}`):editorPage();toTop();return}
 if(el.dataset.gotoSec){const s=el.dataset.gotoSec;state.decoOpen=false;if(state.selectedBox){applyTextBox(null);sendPreview()}document.querySelectorAll('[data-goto-sec]').forEach(b=>b.classList.toggle('active',b===el));goToSection(s);document.querySelector(`[data-sec-card="${s}"]`)?.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(el.dataset.panel){state.step=PANEL_STEP[el.dataset.panel]||'collection';state.openGroups[el.dataset.panel]=true;if(currentPage()==='editor'){editorPage();toTop()}else navigate(`/editor?id=${state.current?.id||''}`);return}
 if(el.dataset.replaceIncluded!==undefined){state.undo.push(structuredClone(state.current.document));state.redo=[];state.current.document.design=includedAlternatives(state.current.document.design,projectPlanTier());markModified();editorPage();toast('Elementi sostituiti con alternative incluse nel piano');return}
 if(el.dataset.openFull!==undefined){if(currentPage()==='guests'){navigate(`/editor?id=${state.current.id}`);return}const st=document.querySelector('.studio-preview-stage');st?.requestFullscreen?.().catch(()=>{});const f=document.getElementById('invite-preview');if(f)f.src='/preview?replay=1';return}
 if(el.dataset.guestPhoto!==undefined){guestGate('caricare foto, musica o logo');return}
 if(el.dataset.alignMenu!==undefined||el.dataset.more!==undefined||el.dataset.shapeMenu!==undefined||el.dataset.sectionMenu!==undefined){const m=el.dataset.more!==undefined?'more':el.dataset.shapeMenu!==undefined?'shape':el.dataset.sectionMenu!==undefined?'section':'align';state.toolMenu=state.toolMenu===m?null:m;refreshToolbar();return}
 if(el.dataset.panelTab){state.panelTab=el.dataset.panelTab;const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody(state.step,state.current.document);return}
 if(el.dataset.styleSave!==undefined){saveStyle();return}
 if(el.dataset.styleApply){applyStyle(el.dataset.styleApply);return}
 if(el.dataset.styleDelete){const d=state.current.document.design;state.undo.push(structuredClone(state.current.document));state.redo=[];d.textStyles=(d.textStyles||[]).filter(x=>x.id!==el.dataset.styleDelete);markModified();const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody(state.step,state.current.document);return}
 if(el.dataset.moreAction){const k=state.selectedBox,a=el.dataset.moreAction;state.toolMenu=null;if(!k)return;if(a==='duplicate')duplicateBox(k);else if(a==='hide'){applyTextBox(k,{hidden:true},true);applyTextBox(null);sendPreview()}else applyTextBox(k,{layer:a},true);refreshToolbar();return}
 if(el.dataset.openSettings){const [st,g]=el.dataset.openSettings.split(':');state.step=st;if(g)state.openGroups[g]=true;state.toolMenu=null;editorPage();return}
 if(el.dataset.sectionHide){changeActiveSection(el.dataset.sectionHide,false);state.toolMenu=null;refreshToolbar();return}
 if(el.dataset.tbShape){state.toolMenu=null;applyTextBox(state.selectedBox,{shape:el.dataset.tbShape},true);refreshToolbar();return}
 if(el.dataset.tbAlign){state.toolMenu=null;applyTextBox(state.selectedBox,{align:el.dataset.tbAlign},true);refreshToolbar();return}
 if(el.dataset.openDecos!==undefined){state.step='sections';state.panelTab='props';state.decoOpen=true;if(state.selectedBox)applyTextBox(null);editorPage();document.querySelector('.deco-add')?.scrollIntoView({block:'start'});return}
 if(el.dataset.choose){updateDocField(el.dataset.choose,el.dataset.value);state.previewFocus=PREVIEW_FOCUS[el.dataset.choose]??state.previewFocus;editorPage();return}
 if(el.dataset.selectTemplate){const t=selectedTemplate(el.dataset.selectTemplate);if(!t)return;state.undo.push(structuredClone(state.current.document));state.redo=[];const d=state.current.document;d.templateId=t.id;d.templateVersion=1;d.design={...d.design,...templatePreview(t),...templateDecos(t,d.design.textBoxes),monogram:d.design.monogram};markModified();state.previewFocus='closed';editorPage();return}
 
 if(el.dataset.replay!==undefined){const iframe=document.getElementById('invite-preview');if(iframe){iframe.src='/preview?replay=1';toast('Anteprima riavviata')}return}
 if(el.dataset.save!==undefined){try{await flushSave();toast('Modifiche salvate')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.publish!==undefined){if(guestGate('pubblicare l’invito'))return;try{await publishCurrent()}catch(e){toast(e.message,'error')}return}
 if(el.dataset.copy){copyToClipboard(el.dataset.copy);return}
 if(el.dataset.share){navigator.share({url:el.dataset.share}).catch(()=>{});return}
 if(el.dataset.sectionMove){const [section,direction]=el.dataset.sectionMove.split(':');reorderSection(section,direction);return}
 if(el.dataset.addEvent!==undefined){state.undo.push(structuredClone(state.current.document));const sch=state.current.document.schedule;sch.push({time:'12:00',title:'Nuova tappa',detail:'Aggiungi una descrizione'});state.openGroups['ev'+(sch.length-1)]=true;markModified();editorPage();return}
 if(el.dataset.removeEvent!==undefined){state.undo.push(structuredClone(state.current.document));state.current.document.schedule.splice(Number(el.dataset.removeEvent),1);markModified();editorPage();return}
 if(el.dataset.removeImage!==undefined){state.undo.push(structuredClone(state.current.document));state.current.document.venue.images.splice(Number(el.dataset.removeImage),1);markModified();editorPage();return}
 if(el.dataset.undo!==undefined){if(state.undo.length){state.redo.push(structuredClone(state.current.document));state.current.document=state.undo.pop();markModified();editorPage()}return}
 if(el.dataset.styleTab){state.styleTab=el.dataset.styleTab;const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody(state.step,state.current.document);toTop();return}
 if(el.dataset.tbStep){const k=state.selectedBox,b=state.current?.document.design.textBoxes?.[k];applyTextBox(k,{[el.dataset.tbStep]:stepBox(b,el.dataset.tbStep,Number(el.dataset.delta))},true);return}
 if(el.dataset.tbAdd!==undefined||el.dataset.tbHide||el.dataset.tbDelete){const d=state.current.document.design;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];
  if(el.dataset.tbAdd!==undefined){d.customTexts??=[];if(d.customTexts.length>=20){toast('Puoi aggiungere al massimo 20 testi','error');state.undo.pop();return}const id=newCustomId();d.customTexts.push({id,section:el.dataset.sec||document.getElementById('tb-add-section')?.value||'hero',text:'Il vostro testo'});state.selectedBox=id}
  else if(el.dataset.tbHide){const k=el.dataset.tbHide;d.textBoxes??={};const b={...d.textBoxes[k]};if(b.hidden)delete b.hidden;else b.hidden=true;if(Object.keys(b).length)d.textBoxes[k]=b;else delete d.textBoxes[k]}
  else{const k=el.dataset.tbDelete;d.customTexts=(d.customTexts||[]).filter(c=>c.id!==k);if(d.textBoxes)delete d.textBoxes[k];state.selectedBox=null}
  markModified();const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody(state.step,state.current.document);return}
 if(el.dataset.tbToggle){const k=state.selectedBox,f=el.dataset.tbToggle;if(k&&['bold','italic','underline'].includes(f))applyTextBox(k,{[f]:!state.current.document.design.textBoxes?.[k]?.[f]},true);return}
 if(el.dataset.palette){const p=state.catalog?.palettes?.find(x=>x.id===el.dataset.palette);if(!p)return;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];state.current.document.design.palette={...p.palette};markModified();editorPage();return}
 if(el.dataset.decoCat){state.decoCat=el.dataset.decoCat;const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody(state.step,state.current.document);return}
 if(el.dataset.decoReplace){const c=decoOf(state.current.document,state.selectedBox),p=el.dataset.decoReplace;if(!c||c.piece==='photo'||!ALL_PIECES.some(([k])=>k===p))return;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];c.piece=p;markModified();editorPage();return}
 if(el.dataset.decoMirror){const c=decoOf(state.current.document,el.dataset.decoMirror);if(!c)return;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];c.mirror=!c.mirror;markModified();editorPage();return}
 if(el.dataset.decoAdd){addDeco(el.dataset.decoAdd,el.dataset.mirror==='1',state.viewSection);return}
 if(el.dataset.decoDelete){const d=state.current.document.design;state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];d.decorations??=[];
  {const k=el.dataset.decoDelete;d.decorations=d.decorations.filter(c=>c.id!==k);if(d.textBoxes)delete d.textBoxes[k];if(state.selectedBox===k)state.selectedBox=null}
  markModified();editorPage();return}
 if(el.dataset.tbSelect){const s=el.closest('[data-sec-card]')?.dataset.secCard;applyTextBox(el.dataset.tbSelect);sendPreview();if(s)goToSection(s,700);return}
 if(el.dataset.tbReset){const d=state.current.document.design;state.undo.push(structuredClone(state.current.document));state.redo=[];if(d.textBoxes)delete d.textBoxes[el.dataset.tbReset];markModified();editorPage();return}
 if(el.dataset.redo!==undefined){if(state.redo.length){state.undo.push(structuredClone(state.current.document));state.current.document=state.redo.pop();markModified();editorPage()}return}
 if(el.dataset.csv){try{const csv=await api(`/api/projects/${el.dataset.csv}/rsvp.csv`);const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rsvp-ospiti.csv';a.click();URL.revokeObjectURL(url)}catch(e){toast(e.message,'error')}return}
 if(el.dataset.revokeLink){const [id,linkId]=el.dataset.revokeLink.split(':');if(!confirm('Revocare questo link? Non sarà più utilizzabile.'))return;try{await api(`/api/projects/${id}/guest-links/${linkId}`,{method:'DELETE'});await guestsPage();toast('Link revocato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoEventplan){try{await api(`/api/projects/${el.dataset.projectId}/activate-demo`,{method:'POST',body:{plan:el.dataset.demoEventplan}});await route();toast('Licenza per questo matrimonio simulata: nessun pagamento effettuato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageLabel!==undefined){try{state.current=await api(`/api/projects/${state.current.id}/white-label`,{method:'POST',body:{enabled:!state.current.whiteLabelEvent}});editorPage();toast('White Label evento simulato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageDuplicate!==undefined){try{const p=await api(`/api/projects/${state.current.id}/duplicate`,{method:'POST'});state.step='details';navigate('/editor?id='+p.id);toast('Progetto duplicato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageDelete!==undefined){if(!await confirmDialog('Eliminare questo progetto?','Il progetto e tutte le sue risposte RSVP verranno cancellati. Non si può annullare.','Elimina definitivamente'))return;try{await api(`/api/projects/${state.current.id}`,{method:'DELETE'});state.current=null;navigate('/');toast('Progetto eliminato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoPlan){try{await api('/api/demo/entitlement',{method:'POST',body:{plan:el.dataset.demoPlan,whiteLabel:state.me.entitlement.whiteLabel}});await route();toast('Piano simulato: nessun pagamento effettuato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoLabel!==undefined){try{await api('/api/demo/entitlement',{method:'POST',body:{plan:state.me.entitlement.plan,whiteLabel:!state.me.entitlement.whiteLabel}});await route();toast('Add-on account simulato')}catch(e){toast(e.message,'error')}return}
}
app.addEventListener('click',async e=>{const el=e.target.closest('button[data-sections-add],button[data-tb-toggle],button[data-palette],button[data-deco-add],button[data-deco-delete],button[data-deco-cat],button[data-deco-mirror],button[data-deco-replace],button[data-carousel],button[data-demo],button[data-view-project],button[data-view-template],button[data-tb-step],button[data-tb-add],button[data-tb-hide],button[data-tb-delete],button[data-tb-select],button[data-tb-reset],[data-menu-toggle],button[data-signup],button[data-nav],button[data-panel],button[data-step],button[data-tour],button[data-deselect],button[data-sheet],button[data-goto-sec],button[data-style-tab],button[data-choose],button[data-replace-included],button[data-select-template],button[data-actor],button[data-filter],button[data-new-template],button[data-open-project],button[data-switch-project],button[data-guests-project],button[data-open-link],button[data-replay],button[data-save],button[data-publish],button[data-copy],button[data-share],button[data-section-move],button[data-add-event],button[data-remove-event],button[data-remove-image],button[data-undo],button[data-redo],button[data-csv],button[data-revoke-link],button[data-demo-plan],button[data-demo-label],button[data-demo-eventplan],button[data-manage-label],button[data-manage-duplicate],button[data-manage-delete],button[data-open-full],button[data-open-decos],button[data-align-menu],button[data-more],button[data-more-action],button[data-shape-menu],button[data-tb-shape],button[data-section-menu],button[data-open-settings],button[data-section-hide],button[data-tb-align],button[data-guest-photo],button[data-panel-tab],button[data-style-save],button[data-style-apply],button[data-style-rename],button[data-style-delete],button[data-scroll-to]');if(el){e.preventDefault();await handleAction(el)}});
app.addEventListener('change',async e=>{
 const target=e.target;
 if(target.id==='license-project-select'){navigate('/plans?project='+target.value);return}
 if(target.dataset.upload){await uploadFile(target);return}
 if('edgeAll' in target.dataset){const v=Number(target.value);applyTextBox(state.selectedBox,{edgeT:v,edgeR:v,edgeB:v,edgeL:v},true);return}
 if(target.dataset.tbNum){const k=state.selectedBox,f=target.dataset.tbNum,v=Number(target.value);applyTextBox(k,{[f]:stepBox(state.current?.document.design.textBoxes?.[k],f,0,Number.isFinite(v)&&target.value!==''?v:undefined)},true);return}
 if(target.dataset.section){changeActiveSection(target.dataset.section,target.checked);return}
 if(target.dataset.field){let value=target.type==='checkbox'?target.checked:target.type==='number'?Number(target.value):target.type==='range'&&!('raw' in target.dataset)?Number(target.value)/100:target.value;updateDocField(target.dataset.field,value);if(target.tagName==='SELECT'||target.dataset.field.startsWith('design.layout.heights.')){state.previewFocus=PREVIEW_FOCUS[target.dataset.field]??state.previewFocus;editorPage()}else state.previewFocus=null;return}
});
app.addEventListener('input',e=>{
 const target=e.target;if(target.dataset.count!==undefined){const c=target.parentElement.querySelector('[data-count-for]');if(c)c.textContent=[...target.value].length}if(!target.dataset.field||target.tagName==='SELECT'||target.type==='checkbox'||target.type==='file')return;
 let value=target.type==='number'?Number(target.value):target.type==='range'&&!('raw' in target.dataset)?Number(target.value)/100:target.value;
 updateDocField(target.dataset.field,value);state.previewFocus=null;
});
app.addEventListener('toggle',e=>{const d=e.target;if(d.matches?.('details[data-group]'))state.openGroups[d.dataset.group]=d.open},true);
// Separatore anteprima/pannello: trascinando (o con le frecce) cambia --panel-w; resta in state per i ridisegni.
const setPanelW=(body,w)=>{const max=body.clientWidth-body.querySelector('.editor-rail').offsetWidth-320;state.panelW=Math.round(Math.max(300,Math.min(max,w)));body.style.setProperty('--panel-w',state.panelW+'px');localStorage.setItem('wedify_panel_w',state.panelW)};
app.addEventListener('pointerdown',e=>{const r=e.target.closest?.('.panel-resizer');if(!r)return;e.preventDefault();const body=r.closest('.editor-body');r.setPointerCapture(e.pointerId);r.classList.add('dragging');const move=ev=>setPanelW(body,body.getBoundingClientRect().right-ev.clientX);const up=()=>{r.classList.remove('dragging');r.removeEventListener('pointermove',move);r.removeEventListener('pointerup',up);r.removeEventListener('pointercancel',up)};r.addEventListener('pointermove',move);r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up)});
app.addEventListener('keydown',e=>{const r=e.target.closest?.('.panel-resizer');if(!r||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();setPanelW(r.closest('.editor-body'),r.parentElement.offsetWidth+(e.key==='ArrowLeft'?40:-40))});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))document.querySelector('button[data-menu-toggle]')?.click()});
addEventListener('click',e=>{const m=e.target.closest('[data-auth-mode]');if(m){authPage(m.dataset.authMode);return}if(e.target.closest('[data-logout]'))logout()});
// GDPR: scarica i dati (file JSON) ed elimina l'account dopo conferma con email e password.
addEventListener('click',async e=>{if(!e.target.closest('[data-export-data]'))return;try{const d=await api('/api/account/export');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.download=`wedify-dati-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}catch(err){toast(err.message,'error')}});
addEventListener('submit',async e=>{const f=e.target.closest('[data-delete-account]');if(!f)return;e.preventDefault();
 if(!confirm('Eliminare per sempre account, inviti e risposte? Non si può annullare.'))return;
 try{await flushSave().catch(()=>{});await api('/api/account/delete',{method:'POST',body:{email:f.email.value,password:f.password.value}});state.signedIn=false;state.current=null;state.projects=[];authPage('login','Account eliminato. Tutti i tuoi dati sono stati cancellati.')}catch(err){toast(err.message,'error')}});
app.addEventListener('submit',async e=>{
 if(e.target.dataset?.auth){e.preventDefault();await submitAuth(e.target);return}
 if(e.target.id!=='new-guest-link')return;e.preventDefault();const form=e.target;
 try{const data=new FormData(form),p=await api(`/api/projects/${form.dataset.project}/guest-links`,{method:'POST',body:{label:data.get('label')}});state.lastLink=location.origin+p.link;await guestsPage();toast('Link personalizzato creato: copialo subito')}catch(err){toast(err.message,'error')}
});
window.addEventListener('popstate',async()=>{await route();toHash()||toTop()});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='WEDIFY_PREVIEW_READY'){sendPreview()}else if(e.origin===location.origin&&e.data?.type==='WEDIFY_TEXTBOX')applyTextBox(e.data.key,e.data.patch,false,{open:e.data.open,replace:e.data.replace});else if(e.origin===location.origin&&e.data?.type==='WEDIFY_DECO_DELETE')deleteDeco(e.data.key)
 else if(e.origin===location.origin&&e.data?.type==='WEDIFY_SECTION'){state.viewSection=e.data.section;state.viewOpen=!!e.data.open;const l=document.getElementById('deco-add-section');if(l)l.textContent=sectionLabel(state.viewSection);document.querySelectorAll('[data-goto-sec]').forEach(b=>b.classList.toggle('active',state.step==='sections'&&b.dataset.gotoSec===state.viewSection));if(state.step==='sections'){syncCardToSection(state.viewSection);const pt=document.querySelector('.pp-title');if(pt&&!state.selectedBox&&(state.panelTab||'props')==='props'&&pt.textContent!==sectionLabel(state.viewSection)){const body=document.querySelector('.step-body');if(body)body.innerHTML=stepBody('sections',state.current.document)}}}
 else if(e.origin===location.origin&&e.data?.type==='WEDIFY_ART_DROP')dropArt(e.data.art,e.data.value,e.data.section,e.data.box)
 else if(e.origin===location.origin&&e.data?.type==='WEDIFY_DECO_DROP')addDeco(e.data.piece,e.data.mirror,e.data.section,e.data.box)});
// Trascinamento dal catalogo decori all'anteprima (computer).
app.addEventListener('dragstart',e=>{const a=e.target.closest?.('[draggable="true"][data-choose]');if(a&&DRAG_ART.includes(a.dataset.choose)){e.dataTransfer.setData('application/x-wedify-deco',JSON.stringify({art:a.dataset.choose,value:a.dataset.value}));e.dataTransfer.effectAllowed='copy';return}
 const b=e.target.closest?.('[data-deco-add]');if(!b)return;e.dataTransfer.setData('application/x-wedify-deco',JSON.stringify({piece:b.dataset.decoAdd,mirror:b.dataset.mirror==='1'}));e.dataTransfer.effectAllowed='copy'});
window.addEventListener('beforeunload',e=>{if(state.dirty||state.saving){e.preventDefault();e.returnValue='Modifiche in salvataggio'}});
route().then(toHash);
// Navbar della home: sfondo pieno appena si scorre; il menu del telefono si chiude scegliendo una voce.
addEventListener('scroll',()=>document.querySelector('.topbar')?.classList.toggle('scrolled',scrollY>8),{passive:true});
const lpZoom=()=>document.documentElement.style.setProperty('--lp-zoom',document.documentElement.clientWidth/1536);new ResizeObserver(lpZoom).observe(document.documentElement);lpZoom();
document.addEventListener('click',e=>{if(e.target.closest('.guest-nav a'))document.body.classList.remove('menu-open')});
// Tendine della barra principale: si chiudono scegliendo una voce o toccando fuori.
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('.nav-drop[open],.avatar-menu[open],.pb-switch[open]'))if(!d.contains(e.target)||e.target.closest('.drop-menu button'))d.removeAttribute('open')});
// Anteprima delle miniature: sopra la copertina si apre l'invito vero (stesso motore dell'editor), muto, che si apre e scorre da solo.
// Un solo iframe alla volta, creato al passaggio e tolto all'uscita: la galleria resta leggera.
let thumbBase=null,liveThumb=null,thumbTimer=0;
const stopThumb=()=>{clearTimeout(thumbTimer);liveThumb?.querySelector('.at-live')?.remove();liveThumb=null};
const playThumb=t=>{
 if(liveThumb===t)return;stopThumb();liveThumb=t;
 let design;try{design=JSON.parse(t.dataset.design||'{}')}catch{return}
 const W=t.clientWidth,H=t.clientHeight;if(!W||!H)return;
 let vh=640,vw=Math.round(vh*W/H);if(vw<360){vw=360;vh=Math.round(vw*H/W)}
 t.insertAdjacentHTML('beforeend',`<iframe class="at-live" src="/preview?demo=1&tour=1" tabindex="-1" aria-hidden="true" title="" style="width:${vw}px;height:${vh}px;transform:scale(${W/vw})"></iframe>`);
 const f=t.querySelector('.at-live');
 thumbBase??=api('/api/demo-document').then(r=>r.document).catch(()=>{thumbBase=null;return null});
 const onReady=async e=>{if(e.source!==f.contentWindow||e.data?.type!=='WEDIFY_PREVIEW_READY')return;removeEventListener('message',onReady);
  const base=await thumbBase;if(!base||!f.isConnected)return;
  f.contentWindow.postMessage({type:'WEDIFY_PREVIEW',document:{...base,design}},location.origin);setTimeout(()=>f.classList.add('on'),250)};
 addEventListener('message',onReady);
};
const thumbOf=el=>el?.closest?.('.at-thumb')||el?.querySelector?.('.at-thumb');
document.addEventListener('pointerover',e=>{const t=e.pointerType==='mouse'&&e.target.closest?.('.at-thumb');if(t)playThumb(t)});
document.addEventListener('pointerout',e=>{const t=e.target.closest?.('.at-thumb');if(t&&t===liveThumb&&!t.contains(e.relatedTarget))stopThumb()});
document.addEventListener('focusin',e=>{const t=thumbOf(e.target);if(t)playThumb(t)});
document.addEventListener('focusout',e=>{if(thumbOf(e.target)===liveThumb)stopThumb()});
// ▶ sui telefoni: parte l'anteprima, senza scegliere il template che contiene la miniatura; si chiude da sola.
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-thumb-play]');if(!b)return;e.preventDefault();e.stopPropagation();playThumb(b.closest('.at-thumb'));clearTimeout(thumbTimer);thumbTimer=setTimeout(stopThumb,20000)},true);
