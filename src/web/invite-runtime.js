// Logica condivisa dai motori invito (classico e Atelier): RSVP, musica, data.
import {safeLink,zonedTimestamp,validMusicEmbed,musicEmbedSrc} from './shared.js';

export function formatWeddingDate(c){try{return new Intl.DateTimeFormat('it-IT',{timeZone:c.timezone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(zonedTimestamp(c.dateLocal,c.timezone)))}catch{return String(c.dateLocal||'').slice(0,10)}}

export function rsvpFormHtml(h,ctx){
 return `<form class="rsvp-form" data-rsvp><label>Il tuo nome<input name="name" maxlength="100" required autocomplete="name" placeholder="Nome e cognome" value="${h(ctx.greeting||'')}"/></label><label>Indirizzo email <span class="optional">facoltativo</span><input name="email" type="email" autocomplete="email" maxlength="160" placeholder="nome@email.it"/></label><fieldset><legend>Sei invitato da parte di</legend><label class="radio-choice"><input type="radio" name="side" value="sposo" required/> Sposo</label><label class="radio-choice"><input type="radio" name="side" value="sposa"/> Sposa</label><label class="radio-choice"><input type="radio" name="side" value="amici"/> Amici</label></fieldset><fieldset><legend>Parteciperai?</legend><label class="radio-choice"><input type="radio" name="attending" value="yes" checked/> Sarò presente</label><label class="radio-choice"><input type="radio" name="attending" value="no"/> Non potrò esserci</label></fieldset><div class="people-block" data-people-block><label>Le tue intolleranze o allergie <span class="optional">facoltativo</span><input name="pdiet" maxlength="120" placeholder="Celiachia, lattosio…"/></label><div class="people-names" data-people></div><button type="button" class="btn add-person" data-add-person>＋ Aggiungi persona</button></div><label>Un messaggio per noi <span class="optional">facoltativo</span><textarea name="notes" maxlength="400" rows="2" placeholder="Scrivi un pensiero…"></textarea></label><label class="consent"><input type="checkbox" name="consent" required/> Ho preso visione che i dati inseriti (nomi, presenza, esigenze alimentari e messaggio) saranno usati dagli sposi esclusivamente per l’organizzazione del matrimonio e non saranno ceduti a terzi</label><details class="consent-info"><summary>Leggi l’informativa</summary><p>I dati che scrivi qui sono visibili solo agli sposi, che ne sono responsabili, e servono soltanto a organizzare il matrimonio: conferme, tavoli e menu. Wedify li conserva per conto degli sposi e li cancella quando gli sposi eliminano il loro progetto. Puoi chiedere agli sposi di modificarli o cancellarli in qualsiasi momento</p></details><label class="honeypot" aria-hidden="true">Sito web<input name="website" tabindex="-1" autocomplete="off"/></label>`;
}

// Altri partecipanti (chi risponde è il primo): nome, bambino sì/no e intolleranze, aggiunti uno alla volta.
function personRow(n){
 const box=document.createElement('fieldset');box.className='person';box.dataset.person='';
 const legend=document.createElement('legend');legend.textContent='Partecipante '+n;
 const field=(text,attrs,cls)=>{const l=document.createElement('label');if(cls)l.className=cls;const i=document.createElement('input');Object.assign(i,attrs);if(attrs.type==='checkbox'){l.append(i,' '+text)}else{l.append(text,i)}return l};
 const remove=document.createElement('button');Object.assign(remove,{type:'button',className:'remove-person',textContent:'Rimuovi'});remove.dataset.removePerson='';remove.setAttribute('aria-label','Rimuovi partecipante '+n);
 box.append(legend,field('Nome e cognome',{name:'pname',required:true,maxLength:100,placeholder:'Nome e cognome'}),field('È un bambino',{name:'pchild',type:'checkbox'},'radio-choice'),field('Intolleranze o allergie',{name:'pdiet',maxLength:120,placeholder:'Facoltativo'}),remove);
 return box;
}
function syncPeople(form,max){
 const rows=[...form.querySelectorAll('[data-person]')];rows.forEach((r,i)=>{r.querySelector('legend').textContent='Partecipante '+(i+2)});
 const add=form.querySelector('[data-add-person]');if(add)add.disabled=rows.length+1>=max;
}
/** Collega il modulo RSVP (change, aggiunta partecipanti, submit). Ritorna la funzione di pulizia. */
// Nessun limite per invito: solo il tetto tecnico per risposta, lo stesso del server e del database.
const maxGuests=30;
// La risposta già inviata resta solo su questo dispositivo: riaprendo l'invito il modulo è compilato e si può aggiornare.
function fillSaved(form,saved){
 const set=(n,v)=>{const el=form.querySelector(`[name="${n}"]`);if(el&&v)el.value=v};
 set('name',saved.name);set('email',saved.email);set('notes',saved.notes);
 for(const n of ['side','attending']){const r=form.querySelector(`input[name="${n}"][value="${saved[n]}"]`);if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}}
 const [me,...others]=saved.people||[];if(me)set('pdiet',me.dietary);
 const box=form.querySelector('[data-people]');if(box)others.forEach((p,i)=>{const row=personRow(i+2);row.querySelector('[name="pname"]').value=p.name||'';row.querySelector('[name="pchild"]').checked=!!p.child;row.querySelector('[name="pdiet"]').value=p.dietary||'';box.append(row)});
 form.querySelector('.form-message').textContent='Hai già risposto da questo dispositivo: puoi modificare e inviare di nuovo';
 const b=form.querySelector('[type=submit]');if(b&&!b.querySelector('.stamp-inner'))b.textContent='Aggiorna la conferma';
}
export function bindRsvp(root,{preview=false,slug='',guestToken='',onDone}={}){
 const dataKey=`wedify-rsvp-data-${slug}-${guestToken?'p'+guestToken.slice(0,12):'g'}`;
 root.querySelectorAll('[data-rsvp]').forEach(f=>syncPeople(f,maxGuests));
 const onChange=event=>{if(event.target?.name!=='attending')return;
  const form=event.target.closest('form');if(!form)return;const no=form.querySelector('input[name="attending"]:checked')?.value==='no',block=form.querySelector('[data-people-block]');
  // Chi non partecipa non indica accompagnatori: i campi si nascondono e non vengono inviati.
  if(block){block.hidden=no;block.querySelectorAll('input,button').forEach(el=>{el.disabled=no})}if(!no)syncPeople(form,maxGuests);
 };
 const onClick=event=>{const form=event.target.closest?.('[data-rsvp]');if(!form)return;
  if(event.target.closest('[data-add-person]')){const box=form.querySelector('[data-people]'),n=box.children.length+2;if(n>maxGuests)return;const row=personRow(n);box.append(row);syncPeople(form,maxGuests);row.querySelector('input').focus();return}
  const rm=event.target.closest('[data-remove-person]');if(rm){rm.closest('[data-person]').remove();syncPeople(form,maxGuests);form.querySelector('[data-add-person]')?.focus()}
 };
 const onSubmit=async(event)=>{
  if(!event.target.matches('[data-rsvp]'))return;event.preventDefault();const form=event.target,msg=form.querySelector('.form-message'),button=form.querySelector('[type=submit]');
  const data=new FormData(form),attending=data.get('attending')==='yes',name=String(data.get('name')||'').trim(),val=(el,n)=>String(el.querySelector(`[name="${n}"]`)?.value||'').trim();
  const people=attending?[{name,dietary:val(form.querySelector('[data-people-block]')||form,'pdiet')},...[...form.querySelectorAll('[data-person]')].map(r=>({name:val(r,'pname'),child:!!r.querySelector('[name="pchild"]')?.checked,dietary:val(r,'pdiet')}))]:[];
  // Inviti del vecchio motore (versioni pubblicate prima di Atelier): restano i contatori adulti/bambini.
  const legacy=!form.querySelector('[data-people-block]');
  const children=legacy?(attending?Number(data.get('children')):0):people.filter(p=>p.child).length,adults=legacy?(attending?Number(data.get('adults')):0):people.length-children;
  // Riepilogo per gli sposi e per il CSV; il dettaglio resta su ogni persona.
  const dietary=legacy?String(data.get('dietary')||''):people.filter(p=>p.dietary).map(p=>people.length>1?`${p.name}: ${p.dietary}`:p.dietary).join(' · ').slice(0,280);
  const payload={guestToken,attending,name,email:String(data.get('email')||''),adults,children,dietary,notes:String(data.get('notes')||''),website:String(data.get('website')||''),consent:data.get('consent')==='on',side:String(data.get('side')||''),people:attending?(legacy?[{name}]:people):undefined};
  if(adults+children>maxGuests){msg.textContent=`Al massimo ${maxGuests} persone per risposta: invia una seconda conferma per le altre`;return}
  button.disabled=true;msg.textContent='Invio della conferma…';
  try{
   if(preview){await new Promise(r=>setTimeout(r,250));}
   else{
    // Link generale: la chiave ricevuta alla prima conferma permette di modificarla da questo browser.
    const store=`wedify-rsvp-${slug}`;if(!guestToken){try{const k=localStorage.getItem(store);if(k)payload.editKey=k}catch{}}
    const res=await fetch(`/api/public/${encodeURIComponent(slug)}/rsvp`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const out=await res.json();if(!res.ok)throw new Error(out.error||'Errore invio');
    if(out.editKey){try{localStorage.setItem(store,out.editKey)}catch{}}
    try{localStorage.setItem(dataKey,JSON.stringify({name:payload.name,email:payload.email,side:payload.side,attending:attending?'yes':'no',people:payload.people||[],notes:payload.notes}))}catch{}}
   msg.textContent='Grazie! La tua risposta è stata registrata';form.classList.add('is-submitted');
   const inner=button.querySelector('.stamp-inner'),sub=button.querySelector('.stamp-sub');
   if(inner){inner.textContent='✓';if(sub)sub.textContent='Confermato'}else button.textContent='✓ Confermato';
   onDone?.();
  }catch(e){msg.textContent=e.message;button.disabled=false}
 };
 root.addEventListener('change',onChange);root.addEventListener('click',onClick);root.addEventListener('submit',onSubmit);
 if(!preview)root.querySelectorAll('[data-rsvp]').forEach(f=>{try{const s=JSON.parse(localStorage.getItem(dataKey)||'null');if(s){fillSaved(f,s);syncPeople(f,maxGuests)}}catch{}});
 return()=>{root.removeEventListener('change',onChange);root.removeEventListener('click',onClick);root.removeEventListener('submit',onSubmit)};
}

/** Brano di Spotify o YouTube: il lettore ufficiale compare (visibile, come chiedono i due servizi) e parte al tocco sul sigillo.
 *  Se il telefono blocca l'avvio automatico, l'invitato lo avvia dal lettore stesso. */
function embedMusic(e,{button,start}){
 const yt=e.provider==='youtube',origin=yt?'https://www.youtube-nocookie.com':'https://open.spotify.com';let box=null,frame=null,paused=false;
 const send=m=>frame?.contentWindow?.postMessage(yt?JSON.stringify({event:'command',func:m,args:[]}):{command:m},origin);
 const onMsg=ev=>{if(ev.origin!==origin||ev.source!==frame?.contentWindow)return;if(!yt&&ev.data?.type==='ready')send('play')};
 return{has:true,
  play(){if(box)return;box=document.createElement('div');box.className=`music-embed ${e.provider}`;
   box.innerHTML=`<iframe title="Musica dell’invito" src="${musicEmbedSrc(e,start)}" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
   frame=box.firstChild;addEventListener('message',onMsg);
   if(yt)frame.addEventListener('load',()=>{frame.contentWindow.postMessage(JSON.stringify({event:'listening'}),origin);send('playVideo')},{once:true});
   document.body.append(box);button?.classList.add('is-on')},
  toggle(){if(!box)return this.play();paused=!paused;send(yt?(paused?'pauseVideo':'playVideo'):(paused?'pause':'resume'));button?.classList.toggle('is-on',!paused)},
  stop(){removeEventListener('message',onMsg);box?.remove();box=frame=null}
 };
}

/** Unica musica dell'invito: parte solo dal tocco sul sigillo, in loop, dal punto scelto e con dissolvenza. */
export function createMusic(doc,{button,warning}={}){
 if(validMusicEmbed(doc.music?.embed))return embedMusic(doc.music.embed,{button,start:Number(doc.music?.startAtSeconds)||0});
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
