// Logica condivisa dai motori invito (classico e Atelier): RSVP, musica, data.
import {safeLink,zonedTimestamp} from './shared.js';

export function formatWeddingDate(c){try{return new Intl.DateTimeFormat('it-IT',{timeZone:c.timezone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(zonedTimestamp(c.dateLocal,c.timezone)))}catch{return String(c.dateLocal||'').slice(0,10)}}

export function rsvpFormHtml(h,ctx){
 const max=Number(ctx.maxGuests||2);
 return `<form class="rsvp-form" data-rsvp><label>Il tuo nome<input name="name" maxlength="100" required autocomplete="name" placeholder="Nome e cognome" value="${h(ctx.greeting||'')}"/></label><label>Indirizzo email <span class="optional">facoltativo</span><input name="email" type="email" autocomplete="email" maxlength="160" placeholder="nome@email.it"/></label><fieldset><legend>Sei invitato da parte di</legend><label class="radio-choice"><input type="radio" name="side" value="sposo" required/> Sposo</label><label class="radio-choice"><input type="radio" name="side" value="sposa"/> Sposa</label><label class="radio-choice"><input type="radio" name="side" value="amici"/> Amici</label></fieldset><fieldset><legend>Parteciperai?</legend><label class="radio-choice"><input type="radio" name="attending" value="yes" checked/> Sarò presente</label><label class="radio-choice"><input type="radio" name="attending" value="no"/> Non potrò esserci</label></fieldset><div class="attendance-counts"><label>Adulti<input type="number" name="adults" min="0" max="${max}" value="1"/></label><label>Bambini<input type="number" name="children" min="0" max="${max}" value="0"/></label></div><div class="people-names" data-people></div><p class="max-guests">Massimo ${max} partecipanti per questa risposta</p><label>Esigenze alimentari <span class="optional">facoltativo</span><textarea name="dietary" maxlength="280" rows="2" placeholder="Allergie, intolleranze…"></textarea></label><label>Un messaggio per noi <span class="optional">facoltativo</span><textarea name="notes" maxlength="400" rows="2" placeholder="Scrivi un pensiero…"></textarea></label><label class="consent"><input type="checkbox" name="consent" required/> Ho preso visione che i dati inseriti (nomi, presenza, esigenze alimentari e messaggio) saranno usati dagli sposi esclusivamente per l’organizzazione del matrimonio e non saranno ceduti a terzi</label><details class="consent-info"><summary>Leggi l’informativa</summary><p>I dati che scrivi qui sono visibili solo agli sposi, che ne sono responsabili, e servono soltanto a organizzare il matrimonio: conferme, tavoli e menu. Wedify li conserva per conto degli sposi e li cancella quando gli sposi eliminano il loro progetto. Puoi chiedere agli sposi di modificarli o cancellarli in qualsiasi momento</p></details><label class="honeypot" aria-hidden="true">Sito web<input name="website" tabindex="-1" autocomplete="off"/></label>`;
}

/** Collega il modulo RSVP (change + submit). Ritorna la funzione di pulizia. */
// Un campo nome e cognome per ogni accompagnatore e bambino (chi risponde è il primo partecipante).
function syncPeople(form){
 const box=form.querySelector('[data-people]');if(!box)return;const no=form.querySelector('input[name="attending"]:checked')?.value==='no';
 const n=no?0:Math.max(0,Number(form.querySelector('[name="adults"]').value)-1),c=no?0:Math.max(0,Number(form.querySelector('[name="children"]').value));
 const old=[...box.querySelectorAll('input')].reduce((m,i)=>(m[i.name+i.dataset.i]=i.value,m),{});
 const field=(name,i,label)=>{const el=document.createElement('label');el.textContent=label;const inp=document.createElement('input');Object.assign(inp,{name,required:true,maxLength:100,placeholder:'Nome e cognome',value:old[name+i]||''});inp.dataset.i=i;el.append(inp);return el};
 box.replaceChildren(...Array.from({length:Math.min(n,29)},(_,i)=>field('companion',i,'Accompagnatore '+(i+1))),...Array.from({length:Math.min(c,30)},(_,i)=>field('childName',i,'Bambino '+(i+1))));
}
export function bindRsvp(root,{preview=false,slug='',guestToken='',maxGuests=2,onDone}={}){
 const onChange=event=>{if(['adults','children'].includes(event.target?.name)){syncPeople(event.target.closest('form'));return}if(event.target?.name!=='attending')return;
  const form=event.target.closest('form');if(!form)return;const no=form.querySelector('input[name="attending"]:checked')?.value==='no';
  const a=form.querySelector('[name="adults"]'),c=form.querySelector('[name="children"]');a.value=no?'0':'1';c.value='0';a.disabled=no;c.disabled=no;syncPeople(form);
 };
 const onSubmit=async(event)=>{
  if(!event.target.matches('[data-rsvp]'))return;event.preventDefault();const form=event.target,msg=form.querySelector('.form-message'),button=form.querySelector('[type=submit]');
  const data=new FormData(form),attending=data.get('attending')==='yes',payload={guestToken,attending,name:String(data.get('name')||''),email:String(data.get('email')||''),adults:attending?Number(data.get('adults')):0,children:attending?Number(data.get('children')):0,dietary:String(data.get('dietary')||''),notes:String(data.get('notes')||''),website:String(data.get('website')||''),consent:data.get('consent')==='on',side:String(data.get('side')||''),people:attending?[{name:String(data.get('name')||'').trim()},...data.getAll('companion').map(n=>({name:String(n).trim()})),...data.getAll('childName').map(n=>({name:String(n).trim(),child:true}))]:undefined};
  if(payload.adults+payload.children>maxGuests){msg.textContent=`Numero massimo: ${maxGuests} partecipanti`;return}
  button.disabled=true;msg.textContent='Invio della conferma…';
  try{
   if(preview){await new Promise(r=>setTimeout(r,250));}
   else{
    // Link generale: la chiave ricevuta alla prima conferma permette di modificarla da questo browser.
    const store=`wedify-rsvp-${slug}`;if(!guestToken){try{const k=localStorage.getItem(store);if(k)payload.editKey=k}catch{}}
    const res=await fetch(`/api/public/${encodeURIComponent(slug)}/rsvp`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const out=await res.json();if(!res.ok)throw new Error(out.error||'Errore invio');
    if(out.editKey){try{localStorage.setItem(store,out.editKey)}catch{}}}
   msg.textContent='Grazie! La tua risposta è stata registrata';form.classList.add('is-submitted');
   const inner=button.querySelector('.stamp-inner'),sub=button.querySelector('.stamp-sub');
   if(inner){inner.textContent='✓';if(sub)sub.textContent='Confermato'}else button.textContent='✓ Confermato';
   onDone?.();
  }catch(e){msg.textContent=e.message;button.disabled=false}
 };
 root.addEventListener('change',onChange);root.addEventListener('submit',onSubmit);
 return()=>{root.removeEventListener('change',onChange);root.removeEventListener('submit',onSubmit)};
}

/** Unica musica dell'invito: parte solo dal tocco sul sigillo, in loop, dal punto scelto e con dissolvenza. */
export function createMusic(doc,{button,warning}={}){
 const audio=new Audio(),src=safeLink(doc.music?.src),max=Math.max(0,Math.min(1,Number(doc.music?.volume??.65))),start=Math.max(0,Number(doc.music?.startAtSeconds)||0),fadeMs=Math.max(0,Number(doc.music?.fadeInMs)||0);let destroyed=false,ctx=null,gain=null;
 // iPhone e iPad: il volume dell'elemento audio è di sola lettura, quindi la dissolvenza passa da Web Audio (serve crossOrigin prima della sorgente).
 audio.volume=.5;const fixedVol=audio.volume!==.5,AC=globalThis.AudioContext||globalThis.webkitAudioContext,web=fixedVol&&!!AC&&!!src;
 if(web)audio.crossOrigin='anonymous';
 audio.preload='none';audio.loop=true;audio.volume=fadeMs?0:max;if(src)audio.src=src;
 let muted=false;const on=v=>button?.classList.toggle('is-on',v),ok=()=>{on(true);if(warning)warning.hidden=true};
 function fadeIn(){
  if(gain){const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(fadeMs?0:max,t);if(fadeMs)gain.gain.linearRampToValueAtTime(max,t+fadeMs/1000);return}
  if(!fadeMs){audio.volume=max;return}audio.volume=0;const t0=performance.now();
  (function tick(){if(destroyed||audio.paused)return;audio.volume=Math.min(max,max*((performance.now()-t0)/fadeMs));if(audio.volume<max)requestAnimationFrame(tick)})()}
 const fail=()=>{if(!destroyed){on(false);if(warning)warning.hidden=false}};
 return{
  has:!!src,
  play(){if(!src)return;try{
   // Il contesto audio nasce dentro il tocco sul sigillo, altrimenti Safari lo tiene sospeso.
   if(web&&!ctx){try{ctx=new AC();gain=ctx.createGain();gain.gain.value=0;ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination)}catch{ctx=null;gain=null}}
   ctx?.resume?.();
   // Safari ignora il salto se il brano non ha ancora i metadati: si salta appena arrivano.
   const seek=()=>{try{audio.currentTime=start}catch{}};if(audio.readyState>=1)seek();else audio.addEventListener('loadedmetadata',seek,{once:true});
   const r=audio.play();if(r?.then)r.then(()=>{if(!destroyed){ok();fadeIn()}}).catch(fail);else fadeIn()}catch{fail()}},
  // Tasto Musica: a brano avviato toglie e ridà solo l'audio (il brano continua); se non era partito prova ad avviarlo. Mai l'avviso.
  toggle(){if(!src)return;if(audio.paused){muted=false;audio.muted=false;try{ctx?.resume?.();const r=audio.play();if(r?.then)r.then(()=>{if(!destroyed){ok();if(gain)gain.gain.setValueAtTime(max,ctx.currentTime);else audio.volume=max}}).catch(()=>{})}catch{}return}
   muted=!muted;if(gain){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(muted?0:max,ctx.currentTime)}else audio.muted=muted;on(!muted)},
  stop(){destroyed=true;audio.pause();audio.src='';ctx?.close?.()}
 };
}
