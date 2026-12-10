import './veil.js';   // per primo: maschera i nomi delle grafiche prima di ogni disegno
import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {initWaxSealRenderer} from './seal3d.js';
import {escapeHtml as h,safeLink,zonedTimestamp,formatDuration,renderQRCodeSvg} from './shared.js';
import {mountAtelier} from './atelier.js';
import {formatWeddingDate,bindRsvp} from './invite-runtime.js';

const renderFloral=(variant='botanical')=>{
 const night=variant==='noir'||variant==='heritage';
 const color=night?'#ae926d':'#889079';
 return `<svg class="floral-drawing" viewBox="0 0 240 300" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="1.35" stroke-linecap="round" opacity=".75"><path d="M15 10 C82 65 45 130 125 197 S143 260 220 294"/><path d="M36 30 Q92 20 122 54 M40 71 Q18 41 5 54 M62 114 Q123 92 134 107 M76 150 Q20 138 21 110 M115 182 Q171 139 183 156 M130 220 Q90 225 84 255 M175 267 Q215 234 232 240"/></g><g fill="${color}" opacity=".38"><ellipse cx="85" cy="32" rx="25" ry="8" transform="rotate(-27 85 32)"/><ellipse cx="9" cy="52" rx="21" ry="7" transform="rotate(51 9 52)"/><ellipse cx="112" cy="98" rx="26" ry="8" transform="rotate(-18 112 98)"/><ellipse cx="21" cy="120" rx="23" ry="8" transform="rotate(32 21 120)"/><ellipse cx="160" cy="153" rx="25" ry="8" transform="rotate(-35 160 153)"/><ellipse cx="85" cy="254" rx="24" ry="8" transform="rotate(56 85 254)"/><ellipse cx="216" cy="240" rx="20" ry="7" transform="rotate(-27 216 240)"/></g><g fill="${variant==='garden'?'#cf9b9f':night?'#b6996c':'#e4b8ad'}" fill-opacity=".65"><circle cx="61" cy="70" r="8"/><circle cx="69" cy="73" r="6"/><circle cx="55" cy="81" r="6"/><circle cx="181" cy="203" r="7"/><circle cx="190" cy="211" r="6"/><circle cx="172" cy="215" r="6"/></g></svg>`;
};
const imgOrBlank=(url,alt='Fotografia')=>safeLink(url)?`<img src="${h(safeLink(url))}" alt="${h(alt)}" loading="lazy"/>`:'';
function sectionContent(section,doc,ctx){
 const {couple,venue,design}=doc,names=`${h(couple.one)} <span class="ampersand">&amp;</span> ${h(couple.two)}`;
 switch(section){
 case 'hero':return `<section id="hero" class="invite-panel hero-panel reveal-me"><div class="invite-corner invite-corner-tl">${renderFloral(design.style)}</div><div class="invite-corner invite-corner-br">${renderFloral(design.style)}</div><div class="hero-ornament">✧ &nbsp; ${h(design.monogram)} &nbsp; ✧</div><p class="eyebrow">Con gioia vi invitiamo</p>${ctx.greeting?`<p class="greeting">${h(ctx.greeting)}</p>`:''}<h1 class="couple-names">${names}</h1><div class="fine-rule"></div><p class="hero-copy">${h(couple.intro)}</p><p class="date-label">${h(formatWeddingDate(couple))}</p><div class="scroll-indication"><span>Scorri e scopri la nostra storia</span><span class="scroll-arrow">↓</span></div></section>`;
 case 'countdown':return `<section id="countdown" class="invite-panel countdown-panel reveal-me"><p class="eyebrow">Il grande giorno si avvicina</p><h2>Manca poco al nostro <i>Sì</i></h2><div class="countdown-values" data-countdown><div><strong>—</strong><span>giorni</span></div><div><strong>—</strong><span>ore</span></div><div><strong>—</strong><span>min</span></div><div><strong>—</strong><span>sec</span></div></div><p class="small-quote">Ogni secondo ci porta più vicini.</p></section>`;
 case 'location':return `<section id="location" class="invite-panel location-panel reveal-me"><p class="eyebrow">Dove tutto avrà inizio</p><h2>Il luogo del <i>nostro Sì</i></h2><div class="venue-photo">${doc.venue.images.length?imgOrBlank(doc.venue.images[0],venue.name):`<div class="venue-placeholder"><span class="sun"></span><span class="villa"></span><span class="trees"></span></div>`}<span class="image-caption">${h(venue.name)}</span></div><h3>${h(venue.name)}</h3><p class="body-copy">${h(venue.description)}</p><p class="address">${h(venue.address)}</p>${doc.venue.images.length>1?`<div class="venue-gallery">${doc.venue.images.slice(1).map((x,i)=>imgOrBlank(x,`${venue.name} — ${i+2}`)).join('')}</div>`:''}</section>`;
 case 'map':return `<section id="map" class="invite-panel map-panel reveal-me"><p class="eyebrow">Come raggiungerci</p><h2>Segui la <i>strada</i></h2><div class="map-art" aria-hidden="true"><div class="map-road map-road-a"></div><div class="map-road map-road-b"></div><div class="map-road map-road-c"></div><div class="map-marker">✦</div><span class="map-watermark">${h(venue.name)}</span></div><p class="body-copy">${h(venue.address)}</p>${safeLink(venue.mapsUrl)?`<a href="${h(safeLink(venue.mapsUrl))}" rel="noopener noreferrer" target="_blank" class="invite-button">Apri su Google Maps ↗</a>`:'<p>Indicazioni in preparazione</p>'}</section>`;
 case 'schedule':return `<section id="schedule" class="invite-panel schedule-panel reveal-me"><p class="eyebrow">Il nostro matrimonio</p><h2>Una giornata da <i>ricordare</i></h2><div class="schedule-line">${(doc.schedule||[]).map((item,index)=>`<div class="schedule-event"><time>${h(item.time)}</time><span class="event-dot"></span><div><h3>${h(item.title)}</h3><p>${h(item.detail||'')}</p></div></div>`).join('')}</div><p class="small-quote">Sarà bellissimo festeggiare insieme.</p></section>`;
 case 'photoAlbum':return `<section id="photoAlbum" class="invite-panel album-panel reveal-me"><p class="eyebrow">I nostri ricordi</p><h2>Condividi un <i>momento</i></h2><p class="body-copy">Durante la giornata, raccogliamo insieme fotografie e ricordi. Inquadra il codice o apri il nostro album condiviso.</p>${safeLink(doc.albumUrl)?`<div class="qr-frame">${renderQRCodeSvg(doc.albumUrl)}</div><a href="${h(safeLink(doc.albumUrl))}" class="invite-button" target="_blank" rel="noopener noreferrer">Apri l’album fotografico ↗</a>`:'<div class="album-placeholder"><span>▦</span><p>Album fotografico disponibile prossimamente</p></div>'}<p class="album-notice">Per caricare foto, verifica che l'album esterno consenta i contributi degli invitati.</p></section>`;
 case 'rsvp':return `<section id="rsvp" class="invite-panel rsvp-panel reveal-me"><p class="eyebrow">Un piccolo gesto</p><h2>Conferma la tua <i>presenza</i></h2><p class="body-copy">Non vediamo l'ora di festeggiare con te. Fai sapere se ci sarai.</p><div class="rsvp-form-wrap"><form class="rsvp-form" data-rsvp><label>Il tuo nome<input name="name" maxlength="100" required autocomplete="name" placeholder="Nome e cognome" value="${h(ctx.greeting||'')}"/></label><label>Indirizzo email <span class="optional">facoltativo</span><input name="email" type="email" autocomplete="email" maxlength="160" placeholder="nome@email.it"/></label><fieldset><legend>Parteciperai?</legend><label class="radio-choice"><input type="radio" name="attending" value="yes" checked/> Sarò presente</label><label class="radio-choice"><input type="radio" name="attending" value="no"/> Non potrò esserci</label></fieldset><div class="attendance-counts"><label>Adulti<input type="number" name="adults" min="0" max="${Number(ctx.maxGuests||2)}" value="1"/></label><label>Bambini<input type="number" name="children" min="0" max="${Number(ctx.maxGuests||2)}" value="0"/></label></div><label>Esigenze alimentari <span class="optional">facoltativo</span><textarea name="dietary" maxlength="280" rows="2" placeholder="Allergie, intolleranze…"></textarea></label><label>Un messaggio per noi <span class="optional">facoltativo</span><textarea name="notes" maxlength="400" rows="2" placeholder="Scrivi un pensiero…"></textarea></label><label class="consent"><input type="checkbox" name="consent" required/> Acconsento al trattamento dei dati inseriti esclusivamente per gestire la partecipazione all'evento.</label><label class="honeypot" aria-hidden="true">Sito web<input name="website" tabindex="-1" autocomplete="off"/></label><button class="rsvp-stamp" type="submit"><span class="stamp-inner">RSVP</span><span class="stamp-sub">Conferma</span></button><p class="form-message" aria-live="polite"></p></form></div></section>`;
 case 'thankYou':return `<section id="thankYou" class="invite-panel thanks-panel reveal-me"><div class="invite-corner invite-corner-br">${renderFloral(design.style)}</div><p class="eyebrow">Con tutto il nostro amore</p><h2>Grazie <i>di cuore</i></h2><p class="body-copy">${h(doc.thankYou)}</p><div class="thanks-monogram">${h(design.monogram)}</div><p class="signature">${h(couple.one)} &amp; ${h(couple.two)}</p></section>`;
 default:return'';
 }
}
export function mountInvitation(target,doc,{preview=false,hints=preview,slug='',guestToken='',greeting='',maxGuests=2,focus=null}={}){
 if(target._wedifyCleanup)target._wedifyCleanup();
 // Motore Atelier per i nuovi inviti; i documenti senza engine restano sul motore classico (versioni pubblicate immutabili).
 if(doc.design?.engine==='atelier')return mountAtelier(target,doc,{preview,hints,slug,guestToken,greeting,maxGuests,focus});
 const d=doc.design,colors=d.palette||{},stageName=String(d.style||'botanical').replace(/[^a-z-]/g,'');
 const stageColors=Object.entries({'--iv-paper':colors.paper||'#f5efdf','--iv-ink':colors.ink||'#3e332a','--iv-accent':colors.accent||'#895b46','--iv-soft':colors.accentSoft||'#d8c1a7','--iv-bg':colors.background||'#ebe7df'}).map(([key,val])=>`${key}:${/^#[0-9a-fA-F]{6}$/.test(val)?val:'#eae4d8'}`).join(';');
 const monogram=h(d.monogram||'S · L');
 const waxStyle=`--wax-art:url('${waxSealAsset(d.wax)}');--wax-ink:${waxMonogramTone(d.wax)==='light'?'#efd8ba':'#674a2c'}`;
 const ctx={greeting,maxGuests};
 target.innerHTML=`<div class="invite-root style-${stageName} paper-${h(d.paper)} open-${h(d.opening)}" style="${stageColors};${waxStyle}"><section class="envelope-scene" aria-label="Busta chiusa. Tocca il sigillo per aprire"><p class="scene-overline">UN INVITO SOLO PER TE</p><div class="envelope-frame"><div class="envelope-object"><div class="envelope-back"></div><div class="envelope-liner">${renderFloral(stageName)}</div><div class="envelope-letter"><span class="mini-monogram">${monogram}</span><span class="mini-title">Un giorno speciale</span></div><div class="envelope-wing-left"></div><div class="envelope-wing-right"></div><div class="envelope-bottom"></div><div class="envelope-flap"></div><div class="envelope-seams"></div><div class="seal-glow"></div><button class="wax-seal wax-${h(d.wax)}" type="button" data-action="open" aria-label="Rompi il sigillo e apri l'invito"><span class="wax-inner">${monogram}</span><span class="wax-crack"></span></button><div class="seal-fragments" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div class="light-beams" aria-hidden="true"></div></div></div><p class="scene-instruction">TOCCA IL SIGILLO PER APRIRE</p><p class="scene-footnote">${h(doc.couple.one)} &amp; ${h(doc.couple.two)}</p><button class="skip-motion" type="button" data-action="skip">Salta animazione</button></section><div class="invitation-content" hidden>${(doc.sections||[]).map(section=>sectionContent(section,doc,ctx)).join('')}<footer class="invite-footer">${doc.branding?.whiteLabel?'':`<span>REALIZZATO CON WEDIFY</span>`}</footer></div><button class="music-control" type="button" data-action="music" hidden aria-label="Attiva o disattiva musica">♫ <span>Musica</span></button><div class="audio-warning" hidden role="status">La musica non è partita automaticamente. <button type="button" data-action="music">Attiva musica</button></div>${preview?'<div class="preview-ribbon">ANTEPRIMA · DATI DIMOSTRATIVI</div>':''}</div>`;
 const root=target.querySelector('.invite-root'),scene=root.querySelector('.envelope-scene'),content=root.querySelector('.invitation-content'),wax=root.querySelector('[data-action=open]'),musicBtn=root.querySelector('.music-control'),warning=root.querySelector('.audio-warning');
 const cleanupWax=d.sealRenderMode==='webgl'?initWaxSealRenderer(wax,d.wax):()=>{};
 const timers=[],audio=new Audio(),musicSrc=safeLink(doc.music?.src);let phase='sealed',opening=false,revealObserver=null,clockId=null,destroyed=false;
 audio.preload='none';audio.loop=true;audio.volume=Math.max(0,Math.min(1,Number(doc.music?.volume??.65)));
 if(musicSrc)audio.src=musicSrc;
 function setPhase(next){phase=next;root.classList.remove('is-cracking','is-opening','is-extracting','is-ready');root.classList.add(`is-${next}`);}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function showContent(){
   setPhase('ready');scene.hidden=true;content.hidden=false;musicBtn.hidden=!musicSrc;root.querySelector('.skip-motion')?.setAttribute('hidden','');
   window.scrollTo({top:0,behavior:'instant'});
   if('IntersectionObserver' in window && !reduced){revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');revealObserver.unobserve(e.target)}}),{threshold:.08});root.querySelectorAll('.reveal-me').forEach(el=>revealObserver.observe(el));}
   else root.querySelectorAll('.reveal-me').forEach(el=>el.classList.add('is-visible'));
   updateClock();clockId=window.setInterval(updateClock,1000);
 }
 function playMusic(){
  if(!musicSrc)return;
  try{
   audio.currentTime=Math.max(0,Number(doc.music.startAtSeconds)||0);
   const result=audio.play();
   if(result&&typeof result.then==='function')result.then(()=>{if(!destroyed){musicBtn.classList.add('is-on');warning.hidden=true;fadeIn();}}).catch(()=>{if(!destroyed){warning.hidden=false;musicBtn.classList.remove('is-on')}});
  }catch{warning.hidden=false}
 }
 function fadeIn(){const max=Math.max(0,Math.min(1,Number(doc.music?.volume??.65))),ms=Number(doc.music?.fadeInMs)||0;if(ms<=0)return;audio.volume=0;const started=performance.now();
  function tick(){if(destroyed||audio.paused)return;audio.volume=Math.min(max,max*((performance.now()-started)/ms));if(audio.volume<max)requestAnimationFrame(tick)}requestAnimationFrame(tick);
 }
 function startOpening(skip=false){if(opening)return;opening=true;wax.disabled=true;
  if(!skip)playMusic();
  if(reduced||skip){showContent();return;}
  setPhase('cracking');const speed={'soft':1,'cinematic':1.15,'petals':1.35,'heritage':1.25}[d.opening]||1;
  const later=(fn,ms)=>timers.push(window.setTimeout(fn,Math.round(ms*speed)));
  later(()=>setPhase('opening'),470);later(()=>setPhase('extracting'),1310);later(showContent,2300);
 }
 function updateClock(){const el=root.querySelector('[data-countdown]');if(!el)return;const time=zonedTimestamp(doc.couple.dateLocal,doc.couple.timezone),vals=formatDuration(time-Date.now());
  [vals.days,vals.hours,vals.minutes,vals.seconds].forEach((v,i)=>{const n=el.children[i]?.querySelector('strong');if(n)n.textContent=String(v).padStart(2,'0')});
 }
 const onClick=(event)=>{
  const btn=event.target.closest('[data-action]');if(!btn)return;
  const action=btn.dataset.action;
  if(action==='open')startOpening(false);
  if(action==='skip')startOpening(true);
  if(action==='music'){
   if(!musicSrc)return;
   if(audio.paused){try{const result=audio.play();if(result?.then)result.then(()=>{warning.hidden=true;musicBtn.classList.add('is-on')}).catch(()=>warning.hidden=false)}catch{warning.hidden=false}}
   else{audio.pause();musicBtn.classList.remove('is-on')}
  }
 };
 root.addEventListener('click',onClick);const unRsvp=bindRsvp(root,{preview,slug,guestToken,maxGuests});
 target._wedifyCleanup=()=>{destroyed=true;cleanupWax();timers.forEach(t=>clearTimeout(t));clearInterval(clockId);revealObserver?.disconnect();audio.pause();audio.src='';root.removeEventListener('click',onClick);unRsvp()};
 return target._wedifyCleanup;
}
// Studio: le caselle di testo si selezionano, trascinano e ruotano nell'anteprima; lo studio riceve le modifiche e le salva.
function editTextBoxes(root){
 document.body.classList.add('tb-editing');
 let doc=null,key=null,drag=null;const knob=document.createElement('div');knob.className='tb-rotate';knob.textContent='↻';knob.title='Ruota';knob.hidden=true;document.body.append(knob);
 // Maniglie: angoli, alto e basso = dimensione col lato opposto fermo; destra e sinistra = larghezza (il testo va a capo).
 const handles=['nw','ne','sw','se','w','e','n','s'].map(p=>{const d=document.createElement('div');d.className='tb-handle tb-h-'+p;d.dataset.h=p;d.hidden=true;document.body.append(d);return d});
 // Cestino rosso: compare tenendo premuto (o con doppio clic) un decoro, standard o aggiunto.
 const trash=document.createElement('button');trash.type='button';trash.className='tb-trash';trash.setAttribute('aria-label','Elimina decoro');trash.title='Elimina decoro';trash.hidden=true;
 trash.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>';document.body.append(trash);
 let trashKey=null;const isDeco=t=>t.matches('.corner,.vborder,.divider,.deco-free,.wc');
 trash.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});
 trash.addEventListener('click',()=>{if(!trashKey)return;window.parent.postMessage({type:'WEDIFY_DECO_DELETE',key:trashKey},location.origin);trashKey=null;key=null;place()});
 // Col dito (telefono, tablet) i comandi si allontanano dalla casella: le maniglie hanno un'area da toccare più ampia.
 const coarse=matchMedia('(pointer:coarse)').matches;
 const el=()=>key&&root.querySelector(`[data-tb="${key}"]`);
 const post=(k,patch={},o={})=>window.parent.postMessage({type:'WEDIFY_TEXTBOX',key:k,patch,...o},location.origin);
 const place=()=>{const t=el();root.querySelectorAll('.tb-selected').forEach(x=>x!==t&&x.classList.remove('tb-selected'));if(!t){knob.hidden=true;trash.hidden=true;handles.forEach(d=>d.hidden=true);return}t.classList.add('tb-selected');const r=t.getBoundingClientRect();knob.hidden=false;knob.style.left=r.left+r.width/2+'px';knob.style.top=Math.max(14,r.top-(coarse?40:22))+'px';trash.hidden=trashKey!==key;trash.style.left=Math.max(22,Math.min(document.documentElement.clientWidth-22,coarse?r.left+r.width/2+52:r.right+6))+'px';trash.style.top=Math.max(22,coarse?r.top-40:r.top-6)+'px';
  const cx=v=>Math.min(document.documentElement.clientWidth-7,Math.max(7,v)),X={w:cx(r.left-4),e:cx(r.right+4)},Y={n:r.top-4,s:r.bottom+4};for(const d of handles){const p=d.dataset.h,hz=p.replace(/[ns]/,''),vt=p.replace(/[we]/,'');d.hidden=false;d.style.left=(hz?X[hz]:r.left+r.width/2)+'px';d.style.top=(vt?Y[vt]:r.top+r.height/2)+'px'}};
 // La pagina dell'invito è ingrandita (zoom): le misure di layout vanno portate in pixel dello schermo come i movimenti del dito.
 const zoomOf=t=>parseFloat(getComputedStyle(t.closest('main')||t).zoom)||1;
 const width=t=>{const s=t.closest('section')||root,cs=getComputedStyle(s);return (s.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))*zoomOf(t)||1};
 const r1=v=>Math.round(v*10)/10,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const HOLD_MS=450;let hold=null,lastDown={k:null,t:0},lastTap={k:null,t:0};
 const arm=(t,e)=>{t.classList.add('tb-armed');if(isDeco(t))trashKey=key;place();const b=doc?.design?.textBoxes?.[key]||{};drag={mode:'move',t,x:e.clientX,y:e.clientY,dx:b.dx||0,dy:b.dy||0,w:width(t),patch:{}};try{t.setPointerCapture(e.pointerId)}catch{}};
 root.addEventListener('pointerdown',e=>{
  const t=e.target.closest('[data-tb]');
  if(!t){trashKey=null;if(key){key=null;place();post(null)}return}
  e.preventDefault();
  // Col dito la pressione può essere l'inizio di uno scorrimento: si seleziona al rilascio se il dito non si è mosso (tocco)
  // o dopo la pressione prolungata, che avvia anche lo spostamento. Così scorrere l'invito non apre il pannello.
  if(e.pointerType!=='mouse'){clearTimeout(hold?.id);const p={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId};hold={t,x:p.clientX,y:p.clientY,id:setTimeout(()=>{hold=null;select(t,{open:false});arm(t,p);drag.touch=true;navigator.vibrate?.(15)},HOLD_MS)};return}
  select(t);
  // Un clic seleziona e apre il pannello. Un testo si sposta con doppio clic; un'immagine si trascina subito e col doppio clic si sostituisce.
  // PointerEvent.detail vale sempre 0: il doppio clic si riconosce da due pressioni sulla stessa casella entro 400 ms.
  const dbl=lastDown.k===key&&e.timeStamp-lastDown.t<400;lastDown={k:key,t:e.timeStamp};
  if(dbl&&isDeco(t))return post(key,{},{replace:true});
  if(dbl||isDeco(t))return arm(t,e);
 });
 const select=(t,o)=>{if(t.dataset.tb!==trashKey)trashKey=null;const was=key;key=t.dataset.tb;place();if(key!==was)post(key,{},o)};
 // Tocco: seleziona senza aprire il pannello (si apre con la pressione prolungata); doppio tocco su un'immagine: menu per sostituirla.
 root.addEventListener('pointerup',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<=8){clearTimeout(hold.id);const t=hold.t;hold=null;select(t,{open:!isDeco(t)});
  const two=lastTap.k===key&&e.timeStamp-lastTap.t<400;lastTap={k:key,t:e.timeStamp};if(two&&isDeco(t)){lastTap={k:null,t:0};post(key,{},{replace:true})}}});
 root.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>8){clearTimeout(hold.id);hold=null}});
 root.addEventListener('pointercancel',()=>{clearTimeout(hold?.id);hold=null;end()});
 root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-tb]'))e.preventDefault()});
 // Durante lo spostamento col dito la pagina non deve scorrere.
 document.addEventListener('touchmove',e=>{if(drag?.mode==='move')e.preventDefault()},{passive:false});
 knob.addEventListener('pointerdown',e=>{const t=el();if(!t)return;e.preventDefault();const r=t.getBoundingClientRect();drag={mode:'rot',t,cx:r.left+r.width/2,cy:r.top+r.height/2,patch:{}};knob.setPointerCapture(e.pointerId)});
 for(const d of handles)d.addEventListener('pointerdown',e=>{const t=el();if(!t)return;e.preventDefault();e.stopPropagation();const r=t.getBoundingClientRect(),b=doc?.design?.textBoxes?.[key]||{},p=d.dataset.h;
  const sx=p.includes('e')?1:p.includes('w')?-1:0,sy=p.includes('s')?1:p.includes('n')?-1:0,anchor={x:sx>0?r.left:sx<0?r.right:r.left+r.width/2,y:sy>0?r.top:r.bottom};
  drag=sy?{mode:'scale',t,sx,sy,anchor,s:b.scale||1,dx:b.dx||0,dy:b.dy||0,w:width(t),patch:{}}:{mode:'width',t,x:e.clientX,side:sx,ow:t.offsetWidth*zoomOf(t),dx:b.dx||0,w:width(t),patch:{}};
  if(drag.mode==='scale')drag.d0=(sx?Math.hypot(e.clientX-anchor.x,e.clientY-anchor.y):Math.abs(e.clientY-anchor.y))||1;d.setPointerCapture(e.pointerId)});
 // Rilascio fuori dall'anteprima: l'iframe non riceve pointerup, quindi si chiude al primo movimento senza tasto premuto o all'uscita.
 const move=e=>{if(!drag)return;if(!e.buttons){end();return}const {t,patch}=drag;
  if(drag.mode==='move'){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3&&!patch.moved)return;patch.moved=true;
   patch.dx=r1(clamp(drag.dx+(e.clientX-drag.x)/drag.w*100,-100,100));patch.dy=r1(clamp(drag.dy+(e.clientY-drag.y)/drag.w*100,-400,400));t.style.setProperty('--dx',patch.dx);t.style.setProperty('--dy',patch.dy)}
  else if(drag.mode==='scale'){const {anchor:A,sx,sy}=drag,k=(sx?Math.hypot(e.clientX-A.x,e.clientY-A.y):Math.abs(e.clientY-A.y))/drag.d0;patch.scale=Math.round(clamp(drag.s*k,.4,3)*100)/100;t.style.setProperty('--fs',patch.scale);
   // Il lato o l'angolo opposto resta fermo: si misura dove è finito e si compensa con lo spostamento.
   // shortcut: misura sul riquadro visibile, approssimata se la casella è ruotata; per l'ancoraggio esatto servirebbe la trasformazione inversa.
   const n=t.getBoundingClientRect(),ax=sx>0?n.left:sx<0?n.right:n.left+n.width/2,ay=sy>0?n.top:n.bottom;
   patch.dx=r1(clamp((patch.dx??drag.dx)+(A.x-ax)/drag.w*100,-100,100));patch.dy=r1(clamp((patch.dy??drag.dy)+(A.y-ay)/drag.w*100,-400,400));t.style.setProperty('--dx',patch.dx);t.style.setProperty('--dy',patch.dy)}
  // Si muove solo il lato trascinato: la casella si allarga da quella parte e il centro segue di metà.
  else if(drag.mode==='width'){patch.w=r1(clamp((drag.ow+drag.side*(e.clientX-drag.x))/drag.w*100,10,150));const dw=patch.w*drag.w/100-drag.ow;patch.dx=r1(clamp(drag.dx+drag.side*dw/2/drag.w*100,-100,100));t.style.width=patch.w+'cqw';t.style.marginInline=`calc(50% - ${patch.w/2}cqw)`;t.style.maxWidth='none';t.style.setProperty('--dx',patch.dx)}
  else{let a=Math.round(Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx)*180/Math.PI+90);if(a>180)a-=360;patch.rot=a;t.style.rotate=a+'deg'}
  place()};
 const end=()=>{clearTimeout(hold?.id);hold=null;if(!drag)return;const {patch,t}=drag,moved=!!patch.moved;t.classList.remove('tb-armed');delete patch.moved;post(key,patch,drag.touch?{open:!moved}:{});drag=null};
 document.addEventListener('mouseout',e=>{if(!e.relatedTarget)end()});
 for(const x of [root,knob,...handles]){x.addEventListener('pointermove',move);x.addEventListener('pointerup',end)}
 // Parte dell'invito che si sta guardando (la più visibile): lo studio ci aggiunge i decori nuovi.
 let lastSec='';const reportSection=()=>{const main=root.querySelector('main'),open=!!main&&!main.hidden;let sec='hero',best=0;
  if(open)for(const s of root.querySelectorAll('[data-section]')){const r=s.getBoundingClientRect(),v=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);if(v>best){best=v;sec=s.dataset.section}}
  if(sec+open!==lastSec){lastSec=sec+open;window.parent.postMessage({type:'WEDIFY_SECTION',section:sec,open},location.origin)}};
 // Decoro trascinato dal catalogo dello studio: si aggiunge nella sezione e nel punto in cui viene lasciato.
 const DT='application/x-wedify-deco';
 document.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes(DT)){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 document.addEventListener('drop',e=>{if(!e.dataTransfer?.types.includes(DT))return;e.preventDefault();let p;try{p=JSON.parse(e.dataTransfer.getData(DT))}catch{return}
  const s=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-section]');let box=null;
  // Posizione di partenza di un decoro libero (centro orizzontale, 30% dell'altezza, 110px): lo spostamento è in % della larghezza utile.
  if(s){const r=s.getBoundingClientRect(),cs=getComputedStyle(s),w=s.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)||1;box={dx:(e.clientX-(r.left+r.width/2))/w*100,dy:(e.clientY-(r.top+r.height*.3+55))/w*100}}
  if(p?.art){window.parent.postMessage({type:'WEDIFY_ART_DROP',art:p.art,value:p.value,section:s?.dataset.section||'hero',box},location.origin);return}
  window.parent.postMessage({type:'WEDIFY_DECO_DROP',piece:p?.piece,mirror:!!p?.mirror,section:s?.dataset.section||'hero',box},location.origin)});
 addEventListener('scroll',()=>{place();reportSection()},{passive:true,capture:true});addEventListener('resize',place);
 // Dopo ogni modifica l'anteprima si ricarica e i testi salgono con un'animazione: le maniglie si riallineano alla fine, altrimenti col dito si tocca quella sbagliata.
 for(const ev of ['transitionend','animationend'])root.addEventListener(ev,place,true);document.fonts?.ready.then(place);root.addEventListener('click',()=>setTimeout(reportSection,2600));
 return {update(d,selected){doc=d;key=selected||null;requestAnimationFrame(()=>{place();reportSection()})}};
}
async function boot(){
 const root=document.getElementById('invitation-root');if(!root)return;
 if(location.pathname==='/preview'){
  const demo=new URLSearchParams(location.search).has('demo');const boxes=demo?null:editTextBoxes(root);
  // Studio su PC: scorrendo le schede delle sezioni, l'anteprima va alla sezione corrispondente.
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='WEDIFY_SCROLL_TO')return;const s=root.querySelector(`[data-section="${CSS.escape(String(e.data.section))}"]`),m=root.querySelector('main');if(s&&m&&!m.hidden)scrollTo({top:s.getBoundingClientRect().top+scrollY-12,behavior:'smooth'})});
  // Miniature (?tour=1): invito muto che si apre col gesto vero e poi scorre da solo fino in fondo.
  const tour=new URLSearchParams(location.search).has('tour');
  if(tour)window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='WEDIFY_PREVIEW'||!e.data.document)return;
   mountInvitation(root,{...e.data.document,music:{...e.data.document.music,src:''}},{maxGuests:2});
   setTimeout(()=>root.querySelector('[data-action=open],[data-action=untie]')?.click(),500);
   // appena compare l'invito: un attimo sulla prima pagina, poi giù a velocità di lettura
   let from=0,last=0;const roll=now=>{const m=root.querySelector('main');if(m&&!m.hidden){from||=now+900;if(now>from){if(last)scrollBy(0,(now-last)*.2);last=now;if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)return}}requestAnimationFrame(roll)};
   requestAnimationFrame(roll)});
  else window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='WEDIFY_PREVIEW'||!e.data.document)return;mountInvitation(root,e.data.document,{preview:true,hints:!demo,maxGuests:e.data.document.rsvp?.maxGeneralGuests||2,focus:e.data.focus});boxes?.update(e.data.document,e.data.selected);
   // Prova senza account: filigrana sopra l'invito, fuori dal contenuto che mountInvitation ridisegna.
   let wm=document.querySelector('.preview-watermark');if(e.data.watermark&&!wm){wm=document.createElement('div');wm.className='preview-watermark';wm.setAttribute('aria-hidden','true');document.body.append(wm)}else if(!e.data.watermark)wm?.remove()});
  window.parent.postMessage({type:'WEDIFY_PREVIEW_READY'},location.origin);
 }else{
  const slug=decodeURIComponent(location.pathname.split('/')[2]||''),guest=new URLSearchParams(location.search).get('guest')||'';
  try{const r=await fetch(`/api/public/${encodeURIComponent(slug)}${guest?'?guest='+encodeURIComponent(guest):''}`);const data=await r.json();if(!r.ok)throw new Error(data.error||'Invito non disponibile');
   document.title=`${data.couple.one} & ${data.couple.two} · Invito di matrimonio`;
   mountInvitation(root,data,{slug,guestToken:data.guestToken,greeting:data.greeting,maxGuests:data.maxGuests});
  }catch(e){root.innerHTML=`<div class="invite-error"><h1>Invito non disponibile</h1><p>${h(e.message)}</p></div>`}
 }
}
if(typeof document!=='undefined')boot();
