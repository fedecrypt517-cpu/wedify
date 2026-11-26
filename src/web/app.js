import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {atelierThumb} from './atelier-thumb.js';
import {TIER_LABEL,OPTION_TIERS,OPTION_LABELS,requiredTier,includedAlternatives,planTier,tierRank} from './atelier-tiers.js';
import {escapeHtml as h,safeLink,safeCssColor} from './shared.js';

const app=document.getElementById('app');
const state={actor:localStorage.getItem('velora_actor')||'couple-demo',catalog:null,templates:[],projects:[],me:null,server:null,current:null,tab:'content',activePage:'studio',filter:'Tutte',dirty:false,saving:false,saveTimer:null,undo:[],redo:[],lastLink:'',toast:'',openDialog:false,previewReady:false,inspectorMode:'style',studioDetail:null,previewMode:false,deviceMode:'phone',selectedScene:3};
const PATH={studio:'/',templates:'/templates',editor:'/editor',guests:'/guests',plans:'/plans',settings:'/settings'};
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
 if(!res.ok){const message=[data.error,...(data.details||[])].filter(Boolean).join(' · ');throw new Error(message||'Richiesta non riuscita')}
 return data;
}
const navigate=(path)=>{history.pushState({},'',path);route()};
const query=()=>new URLSearchParams(location.search);
const icon=(n)=>{const d={home:'⌂',templates:'▦',editor:'✒',guests:'♧',plans:'◇',settings:'⚙',plus:'＋',arrow:'↗',check:'✓',seal:'✷',music:'♫',photo:'▧',star:'✦',save:'◫'};return d[n]||'•'};
const statusBadge=(p)=>p.status==='published'?'<span class="status-pill published">● Pubblicato</span>':'<span class="status-pill draft">● Bozza</span>';
function toast(message,type='success'){let node=document.getElementById('toast');if(node)node.remove();node=document.createElement('div');node.id='toast';node.className='toast '+type;node.textContent=message;document.body.append(node);setTimeout(()=>node.remove(),4500);}
const getByPath=(o,path)=>path.split('.').reduce((a,b)=>a?.[b],o);
function setByPath(o,path,value){const bits=path.split('.');let node=o;for(let i=0;i<bits.length-1;i++)node=node[bits[i]];node[bits.at(-1)]=value;}
function escapeAttr(s){return h(s).replaceAll('`','&#96;')}
function currentPage(){return Object.entries(PATH).find(([,v])=>v===location.pathname)?.[0]||'studio'}
function selectedTemplate(id){return state.templates.find(t=>t.id===id)}
function navItem(page,label){return `<button class="nav-link ${currentPage()===page?'active':''}" data-nav="${PATH[page]}"><span class="nav-symbol">${icon(page)}</span><span>${label}</span></button>`}
function shell(content){
 const p=currentPage();
 document.body.classList.toggle('studio-mode',p==='editor');
 if(p==='editor'){
  const doc=state.current?.document;
  const names=doc?`${h(doc.couple.one)} &amp; ${h(doc.couple.two)}`:'Progetto matrimonio';
  app.innerHTML=`<div class="studio-shell"><header class="studio-topbar"><button class="studio-brand" data-nav="/" aria-label="Wedify, torna alla panoramica"><span class="studio-brand-mark">❦</span><strong>WEDIFY</strong><span class="studio-brand-rule"></span><em>Invitation Studio</em></button><div class="studio-persona" role="group" aria-label="Modalità dello studio"><button data-actor="couple-demo" class="${!isPro()?'selected':''}"><strong>Self-Service</strong><small>Per i futuri sposi</small></button><button data-actor="studio-demo" class="${isPro()?'selected':''}"><strong>Professionale</strong><small>Per designer e studi</small></button></div><div class="studio-top-actions"><span class="studio-sync">◈ <span id="save-status">Salvato</span></span><button class="studio-top-btn" data-replay>↻ <span>Riproduci</span></button><button class="studio-top-btn" data-guests-project="${state.current?.id||''}">♧ <span>Condividi</span></button><button class="studio-publish" data-publish>➤ Pubblica</button><span class="studio-avatar">${isPro()?'P':'S'}</span></div></header><div class="studio-layout"><aside class="studio-sidebar"><button class="studio-projects-back" data-nav="/">‹ &nbsp; Progetti</button><button class="studio-current-project" data-nav="/">${atelierThumb(state.current?.document?.design)}<span><strong>${names}</strong><small>● &nbsp;${state.current?.status==='published'?'Pubblicato':'In modifica'} · Invito interattivo</small></span><span>⌄</span></button><nav class="studio-nav-primary" aria-label="Navigazione dello studio"><button class="selected" data-nav="/editor?id=${state.current?.id||''}"><span>✎</span>Editor</button><button data-panel="sections"><span>▱</span>Pagine e flusso</button><button data-guests-project="${state.current?.id||''}"><span>♧</span>Ospiti e RSVP</button><button data-panel="management"><span>▥</span>Gestione progetto</button><button data-panel="branding"><span>♢</span>Brand Kit</button><button data-nav="/settings"><span>⚙</span>Impostazioni</button></nav><div class="studio-sidebar-separator"></div><div class="studio-section-label">TEMPLATE & ASSET</div><button class="studio-assets-head" data-nav="/templates"><span>▦</span> Collezioni di template <span>›</span></button><div class="studio-assets-head studio-assets-title"><span>⬡</span> Componenti <span>⌃</span></div><div class="studio-components">${[['envelope','Busta e apertura','✉'],['content','Invito principale','▤'],['sections','Countdown','◷'],['location','Location e galleria','▧'],['location','Mappa','⌖'],['schedule','Timeline','▦'],['rsvp','RSVP e sigillo','◉'],['content','Ringraziamenti','♡'],['music','Musica e QR','♫']].map(([id,label,g])=>`<button data-panel="${id}"><span>${g}</span>${label}</button>`).join('')}</div><button class="studio-assets-head" data-panel="location"><span>▱</span> Libreria elementi <span>›</span></button><div class="studio-sidebar-foot">${isPro()?'Studio professionale':'Self-Service'} · Wedify</div></aside><main class="studio-main">${content}</main></div></div>`;
  return;
 }
 app.innerHTML=`<div class="layout"><aside class="sidebar"><button class="brand" data-nav="/"><span class="brand-glyph">W</span><span><strong>WEDIFY</strong><small>INVITATION STUDIO</small></span></button><div class="sidebar-label">WORKSPACE</div><nav>${navItem('studio','Panoramica')}${navItem('templates','Collezioni')}${navItem('editor','Editor inviti')}${navItem('guests','Invitati e RSVP')}</nav><div class="sidebar-label second">ACCOUNT & BUSINESS</div><nav>${navItem('plans','Piani e licenze')}${navItem('settings','Impostazioni')}</nav><div class="side-bottom"><div class="plan-info"><span class="tiny-label">PIANO ATTIVO</span><strong>${h(isPro()?state.me?.entitlement?.plan||'—':'PER EVENTO').toUpperCase()}</strong><span> ${state.me?.entitlement?.whiteLabel?'· WHITE LABEL PLUS':''}</span><button data-nav="/plans" class="text-link">Gestisci piano ↗</button></div><div class="sidebar-credit">Progetto dimostrativo · V1</div></div></aside><div class="body-shell"><header class="topbar"><div class="breadcrumb">STUDIO <span> / </span> ${h(p==='studio'?'PANORAMICA':p.toUpperCase())}</div><div class="top-actions"><div class="server-status"><span class="status-dot"></span> ${state.server?.demo?'DEMO LOCALE':'AMBIENTE SERVER'}</div>${state.server?.demo?`<div class="account-toggle"><button data-actor="couple-demo" class="${!isPro()?'selected':''}">Sposi</button><button data-actor="studio-demo" class="${isPro()?'selected':''}">Professionisti</button></div>`:''}<div class="avatar">${isPro()?'P':'S'}</div></div></header><main class="content" id="content">${content}</main></div></div>`;
}
// Design Atelier di un template (stesso schema di templateDesign nel catalogo, lato studio).
function templatePreview(t){const base=atelierDefaults(t.atelier.theme);return{...base,wax:t.atelier.wax,palette:{...t.palette},art:{...base.art,...t.atelier.art},effects:{...base.effects,...t.atelier.effects}}}
function dashboard(){
 const p=state.projects,stats=state.me?.stats||{},welcome=isPro()?'Il tuo atelier digitale':'Il vostro grande giorno';
 shell(`<section class="page-head dashboard-head"><div><p class="kicker">BENVENUTO IN WEDIFY</p><h1>${welcome}<span class="gold-point">.</span></h1><p class="lead">Dall'apertura della busta all'ultimo ringraziamento. Ogni dettaglio racconta una storia.</p></div><button class="primary-button" data-nav="/templates">＋ Crea un nuovo invito</button></section><section class="stat-grid"><div class="metric"><span>PROGETTI TOTALI</span><strong>${stats.projects||0}</strong><small>I tuoi inviti</small></div><div class="metric"><span>INVITI ONLINE</span><strong>${stats.live||0}</strong><small>Pubblicati</small></div><div class="metric"><span>RSVP RICEVUTI</span><strong>${stats.responses||0}</strong><small>Risposte registrate</small></div><div class="metric"><span>OSPITI CONFERMATI</span><strong>${stats.confirmed||0}</strong><small>Adulti e bambini</small></div></section><div class="section-heading"><div><p class="kicker">I TUOI PROGETTI</p><h2>Inviti in lavorazione</h2></div><button class="simple-button" data-nav="/templates">Esplora collezioni ↗</button></div><div class="project-grid">${p.map(project=>`<article class="project-card"><div class="project-cover">${atelierThumb(project.document?.design)}</div><div class="project-details">${statusBadge(project)}<h3>${h(project.document.couple.one)} &amp; ${h(project.document.couple.two)}</h3><p>${h(selectedTemplate(project.document.templateId)?.collection||'Invito su misura')}</p><div class="project-buttons"><button data-open-project="${project.id}" class="outline-button">Apri editor</button><button data-guests-project="${project.id}" class="icon-button" title="RSVP e link">♧</button>${project.status==='published'?`<button data-open-link="/i/${h(project.slug)}" class="icon-button" title="Apri invito">↗</button>`:''}</div></div></article>`).join('')||'<div class="empty-state">Nessun progetto. Scegli una collezione per iniziare.</div>'}</div><section class="studio-banner"><div><p class="kicker">IL TUO STUDIO, SENZA LIMITI</p><h2>Carte materiche. Ceralacca viva.<br/>Emozioni digitali.</h2><p>10 collezioni, dettagli 3D e un editor che si adatta alla tua creatività.</p><button class="banner-link" data-nav="/templates">Scopri le collezioni →</button></div><div class="banner-ornament">W</div></section>`);
}
function templateGallery(){
 const filters=['Tutte',...new Set(state.templates.map(x=>x.collection))];
 const cards=state.templates.filter(t=>state.filter==='Tutte'||t.collection===state.filter);
 shell(`<div class="page-head"><div><p class="kicker">LA NOSTRA BIBLIOTECA</p><h1>Collezioni d'autore<span class="gold-point">.</span></h1><p class="lead">Ogni template è un punto di partenza: busta, carta, decori ed effetti si scambiano liberamente tra le varianti.</p></div></div><div class="filter-strip">${filters.map(x=>`<button data-filter="${escapeAttr(x)}" class="filter-pill ${state.filter===x?'active':''}">${h(x)}</button>`).join('')}</div><div class="template-grid">${cards.map(t=>{return `<article class="template-card">${atelierThumb(templatePreview(t))}<div class="template-details"><div class="template-row"><span class="kicker">${h(t.collection)}</span><span class="tier-label ${t.tier}">${h(TIER_LABEL[t.tier])}</span></div><h3>${h(t.name)}</h3><p>${h(t.description)}</p><button class="outline-button" data-new-template="${t.id}">Personalizza questo invito ↗</button></div></article>`}).join('')}</div>`);
}
const fields=(title,path,value,type='text',extras='')=>`<label class="prop-field"><span>${h(title)}</span>${type==='textarea'?`<textarea data-field="${escapeAttr(path)}" rows="3" ${extras}>${h(value)}</textarea>`:`<input data-field="${escapeAttr(path)}" type="${type}" value="${escapeAttr(value)}" ${extras}/>`}</label>`;
const checkbox=(title,path,value,note='')=>`<label class="prop-check"><span><strong>${h(title)}</strong>${note?`<small>${h(note)}</small>`:''}</span><input data-field="${escapeAttr(path)}" type="checkbox" ${value?'checked':''}/></label>`;
function sectionToggle(name,label){const a=state.current.document.sections.includes(name);return `<div class="section-control"><label><input type="checkbox" data-section="${name}" ${a?'checked':''}/> ${label}</label><div><button type="button" data-section-move="${name}:up" title="Sposta su">↑</button><button type="button" data-section-move="${name}:down" title="Sposta giù">↓</button></div></div>`}
function editorTabs(){return [
  ['content','Testi','✒'],
  ['location','Location','⌖'],['schedule','Programma','☷'],['album','Album e QR','▦'],['music','Musica','♫'],
  ['rsvp','RSVP','♧'],['branding','Marchio','◇'],['sections','Sezioni','▤'],['management','Gestione','⚙']
 ];}
