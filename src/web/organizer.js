// Wedding Organizer: pagina dello studio collegata al progetto (RSVP dal database, il resto in un documento con revisione).
import {escapeHtml as h} from './shared.js';
import {waxSealAsset} from './wax-assets.js';
import {PHASES,taskPhase,expenseStatus,moneySummary,people,seatingIssues,reminders,emptyOrganizer,dietaryCount} from './organizer-calc.js';

const TABS=[['overview','Panoramica'],['guests','Invitati e conferme'],['tables','Tavoli'],['budget','Spese e pagamenti'],['vendors','Fornitori'],['tasks','Attività'],['day','Programma del giorno']];
const TAB_ICONS={overview:'home',guests:'users',tables:'table',budget:'coin',vendors:'shop',tasks:'check',day:'clock'};
const L={
 taskCat:{generale:'Organizzazione generale',location:'Location e cerimonia',invitati:'Invitati e partecipazioni',catering:'Catering e menu',foto:'Fotografia e video',abiti:'Abiti e accessori',fiori:'Fiori e allestimenti',musica:'Musica e intrattenimento',bomboniere:'Bomboniere e regali',documenti:'Documenti e pratiche',viaggio:'Viaggio di nozze',giorno:'Giorno delle nozze'},
 priority:{bassa:'Bassa',media:'Media',alta:'Alta',urgente:'Urgente'},taskStatus:{'da-iniziare':'Da iniziare','in-corso':'In corso','in-attesa':'In attesa',completata:'Completata'},
 expenseCat:{location:'Location',catering:'Catering e banchetto',fotografo:'Fotografo',video:'Videomaker','abito-sposa':'Abito sposa','abito-sposo':'Abito sposo',fedi:'Fedi',fiori:'Fiori e allestimenti',musica:'Musica e intrattenimento',bomboniere:'Bomboniere',partecipazioni:'Partecipazioni',trasporti:'Trasporti',trucco:'Trucco e acconciatura',torta:'Torta nuziale',viaggio:'Viaggio di nozze',documenti:'Documenti e pratiche',altro:'Altre spese'},
 payKind:{acconto:'Acconto',intermedio:'Intermedio',saldo:'Saldo'},payMethod:{'':'—',bonifico:'Bonifico',contanti:'Contanti',carta:'Carta',assegno:'Assegno',altro:'Altro'},
 payStatus:{'da-pagare':'Non pagato',acconto:'Acconto versato',parziale:'Pagamento parziale',pagato:'Pagato',ritardo:'In ritardo'},
 vendorCat:{location:'Location',catering:'Catering',fotografo:'Fotografo',video:'Videomaker',fiorista:'Fiorista',planner:'Wedding planner',musica:'Musicisti e DJ',animazione:'Animazione',atelier:'Abiti e atelier',trucco:'Trucco e acconciatura',bomboniere:'Bomboniere',grafica:'Grafica e partecipazioni',trasporti:'Trasporti',torta:'Torta nuziale',altro:'Altri servizi'},
 vendorStatus:{'da-contattare':'Da contattare',contattato:'Contattato',preventivo:'Preventivo ricevuto',trattativa:'In trattativa',confermato:'Confermato','non-confermato':'Non confermato'},
 shape:{round:'Rotondo',rect:'Rettangolare',imperial:'Imperiale',custom:'Personalizzato'},tableKind:{normale:'Normale',sposi:'Sposi',testimoni:'Testimoni',bambini:'Bambini',riservato:'Riservato'},
 dayPhase:{sposa:'Preparazione sposa',sposo:'Preparazione sposo',cerimonia:'Cerimonia',ricevimento:'Ricevimento',trasferimenti:'Trasferimenti',altro:'Altro'},
 dayStatus:{'da-fare':'Da fare','in-corso':'In corso',completata:'Completata',ritardo:'In ritardo',riprogrammare:'Da riprogrammare'},
 ceremony:{civile:'Civile',religiosa:'Religiosa',simbolica:'Simbolica'},side:{sposo:'Sposo',sposa:'Sposa',amici:'Amici','':'—'}
};
const opts=m=>Object.entries(m);
const eur=v=>(Number(v)||0).toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
const dt=s=>s?new Date(s).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}):'—';
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toISOString().slice(0,10);
const pill=(cls,t)=>`<span class="org-pill ${cls}">${h(t)}</span>`;
// Icone dello studio (passate da mountOrganizer); i riquadri della panoramica hanno icona e rametto come il mockup del 03/12/2026.
let ICO=()=>'';
const metric=(l,v,s='',i='')=>`<div class="metric${i?' has-ic':''}">${i?`<i class="metric-ic">${ICO(i)}</i>`:''}<span>${h(l)}</span><strong>${v}</strong><small>${h(s)}</small></div>`;

