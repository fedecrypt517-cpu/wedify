import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {initWaxSealRenderer} from './seal3d.js';
import {escapeHtml as h,safeLink,zonedTimestamp,formatDuration,renderQRCodeSvg} from './shared.js';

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
 case 'rsvp':return `<section id="rsvp" class="invite-panel rsvp-panel reveal-me"><p class="eyebrow">Un piccolo gesto</p><h2>Conferma la tua <i>presenza</i></h2><p class="body-copy">Non vediamo l'ora di festeggiare con te. Fai sapere se ci sarai.</p><div class="rsvp-form-wrap"><form class="rsvp-form" data-rsvp><label>Il tuo nome<input name="name" maxlength="100" required autocomplete="name" placeholder="Nome e cognome" value="${h(ctx.greeting||'')}"/></label><label>Indirizzo email <span class="optional">facoltativo</span><input name="email" type="email" autocomplete="email" maxlength="160" placeholder="nome@email.it"/></label><fieldset><legend>Parteciperai?</legend><label class="radio-choice"><input type="radio" name="attending" value="yes" checked/> Sarò presente</label><label class="radio-choice"><input type="radio" name="attending" value="no"/> Non potrò esserci</label></fieldset><div class="attendance-counts"><label>Adulti<input type="number" name="adults" min="0" max="${Number(ctx.maxGuests||2)}" value="1"/></label><label>Bambini<input type="number" name="children" min="0" max="${Number(ctx.maxGuests||2)}" value="0"/></label></div><p class="max-guests">Massimo ${Number(ctx.maxGuests||2)} partecipanti per questa risposta.</p><label>Esigenze alimentari <span class="optional">facoltativo</span><textarea name="dietary" maxlength="280" rows="2" placeholder="Allergie, intolleranze…"></textarea></label><label>Un messaggio per noi <span class="optional">facoltativo</span><textarea name="notes" maxlength="400" rows="2" placeholder="Scrivi un pensiero…"></textarea></label><label class="consent"><input type="checkbox" name="consent" required/> Acconsento al trattamento dei dati inseriti esclusivamente per gestire la partecipazione all'evento.</label><label class="honeypot" aria-hidden="true">Sito web<input name="website" tabindex="-1" autocomplete="off"/></label><button class="rsvp-stamp" type="submit"><span class="stamp-inner">RSVP</span><span class="stamp-sub">Conferma</span></button><p class="form-message" aria-live="polite"></p></form></div></section>`;
 case 'thankYou':return `<section id="thankYou" class="invite-panel thanks-panel reveal-me"><div class="invite-corner invite-corner-br">${renderFloral(design.style)}</div><p class="eyebrow">Con tutto il nostro amore</p><h2>Grazie <i>di cuore</i></h2><p class="body-copy">${h(doc.thankYou)}</p><div class="thanks-monogram">${h(design.monogram)}</div><p class="signature">${h(couple.one)} &amp; ${h(couple.two)}</p></section>`;
 default:return'';
 }
}
function formatWeddingDate(c){try{return new Intl.DateTimeFormat('it-IT',{timeZone:c.timezone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(zonedTimestamp(c.dateLocal,c.timezone)))}catch{return c.dateLocal.slice(0,10)}}
export function mountInvitation(target,doc,{preview=false,slug='',guestToken='',greeting='',maxGuests=2}={}){
 if(target._veloraCleanup)target._veloraCleanup();
 const d=doc.design,colors=d.palette||{},stageName=String(d.style||'botanical').replace(/[^a-z-]/g,'');
 const stageColors=Object.entries({'--iv-paper':colors.paper||'#f5efdf','--iv-ink':colors.ink||'#3e332a','--iv-accent':colors.accent||'#895b46','--iv-soft':colors.accentSoft||'#d8c1a7','--iv-bg':colors.background||'#ebe7df'}).map(([key,val])=>`${key}:${/^#[0-9a-fA-F]{6}$/.test(val)?val:'#eae4d8'}`).join(';');
 const monogram=h(d.monogram||'S · L');
 const waxStyle=`--wax-art:url('${waxSealAsset(d.wax)}');--wax-ink:${waxMonogramTone(d.wax)==='light'?'#efd8ba':'#674a2c'}`;
 const ctx={greeting,maxGuests};
 target.innerHTML=`<div class="invite-root style-${stageName} paper-${h(d.paper)} open-${h(d.opening)}" style="${stageColors};${waxStyle}"><section class="envelope-scene" aria-label="Busta chiusa. Tocca il sigillo per aprire"><p class="scene-overline">UN INVITO SOLO PER TE</p><div class="envelope-frame"><div class="envelope-object"><div class="envelope-back"></div><div class="envelope-liner">${renderFloral(stageName)}</div><div class="envelope-letter"><span class="mini-monogram">${monogram}</span><span class="mini-title">Un giorno speciale</span></div><div class="envelope-wing-left"></div><div class="envelope-wing-right"></div><div class="envelope-bottom"></div><div class="envelope-flap"></div><div class="envelope-seams"></div><div class="seal-glow"></div><button class="wax-seal wax-${h(d.wax)}" type="button" data-action="open" aria-label="Rompi il sigillo e apri l'invito"><span class="wax-inner">${monogram}</span><span class="wax-crack"></span></button><div class="seal-fragments" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div class="light-beams" aria-hidden="true"></div></div></div><p class="scene-instruction">TOCCA IL SIGILLO PER APRIRE</p><p class="scene-footnote">${h(doc.couple.one)} &amp; ${h(doc.couple.two)}</p><button class="skip-motion" type="button" data-action="skip">Salta animazione</button></section><div class="invitation-content" hidden>${(doc.sections||[]).map(section=>sectionContent(section,doc,ctx)).join('')}<footer class="invite-footer">${doc.branding?.whiteLabel?'':`<span>REALIZZATO CON VÉLORA</span>`}</footer></div><button class="music-control" type="button" data-action="music" hidden aria-label="Attiva o disattiva musica">♫ <span>Musica</span></button><div class="audio-warning" hidden role="status">La musica non è partita automaticamente. <button type="button" data-action="music">Attiva musica</button></div>${preview?'<div class="preview-ribbon">ANTEPRIMA · DATI DIMOSTRATIVI</div>':''}</div>`;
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
  setPhase('cracking');const speed={'soft':1,'cinematic':1.15,'petals':1.35,'heritage':1.25,'noir':1.25}[d.opening]||1;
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
 const onChange=event=>{if(event.target?.name==='attending'){
  const form=event.target.closest('form');if(!form)return;const no=form.querySelector('input[name="attending"]:checked')?.value==='no';
  const a=form.querySelector('[name="adults"]'),c=form.querySelector('[name="children"]');a.value=no?'0':'1';c.value='0';a.disabled=no;c.disabled=no;
 }};
 const onSubmit=async(event)=>{
  if(!event.target.matches('[data-rsvp]'))return;event.preventDefault();const form=event.target,msg=form.querySelector('.form-message'),button=form.querySelector('[type=submit]');
  const data=new FormData(form),attending=data.get('attending')==='yes',payload={guestToken,attending,name:String(data.get('name')||''),email:String(data.get('email')||''),adults:attending?Number(data.get('adults')):0,children:attending?Number(data.get('children')):0,dietary:String(data.get('dietary')||''),notes:String(data.get('notes')||''),website:String(data.get('website')||''),consent:data.get('consent')==='on'};
  if(payload.adults+payload.children>maxGuests){msg.textContent=`Numero massimo: ${maxGuests} partecipanti`;return}
  button.disabled=true;msg.textContent='Invio della conferma…';
  try{
   if(preview){await new Promise(r=>setTimeout(r,250));}
   else{const res=await fetch(`/api/public/${encodeURIComponent(slug)}/rsvp`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const data=await res.json();if(!res.ok)throw new Error(data.error||'Errore invio');}
   msg.textContent='Grazie! La tua risposta è stata registrata.';form.classList.add('is-submitted');button.querySelector('.stamp-inner').textContent='✓';button.querySelector('.stamp-sub').textContent='Confermato';
  }catch(e){msg.textContent=e.message;button.disabled=false}
 };
 root.addEventListener('click',onClick);root.addEventListener('change',onChange);root.addEventListener('submit',onSubmit);
 target._veloraCleanup=()=>{destroyed=true;cleanupWax();timers.forEach(t=>clearTimeout(t));clearInterval(clockId);revealObserver?.disconnect();audio.pause();audio.src='';root.removeEventListener('click',onClick);root.removeEventListener('change',onChange);root.removeEventListener('submit',onSubmit)};
 return target._veloraCleanup;
}
async function boot(){
 const root=document.getElementById('invitation-root');if(!root)return;
 if(location.pathname==='/preview'){
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='VELORA_PREVIEW'||!e.data.document)return;mountInvitation(root,e.data.document,{preview:true,maxGuests:e.data.document.rsvp?.maxGeneralGuests||2})});
  window.parent.postMessage({type:'VELORA_PREVIEW_READY'},location.origin);
 }else{
  const slug=decodeURIComponent(location.pathname.split('/')[2]||''),guest=new URLSearchParams(location.search).get('guest')||'';
  try{const r=await fetch(`/api/public/${encodeURIComponent(slug)}${guest?'?guest='+encodeURIComponent(guest):''}`);const data=await r.json();if(!r.ok)throw new Error(data.error||'Invito non disponibile');
   document.title=`${data.couple.one} & ${data.couple.two} · Invito di matrimonio`;
   mountInvitation(root,data,{slug,guestToken:data.guestToken,greeting:data.greeting,maxGuests:data.maxGuests});
  }catch(e){root.innerHTML=`<div class="invite-error"><h1>Invito non disponibile</h1><p>${h(e.message)}</p></div>`}
 }
}
if(typeof document!=='undefined')boot();