const listSelect=(title,path,options)=>{const v=getByPath(state.current.document,path);return `<label class="prop-field"><span>${h(title)}</span><select data-field="${path}">${options.map(([id,label])=>`<option value="${id}" ${v===id?'selected':''}>${h(label)}</option>`).join('')}</select></label>`};
function atelierDefaults(themeId){const th=state.catalog.themes.find(x=>x.id===themeId)||state.catalog.themes[0];
 return{engine:'atelier',theme:th.id,wax:th.wax,palette:{...th.palette},art:{landscape:th.landscape,florals:th.florals,envelope:'classic',paper:'theme'},layout:{hero:'bottom',countdown:'above',location:'oval'},effects:{falling:'petals',traveler:true,grain:true,torn:true,paintReveal:true,travelerArt:'set',amount:'normal'}}}
function editorInspector(){const doc=state.current.document;
 switch(state.tab){
  case 'content':return `<h3>Il vostro invito</h3><p class="inspector-note">Ogni testo compare nella pagina interattiva.</p>${fields('Nome partner 1','couple.one',doc.couple.one)}${fields('Nome partner 2','couple.two',doc.couple.two)}${fields('Titolo del progetto','title',doc.title)}${fields('Data e ora','couple.dateLocal',doc.couple.dateLocal,'datetime-local')}${fields('Fuso orario','couple.timezone',doc.couple.timezone)}${fields('Testo introduttivo','couple.intro',doc.couple.intro,'textarea')}${fields('Testo finale','couple.closing',doc.couple.closing,'textarea')}${fields('Ringraziamenti','thankYou',doc.thankYou,'textarea')}`;
  case 'location':return `<h3>Luogo della cerimonia</h3>${fields('Nome location','venue.name',doc.venue.name)}${fields('Indirizzo','venue.address',doc.venue.address)}${fields('Descrizione','venue.description',doc.venue.description,'textarea')}${fields('Link Google Maps','venue.mapsUrl',doc.venue.mapsUrl,'url')}<label class="prop-field"><span>Fotografie (JPG, PNG, WEBP)</span><input type="file" data-upload="venue" accept="image/jpeg,image/png,image/webp"/></label><div class="upload-stack">${doc.venue.images.map((img,i)=>`<div class="upload-item"><img src="${h(safeLink(img))}" alt="Foto ${i+1}"/><button data-remove-image="${i}">×</button></div>`).join('')}</div>`;
  case 'schedule':return `<h3>Timeline matrimonio</h3><p class="inspector-note">Ogni momento appare progressivamente durante lo scorrimento.</p><div class="event-editor">${doc.schedule.map((x,i)=>`<div class="event-edit-card"><div class="event-edit-head"><strong>Momento ${i+1}</strong><button type="button" data-remove-event="${i}" title="Elimina">×</button></div>${fields('Orario',`schedule.${i}.time`,x.time,'time')}${fields('Titolo',`schedule.${i}.title`,x.title)}${fields('Descrizione',`schedule.${i}.detail`,x.detail)}</div>`).join('')}</div><button class="secondary-button full" data-add-event>＋ Aggiungi momento</button>`;
  case 'album':return `<h3>Album fotografico</h3><p class="inspector-note">Collega un album Google Foto condiviso e genera automaticamente il QR sulla pagina dell'invito.</p>${fields('Link album Google Foto','albumUrl',doc.albumUrl,'url')}<div class="help-panel">Il QR è scansionabile per collegamenti brevi (massimo 106 byte). La possibilità di caricare foto dipende dai permessi dell'album Google.</div>`;
  case 'music':return `<h3>Colonna sonora</h3><p class="inspector-note">Una sola musica in loop durante tutto l'invito. Parte al tocco del sigillo.</p>${fields('URL traccia audio','music.src',doc.music.src,'text')}<label class="prop-field"><span>Carica file audio (MP3, WAV, OGG)</span><input type="file" data-upload="music" accept="audio/mpeg,audio/wav,audio/ogg"/></label><div class="audio-range"><label>Volume · ${Math.round(doc.music.volume*100)}% <input type="range" data-field="music.volume" data-ratio="true" min="0" max="100" value="${Math.round(doc.music.volume*100)}"/></label></div>${fields('Inizio dal secondo','music.startAtSeconds',doc.music.startAtSeconds,'number','min="0" max="3600"')}${fields('Dissolvenza iniziale (ms)','music.fadeInMs',doc.music.fadeInMs,'number','min="0" max="10000"')}<p class="property-footnote">È inclusa una traccia dimostrativa originale. Per pubblicare musica commerciale è necessaria una licenza adeguata.</p>`;
  case 'rsvp':return `<h3>Risposte RSVP</h3>${checkbox('Attiva conferme','rsvp.enabled',doc.rsvp.enabled)}${checkbox('Link generale','rsvp.general',doc.rsvp.general,'Tutti possono confermare inserendo il nome')}${checkbox('Link personale','rsvp.personal',doc.rsvp.personal,'Un token per invitato o famiglia')}${fields('Scadenza RSVP','rsvp.deadline',doc.rsvp.deadline,'date')}${fields('Massimo ospiti per link generale','rsvp.maxGeneralGuests',doc.rsvp.maxGeneralGuests,'number','min="1" max="30"')}<div class="help-panel">I link personali sono gestiti nella sezione Invitati, senza invii WhatsApp o email automatici.</div>`;
  case 'branding':return `<h3>Identità e White Label</h3>${checkbox('White Label Plus','branding.whiteLabel',doc.branding.whiteLabel,'Richiede un add-on per evento oppure un add-on account')}${fields('Nome agenzia','branding.brandName',doc.branding.brandName)}${fields('Logo (URL immagine)','branding.logoUrl',doc.branding.logoUrl,'url')}<label class="prop-field"><span>Carica logo</span><input type="file" data-upload="logo" accept="image/jpeg,image/png,image/webp"/></label>${fields('Dominio personalizzato','branding.customDomain',doc.branding.customDomain)}<div class="help-panel">Il DNS e la verifica HTTPS saranno attivati dopo il collegamento del provider domini. Il campo non pubblica automaticamente un dominio.</div>`;
  case 'management':return `<h3>Gestione dell'invito</h3><p class="inspector-note">Licenze, pubblicazione, White Label e durata.</p><div class="manage-info"><p><strong>Stato:</strong> ${doc.title}</p><p><strong>Licenza:</strong> ${h(isPro()?state.me.entitlement.plan:state.current.privateLicense?.plan||'Non attiva')}</p><p><strong>Scadenza:</strong> ${h(state.current.expiresAt?.slice(0,10)||'Alla pubblicazione')}</p><p><strong>Estensioni:</strong> ${state.current.extraMonths||0} mesi</p></div><button class="secondary-button full" data-manage-extend="6">＋ Estendi di 6 mesi (DEMO)</button><button class="secondary-button full" data-manage-extend="12">＋ Estendi di 12 mesi (DEMO)</button><button class="outline-button full" data-manage-label> ${state.current.whiteLabelEvent?'Disattiva':'Attiva'} White Label evento (DEMO)</button><button class="outline-button full" data-manage-duplicate>Duplica progetto</button><button class="outline-button full danger" data-manage-delete>Elimina progetto</button><div class="help-panel">L'acquisto reale degli add-on e delle estensioni richiederà un checkout con webhook verificato.</div>`;
  case 'sections':return `<h3>Composizione scorrevole</h3><p class="inspector-note">Attiva, disattiva o riordina le sezioni. La busta è sempre la prima scena.</p>${[['hero','Copertina'],['countdown','Countdown'],['location','Location e galleria'],['map','Mappa'],['schedule','Timeline'],['photoAlbum','QR album foto'],['rsvp','RSVP'],['thankYou','Ringraziamenti']].map(([key,label])=>sectionToggle(key,label)).join('')}`;
  default:return'';
 }
}
function studioCollections(doc){
 const ids=state.templates.map(t=>t.id);
 return `<section class="studio-collections" aria-label="Collezioni di template"><div class="studio-collection-heading"><strong>Collezioni di template</strong><button data-nav="/templates" aria-label="Apri tutte le collezioni">Mostra tutte ↗</button></div><div class="studio-collection-list"><button class="studio-collection-chevron" data-collection-scroll="prev" aria-label="Scorri verso sinistra">‹</button><div class="studio-collection-track" id="studio-collection-track">${ids.map(id=>{const t=selectedTemplate(id);return `<button class="studio-collection-card ${doc.templateId===id?'selected':''}" data-select-template="${id}" title="${h(t.name)}" aria-label="Seleziona ${h(t.name)}" aria-pressed="${doc.templateId===id}">${atelierThumb(templatePreview(t),{label:t.name})}</button>`}).join('')}</div><button class="studio-collection-chevron" data-collection-scroll="next" aria-label="Scorri verso destra">›</button></div></section>`;
}
function studioAccordion(label,description,detail,icon='◉'){
 return `<button class="studio-accordion" data-panel="${detail}"><span>${icon} &nbsp; <strong>${label}</strong></span><span><small>${h(description)}</small> ›</span></button>`;
}
// Livello concesso al progetto: abbonamento professionista oppure licenza privata dell'evento.
function projectPlanTier(){return planTier(isPro()?state.me?.entitlement?.plan:state.current?.privateLicense?.plan)}
const tierBadge=(field,id)=>{const t=OPTION_TIERS[field]?.[id]||'essential';return tierRank(t)>tierRank(projectPlanTier())?`<i class="tier-badge">${TIER_LABEL[t]}</i>`:''};
function realTile(path,id,label,inner,badge=''){const active=getByPath(state.current.document,path)===id;
 return `<button class="real-tile ${active?'active':''}" data-choose="${escapeAttr(path)}" data-value="${escapeAttr(id)}" aria-pressed="${active}"><span class="real-art">${inner}</span><small>${h(label)}</small>${badge}</button>`}