export function mountOrganizer(root,{project,projects,api,toast,ico=()=>''}){
 ICO=ico;
 const st={org:null,rev:0,rsvps:[],links:[],tab:new URLSearchParams(location.search).get('sez')||'overview',timer:null,saving:false,view:{},filter:{},dayMode:false};
 const doc=project.document,wedding=String(doc.couple?.dateLocal||'').slice(0,10);
 const vendorName=id=>st.org.vendors.find(v=>v.id===id)?.name||'';

 async function load(){
  try{const [o,{responses},{links}]=await Promise.all([api(`/api/projects/${project.id}/organizer`),api(`/api/projects/${project.id}/rsvp`),api(`/api/projects/${project.id}/guest-links`)]);
   st.org={...emptyOrganizer(wedding),...o.data};st.rev=o.revision;st.rsvps=responses;st.links=links;render()}
  catch(e){root.innerHTML=`<div class="empty-state">${h(e.message)}</div>`}
 }
 // Salvataggio automatico con revisione: in caso di conflitto si ricarica.
 function save(){clearTimeout(st.timer);status('Salvataggio…');st.timer=setTimeout(async()=>{
  try{const r=await api(`/api/projects/${project.id}/organizer`,{method:'PUT',body:{data:st.org,revision:st.rev}});st.rev=r.revision;status('Salvato')}
  catch(e){status('Non salvato');toast(e.message,'error');if(e.status===409)load()}},700)}
 const status=t=>{const el=root.querySelector('[data-org-status]');if(el)el.textContent=t};
 const change=fn=>{fn();save();render()};

 function render(){
  if(st.dayMode)return renderDayMode();
  const sel=projects.length>1?`<select data-org-project aria-label="Matrimonio">${projects.map(x=>`<option value="${x.id}" ${x.id===project.id?'selected':''}>${h(x.document.couple.one)} &amp; ${h(x.document.couple.two)}</option>`).join('')}</select>`:'';
  // Organizer come il mockup del 03/12/2026: testata con busta e sigillo in cera (corona in rilievo, senza iniziali), schede come linguette sottolineate (mockup v2).
  root.innerHTML=`<div class="org-page"><div class="org-flor org-flor-bl" aria-hidden="true"></div><div class="org-flor org-flor-br" aria-hidden="true"></div><div class="org-flor org-flor-tr" aria-hidden="true"></div><div class="org-env" aria-hidden="true"><img class="org-env-paper" src="/assets/atelier/organizer/envelope.webp" alt=""><img class="org-env-seal" src="${waxSealAsset('gold')}" alt=""></div>
  <div class="page-head org-head"><div><p class="kicker">WEDDING ORGANIZER</p><h1>${h(doc.couple.one)} <em>&amp;</em> ${h(doc.couple.two)}</h1><p class="lead">${wedding?dt(wedding):'Data da definire'}${countdown()} · <span data-org-status>Salvato</span></p></div><div class="org-head-actions">${sel}<button class="outline-button" data-org-print>${ico('print')}<span>Stampa / PDF</span></button><button class="primary-button" data-org-daymode>${ico('calendar')}<span>Wedding Day Mode</span></button></div></div>
  <nav class="org-tabs" role="tablist" aria-label="Sezioni dell’organizer">${TABS.map(([k,l])=>`<button class="org-tab${st.tab===k?' active':''}" role="tab" data-org-tab="${k}" aria-selected="${st.tab===k}">${l}</button>`).join('')}</nav>
  <section class="org-pane">${({overview,guests,tables,budget,vendors,tasks,day}[st.tab]||overview)()}</section></div>`;
 }
 const countdown=()=>{if(!wedding)return '';const d=Math.round((new Date(wedding)-new Date(today()))/864e5);return d>0?` · mancano ${d} giorni`:d===0?' · è oggi!':''};

 // 1. Panoramica
 function overview(){
  const o=st.org,t=today(),pp=people(st.rsvps),no=st.rsvps.filter(r=>!r.attending),pending=st.links.filter(l=>!st.rsvps.some(r=>r.linkId===l.id)),m=moneySummary(o,t);
  const kids=pp.filter(p=>p.child).length,done=o.tasks.filter(x=>x.status==='completata').length,rem=reminders(o,st.rsvps,st.links,t);
  const next=o.tasks.filter(x=>x.status!=='completata'&&x.due>=t).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
  const pays=o.expenses.map(e=>({e,s:expenseStatus(e,t)})).filter(x=>x.s.due>0&&x.e.dueDate).sort((a,b)=>a.e.dueDate.localeCompare(b.e.dueDate)).slice(0,5);
  const i=o.info;
  return `<div class="org-grid4">${metric('Confermati',pp.length,`${kids} bambini · ${Math.max(0,pp.length-st.rsvps.filter(r=>r.attending).length)} accompagnatori`,'users')}${metric('In attesa',pending.length,'link personali senza risposta','clock')}${metric('Non vengono',no.length,'risposte negative','x')}${metric('Fornitori confermati',o.vendors.filter(v=>v.status==='confermato').length,`su ${o.vendors.length}`,'shop')}
   ${metric('Budget',eur(m.budget),'complessivo','euro')}${metric('Spese',eur(m.committed),'concordate o effettive','coins')}${metric('Pagato',eur(m.paid),`di cui acconti ${eur(m.deposits)}`,'card')}${metric('Da pagare',eur(m.due),`residuo budget ${eur(m.left)}`,'doc')}</div>
  <div class="org-cols"><div class="white-card org-card-flor"><h2 class="org-h">${ICO('clip')}Da non dimenticare</h2>${rem.length?`<ul class="org-list">${rem.slice(0,4).map(r=>`<li><button class="org-link" data-org-tab="${r.tab}">${pill(r.level==='alta'?'no':'wait',r.level==='alta'?'Urgente':'Presto')} ${h(r.text)}</button></li>`).join('')}</ul>${rem.length>4?`<button class="simple-button" data-org-tab="tasks">e altre ${rem.length-4}: vedi le attività</button>`:''}`:'<p class="muted">Tutto in ordine.</p>'}
   <h2 class="org-h">${ICO('chart')}Attività</h2><div class="org-bar"><i style="width:${o.tasks.length?done/o.tasks.length*100:0}%"></i></div><p class="muted">${done} completate · ${o.tasks.length-done} da svolgere</p></div>
   <div class="white-card"><div class="org-card-head"><h2 class="org-h">${ICO('rings')}Il matrimonio</h2><button class="simple-button org-edit-btn" data-org-edit="info">${ICO('pen')}Modifica</button></div>
   <ul class="org-list"><li><span>Cerimonia</span><span>${h(i.ceremonyPlace||'—')} · ${h(L.ceremony[i.ceremonyType]||'')}</span></li><li><span>Ricevimento</span><span>${h(i.receptionPlace||'—')}</span></li><li><span>Orari</span><span>${h(i.ceremonyTime||'—')} cerimonia · ${h(i.receptionTime||'—')} ricevimento</span></li></ul>
   <h2 class="org-h">${ICO('calendar')}Prossime scadenze</h2><ul class="org-list org-checks">${next.map(x=>`<li><span>${ICO('okc')}${h(x.title)}</span><small>${dt(x.due)}</small></li>`).join('')||'<li class="muted">Nessuna</li>'}</ul>
   ${pays.length?`<h2 class="org-h">${ICO('card')}Pagamenti imminenti</h2><ul class="org-list">${pays.map(x=>`<li><span>${h(x.e.desc||L.expenseCat[x.e.cat])}<br><small>${dt(x.e.dueDate)}</small></span><b>${eur(x.s.due)}</b></li>`).join('')}</ul>`:''}</div></div>`;
 }

 // 3. Invitati e conferme (dati solo dall'RSVP degli invitati)
 function guests(){
  const f=st.filter.g||'tutti',q=(st.filter.q||'').toLowerCase(),seat=st.org.seating,tname=id=>st.org.tables.find(t=>t.id===id)?.name;
  const pending=st.links.filter(l=>!st.rsvps.some(r=>r.linkId===l.id)),pp=people(st.rsvps),diet=dietaryCount(pp),chips=c=>c.map(([k,n])=>pill('tag',`${k} · ${n}`)).join(' ');
  const rows=st.rsvps.filter(r=>(f==='tutti'||(f==='si'?r.attending:f==='no'?!r.attending:f==='allergie'?!!r.dietary:r.side===f))&&JSON.stringify([r.name,r.people]).toLowerCase().includes(q));
  const F=[['tutti','Tutti'],['si','Confermati'],['no','Non vengono'],['allergie','Con esigenze alimentari'],['sposo','Sposo'],['sposa','Sposa'],['amici','Amici']];
  return `<div class="org-toolbar"><input type="search" data-org-q placeholder="Cerca per nome…" value="${h(st.filter.q||'')}" aria-label="Cerca un invitato"><div class="org-chips">${F.map(([k,l])=>`<button data-org-gf="${k}" aria-pressed="${f===k}">${l}</button>`).join('')}</div>
   <span class="org-spacer"></span><button class="outline-button" data-csv="${project.id}" title="File CSV: si apre con Excel e con Google Fogli">Scarica per Excel o Fogli</button><button class="outline-button" data-org-catering>Lista per il catering</button><button class="outline-button" data-nav="/guests?id=${project.id}">Link</button></div>
  <div class="white-card org-diet"><h2>Esigenze alimentari di tutti i confermati</h2>${diet.length?`<div class="org-chips">${chips(diet)}</div>`:'<p class="muted">Nessuna esigenza segnalata.</p>'}</div>
  <div class="white-card org-table-card"><table class="org-table"><thead><tr><th>Risposta</th><th>Partecipanti</th><th>Lato</th><th>Stato</th><th>Tavolo</th><th>Esigenze alimentari</th><th>Messaggio</th></tr></thead><tbody>
  ${rows.map(r=>{const ps=r.people?.length?r.people:[{name:r.name}];return `<tr><td data-l="Risposta"><b>${h(r.name)}</b><small>${dt(r.updatedAt)}</small></td><td data-l="Partecipanti">${r.attending?ps.map(p=>h(p.name)+(p.child?' <small class="org-inline">bambino</small>':'')+(p.dietary?' <small class="org-inline">'+h(p.dietary)+'</small>':'')).join('<br>'):'—'}</td><td data-l="Lato">${h(L.side[r.side||''])}</td><td data-l="Stato">${r.attending?pill('ok','Confermato'):pill('no','Non viene')}</td>
   <td data-l="Tavolo">${r.attending?[...new Set(ps.map((_,i)=>tname(seat[`${r.id}:${i}`])||'Da assegnare'))].map(h).join(', '):'—'}</td><td data-l="Esigenze">${r.attending&&dietaryCount(pp.filter(p=>p.family===r.id)).length?chips(dietaryCount(pp.filter(p=>p.family===r.id))):'—'}</td><td data-l="Messaggio">${h(r.notes||'—')}</td></tr>`}).join('')||'<tr><td colspan="7" class="muted">Nessuna risposta per ora. Le conferme arrivano dal modulo RSVP dell’invito.</td></tr>'}</tbody></table></div>
  ${pending.length?`<div class="white-card"><h2>In attesa di risposta</h2><div class="org-chips">${pending.map(l=>pill('wait',l.label)).join(' ')}</div><p class="muted">Promemoria manuale: copia il link dalla pagina Link e condividilo tu.</p></div>`:''}`;
 }

 // 4. Tavoli: piantina trascinabile ed elenco, assegnazione con trascinamento o tocco
 function tables(){
  const o=st.org,iss=seatingIssues(o,st.rsvps),pp=people(st.rsvps),view=st.view.tables||'plan',by=t=>pp.filter(p=>o.seating[p.key]===t.id);
  const chip=p=>`<button class="org-person ${p.dietary?'diet':''}" draggable="true" data-org-person="${p.key}" title="${h(p.dietary||'')}">${h(p.name)}${p.child?' ·b':''}</button>`;
  const card=t=>`<div class="org-tcard ${iss.count[t.id]>t.seats?'over':''}" data-org-drop="${t.id}"><div class="org-card-head"><b>${h(t.name)}</b><button class="simple-button" data-org-edit="table:${t.id}">Modifica</button></div><small>${L.shape[t.shape]} · ${L.tableKind[t.kind]} · ${iss.count[t.id]}/${t.seats} posti</small><div class="org-chips">${by(t).map(chip).join('')||'<span class="muted">Trascina qui gli invitati</span>'}</div></div>`;
  const plan=`<div class="org-plan" data-org-plan>${o.tables.map(t=>`<div class="org-ptable ${t.shape} ${iss.count[t.id]>t.seats?'over':''}" style="left:${t.x}%;top:${t.y}%" data-org-ptable="${t.id}" data-org-drop="${t.id}" tabindex="0" aria-label="${h(t.name)}"><b>${h(t.name)}</b><small>${iss.count[t.id]}/${t.seats}</small></div>`).join('')}</div><p class="muted">Trascina i tavoli per disporli nella sala; trascina un invitato su un tavolo, oppure toccalo per scegliere il tavolo.</p>`;
  const warn=[...iss.over.map(t=>pill('no',`${t.name}: ${iss.count[t.id]-t.seats} in eccesso`)),...iss.split.map(f=>pill('wait',`Famiglia separata: ${st.rsvps.find(r=>r.id===f.id)?.name||''}`)),...iss.free.map(t=>pill('tag',`${t.name}: ${t.seats-iss.count[t.id]} liberi`))];
  return `<div class="org-toolbar"><div class="org-chips"><button data-org-view="tables:plan" aria-pressed="${view==='plan'}">Piantina</button><button data-org-view="tables:list" aria-pressed="${view==='list'}">Elenco</button></div><span class="muted">${o.tables.length} tavoli · ${o.tables.reduce((s,t)=>s+t.seats,0)} posti · ${pp.length} confermati</span><span class="org-spacer"></span><button class="outline-button" data-org-add="table">＋ Nuovo tavolo</button></div>
  <div class="org-cols wide"><div>${view==='plan'?plan:''}<div class="org-tcards">${o.tables.map(card).join('')}</div></div>
  <div class="white-card"><h2>Controlli</h2><div class="org-chips">${warn.join(' ')||'<span class="muted">Nessun problema.</span>'}</div>
  <h2>Da sistemare (${iss.unseated.length})</h2><div class="org-chips" data-org-drop="">${iss.unseated.map(chip).join('')||'<span class="muted">Tutti seduti.</span>'}</div>
  <h2>Esigenze particolari</h2><ul class="org-list">${iss.special.map(p=>`<li><span>${h(p.name)}</span><small>${h(p.dietary)}</small></li>`).join('')||'<li class="muted">Nessuna</li>'}</ul></div></div>`;
 }

 // 5. Spese e pagamenti: spese (totale) distinte dai pagamenti fatti
 function budget(){
  const o=st.org,t=today(),m=moneySummary(o,t);
  const byCat=Object.entries(o.expenses.reduce((a,e)=>{const s=expenseStatus(e,t);(a[e.cat]??={total:0,paid:0});a[e.cat].total+=s.total;a[e.cat].paid+=s.paid;return a},{})).sort((a,b)=>b[1].total-a[1].total),max=Math.max(1,...byCat.map(([,v])=>v.total));
  return `<div class="org-grid4">${metric('Budget iniziale',`<button class="org-inline-edit" data-org-edit="budget">${eur(m.budget)}</button>`,'tocca per modificare')}${metric('Preventivi',eur(m.estimated),'totale')}${metric('Concordato',eur(m.agreed),`effettivo ${eur(m.actual)}`)}${metric('Scostamento',eur(m.deviation),m.deviation>0?'oltre il budget':'entro il budget')}
   ${metric('Acconti',eur(m.deposits),'versati')}${metric('Intermedi',eur(m.intermediate),'versati')}${metric('Saldi',eur(m.balances),'versati')}${metric('Ancora da pagare',eur(m.due),`budget residuo ${eur(m.left)}`)}</div>
  <div class="org-cols wide"><div class="white-card org-table-card"><div class="org-card-head"><h2>Spese</h2><button class="outline-button" data-org-add="expense">＋ Nuova spesa</button></div>
   <table class="org-table"><thead><tr><th>Spesa</th><th>Totale</th><th>Pagato</th><th>Residuo</th><th>Scadenza saldo</th><th>Stato</th></tr></thead><tbody>
   ${o.expenses.map(e=>{const s=expenseStatus(e,t);return `<tr data-org-edit="expense:${e.id}" class="org-click"><td data-l="Spesa"><b>${h(e.desc||L.expenseCat[e.cat])}</b><small>${h(L.expenseCat[e.cat])}${e.vendorId?' · '+h(vendorName(e.vendorId)):''}</small></td><td data-l="Totale">${eur(s.total)}</td><td data-l="Pagato">${eur(s.paid)}<small>${(e.payments||[]).length} pagamenti</small></td><td data-l="Residuo">${eur(s.due)}</td><td data-l="Scadenza">${dt(e.dueDate)}</td><td data-l="Stato">${pill({pagato:'ok',ritardo:'no','da-pagare':'tag'}[s.status]||'wait',L.payStatus[s.status])}</td></tr>`}).join('')||'<tr><td colspan="6" class="muted">Aggiungi la prima spesa.</td></tr>'}</tbody></table></div>
  <div class="white-card"><h2>Per categoria</h2>${byCat.map(([c,v])=>`<div class="org-catbar"><span>${h(L.expenseCat[c])}</span><div class="org-bar"><i style="width:${v.total/max*100}%"></i><i class="paid" style="width:${v.paid/max*100}%"></i></div><small>${eur(v.paid)} / ${eur(v.total)}</small></div>`).join('')||'<p class="muted">Nessuna spesa.</p>'}</div></div>`;
 }

 // 6. Fornitori con confronto dei preventivi per categoria
 function vendors(){
  const o=st.org,groups=Object.entries(o.vendors.reduce((a,v)=>((a[v.cat]??=[]).push(v),a),{}));
  return `<div class="org-toolbar"><span class="muted">${o.vendors.length} fornitori · ${o.vendors.filter(v=>v.status==='confermato').length} confermati</span><span class="org-spacer"></span><button class="outline-button" data-org-add="vendor">＋ Nuovo fornitore</button></div>
  ${groups.map(([c,list])=>{const low=Math.min(...list.map(v=>v.quote||Infinity));return `<div class="white-card"><h2>${h(L.vendorCat[c])}</h2><div class="org-vgrid">${list.map(v=>{const ex=o.expenses.filter(e=>e.vendorId===v.id).map(e=>expenseStatus(e,today()));return `<button class="org-vcard" data-org-edit="vendor:${v.id}"><b>${h(v.name)}</b>${pill(v.status==='confermato'?'ok':v.status==='non-confermato'?'no':'wait',L.vendorStatus[v.status])}<small>${h(v.contact||'')}${v.phone?' · '+h(v.phone):''}</small>
   <span>Preventivo ${eur(v.quote)}${list.length>1&&v.quote===low&&low!==Infinity?' '+pill('ok','più basso'):''}</span><span>Concordato ${eur(v.agreed)}</span><small>${ex.length?`Pagato ${eur(ex.reduce((s,x)=>s+x.paid,0))} · residuo ${eur(ex.reduce((s,x)=>s+x.due,0))}`:'Nessuna spesa collegata'} · ${o.tasks.filter(x=>x.vendorId===v.id).length} attività</small></button>`}).join('')}</div></div>`}).join('')||'<div class="white-card muted">Aggiungi i professionisti che stai valutando: potrai confrontare i preventivi della stessa categoria.</div>'}`;
 }

 // 2. Attività per fase o per mese
 function tasks(){
  const o=st.org,f=st.filter,view=st.view.tasks||'fasi',done=o.tasks.filter(x=>x.status==='completata').length;
  const list=o.tasks.filter(x=>(!f.cat||x.cat===f.cat)&&(!f.pr||x.priority===f.pr)&&(!f.ts||x.status===f.ts)).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
  const row=x=>`<div class="org-task ${x.status==='completata'?'done':''}"><input type="checkbox" data-org-done="${x.id}" ${x.status==='completata'?'checked':''} aria-label="Completata: ${h(x.title)}"><button class="org-link" data-org-edit="task:${x.id}"><b>${h(x.title)}</b><small>${dt(x.due)} · ${h(L.taskCat[x.cat])}${x.owner?' · '+h(x.owner):''}</small></button>${pill({urgente:'no',alta:'wait'}[x.priority]||'tag',L.priority[x.priority])}${x.status!=='completata'&&x.status!=='da-iniziare'?pill('tag',L.taskStatus[x.status]):''}</div>`;
  const groups=view==='fasi'?PHASES.map(([k,l])=>[l,list.filter(x=>taskPhase(x.due,wedding)===k)]):[...new Set(list.map(x=>(x.due||'').slice(0,7)))].map(m=>[m?new Date(m+'-01').toLocaleDateString('it-IT',{month:'long',year:'numeric'}):'Senza data',list.filter(x=>(x.due||'').slice(0,7)===m)]);
  const sel=(k,m,l)=>`<select data-org-tf="${k}" aria-label="${l}"><option value="">${l}: tutte</option>${opts(m).map(([v,t])=>`<option value="${v}" ${f[k]===v?'selected':''}>${t}</option>`).join('')}</select>`;
  return `<div class="org-toolbar"><div class="org-chips"><button data-org-view="tasks:fasi" aria-pressed="${view==='fasi'}">Checklist per fasi</button><button data-org-view="tasks:mesi" aria-pressed="${view==='mesi'}">Calendario</button></div>${sel('cat',L.taskCat,'Categoria')}${sel('pr',L.priority,'Priorità')}${sel('ts',L.taskStatus,'Stato')}<span class="org-spacer"></span><button class="outline-button" data-org-add="task">＋ Nuova attività</button></div>
  <div class="white-card"><div class="org-card-head"><h2>Completamento ${o.tasks.length?Math.round(done/o.tasks.length*100):0}%</h2><span class="muted">${done} di ${o.tasks.length}</span></div><div class="org-bar"><i style="width:${o.tasks.length?done/o.tasks.length*100:0}%"></i></div></div>
  ${groups.filter(([,g])=>g.length).map(([l,g])=>`<div class="white-card"><h2>${h(l)}</h2>${g.map(row).join('')}</div>`).join('')||'<div class="white-card muted">Nessuna attività con questi filtri.</div>'}`;
 }

 // 12. Programma del giorno (Wedding Day Command Center)
 function day(){
  const d=st.org.day,sub=st.view.day||'programma',by=st.filter.dby||'phase';
  const SUBS=[['programma','Programma'],['trasferimenti','Trasferimenti'],['persone','Persone'],['pianob','Piano B'],['checklist','Checklist'],['stampa','Programmi da stampare']];
  const items=[...d.items].sort((a,b)=>(a.start||'99').localeCompare(b.start||'99'));
  const card=x=>`<button class="org-dayitem ${x.status}" data-org-edit="dayItem:${x.id}"><span class="org-time">${h(x.start||'--:--')}${x.end?'–'+h(x.end):''}</span><span><b>${h(x.title)}</b><small>${[x.place,x.owner&&'resp. '+x.owner,x.vendorId&&vendorName(x.vendorId)].filter(Boolean).map(h).join(' · ')}</small></span>${pill(x.status==='completata'?'ok':x.status==='ritardo'?'no':'tag',L.dayStatus[x.status])}</button>`;
  const keyOf={phase:x=>L.dayPhase[x.phase],place:x=>x.place||'Luogo da definire',owner:x=>x.owner||'Senza responsabile'}[by]||(x=>'');
  const grouped=Object.entries(items.reduce((a,x)=>((a[keyOf(x)]??=[]).push(x),a),{}));
  const panes={
   programma:()=>`<div class="org-toolbar"><select data-org-dby aria-label="Raggruppa per"><option value="phase" ${by==='phase'?'selected':''}>Per momento</option><option value="time" ${by==='time'?'selected':''}>Cronologico</option><option value="place" ${by==='place'?'selected':''}>Per luogo</option><option value="owner" ${by==='owner'?'selected':''}>Per responsabile</option></select><span class="org-spacer"></span><button class="outline-button" data-org-edit="info">Impostazioni della giornata</button><button class="outline-button" data-org-add="dayItem">＋ Nuova attività</button></div>
    ${by==='time'?`<div class="white-card">${items.map(card).join('')}</div>`:grouped.map(([g,l])=>`<div class="white-card"><h2>${h(g)}</h2>${l.map(card).join('')}</div>`).join('')}`,
   trasferimenti:()=>list('transfer',d.transfers,x=>`<b>${h(x.from||'?')} → ${h(x.to||'?')}</b><small>${h(x.depart||'--')}–${h(x.arrive||'--')} · ${h(x.vehicle||'')} ${x.owner?'· resp. '+h(x.owner):''}</small>`,'Nuovo trasferimento'),
   persone:()=>list('person',d.people,x=>`<b>${h(x.name)}</b><small>${h(x.role)}${x.tasks?' · '+h(x.tasks):''}</small>`,'Nuova persona','Solo nome e ruolo: i recapiti restano sul vostro telefono.'),
   pianob:()=>list('scenario',d.scenarios,x=>`<b>${h(x.problem)}</b><small>${h(x.solution||'Soluzione da definire')}${x.owner?' · resp. '+h(x.owner):''}</small>`,'Nuovo imprevisto'),
   checklist:()=>Object.entries(L.dayPhase).map(([k,l])=>{const c=d.checklists.filter(x=>x.phase===k);return c.length?`<div class="white-card"><h2>${l}</h2>${c.map(x=>`<label class="org-task ${x.done?'done':''}"><input type="checkbox" data-org-check="${x.id}" ${x.done?'checked':''}> <span>${h(x.text)}</span><button class="simple-button" data-org-edit="check:${x.id}">Modifica</button></label>`).join('')}</div>`:''}).join('')+`<button class="outline-button" data-org-add="check">＋ Nuova voce</button>`,
   stampa:()=>`<div class="white-card"><h2>Programmi da stampare o salvare in PDF</h2><div class="org-chips">${[['all','Programma completo'],['sposa','Programma della sposa'],['sposo','Programma dello sposo'],['cerimonia','Programma della cerimonia'],['ricevimento','Programma del ricevimento'],['people','Persone e contatti'],['check','Checklist operative']].map(([k,l])=>`<button class="outline-button" data-org-printday="${k}">${l}</button>`).join('')}</div>
    <h2>Per fornitore</h2><div class="org-chips">${st.org.vendors.map(v=>`<button class="outline-button" data-org-printday="vendor:${v.id}">${h(v.name)}</button>`).join('')||'<span class="muted">Aggiungi i fornitori e collegali alle attività del giorno.</span>'}</div></div>`
  };
  return `<div class="org-chips org-sub">${SUBS.map(([k,l])=>`<button data-org-view="day:${k}" aria-pressed="${sub===k}">${l}</button>`).join('')}</div>${panes[sub]()}`;
 }
 const list=(kind,arr,body,add,note='')=>`<div class="white-card">${note?`<p class="muted">${note}</p>`:''}${arr.map(x=>`<button class="org-row" data-org-edit="${kind}:${x.id}">${body(x)}</button>`).join('')||'<p class="muted">Nessun elemento.</p>'}<button class="outline-button" data-org-add="${kind}">＋ ${add}</button></div>`;

 // Wedding Day Mode: vista semplice da telefono
 function renderDayMode(){
  const d=st.org.day,now=new Date().toTimeString().slice(0,5),items=[...d.items].sort((a,b)=>(a.start||'').localeCompare(b.start||'')),open=items.filter(x=>x.status!=='completata');
  const cur=open.find(x=>x.start<=now&&(!x.end||x.end>now))||open[0],next=open.find(x=>x!==cur&&x.start>=(cur?.start||''));
  const big=(l,x)=>x?`<div class="org-dm-card"><span class="kicker">${l}</span><h2>${h(x.title)}</h2><p>${h(x.start||'')}${x.end?'–'+h(x.end):''} · ${h(x.place||'luogo da definire')}${x.owner?' · '+h(x.owner):''}</p>${x.status==='ritardo'?pill('no','In ritardo'):''}<div class="org-dm-actions"><button class="primary-button" data-org-dm="${x.id}:completata">Fatto</button><button class="outline-button" data-org-dm="${x.id}:ritardo">In ritardo</button><button class="outline-button" data-org-dm="${x.id}:riprogrammare">Riprogramma</button></div></div>`:'';
  root.innerHTML=`<div class="org-daymode"><div class="org-card-head"><div><p class="kicker">WEDDING DAY MODE</p><h1>${h(doc.couple.one)} &amp; ${h(doc.couple.two)}</h1></div><button class="outline-button" data-org-daymode>Esci</button></div>
  ${big('Adesso',cur)||'<div class="org-dm-card"><h2>Tutto completato</h2></div>'}${big('Poi',next)}
  <div class="white-card"><h2>Checklist urgenti</h2>${d.checklists.filter(x=>!x.done).slice(0,8).map(x=>`<label class="org-task"><input type="checkbox" data-org-check="${x.id}"> <span>${h(x.text)}</span></label>`).join('')||'<p class="muted">Tutto spuntato.</p>'}</div>
  <div class="white-card"><h2>Persone di riferimento</h2><ul class="org-list">${d.people.map(p=>`<li><span>${h(p.name)}</span><small>${h(p.role)}</small></li>`).join('')||'<li class="muted">Nessuna</li>'}</ul>${st.org.info.emergency?`<p class="muted">Emergenze: ${h(st.org.info.emergency)}</p>`:''}</div>
  <div class="white-card"><h2>Completate</h2><ul class="org-list">${items.filter(x=>x.status==='completata').map(x=>`<li><span>${h(x.title)}</span><small>${h(x.start)}</small></li>`).join('')||'<li class="muted">Ancora nessuna</li>'}</ul></div></div>`;
 }

 // Schede di modifica in una finestra (dialog nativo)
 const F={
  info:[['ceremonyPlace','Luogo della cerimonia'],['receptionPlace','Location del ricevimento'],['ceremonyType','Tipo di cerimonia','select',L.ceremony],['bridePrep','Preparazione della sposa'],['groomPrep','Preparazione dello sposo'],['dayStart','Inizio della giornata','time'],['ceremonyTime','Orario della cerimonia','time'],['receptionTime','Inizio del ricevimento','time'],['dayEnd','Conclusione','time'],['coordinator','Responsabile della giornata'],['emergency','Contatti di emergenza','textarea'],['budget','Budget complessivo (€)','number']],
  task:[['title','Titolo'],['desc','Descrizione','textarea'],['cat','Categoria','select',L.taskCat],['due','Scadenza','date'],['priority','Priorità','select',L.priority],['status','Stato','select',L.taskStatus],['owner','Responsabile'],['vendorId','Fornitore collegato','vendor'],['budget','Budget previsto (€)','number'],['notes','Note personali','textarea']],
  expense:[['desc','Descrizione'],['cat','Categoria','select',L.expenseCat],['vendorId','Fornitore','vendor'],['estimated','Preventivato (€)','number'],['agreed','Concordato (€)','number'],['actual','Effettivo (€)','number'],['quoteDate','Data del preventivo','date'],['contractDate','Data del contratto','date'],['dueDate','Scadenza del saldo','date'],['method','Metodo di pagamento','select',L.payMethod],['notes','Note','textarea'],['payments','Pagamenti','payments']],
  vendor:[['name','Nome dell’attività'],['contact','Referente'],['cat','Categoria','select',L.vendorCat],['status','Stato del rapporto','select',L.vendorStatus],['phone','Telefono'],['email','Email'],['web','Sito web'],['address','Indirizzo'],['service','Servizio offerto','textarea'],['quote','Preventivo (€)','number'],['agreed','Concordato (€)','number'],['agreementDate','Data dell’accordo','date'],['serviceDate','Data del servizio','date'],['notes','Note e comunicazioni','textarea']],
  table:[['name','Nome o numero'],['shape','Forma','select',L.shape],['seats','Posti','number'],['kind','Tipo','select',L.tableKind],['note','Posti speciali o note']],
  dayItem:[['title','Attività'],['phase','Momento','select',L.dayPhase],['start','Inizio','time'],['end','Fine','time'],['status','Stato','select',L.dayStatus],['place','Luogo'],['address','Indirizzo'],['owner','Responsabile'],['involved','Persone coinvolte'],['vendorId','Fornitore','vendor'],['materials','Materiali e attrezzature','textarea'],['before','Da completare prima'],['desc','Descrizione','textarea'],['notes','Note operative','textarea']],
  person:[['name','Nome'],['role','Ruolo'],['tasks','Di cosa si occupa','textarea']],
  scenario:[['problem','Imprevisto'],['solution','Soluzione alternativa','textarea'],['owner','Responsabile'],['place','Luogo alternativo'],['changes','Attività da modificare','textarea']],
  check:[['text','Voce'],['phase','Momento','select',L.dayPhase]],
  transfer:[['from','Partenza'],['to','Destinazione'],['depart','Orario di partenza','time'],['arrive','Arrivo previsto','time'],['vehicle','Mezzo'],['people','Persone'],['owner','Responsabile'],['notes','Indicazioni logistiche (includi il margine di sicurezza)','textarea']]
 };
 const coll={task:()=>st.org.tasks,expense:()=>st.org.expenses,vendor:()=>st.org.vendors,table:()=>st.org.tables,dayItem:()=>st.org.day.items,person:()=>st.org.day.people,scenario:()=>st.org.day.scenarios,check:()=>st.org.day.checklists,transfer:()=>st.org.day.transfers};
 const blank={task:()=>({title:'Nuova attività',desc:'',cat:'generale',due:'',priority:'media',status:'da-iniziare',owner:'',vendorId:'',budget:0,notes:'',createdAt:today()}),expense:()=>({desc:'',cat:'altro',vendorId:'',estimated:0,agreed:0,actual:0,quoteDate:'',contractDate:'',dueDate:'',method:'',notes:'',payments:[]}),
  vendor:()=>({name:'Nuovo fornitore',contact:'',cat:'altro',status:'da-contattare',phone:'',email:'',web:'',address:'',service:'',quote:0,agreed:0,agreementDate:'',serviceDate:'',notes:''}),table:()=>({name:`Tavolo ${st.org.tables.length+1}`,shape:'round',seats:8,kind:'normale',x:10+(st.org.tables.length*13)%80,y:45,note:''}),
  dayItem:()=>({title:'Nuova attività',phase:'altro',start:'',end:'',status:'da-fare',place:'',address:'',owner:'',involved:'',vendorId:'',materials:'',before:'',desc:'',notes:''}),person:()=>({name:'',role:'',tasks:''}),scenario:()=>({problem:'',solution:'',owner:'',place:'',changes:''}),check:()=>({text:'',phase:'cerimonia',done:false}),transfer:()=>({from:'',to:'',depart:'',arrive:'',vehicle:'',people:'',owner:'',notes:''})};
 function edit(kind,id){
  const isInfo=kind==='info'||kind==='budget',fields=kind==='budget'?F.info.filter(f=>f[0]==='budget'):isInfo?F.info:F[kind];
  const item=isInfo?st.org.info:id?coll[kind]().find(x=>x.id===id):{id:uid(),...blank[kind]()};if(!item)return;
  const pays=structuredClone(item.payments||[]);
  const input=([k,l,type='text',o])=>{const v=item[k]??'';
   if(type==='select')return `<label class="prop-field"><span>${l}</span><select name="${k}">${opts(o).map(([a,b])=>`<option value="${a}" ${v===a?'selected':''}>${h(b)}</option>`).join('')}</select></label>`;
   if(type==='vendor')return `<label class="prop-field"><span>${l}</span><select name="${k}"><option value="">—</option>${st.org.vendors.map(x=>`<option value="${x.id}" ${v===x.id?'selected':''}>${h(x.name)}</option>`).join('')}</select></label>`;
   if(type==='textarea')return `<label class="prop-field wide"><span>${l}</span><textarea name="${k}" rows="3" maxlength="2000">${h(v)}</textarea></label>`;
   if(type==='payments')return `<div class="prop-field wide"><span>${l}</span><div data-org-pays></div><button type="button" class="simple-button" data-org-addpay>＋ Aggiungi pagamento</button></div>`;
   return `<label class="prop-field"><span>${l}</span><input name="${k}" type="${type}" ${type==='number'?'min="0" step="1"':''} value="${h(v)}" ${k==='title'||k==='name'?'required maxlength="160"':''}></label>`};
  document.body.insertAdjacentHTML('beforeend',`<dialog class="org-dialog"><form method="dialog"><h2>${isInfo?'Il matrimonio':id?'Modifica':'Nuovo elemento'}</h2><div class="org-form">${fields.map(input).join('')}</div>
   <div class="confirm-actions">${id&&!isInfo?'<button type="button" class="simple-button org-del" data-org-del>Elimina</button>':''}<button type="button" class="outline-button" value="cancel" data-org-cancel>Annulla</button><button class="primary-button" value="ok">Salva</button></div></form></dialog>`);
  const dlg=document.body.lastElementChild,form=dlg.querySelector('form'),pbox=dlg.querySelector('[data-org-pays]');
  const drawPays=()=>{if(pbox)pbox.innerHTML=pays.map((p,i)=>`<div class="org-payrow"><input type="date" data-p="${i}:date" value="${h(p.date)}" aria-label="Data"><input type="number" min="0" data-p="${i}:amount" value="${p.amount}" aria-label="Importo"><select data-p="${i}:kind" aria-label="Tipo">${opts(L.payKind).map(([a,b])=>`<option value="${a}" ${p.kind===a?'selected':''}>${b}</option>`).join('')}</select><button type="button" class="simple-button" data-org-rmpay="${i}" aria-label="Rimuovi pagamento">✕</button></div>`).join('')||'<p class="muted">Nessun pagamento registrato.</p>'};drawPays();
  dlg.addEventListener('input',e=>{const p=e.target.dataset.p;if(p){const [i,k]=p.split(':');pays[i][k]=k==='amount'?Math.max(0,Number(e.target.value)||0):e.target.value}});
  dlg.addEventListener('click',async e=>{
   if(e.target.closest('[data-org-addpay]')){pays.push({id:uid(),date:today(),amount:0,kind:pays.length?'intermedio':'acconto',method:'',note:''});drawPays()}
   const rm=e.target.closest('[data-org-rmpay]');if(rm){pays.splice(Number(rm.dataset.orgRmpay),1);drawPays()}
   if(e.target.closest('[data-org-cancel]'))dlg.close();
   if(e.target.closest('[data-org-del]')){dlg.close();change(()=>{const arr=coll[kind]();arr.splice(arr.findIndex(x=>x.id===id),1);if(kind==='table')for(const [k,v] of Object.entries(st.org.seating))if(v===id)delete st.org.seating[k]})}
  });
  form.addEventListener('submit',e=>{if(e.submitter?.value!=='ok')return;const data=new FormData(form);change(()=>{
   for(const [k,,type] of fields){if(type==='payments'){item.payments=pays;continue}const v=String(data.get(k)??'');item[k]=type==='number'?Math.max(0,Number(v)||0):v}
   if(!isInfo&&!id)coll[kind]().push(item)})});
  dlg.addEventListener('close',()=>dlg.remove());dlg.showModal();
 }
 // Scegli il tavolo con un tocco (anche da telefono e da tastiera); opzione per tutta la famiglia.
 function pickTable(key){
  const p=people(st.rsvps).find(x=>x.key===key);if(!p)return;
  document.body.insertAdjacentHTML('beforeend',`<dialog class="org-dialog"><form method="dialog"><h2>${h(p.name)}</h2><label class="prop-field"><span>Tavolo</span><select name="t"><option value="">Da assegnare</option>${st.org.tables.map(t=>`<option value="${t.id}" ${st.org.seating[key]===t.id?'selected':''}>${h(t.name)}</option>`).join('')}</select></label><label class="org-task"><input type="checkbox" name="fam" checked> Tutta la famiglia (stessa risposta)</label><div class="confirm-actions"><button class="outline-button" value="cancel">Annulla</button><button class="primary-button" value="ok">Assegna</button></div></form></dialog>`);
  const dlg=document.body.lastElementChild;dlg.querySelector('form').addEventListener('submit',e=>{if(e.submitter?.value!=='ok')return;const d=new FormData(e.target);seat(d.get('fam')?people(st.rsvps).filter(x=>x.family===p.family).map(x=>x.key):[key],String(d.get('t')||''))});dlg.addEventListener('close',()=>dlg.remove());dlg.showModal();
 }
 const seat=(keys,t)=>change(()=>{for(const k of keys){if(t)st.org.seating[k]=t;else delete st.org.seating[k]}});

 // Stampa: pagine pulite per catering, location, fornitori (Salva come PDF dal browser).
 function printDoc(title,body){const w=document.createElement('div');w.className='org-print';w.innerHTML=`<h1>${h(title)}</h1><p>${h(doc.couple.one)} &amp; ${h(doc.couple.two)} · ${dt(wedding)}</p>${body}`;document.body.append(w);document.body.classList.add('org-printing');window.print();document.body.classList.remove('org-printing');w.remove()}
 function printDay(k){
  const d=st.org.day,items=[...d.items].sort((a,b)=>(a.start||'').localeCompare(b.start||''));
  const rows=l=>`<table><tr><th>Orario</th><th>Attività</th><th>Luogo</th><th>Responsabile</th><th>Note</th></tr>${l.map(x=>`<tr><td>${h(x.start)}${x.end?'–'+h(x.end):''}</td><td>${h(x.title)}</td><td>${h(x.place)}</td><td>${h(x.owner)}</td><td>${h([x.materials,x.notes].filter(Boolean).join(' · '))}</td></tr>`).join('')}</table>`;
  if(k==='people')return printDoc('Persone e contatti',`<table><tr><th>Nome</th><th>Ruolo</th><th>Si occupa di</th></tr>${d.people.map(p=>`<tr><td>${h(p.name)}</td><td>${h(p.role)}</td><td>${h(p.tasks)}</td></tr>`).join('')}</table><p>${h(st.org.info.emergency||'')}</p>`);
  if(k==='check')return printDoc('Checklist operative',Object.entries(L.dayPhase).map(([p,l])=>{const c=d.checklists.filter(x=>x.phase===p);return c.length?`<h2>${l}</h2><ul>${c.map(x=>`<li>☐ ${h(x.text)}</li>`).join('')}</ul>`:''}).join(''));
  if(k.startsWith('vendor:')){const v=st.org.vendors.find(x=>x.id===k.slice(7));const ppl=people(st.rsvps);return printDoc(`Programma per ${v?.name||''}`,rows(items.filter(x=>x.vendorId===v?.id))+(v?.cat==='catering'?`<p>Ospiti confermati: ${ppl.length} (${ppl.filter(p=>p.child).length} bambini). Esigenze alimentari: ${ppl.filter(p=>p.dietary).length}.</p>`:''))}
  printDoc(k==='all'?'Programma della giornata':L.dayPhase[k],rows(k==='all'?items:items.filter(x=>x.phase===k)));
 }
 function printCatering(){const iss=seatingIssues(st.org,st.rsvps),tn=id=>st.org.tables.find(t=>t.id===id)?.name||'Da assegnare',pp=people(st.rsvps);
  printDoc('Lista per il catering',`<p>Ospiti confermati: ${pp.length} · bambini: ${pp.filter(p=>p.child).length}</p><table><tr><th>Tavolo</th><th>Ospite</th><th>Esigenze alimentari</th></tr>${pp.filter(p=>p.dietary||p.child).sort((a,b)=>tn(st.org.seating[a.key]).localeCompare(tn(st.org.seating[b.key]))).map(p=>`<tr><td>${h(tn(st.org.seating[p.key]))}</td><td>${h(p.name)}${p.child?' (bambino)':''}</td><td>${h(p.dietary)}</td></tr>`).join('')}</table>${iss.unseated.length?`<p>${iss.unseated.length} ospiti ancora senza tavolo.</p>`:''}`)}
 function printTables(){const pp=people(st.rsvps);printDoc('Disposizione dei tavoli',st.org.tables.map(t=>`<h2>${h(t.name)} · ${pp.filter(p=>st.org.seating[p.key]===t.id).length}/${t.seats}</h2><ul>${pp.filter(p=>st.org.seating[p.key]===t.id).map(p=>`<li>${h(p.name)}${p.child?' (bambino)':''}${p.dietary?' — '+h(p.dietary):''}</li>`).join('')}</ul>`).join(''))}

 // Eventi
 root.addEventListener('click',e=>{const b=e.target.closest('button,[data-org-edit]');if(!b)return;const ds=b.dataset;
  if(ds.orgTab){st.tab=ds.orgTab;history.replaceState({},'',`/organizer?id=${project.id}&sez=${st.tab}`);render();scrollTo({top:0,left:0,behavior:'instant'})}
  else if(ds.orgView){const [k,v]=ds.orgView.split(':');st.view[k]=v;render();scrollTo({top:0,left:0,behavior:'instant'})}
  else if(ds.orgGf){st.filter.g=ds.orgGf;render()}
  else if(ds.orgEdit){const [k,id]=ds.orgEdit.split(':');edit(k,id)}
  else if(ds.orgAdd)edit(ds.orgAdd);
  else if(ds.orgPerson)pickTable(ds.orgPerson);
  else if(ds.orgDaymode!==undefined){st.dayMode=!st.dayMode;render()}
  else if(ds.orgDm){const [id,s]=ds.orgDm.split(':');change(()=>{st.org.day.items.find(x=>x.id===id).status=s})}
  else if(ds.orgPrintday)printDay(ds.orgPrintday);
  else if(ds.orgCatering!==undefined)printCatering();
  else if(ds.orgPrint!==undefined){if(st.tab==='tables')printTables();else if(st.tab==='day')printDay('all');else window.print()}
 });
 root.addEventListener('change',e=>{const t=e.target,ds=t.dataset;
  if(ds.orgDone)change(()=>{st.org.tasks.find(x=>x.id===ds.orgDone).status=t.checked?'completata':'da-iniziare'});
  else if(ds.orgCheck)change(()=>{st.org.day.checklists.find(x=>x.id===ds.orgCheck).done=t.checked});
  else if(ds.orgTf!==undefined){st.filter[ds.orgTf]=t.value;render()}
  else if(ds.orgDby!==undefined){st.filter.dby=t.value;render()}
  else if(ds.orgProject!==undefined)location.href=`/organizer?id=${t.value}`;
 });
 root.addEventListener('input',e=>{if(e.target.dataset.orgQ!==undefined){st.filter.q=e.target.value;const pos=e.target.selectionStart;render();const q=root.querySelector('[data-org-q]');q.focus();q.setSelectionRange(pos,pos)}});
 // Trascinamento: invitati sui tavoli (HTML5) e tavoli nella piantina (pointer).
 root.addEventListener('dragstart',e=>{const k=e.target.dataset?.orgPerson;if(k)e.dataTransfer.setData('text/plain',k)});
 root.addEventListener('dragover',e=>{if(e.target.closest('[data-org-drop]'))e.preventDefault()});
 root.addEventListener('drop',e=>{const z=e.target.closest('[data-org-drop]'),k=e.dataTransfer.getData('text/plain');if(z&&k){e.preventDefault();seat([k],z.dataset.orgDrop)}});
 root.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-org-ptable]'),plan=t?.closest('[data-org-plan]');if(!t||e.button!==0)return;
  const r=plan.getBoundingClientRect(),tb=st.org.tables.find(x=>x.id===t.dataset.orgPtable);let moved=false;t.setPointerCapture(e.pointerId);
  const move=ev=>{moved=true;tb.x=Math.round(Math.min(92,Math.max(0,(ev.clientX-r.left)/r.width*100-4)));tb.y=Math.round(Math.min(88,Math.max(0,(ev.clientY-r.top)/r.height*100-6)));t.style.left=tb.x+'%';t.style.top=tb.y+'%'};
  const up=()=>{t.removeEventListener('pointermove',move);t.removeEventListener('pointerup',up);if(moved){save()}else edit('table',tb.id)};
  t.addEventListener('pointermove',move);t.addEventListener('pointerup',up)});
 root.addEventListener('keydown',e=>{const t=e.target.closest?.('[data-org-ptable]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();edit('table',t.dataset.orgPtable)}});
 load();
}