function tierSummary(doc){const r=requiredTier(doc.design);if(tierRank(r.tier)<=tierRank(projectPlanTier()))return'';
 return `<div class="tier-summary" role="status">Questo invito richiede <strong>${TIER_LABEL[r.tier]}</strong> per: ${r.items.filter(i=>tierRank(i.tier)>tierRank(projectPlanTier())).map(i=>h(OPTION_LABELS[i.field][i.id])).join(', ')}.
  <button data-replace-included>Sostituisci con alternative incluse</button></div>`}
function studioStylePane(doc){const d=doc.design,th=d.theme||'avorio-bordeaux',A='/assets/atelier';
 const group=(title,body,cls='')=>`<div class="studio-group"><div class="studio-field-caption">${title}</div><div class="real-tiles ${cls}">${body}</div></div>`;
 return `<div class="studio-pane">
  ${group('Busta',Object.keys(OPTION_TIERS.envelope).map(id=>realTile('design.art.envelope',id,OPTION_LABELS.envelope[id],atelierThumb({...d,art:{...d.art,envelope:id}}),tierBadge('envelope',id))).join(''))}
  ${group('Carta',Object.keys(OPTION_TIERS.paper).map(id=>realTile('design.art.paper',id,OPTION_LABELS.paper[id].replace(/^Carta /,''),`<span class="swatch" style="background-image:url(${id==='theme'?`${A}/${th}/paper.webp`:`${A}/papers/${id}.webp`})"></span>`,tierBadge('paper',id))).join(''),'small')}
  <div class="studio-group"><div class="studio-field-caption">Stile e colori</div><div class="atelier-themes">${state.catalog.themes.map(t=>`<button data-choose="design.theme" data-value="${t.id}" class="${th===t.id?'active':''}" aria-pressed="${th===t.id}" style="--a:${t.palette.paper};--b:${t.palette.accentSoft};--c:${t.palette.accent}"><span></span>${h(t.label)}</button>`).join('')}</div></div>
  ${group('Ceralacca',state.catalog.waxes.map(w=>realTile('design.wax',w.id,w.label,`<img src="${waxSealAsset(w.id)}" alt="" loading="lazy">`)).join(''),'small')}
  ${fields('Monogramma del sigillo','design.monogram',d.monogram)}
  ${group('Fiori e decori',state.catalog.florals.map(f=>realTile('design.art.florals',f.id,f.label,`<img src="${A}/florals/${f.id}/corner-tl.webp" alt="" loading="lazy">`,tierBadge('florals',f.id))).join(''))}
  ${group('Paesaggio',state.catalog.landscapes.map(l=>realTile('design.art.landscape',l.id,l.label,`<img src="${A}/${th}/vista-${l.id}.webp" alt="" loading="lazy">`)).join(''))}
  <div class="studio-field-caption">Posizione delle illustrazioni</div>
  ${listSelect('Prima pagina','design.layout.hero',[['bottom','Paesaggio in basso'],['top','Paesaggio in alto'],['none','Solo fiori agli angoli']])}
  ${listSelect('Conto alla rovescia','design.layout.countdown',[['above','Illustrazione sopra i numeri'],['below','Illustrazione sotto i numeri'],['none','Senza illustrazione']])}
  ${listSelect('Location','design.layout.location',[['oval','Ovale sfumato'],['wide','Panoramica'],['none','Senza immagine']])}</div>`}
function studioEffectsPane(doc){const e=doc.design.effects||{};
 return `<div class="studio-group"><div class="studio-field-caption">Effetti allo scorrimento</div>
  ${listSelect('Cosa cade allo scorrimento','design.effects.falling',[['petals','Petali e foglie'],['leaves','Foglie del set di decori'],['green','Foglie verdi'],['gold',"Foglie d'oro"],['peony','Peonie e rose'],['edelweiss','Stella alpina e pino'],['pearls','Perle e ginkgo'],['none','Nessuno']])}
  ${listSelect('Quantità','design.effects.amount',[['normal','Normale'],['light','Leggera'],['rich','Abbondante']])}
  ${checkbox('Elemento lungo il programma','design.effects.traveler',e.traveler,'Scende seguendo lo scorrimento')}
  ${listSelect('Quale elemento','design.effects.travelerArt',[['set','Quello del set di decori'],['rosebud','Bocciolo di rosa'],['peonybud','Bocciolo di peonia'],['rose','Rosa'],['wildrose','Rosa canina'],['edelweiss','Stella alpina'],['pearlflower','Fiore di perle'],['goldleaf',"Foglia d'oro"],['ginkgo','Ginkgo'],['jasmine','Gelsomino'],['leaf','Foglia'],['none','Nessuno']])}
  ${checkbox('Grana pellicola','design.effects.grain',e.grain)}${checkbox('Fogli con bordi strappati','design.effects.torn',e.torn)}
  ${checkbox('Illustrazioni che si dipingono','design.effects.paintReveal',e.paintReveal,'Compaiono come colore che si spande')}</div>`}
function studioInspector(){
 const doc=state.current.document;
 const mode=state.inspectorMode;
 const tabs=[['style','Stile','♢'],['content','Contenuto','◷'],['interaction','Interazione','♧'],['advanced','Avanzate','⚙']];
 let body='';
 if(state.studioDetail){body=`<div class="studio-detail"><button data-close-detail class="studio-back-detail">← Tutte le impostazioni</button>${editorInspector()}</div>`;}
 else if(mode==='style'){
  body=studioStylePane(doc);
 }else if(mode==='content'){
  body=`<div class="studio-group"><p class="studio-info">Personalizza testi e informazioni dell'invito.</p></div><div class="studio-detail">${editorInspector()}</div>`;
 }else if(mode==='interaction'){
  body=`${studioEffectsPane(doc)}<div class="studio-section-options">${studioAccordion('Musica di sottofondo','Una traccia continua','music','♫')}${studioAccordion('RSVP interattivo','Link generali e personali','rsvp','◉')}${studioAccordion('Countdown','Data del matrimonio','sections','◷')}${studioAccordion('Timeline','Programma della giornata','schedule','▤')}${studioAccordion('Album e QR','Condivisione foto','album','▦')}</div>`;
 }else{
  body=`<div class="studio-section-options">${studioAccordion('Marchio e White Label','Opzione aggiuntiva','branding','♢')}${studioAccordion('Gestione progetto','Duplica, licenze, scadenza','management','⚙')}${studioAccordion('Sezioni pubblicate','Attiva e riordina','sections','▤')}</div>`;
 }
 return `<aside class="studio-properties">${state.convertNotice?'<div class="convert-notice" role="status">Questo invito è online con la grafica precedente: gli invitati continuano a vederla finché non ripubblichi. Ripubblicando, passerà allo stile illustrato.</div>':''}${tierSummary(doc)}<div class="studio-properties-tabs">${tabs.map(([id,label,art])=>`<button data-inspector-mode="${id}" class="${mode===id&&!state.studioDetail?'active':''}"><span>${art}</span>${label}</button>`).join('')}</div><div class="studio-properties-body">${body}</div></aside>`;
}
function editorPage(){
 const p=state.current;
 if(!p){shell('<div class="empty-state">Apri un progetto dalla dashboard o scegli un template.</div>');return;}
 const doc=p.document;
 shell(`<div class="studio-workspace">${studioCollections(doc)}<div class="studio-core"><section class="studio-canvas"><div class="studio-canvas-toolbar"><div class="studio-device-controls"><button data-device="phone" class="${state.deviceMode==='phone'?'active':''}" title="Schermo smartphone">▯</button><button data-device="tablet" class="${state.deviceMode==='tablet'?'active':''}" title="Schermo tablet">▣</button><button data-device="desktop" class="${state.deviceMode==='desktop'?'active':''}" title="Schermo desktop">▱</button></div><div class="studio-toolbar-actions"><button data-panel="sections">♧ &nbsp; Flusso scene</button><select id="studio-device-select" aria-label="Dispositivo simulato"><option>iPhone · 393 × 852</option><option>Android · 412 × 915</option></select><button data-replay>↻ &nbsp; Riproduci dalla busta</button></div></div><div class="studio-preview-stage" data-device="${state.deviceMode}"><div class="studio-stage-petals">✿</div><div class="studio-live-wrap"><div class="studio-live-phone"><iframe id="invite-preview" src="/preview" title="Invito come lo vedranno gli invitati"></iframe></div></div></div></section>${studioInspector()}</div><div class="studio-bottom-status"><div>● &nbsp; ${p.status==='published'?'Invito pubblicato':'Bozza'} · Tutte le modifiche vengono salvate automaticamente</div><div><button data-undo>Annulla ↶</button><button data-redo>Ripristina ↷</button><button data-save>Salva</button><button data-guests-project="${p.id}">Ospiti e link ↗</button></div></div></div>`);
 const iframe=document.getElementById('invite-preview');if(iframe)iframe.addEventListener('load',()=>sendPreview());
}

function sendPreview(){const frame=document.getElementById('invite-preview');try{frame?.contentWindow?.postMessage({type:'VELORA_PREVIEW',document:state.current?.document},location.origin)}catch{}}
async function guestsPage(){
 const id=query().get('id')||state.projects[0]?.id,p=state.projects.find(x=>x.id===id);if(!p){shell('<div class="empty-state">Nessun progetto disponibile.</div>');return}
 let links=[],rsvps=[];
 try{[{links},{responses:rsvps}]=await Promise.all([api(`/api/projects/${p.id}/guest-links`),api(`/api/projects/${p.id}/rsvp`)])}catch(e){toast(e.message,'error')}
 const url=`${location.origin}/i/${p.slug}`;
 shell(`<div class="page-head"><div><p class="kicker">OSPITI & PARTECIPAZIONI</p><h1>Gestione RSVP<span class="gold-point">.</span></h1><p class="lead">${h(p.document.couple.one)} & ${h(p.document.couple.two)} · ${statusBadge(p)}</p></div><button class="outline-button" data-open-project="${p.id}">← Torna all'editor</button></div><div class="guests-toolbar"><label>Progetto<select id="guest-project-select">${state.projects.map(x=>`<option value="${x.id}" ${x.id===id?'selected':''}>${h(x.document.couple.one)} & ${h(x.document.couple.two)}</option>`).join('')}</select></label><button class="outline-button" data-csv="${p.id}">↓ Esporta RSVP CSV</button></div><div class="guest-columns"><div class="white-card"><div class="card-heading"><p class="kicker">LINK GENERALE</p><h2>Un invito, tutti gli ospiti</h2></div><p class="muted">Copia e condividi manualmente questo collegamento. Non inviamo messaggi automaticamente.</p><div class="copy-box"><input readonly value="${escapeAttr(url)}"/><button class="simple-button" data-copy="${escapeAttr(url)}">Copia</button></div><p class="mini-muted">Il link funzionerà pubblicamente dopo la pubblicazione dell'invito.</p></div><div class="white-card"><div class="card-heading"><p class="kicker">LINK PERSONALIZZATI</p><h2>Una busta per ogni famiglia</h2></div><form id="new-guest-link" data-project="${p.id}" class="guest-link-form"><label>Nome invitato / famiglia<input name="label" required maxlength="120" placeholder="Famiglia Rossi"/></label><label>Ospiti massimi<input name="maxGuests" type="number" min="1" max="30" value="2"/></label><button type="submit" class="primary-button">＋ Genera link</button></form>${state.lastLink?`<div class="generated-link"><p>Nuovo link (copialo ora: per sicurezza non viene salvato in chiaro)</p><div class="copy-box"><input value="${escapeAttr(state.lastLink)}" readonly/><button data-copy="${escapeAttr(state.lastLink)}">Copia</button></div></div>`:''}<div class="guest-link-list">${links.map(x=>`<div><span>${h(x.label)} <small>max ${x.maxGuests}</small></span><button data-revoke-link="${p.id}:${x.id}" title="Revoca">Revoca</button></div>`).join('')||'<p class="mini-muted">Nessun link personale creato.</p>'}</div></div></div><div class="white-card responses-card"><div class="card-heading"><p class="kicker">RISPOSTE</p><h2>Partecipazioni ricevute <span class="count-bubble">${rsvps.length}</span></h2></div><div class="table-scroll"><table class="responses-table"><thead><tr><th>Ospite</th><th>Presenza</th><th>Adulti</th><th>Bambini</th><th>Note alimentari</th><th>Aggiornamento</th></tr></thead><tbody>${rsvps.map(r=>`<tr><td><strong>${h(r.name)}</strong><br/><small>${h(r.email||'')}</small></td><td><span class="status-pill ${r.attending?'published':'draft'}">${r.attending?'Confermato':'Assente'}</span></td><td>${r.adults}</td><td>${r.children}</td><td>${h(r.dietary||'—')}</td><td>${h(r.updatedAt?.slice(0,10))}</td></tr>`).join('')||'<tr><td colspan="6">Nessuna risposta ancora ricevuta.</td></tr>'}</tbody></table></div></div>`);
}
function plansPage(){
 const pro=isPro(),eventId=query().get('project')||state.projects[0]?.id,event=state.projects.find(p=>p.id===eventId),active=pro?state.me.entitlement:{plan:event?.privateLicense?.plan||'none',whiteLabel:false};
 const plans=pro?[['studio','Studio','Per wedding planner e piccole agenzie'],['agency','Agency','Per sale ricevimenti e agenzie strutturate']]:[['essential','Essential','Personalizzazione completa delle opzioni essenziali'],['premium','Premium','Collezioni e animazioni avanzate'],['luxury','Luxury','Tutti i materiali e le esperienze esclusive']];
 const selector=pro?'':`<div class="event-license-selector"><label>Seleziona il matrimonio<select id="license-project-select">${state.projects.map(x=>`<option value="${x.id}" ${x.id===eventId?'selected':''}>${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}</option>`).join('')}</select></label><p>Ogni matrimonio acquista la propria licenza. Un altro evento non eredita automaticamente il pagamento.</p></div>`;
 shell(`<div class="page-head"><div><p class="kicker">PAGAMENTI & LICENZE</p><h1>${pro?'Abbonamenti professionali':'Un invito, un acquisto'}<span class="gold-point">.</span></h1><p class="lead">${pro?'Abbonamento mensile o annuale con progetti multi-cliente.':'Pagamento singolo per evento, senza rinnovi automatici.'} I prezzi definitivi saranno impostati prima del lancio.</p></div></div>${selector}<div class="pricing-grid">${plans.map(([id,name,description])=>`<div class="price-card ${id===active.plan?'is-current':''}"><div class="price-tier">${id===active.plan?'PIANO ATTIVO':'WEDIFY · '+id.toUpperCase()}</div><h2>${name}</h2><p>${description}</p><div class="price-placeholder">Prezzo da definire</div><ul><li>Editor parametrico completo</li><li>${id==='luxury'||id==='agency'?'Tutte le collezioni':id==='premium'||id==='studio'?'Collezioni premium incluse':'Collezioni essenziali'}</li><li>${pro?'Dashboard multi-matrimonio':'Durata inclusa: '+({essential:6,premium:12,luxury:24}[id]||12)+' mesi dopo il matrimonio'}</li><li>Anteprima di tutti gli elementi premium</li></ul><button class="${id===active.plan?'outline-button':'primary-button'} full" ${id===active.plan||!state.server?.demo?'disabled':''} ${pro?`data-demo-plan="${id}"`:`data-demo-eventplan="${id}" data-project-id="${eventId||''}"`}>${id===active.plan?'Selezionato':state.server?.demo?'Simula attivazione · DEMO':'Pagamenti non ancora attivi'}</button></div>`).join('')}</div><div class="white-label-banner"><div><p class="kicker">ADD-ON PROFESSIONALE</p><h2>White Label <em>Plus</em></h2><p>Rimuovi il marchio Wedify dagli inviti e utilizza la tua identità. Disponibile per singolo matrimonio oppure per tutto l'account professionale.</p><div class="white-label-actions">${pro&&state.server?.demo?`<button data-demo-label class="outline-button">${active.whiteLabel?'Disattiva':'Attiva'} White Label account · DEMO</button>`:'<span class="mini-muted">La licenza White Label per singolo matrimonio si gestisce nella scheda Gestione dell’editor.</span>'}</div></div><div class="white-label-monogram">W<span>+</span></div></div><div class="help-panel wide">${state.server?.demo?'Questi pulsanti simulano le licenze solo nell\x27ambiente locale. Non riscuotono denaro e non sostituiscono un checkout reale. I webhook di pagamento andranno verificati server-side.':'Pagamenti non ancora attivi: gli acquisti saranno disponibili dopo il collegamento del checkout.'}</div>`);
}
function settingsPage(){
 const s=state.server;
 shell(`<div class="page-head"><div><p class="kicker">CONFIGURAZIONE PIATTAFORMA</p><h1>Impostazioni<span class="gold-point">.</span></h1><p class="lead">Panoramica delle integrazioni. Configurale in Claude Code dopo aver collegato gli account.</p></div></div><div class="settings-grid">${[['Autenticazione','auth','Login, organizzazioni e permessi'],['Pagamenti','payments','Checkout, abbonamenti, estensioni e White Label'],['Archiviazione','storage','Texture, immagini e musica'],['Dominio personalizzato','customDomain','DNS verificato, SSL e White Label']].map(([name,key,description])=>`<div class="white-card integration-card"><div class="integration-icon">◇</div><h3>${name}</h3><p>${description}</p><span class="status-pill ${s?.[key]?'published':'draft'}">${s?.[key]?'Provider rilevato':'Da configurare'}</span></div>`).join('')}</div><div class="white-card settings-doc"><h2>Note per Claude Code</h2><p>Aprire il progetto ed eseguire i test prima di collegare i servizi. Le istruzioni sono in <code>CLAUDE.md</code>, <code>README.md</code> e <code>docs/INTEGRATIONS.md</code>. Il progetto non contiene credenziali.</p><p><strong>Importante:</strong> la demo è isolata su localhost e non ha autenticazione reale. Non esporla pubblicamente prima dell'integrazione dei servizi.</p></div>${s?.demo?'':'<div class="white-card settings-doc"><h2>Account</h2><button class="outline-button" data-logout>Esci dall’account</button></div>'}`);
}
// Sign-in uses only existing studio styles (brand, white-card, prop-field, primary-button).
function authPage(mode='login',notice=''){
 document.body.classList.remove('studio-mode');
 const titles={login:'Accedi',signup:'Crea il tuo account',recover:'Recupera la password',reset:'Nuova password'};
 const email=mode==='reset'?'':`<label class="prop-field"><span>Email</span><input name="email" type="email" autocomplete="email" required maxlength="160"/></label>`;
 const password=mode==='recover'?'':`<label class="prop-field"><span>Password</span><input name="password" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" required minlength="${mode==='login'?1:10}" maxlength="72"/></label>`;
 const kind=mode==='signup'?`<label class="prop-field"><span>Tipo di account</span><select name="accountKind"><option value="private">Sposi · acquisto per singolo matrimonio</option><option value="pro">Professionista · abbonamento</option></select></label>`:'';
 const links={login:`<button type="button" class="simple-button" data-auth-mode="signup">Crea un account</button><button type="button" class="simple-button" data-auth-mode="recover">Password dimenticata?</button>`,signup:`<button type="button" class="simple-button" data-auth-mode="login">Hai già un account? Accedi</button>`,recover:`<button type="button" class="simple-button" data-auth-mode="login">Torna all’accesso</button>`,reset:''}[mode];
 app.innerHTML=`<main class="content" style="max-width:520px"><button class="brand" type="button" data-auth-mode="login"><span class="brand-glyph">W</span><span><strong>WEDIFY</strong><small>INVITATION STUDIO</small></span></button><div class="white-card"><div class="card-heading"><p class="kicker">ACCOUNT</p><h2>${titles[mode]}</h2></div>${notice?`<p class="muted" role="status">${h(notice)}</p>`:''}<form data-auth="${mode}">${email}${password}${kind}<button type="submit" class="primary-button full">${titles[mode]}</button></form><div class="project-buttons">${links}</div></div></main>`;
}
async function submitAuth(form){
 const mode=form.dataset.auth,data=Object.fromEntries(new FormData(form));
 const path={login:'/api/auth/login',signup:'/api/auth/signup',recover:'/api/auth/recover',reset:'/api/auth/password'}[mode];
 const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{
  const out=await api(path,{method:'POST',body:data});
  if(mode==='login'||mode==='reset'){if(mode==='reset')toast('Password aggiornata');await route();return}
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
async function logout(){await flushSave().catch(()=>{});await api('/api/auth/logout',{method:'POST',body:{}}).catch(()=>{});state.current=null;state.projects=[];authPage('login','Sei uscito dall’account.');}
async function loadBase(){
 const [catalog,server,me,projects]=await Promise.all([api('/api/catalog'),api('/api/status'),api('/api/me'),api('/api/projects')]);
 state.catalog=catalog.catalog;state.templates=catalog.templates;state.server=server;state.me=me;state.projects=projects.projects;
}
async function route(){
 try{
  if(await consumeAuthLink())return;
  await loadBase();const page=currentPage();state.activePage=page;
  if(page==='studio')dashboard();else if(page==='templates')templateGallery();else if(page==='plans')plansPage();else if(page==='settings')settingsPage();else if(page==='guests')await guestsPage();
  else if(page==='editor'){
   const id=query().get('id')||state.current?.id||state.projects[0]?.id;
   if(id)state.current=await api(`/api/projects/${id}`);else state.current=null;
   state.undo=[];state.redo=[];state.dirty=false;state.convertNotice=false;editorPage();
   if(state.current?.converted){delete state.current.converted;state.convertNotice=state.current.status==='published';markModified();toast('Invito aggiornato allo stile illustrato');if(state.convertNotice)editorPage()}   // bozza vecchia: salva la conversione
  }
 }catch(e){if(e.auth)return authPage('login');app.innerHTML=`<div class="fatal-error"><h1>Impossibile caricare lo studio</h1><p>${h(e.message)}</p><button onclick="location.reload()">Riprova</button></div>`}
}
function markModified(){state.dirty=true;const status=document.getElementById('save-status');if(status)status.textContent='Modifiche in corso…';clearTimeout(state.saveTimer);state.saveTimer=setTimeout(()=>saveCurrent(),1050);sendPreview()}
function updateDocField(path,value){if(!state.current)return;const old=getByPath(state.current.document,path);if(old===value)return;
 state.undo.push(structuredClone(state.current.document));if(state.undo.length>40)state.undo.shift();state.redo=[];
 setByPath(state.current.document,path,value);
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
 state.saving=true;const doc=structuredClone(state.current.document),revision=state.current.revision;state.dirty=false;
 const el=document.getElementById('save-status');if(el)el.textContent='Salvataggio…';
 try{const p=await api(`/api/projects/${state.current.id}`,{method:'PUT',body:{document:doc,revision}});
  state.current.revision=p.revision;state.current.updatedAt=p.updatedAt;
  const index=state.projects.findIndex(x=>x.id===p.id);if(index>=0)state.projects[index]=p;
  if(el)el.textContent=state.dirty?'Modifiche in attesa…':'Salvato ✓';
 }catch(e){state.dirty=true;if(el)el.textContent='Errore di salvataggio';toast(e.message,'error')}
 finally{state.saving=false;if(state.dirty)clearTimeout(state.saveTimer),state.saveTimer=setTimeout(saveCurrent,700)}
}
async function flushSave(){clearTimeout(state.saveTimer);if(state.saving){await new Promise(r=>setTimeout(r,200));return flushSave()}if(state.dirty)await saveCurrent();if(state.dirty)throw new Error('Modifiche non salvate')}
async function publishCurrent(){await flushSave();const p=await api(`/api/projects/${state.current.id}/publish`,{method:'POST'});state.current=p;const at=state.projects.findIndex(x=>x.id===p.id);if(at>=0)state.projects[at]=p;toast('Invito pubblicato. Il link è attivo!');editorPage();}
async function changeActor(actor){if(!['couple-demo','studio-demo'].includes(actor))return;if(!state.server?.demo){toast('Il tipo di account (sposi o professionista) si sceglie alla registrazione');return}clearTimeout(state.saveTimer);await flushSave().catch(()=>{});state.actor=actor;state.lastLink='';state.current=null;state.undo=[];localStorage.setItem('velora_actor',actor);navigate('/')}
function changeActiveSection(name,enabled){const arr=state.current.document.sections;state.undo.push(structuredClone(state.current.document));state.redo=[];if(enabled&&!arr.includes(name))arr.push(name);if(!enabled){const i=arr.indexOf(name);if(i>=0)arr.splice(i,1)}markModified();editorPage();}
function reorderSection(name,direction){const arr=state.current.document.sections,i=arr.indexOf(name),to=i+(direction==='up'?-1:1);if(i<0||to<0||to>=arr.length)return;state.undo.push(structuredClone(state.current.document));[arr[i],arr[to]]=[arr[to],arr[i]];markModified();editorPage()}
async function copyToClipboard(v){try{await navigator.clipboard.writeText(v);toast('Link copiato')}catch{const txt=document.createElement('textarea');txt.value=v;document.body.append(txt);txt.select();document.execCommand('copy');txt.remove();toast('Link copiato')}}
async function uploadFile(input){const file=input.files?.[0];if(!file)return;const kind=input.dataset.upload==='music'?'audio':'image';
 if(file.size>(kind==='audio'?12:8)*1024*1024)return toast('File troppo grande','error');
 try{const uploaded=await api(`/api/uploads?kind=${kind}`,{method:'POST',body:await file.arrayBuffer(),raw:true});
  const target=input.dataset.upload;if(target==='music')updateDocField('music.src',uploaded.url);else if(target==='logo')updateDocField('branding.logoUrl',uploaded.url);else{
   state.undo.push(structuredClone(state.current.document));state.current.document.venue.images.push(uploaded.url);markModified();
  }
  editorPage();toast('File aggiunto al progetto');
 }catch(e){toast(e.message,'error')}
}
async function handleAction(el){
 if(el.dataset.nav){await flushSave().catch(()=>{});navigate(el.dataset.nav);return}
 if(el.dataset.actor){await changeActor(el.dataset.actor);return}
 if(el.dataset.filter){state.filter=el.dataset.filter;templateGallery();return}
 if(el.dataset.newTemplate){try{const created=await api('/api/projects',{method:'POST',body:{templateId:el.dataset.newTemplate}});state.current=created;state.tab='content';state.undo=[];navigate(`/editor?id=${created.id}`)}catch(e){toast(e.message,'error')}return}
 if(el.dataset.openProject){await flushSave().catch(()=>{});state.tab='content';navigate(`/editor?id=${el.dataset.openProject}`);return}
 if(el.dataset.guestsProject){await flushSave().catch(()=>{});state.lastLink='';navigate(`/guests?id=${el.dataset.guestsProject}`);return}
 if(el.dataset.openLink){window.open(el.dataset.openLink,'_blank','noopener,noreferrer');return}
 if(el.dataset.tab){state.tab=el.dataset.tab;editorPage();return}
 if(el.dataset.panel==='envelope'){state.inspectorMode='style';state.studioDetail=null;editorPage();return}   // le buste vere stanno nella scheda Stile
 if(el.dataset.panel){state.tab=el.dataset.panel;state.studioDetail=el.dataset.panel;editorPage();return}
 if(el.dataset.replaceIncluded!==undefined){state.undo.push(structuredClone(state.current.document));state.redo=[];state.current.document.design=includedAlternatives(state.current.document.design,projectPlanTier());markModified();editorPage();toast('Elementi sostituiti con alternative incluse nel piano');return}
 if(el.dataset.closeDetail!==undefined){state.studioDetail=null;editorPage();return}
 if(el.dataset.inspectorMode){state.inspectorMode=el.dataset.inspectorMode;state.studioDetail=null;state.tab=el.dataset.inspectorMode==='content'?'content':'style';editorPage();return}
 if(el.dataset.device){state.deviceMode=el.dataset.device;editorPage();return}
 if(el.dataset.collectionScroll){const track=document.getElementById('studio-collection-track');track?.scrollBy({left:el.dataset.collectionScroll==='next'?310:-310,behavior:'smooth'});return}
 if(el.dataset.choose){updateDocField(el.dataset.choose,el.dataset.value);editorPage();return}
 if(el.dataset.selectTemplate){const t=selectedTemplate(el.dataset.selectTemplate);if(!t)return;state.undo.push(structuredClone(state.current.document));state.redo=[];const d=state.current.document;d.templateId=t.id;d.templateVersion=1;d.design={...d.design,...templatePreview(t),monogram:d.design.monogram};markModified();editorPage();return}
 
 if(el.dataset.replay!==undefined){const iframe=document.getElementById('invite-preview');if(iframe){iframe.src='/preview?replay=1';toast('Anteprima riavviata')}return}
 if(el.dataset.save!==undefined){try{await flushSave();toast('Modifiche salvate')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.publish!==undefined){try{await publishCurrent()}catch(e){toast(e.message,'error')}return}
 if(el.dataset.copy){copyToClipboard(el.dataset.copy);return}
 if(el.dataset.sectionMove){const [section,direction]=el.dataset.sectionMove.split(':');reorderSection(section,direction);return}
 if(el.dataset.addEvent!==undefined){state.undo.push(structuredClone(state.current.document));state.current.document.schedule.push({time:'12:00',title:'Nuovo momento',detail:'Aggiungi una descrizione'});markModified();editorPage();return}
 if(el.dataset.removeEvent!==undefined){state.undo.push(structuredClone(state.current.document));state.current.document.schedule.splice(Number(el.dataset.removeEvent),1);markModified();editorPage();return}
 if(el.dataset.removeImage!==undefined){state.undo.push(structuredClone(state.current.document));state.current.document.venue.images.splice(Number(el.dataset.removeImage),1);markModified();editorPage();return}
 if(el.dataset.undo!==undefined){if(state.undo.length){state.redo.push(structuredClone(state.current.document));state.current.document=state.undo.pop();markModified();editorPage()}return}
 if(el.dataset.redo!==undefined){if(state.redo.length){state.undo.push(structuredClone(state.current.document));state.current.document=state.redo.pop();markModified();editorPage()}return}
 if(el.dataset.csv){try{const csv=await api(`/api/projects/${el.dataset.csv}/rsvp.csv`);const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rsvp-ospiti.csv';a.click();URL.revokeObjectURL(url)}catch(e){toast(e.message,'error')}return}
 if(el.dataset.revokeLink){const [id,linkId]=el.dataset.revokeLink.split(':');if(!confirm('Revocare questo link? Non sarà più utilizzabile.'))return;try{await api(`/api/projects/${id}/guest-links/${linkId}`,{method:'DELETE'});await guestsPage();toast('Link revocato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoEventplan){try{await api(`/api/projects/${el.dataset.projectId}/activate-demo`,{method:'POST',body:{plan:el.dataset.demoEventplan}});await route();toast('Licenza per questo matrimonio simulata: nessun pagamento effettuato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageExtend){if(!confirm(`Simulare l'estensione di ${el.dataset.manageExtend} mesi senza pagamento?`))return;try{state.current=await api(`/api/projects/${state.current.id}/extend`,{method:'POST',body:{months:Number(el.dataset.manageExtend)}});editorPage();toast('Estensione simulata')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageLabel!==undefined){try{state.current=await api(`/api/projects/${state.current.id}/white-label`,{method:'POST',body:{enabled:!state.current.whiteLabelEvent}});editorPage();toast('White Label evento simulato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageDuplicate!==undefined){try{const p=await api(`/api/projects/${state.current.id}/duplicate`,{method:'POST'});state.tab='content';navigate('/editor?id='+p.id);toast('Progetto duplicato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.manageDelete!==undefined){if(!confirm('Eliminare questo progetto e tutte le risposte RSVP? Azione irreversibile.'))return;try{await api(`/api/projects/${state.current.id}`,{method:'DELETE'});state.current=null;navigate('/');toast('Progetto eliminato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoPlan){try{await api('/api/demo/entitlement',{method:'POST',body:{plan:el.dataset.demoPlan,whiteLabel:state.me.entitlement.whiteLabel}});await route();toast('Piano simulato: nessun pagamento effettuato')}catch(e){toast(e.message,'error')}return}
 if(el.dataset.demoLabel!==undefined){try{await api('/api/demo/entitlement',{method:'POST',body:{plan:state.me.entitlement.plan,whiteLabel:!state.me.entitlement.whiteLabel}});await route();toast('Add-on account simulato')}catch(e){toast(e.message,'error')}return}
}
app.addEventListener('click',async e=>{const el=e.target.closest('button[data-nav],button[data-panel],button[data-close-detail],button[data-inspector-mode],button[data-device],button[data-collection-scroll],button[data-choose],button[data-replace-included],button[data-select-template],button[data-actor],button[data-filter],button[data-new-template],button[data-open-project],button[data-guests-project],button[data-open-link],button[data-tab],button[data-replay],button[data-save],button[data-publish],button[data-copy],button[data-section-move],button[data-add-event],button[data-remove-event],button[data-remove-image],button[data-undo],button[data-redo],button[data-csv],button[data-revoke-link],button[data-demo-plan],button[data-demo-label],button[data-demo-eventplan],button[data-manage-extend],button[data-manage-label],button[data-manage-duplicate],button[data-manage-delete]');if(el){e.preventDefault();await handleAction(el)}});
app.addEventListener('change',async e=>{
 const target=e.target;
 if(target.id==='license-project-select'){navigate('/plans?project='+target.value);return}
 if(target.id==='guest-project-select'){state.lastLink='';navigate('/guests?id='+target.value);return}
 if(target.dataset.upload){await uploadFile(target);return}
 if(target.dataset.section){changeActiveSection(target.dataset.section,target.checked);return}
 if(target.dataset.field){let value=target.type==='checkbox'?target.checked:target.type==='number'?Number(target.value):target.type==='range'?Number(target.value)/100:target.value;updateDocField(target.dataset.field,value);if(target.tagName==='SELECT'){editorPage()}return}
});
app.addEventListener('input',e=>{
 const target=e.target;if(!target.dataset.field||target.tagName==='SELECT'||target.type==='checkbox'||target.type==='file')return;
 let value=target.type==='number'?Number(target.value):target.type==='range'?Number(target.value)/100:target.value;
 updateDocField(target.dataset.field,value);
});
app.addEventListener('click',e=>{const m=e.target.closest('[data-auth-mode]');if(m){authPage(m.dataset.authMode);return}if(e.target.closest('[data-logout]'))logout()});
app.addEventListener('submit',async e=>{
 if(e.target.dataset?.auth){e.preventDefault();await submitAuth(e.target);return}
 if(e.target.id!=='new-guest-link')return;e.preventDefault();const form=e.target;
 try{const data=new FormData(form),p=await api(`/api/projects/${form.dataset.project}/guest-links`,{method:'POST',body:{label:data.get('label'),maxGuests:Number(data.get('maxGuests'))}});state.lastLink=location.origin+p.link;await guestsPage();toast('Link personalizzato creato: copialo subito')}catch(err){toast(err.message,'error')}
});
window.addEventListener('popstate',route);
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='VELORA_PREVIEW_READY'){sendPreview()}});
window.addEventListener('beforeunload',e=>{if(state.dirty||state.saving){e.preventDefault();e.returnValue='Modifiche in salvataggio'}});
route();
