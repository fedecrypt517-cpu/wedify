// Motore invito "Atelier": busta fotorealistica a strati, illustrazioni ad acquerello fuse nella carta,
// effetti legati allo scroll. Ogni scelta arriva da doc.design (stile, illustrazioni, posizioni, effetti).
import {escapeHtml as h,safeLink,zonedTimestamp,formatDuration,renderQRCodeSvg,safeCssColor} from './shared.js';
import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {formatWeddingDate,rsvpFormHtml,bindRsvp,createMusic} from './invite-runtime.js';

const ID=/^[a-z0-9-]+$/;
const pick=(v,list,def)=>list.includes(v)?v:def;
const THEMES=['avorio-bordeaux','bianco-salvia'],LANDS=['tuscany','lake'],FLORALS=['lemons','hydrangea'];

/** Percorsi degli asset per le scelte di design (con fallback sicuri: niente valori arbitrari negli URL). */
export function atelierAssets(d={}){
 const th=pick(d.theme,THEMES,THEMES[0]),l=pick(d.art?.landscape,LANDS,LANDS[0]),f=pick(d.art?.florals,FLORALS,FLORALS[0]);
 const b='/assets/atelier',t=`${b}/${th}`,fl=`${b}/florals/${f}`,c=`${b}/common`;
 return{theme:th,paper:`${t}/paper.webp`,body:`${t}/env-body.webp`,flapOut:`${t}/flap-out.webp`,flapIn:`${t}/flap-in.webp`,card:`${t}/card.webp`,
  vista:`${t}/vista-${l}.webp`,dusk:`${t}/dusk-${l}.webp`,villa:`${t}/villa.webp`,
  cornerTl:`${fl}/corner-tl.webp`,cornerBr:`${fl}/corner-br.webp`,divider:`${fl}/divider.webp`,traveler:`${fl}/traveler.webp`,
  leaves:['a','b','c'].map(x=>`${fl}/leaf-${x}.webp`),
  mVista:`${c}/m-vista.png`,mWide:`${c}/m-wide.png`,mTall:`${c}/m-tall.png`,tearTop:`${c}/tear-top.png`,tearBot:`${c}/tear-bot.png`,
  seal:waxSealAsset(d.wax)};
}
function opts(d){
 const L=d.layout||{},E=d.effects||{};
 return{hero:pick(L.hero,['bottom','top','none'],'bottom'),countdown:pick(L.countdown,['above','below','none'],'above'),location:pick(L.location,['oval','wide','none'],'oval'),
  falling:pick(E.falling,['petals','leaves','none'],'petals'),traveler:E.traveler!==false,grain:E.grain!==false,torn:E.torn!==false,paint:E.paintReveal!==false};
}
const split=s=>[...String(s)].map((c,i)=>`<span class="ch" style="transition-delay:${(.35+i*.07).toFixed(2)}s">${h(c)}</span>`).join('');
const corner=(pos,src)=>`<div class="corner ${pos}"><div class="sway"><img src="${src}" alt=""></div></div>`;
const sheet=o=>o.torn?'<div class="sheet"><i></i></div>':'';
const mapsLink=v=>safeLink(v.mapsUrl)||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address||v.name||'')}`;

function section(name,doc,ctx,a,o){
 const {couple,venue}=doc;
 switch(name){
 case 'hero':{
  const vista=o.hero==='none'?'':`<div class="wc vista ${o.hero}" data-par=".12"><img src="${a.vista}" alt="Paesaggio dipinto ad acquerello"></div>`;
  return `<section class="hero" data-section="hero"><div class="frame"></div>${corner('tl',a.cornerTl)}${o.hero==='bottom'?'':corner('br',a.cornerBr)}
   ${o.hero==='top'?vista:''}<div class="rise">${ctx.greeting?`<div class="k">Per ${h(ctx.greeting)}</div>`:'<div class="k">Insieme alle loro famiglie</div>'}
   <h1><span class="split">${split(couple.one)}</span><span class="amp">&amp;</span><span class="split">${split(couple.two)}</span></h1>
   <p class="lead">${h(couple.intro)}</p><div class="date">${h(formatWeddingDate(couple))}</div><div class="place">${h(venue.name)}</div>
   <div class="mini-seal"><img src="${a.seal}" alt=""><div class="mono">${h(doc.design.monogram)}</div></div></div>${o.hero==='bottom'?vista:''}</section>`;}
 case 'countdown':{
  const art=o.countdown==='none'?'':`<div class="wc dusk" data-par=".08"><img src="${a.dusk}" alt="Paesaggio al tramonto dipinto ad acquerello"></div>`;
  return `<section class="count-s" data-section="countdown"><div class="rise"><div class="k">Mancano</div><h2>Il nostro giorno</h2></div>${o.countdown==='above'?art:''}
   <div class="rise"><div class="count" data-countdown><div><b>—</b><span>giorni</span></div><div><b>—</b><span>ore</span></div><div><b>—</b><span>minuti</span></div><div><b>—</b><span>secondi</span></div></div></div>${o.countdown==='below'?art:''}</section>`;}
 case 'location':{
  const own=safeLink(venue.images?.[0]);
  const art=o.location==='none'?'':`<div class="wc villa ${o.location}${own?' own-photo':''}" data-par=".06"><img src="${own?h(own):a.villa}" alt="${h(venue.name)}"></div>`;
  return `<section class="loc" data-section="location">${sheet(o)}<div class="rise"><div class="k">Dove</div><h2>${h(venue.name)}</h2><p class="lead">${h(venue.description)}</p></div>${art}<p class="address">${h(venue.address)}</p></section>`;}
 case 'map':
  return `<section class="map-s" data-section="map"><div class="rise"><div class="k">Come arrivare</div><h2>La mappa</h2></div><img class="divider" src="${a.divider}" alt="">
   <div class="map-card rise"><div class="map-slot" data-map="${h(venue.address||venue.name)}"><div class="map-cover"><p>${h(venue.address)}</p><button class="btn" type="button" data-action="load-map">Mostra la mappa</button><small>La mappa è fornita da Google e si carica solo se la apri.</small></div></div></div>
   <a class="btn solid" href="${h(mapsLink(venue))}" target="_blank" rel="noopener noreferrer">Apri in Maps ↗</a></section>`;
 case 'schedule':
  return `<section class="prog" data-section="schedule"><div class="rise"><div class="k">Programma</div><h2>La giornata</h2></div><img class="divider" src="${a.divider}" alt="">
   <div class="timeline"><div class="rail"><i></i></div>${o.traveler?`<div class="traveler"><img src="${a.traveler}" alt=""></div>`:''}
   ${(doc.schedule||[]).map(s=>`<div class="step rise"><b>${h(s.time)}</b><strong>${h(s.title)}</strong><span>${h(s.detail||'')}</span></div>`).join('')}</div></section>`;
 case 'photoAlbum':
  return `<section class="album" data-section="photoAlbum"><div class="rise"><div class="k">I nostri ricordi</div><h2>Condividi un momento</h2><p class="lead">Durante la giornata raccogliamo insieme fotografie e ricordi.</p></div>
   ${safeLink(doc.albumUrl)?`<div class="qr rise">${renderQRCodeSvg(doc.albumUrl)}</div><a class="btn" href="${h(safeLink(doc.albumUrl))}" target="_blank" rel="noopener noreferrer">Apri l’album ↗</a>`:'<p class="lead soft">Album fotografico disponibile prossimamente.</p>'}</section>`;
 case 'rsvp':
  return `<section class="rsvp" data-section="rsvp">${sheet(o)}<div class="rise"><div class="k">RSVP</div><h2>Ci sarai?</h2>${doc.rsvp?.deadline?`<p class="lead">Ti chiediamo di confermare entro il ${h(new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long'}).format(new Date(doc.rsvp.deadline+'T12:00:00')))}.</p>`:''}</div>
   <button class="rsvp-seal" type="button" data-action="rsvp-open" aria-expanded="false" aria-controls="rsvp-form"><span class="ring"></span><span class="ring r2"></span><img src="${a.seal}" alt=""><span class="mono">RSVP</span></button>
   <div class="k tap">Tocca il sigillo per confermare</div>
   <div class="rsvp-form-wrap" id="rsvp-form" hidden>${rsvpFormHtml(h,ctx)}<button class="btn solid" type="submit">Invia la conferma</button><p class="form-message" aria-live="polite"></p></form></div></section>`;
 case 'thankYou':
  return `<section class="end" data-section="thankYou">${corner('tl',a.cornerTl)}${corner('br',a.cornerBr)}<div class="rise"><div class="k">Grazie</div><h2>Grazie di cuore</h2><p class="lead">${h(doc.thankYou)}</p><p class="sign">${h(couple.one)} &amp; ${h(couple.two)}</p></div></section>`;
 default:return'';
 }
}

/** HTML completo dell'invito Atelier (puro: usabile anche in Node per i test). */
export function renderAtelier(doc,ctx={}){
 const d=doc.design||{},a=atelierAssets(d),o=opts(d),p=d.palette||{};
 const vars=[['--paper',safeCssColor(p.paper,'#f3ece0')],['--ink',safeCssColor(p.ink,'#3a2c26')],['--gold',safeCssColor(p.accent,'#b08d57')],['--ink2',safeCssColor(p.accentSoft,'#6e2b30')],['--sheet',safeCssColor(p.background,'#ede3d4')],
  ['--mono',waxMonogramTone(d.wax)==='light'?'#efd8ba':'#4a3a2a'],
  ...Object.entries({paper:a.paper,'m-vista':a.mVista,'m-wide':a.mWide,'m-tall':a.mTall,'tear-top':a.tearTop,'tear-bot':a.tearBot}).map(([k,v])=>[`--a-${k}`,`url(${v})`])].map(([k,v])=>`${k}:${v}`).join(';');
 const mono=h(d.monogram||'');
 return `<div class="atelier theme-${a.theme}${o.paint?'':' no-paint'}" style="${vars}" data-falling="${o.falling}">
 ${o.grain?'<div class="grain"></div>':''}<div class="vignette"></div><div class="leak"></div>
 <div class="stage" aria-label="Busta chiusa. Tocca il sigillo per aprire"><div class="backdrop"></div><div class="godray"></div>
  <div class="intro">Un invito speciale per te<small>${h(doc.couple.one)} &amp; ${h(doc.couple.two)}</small></div>
  <div class="cam"><div class="float"><div class="env">
   <div class="inner-light"></div><img class="body" src="${a.body}" alt="">
   <div class="mouth"><img class="card" src="${a.card}" alt=""></div>
   <div class="flap"><img class="out" src="${a.flapOut}" alt=""><img class="in" src="${a.flapIn}" alt=""><div class="shade"></div></div>
   <div class="sheen"></div>
   <button class="seal" type="button" data-action="open" aria-label="Rompi il sigillo e apri l'invito"><div class="halo"></div><div class="bloom"></div>
    <img class="whole" src="${a.seal}" alt=""><div class="half l"><img src="${a.seal}" alt=""></div><div class="half r"><img src="${a.seal}" alt=""></div>
    <div class="mono">${mono}</div><svg class="crack" viewBox="0 0 100 100" aria-hidden="true"><path d="M52 2 L47 17 L54 34 L46 51 L53 69 L47 85 L51 99"/><path d="M54 34 L66 30 L74 22"/><path d="M46 51 L33 56 L24 54"/><path d="M53 69 L64 76 L70 86"/><path d="M47 17 L38 12"/></svg></button>
  </div></div></div>
  <div class="hint">Tocca il sigillo</div><button class="skip" type="button" data-action="skip">Salta animazione</button></div>
 <canvas class="sparks"></canvas><canvas class="fall"></canvas>
 <main hidden>${(doc.sections||[]).map(s=>section(s,doc,ctx,a,o)).join('')}${doc.branding?.whiteLabel?'':'<footer class="foot">REALIZZATO CON VÉLORA</footer>'}</main>
 <button class="music" type="button" data-action="music" hidden aria-label="Attiva o disattiva musica">♫ <span>Musica</span></button>
 <div class="audio-warning" hidden role="status">La musica non è partita automaticamente. <button type="button" data-action="music">Attiva musica</button></div>
 ${ctx.preview?'<div class="preview-ribbon">ANTEPRIMA · DATI DIMOSTRATIVI</div>':''}</div>`;
}

/** Monta l'invito e avvia animazioni ed effetti. Ritorna la funzione di pulizia. */
export function mountAtelier(target,doc,{preview=false,slug='',guestToken='',greeting='',maxGuests=2}={}){
 // In anteprima editor l'invito resta aperto tra una modifica e l'altra (anche se l'iframe si ricarica); ?replay=1 riparte dalla busta.
 const store=preview?sessionStorage:null;if(store&&/[?&]replay=1/.test(location.search)&&!target._atelierReplayed){store.removeItem('velora-atelier-open');target._atelierReplayed=true}
 const keepOpen=preview&&(target._atelierOpened||store?.getItem('velora-atelier-open')==='1'),restoreY=target._atelierScroll||Number(store?.getItem('velora-atelier-y'))||0;
 target.innerHTML=renderAtelier(doc,{greeting,maxGuests,preview});
 const root=target.firstElementChild,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 const stage=$('.stage'),seal=$('.seal'),flap=$('.flap'),card=$('.card'),main=$('main');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,DPR=Math.min(2,devicePixelRatio||1);
 let dead=false,opening=false,clock=0;const timers=[],cleanups=[];
 const wait=ms=>new Promise(r=>timers.push(setTimeout(r,ms)));
 const raf=fn=>{const loop=()=>{if(dead)return;fn();requestAnimationFrame(loop)};requestAnimationFrame(loop)};
 const music=createMusic(doc,{button:$('.music'),warning:$('.audio-warning')});
 document.body.style.overflow='hidden';

 // scintille procedurali alla rottura del sigillo
 const cv=$('.sparks'),cx=cv.getContext('2d');
 function sparks(x,y){cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  const P=Array.from({length:80},()=>{const t=Math.random()*6.283,v=1+Math.random()*5;return{x,y,vx:Math.cos(t)*v,vy:Math.sin(t)*v-1.8,r:.5+Math.random()*1.7,l:1,d:.012+Math.random()*.012}});
  (function f(){if(dead)return;cx.clearRect(0,0,innerWidth,innerHeight);cx.globalCompositeOperation='lighter';let alive=0;
   for(const p of P){if(p.l<=0)continue;alive++;p.x+=p.vx;p.y+=p.vy;p.vy+=.07;p.vx*=.98;p.vy*=.99;p.l-=p.d;
    const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);g.addColorStop(0,`rgba(255,246,216,${p.l})`);g.addColorStop(.4,`rgba(255,200,110,${p.l*.6})`);g.addColorStop(1,'rgba(255,180,90,0)');
    cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,p.r*4,0,7);cx.fill()}
   if(alive)requestAnimationFrame(f);else cx.clearRect(0,0,innerWidth,innerHeight)})()}

 async function open(skip=false){
  if(opening)return;opening=true;seal.disabled=true;$('.hint').classList.add('fade');$('.intro').classList.add('fade');
  if(!skip)music.play();
  if(reduce||skip)return reveal();
  navigator.vibrate?.(18);
  stage.classList.add('push');
  await seal.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(-50%,-50%) scale(.92)'},{transform:'translate(-50%,-50%) scale(.97)'}],{duration:320,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished;
  if(dead)return;
  $('.halo').style.animation='none';$('.halo').animate([{opacity:.4},{opacity:1}],{duration:600,fill:'forwards'});
  $$('.crack path').forEach((p,i)=>p.animate([{strokeDashoffset:140},{strokeDashoffset:0}],{duration:700,delay:i?220+i*60:0,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'}));
  $('.seal .mono').animate([{opacity:1},{opacity:0}],{duration:500,delay:300,fill:'forwards'});
  await wait(560);if(dead)return;
  const r=seal.getBoundingClientRect();sparks(r.left+r.width/2,r.top+r.height/2);
  $('.bloom').animate([{opacity:0,transform:'translate(-50%,-50%) scale(.2)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.3},{opacity:0,transform:'translate(-50%,-50%) scale(1.4)'}],{duration:1300,easing:'ease-out',fill:'forwards'});
  await wait(260);if(dead)return;
  stage.classList.remove('push');
  $('.crack').animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});$('.halo').animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'});
  $('.whole').style.opacity=0;$$('.half').forEach(x=>x.style.opacity=1);
  const fall=(el,dx,rot,ry)=>el.animate([{transform:'none'},{transform:`translate(${dx*.35}%,-8%) rotate(${rot*.25}deg) rotateY(${ry*.3}deg)`,offset:.22},
   {transform:`translate(${dx}%,175%) rotate(${rot}deg) rotateY(${ry}deg)`,opacity:1,offset:.82},{transform:`translate(${dx*1.04}%,168%) rotate(${rot*1.04}deg) rotateY(${ry}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
  fall($('.half.l'),-30,-34,-38);fall($('.half.r'),26,28,42);
  await wait(320);if(dead)return;
  stage.classList.add('opening');
  const fa=flap.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(186deg)',offset:.78},{transform:'rotateX(177deg)',offset:.9},{transform:'rotateX(180deg)'}],{duration:1900,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
  $('.flap .shade').animate([{opacity:0},{opacity:.35,offset:.4},{opacity:0,offset:.7}],{duration:1900,fill:'forwards'});
  $('.inner-light').animate([{opacity:0},{opacity:1,offset:.55},{opacity:.45}],{duration:2800,delay:400,fill:'forwards'});
  await wait(820);flap.style.zIndex=1;await fa.finished;if(dead)return;
  await card.animate([{transform:'translateY(0) rotateX(0)'},{transform:'translateY(-30%) rotateX(-6deg)',offset:.45},{transform:'translateY(-76%) rotateX(0)'}],{duration:1700,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  await wait(200);if(dead)return;
  const c=card.getBoundingClientRect(),s=Math.max(innerWidth/c.width,innerHeight/c.height)*1.05,dx=innerWidth/2-(c.left+c.width/2),dy=innerHeight/2-(c.top+c.height/2);
  const ghost=card.cloneNode();Object.assign(ghost.style,{position:'fixed',left:c.left+'px',top:c.top+'px',width:c.width+'px',margin:0,zIndex:30,transformOrigin:'50% 50%'});
  root.append(ghost);card.style.visibility='hidden';
  $('.leak').animate([{opacity:0},{opacity:.75,offset:.45},{opacity:0}],{duration:1800,easing:'ease-in-out',fill:'forwards'});
  stage.animate([{opacity:1},{opacity:0}],{duration:900,delay:300,fill:'forwards'});
  await ghost.animate([{transform:'none',filter:'blur(0)'},{transform:`translate(${dx*.5}px,${dy*.5}px) scale(${1+(s-1)*.35}) rotate(-1.5deg)`,filter:'blur(1.5px)',offset:.5},{transform:`translate(${dx}px,${dy}px) scale(${s})`,filter:'blur(0)'}],{duration:1500,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'}).finished;
  if(dead)return;
  reveal();ghost.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'}).finished.then(()=>ghost.remove());
 }

 function reveal(scrollY=0){
  stage.hidden=true;main.hidden=false;document.body.style.overflow='';target._atelierOpened=true;
  if(store){store.setItem('velora-atelier-open','1');const keep=()=>{if(!dead&&innerHeight>100&&!document.hidden)store.setItem('velora-atelier-y',String(Math.round(scrollY)))};addEventListener('scroll',keep,{passive:true});cleanups.push(()=>removeEventListener('scroll',keep))}
  $('.music').hidden=!music.has;const go=()=>scrollTo({top:scrollY,behavior:'instant'});go();if(scrollY)[150,600].forEach(ms=>timers.push(setTimeout(go,ms)));
  requestAnimationFrame(()=>{$('.hero')?.classList.add('in');$('.vista')?.classList.add('in')});
  startScroll();if(!reduce)startFall();
  updateClock();clock=setInterval(updateClock,1000);
 }

 // petali e foglie che cadono: il vento cresce con la velocità di scroll, i vicini seguono di più lo scroll
 function startFall(){
  const mode=root.dataset.falling;if(mode==='none')return;
  const fc=$('.fall'),fx=fc.getContext('2d');
  const resize=()=>{fc.width=innerWidth*DPR;fc.height=innerHeight*DPR;fx.setTransform(DPR,0,0,DPR,0,0)};resize();addEventListener('resize',resize);cleanups.push(()=>removeEventListener('resize',resize));
  const tint=root.classList.contains('theme-bianco-salvia')?['#DCE6D2','#F1F4EC','#E3EADB']:['#EDB9AE','#F2CFC4','#E9C2B4'];
  const petal=t=>{const o=document.createElement('canvas');o.width=o.height=64;const g=o.getContext('2d');g.translate(32,32);const gr=g.createRadialGradient(-4,6,2,0,0,30);
   gr.addColorStop(0,t);gr.addColorStop(.55,'#FCF6F1');gr.addColorStop(1,'rgba(255,250,240,.9)');g.fillStyle=gr;g.beginPath();g.moveTo(0,26);g.bezierCurveTo(22,14,20,-20,0,-28);g.bezierCurveTo(-20,-20,-22,14,0,26);g.fill();return o};
  const petals=tint.map(petal),leafSet=atelierAssets(doc.design).leaves.map(src=>{const i=new Image();i.src=src;return i});
  let parts=[],lastY=scrollY,wind=0;
  const spawn=top=>{const depth=Math.random(),leaf=mode==='leaves'?Math.random()<.75:Math.random()<.4,img=leaf?leafSet[(Math.random()*3)|0]:petals[(Math.random()*3)|0];
   parts.push({img,depth,size:(leaf?22:14)+depth*(leaf?20:16),x:Math.random()*innerWidth,y:top?-40-Math.random()*innerHeight*.6:-40,vy:.35+depth*.6,vx:-.15+Math.random()*.3,ph:Math.random()*6.28,spin:(Math.random()-.5)*.02,rot:Math.random()*6.28,flip:Math.random()*6.28,fs:.02+Math.random()*.03,a:(leaf?.45:.6)+depth*.35})};
  for(let i=0;i<14;i++)spawn(true);
  raf(()=>{const dy=scrollY-lastY;lastY=scrollY;wind+=(Math.min(40,Math.abs(dy))*.012-wind)*.08;
   if(parts.length<12+Math.min(16,Math.abs(dy)*.6)&&Math.random()<.06+Math.abs(dy)*.01)spawn(false);
   fx.clearRect(0,0,innerWidth,innerHeight);
   for(const p of parts){p.ph+=.012;p.flip+=p.fs*(1+wind*3);p.rot+=p.spin*(1+wind*4);
    p.x+=p.vx+Math.sin(p.ph)*.5*(.4+p.depth)+wind*(1.4+p.depth*2);p.y+=p.vy*(1+wind*.6)-dy*(.15+p.depth*.35);
    const fl=Math.cos(p.flip);fx.save();fx.globalAlpha=p.a;fx.translate(p.x,p.y);fx.rotate(p.rot);fx.scale(Math.sign(fl||1)*(.15+Math.abs(fl)*.85),1);
    fx.filter=p.depth>.88?'blur(1.5px)':'none';const w=p.size,hh=p.img.width?w*p.img.height/p.img.width:w;if(p.img.width)fx.drawImage(p.img,-w/2,-hh/2,w,hh);fx.restore()}
   parts=parts.filter(p=>p.y<innerHeight+80&&p.y>-innerHeight&&p.x>-100&&p.x<innerWidth+100)});
 }

 // comparsa allo scroll, parallasse delle illustrazioni, elemento che scende lungo il programma
 function startScroll(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
  $$('main section:not(.hero), .step, .divider, .wc:not(.vista), .map-card').forEach(el=>io.observe(el));cleanups.push(()=>io.disconnect());
  if(reduce){$$('main section, .step, .divider, .wc, .map-card').forEach(el=>el.classList.add('in'));return}
  const pars=$$('[data-par]'),tl=$('.timeline'),trav=$('.traveler'),steps=$$('.step');let tCur=0,tPrev=0;
  raf(()=>{const vh=innerHeight;
   for(const el of pars){const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)continue;el.style.setProperty('--py',(((r.top+r.height/2)-vh/2)*-el.dataset.par).toFixed(1)+'px')}
   if(tl){const r=tl.getBoundingClientRect(),target=Math.min(1,Math.max(0,(vh*.62-r.top)/r.height));tCur+=(target-tCur)*.08;const vel=tCur-tPrev;tPrev=tCur;const y=tCur*(r.height-40);
    if(trav)trav.style.transform=`translate(-50%,${y-30}px) rotate(${-14+tCur*40+Math.max(-25,Math.min(25,vel*900))}deg) scale(${.85+Math.sin(tCur*Math.PI)*.2})`;
    tl.style.setProperty('--t',tCur.toFixed(4));steps.forEach(s=>s.classList.toggle('lit',s.offsetTop<=y+10))}});
 }
 function updateClock(){const el=$('[data-countdown]');if(!el)return;const v=formatDuration(zonedTimestamp(doc.couple.dateLocal,doc.couple.timezone)-Date.now());
  [v.days,v.hours,v.minutes,v.seconds].forEach((n,i)=>{const b=el.children[i]?.querySelector('b');if(b&&b.textContent!==String(n)){b.textContent=n;b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick')}})}

 const onClick=e=>{const btn=e.target.closest('[data-action]');if(!btn||!root.contains(btn))return;const act=btn.dataset.action;
  if(act==='open')open(false);if(act==='skip')open(true);if(act==='music')music.toggle();
  if(act==='load-map'){const slot=btn.closest('.map-slot'),q=slot.dataset.map;slot.innerHTML=`<iframe title="Mappa: ${h(q)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&amp;output=embed"></iframe>`}
  if(act==='rsvp-open'){btn.animate([{transform:'scale(1)'},{transform:'scale(.92)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:700,easing:'cubic-bezier(.3,0,.2,1)'});navigator.vibrate?.(12);
   const wrap=$('#rsvp-form');wrap.hidden=false;btn.setAttribute('aria-expanded','true');wrap.classList.add('show');$('.rsvp .tap').hidden=true;timers.push(setTimeout(()=>wrap.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}),450))}};
 root.addEventListener('click',onClick);
 const unRsvp=bindRsvp(root,{preview,slug,guestToken,maxGuests,onDone:()=>{const m=$('.rsvp-seal .mono');if(m)m.textContent='✓'}});
 if(keepOpen){opening=true;reveal(restoreY)}

 const cleanup=()=>{dead=true;if(target._atelierOpened)target._atelierScroll=scrollY;timers.forEach(clearTimeout);clearInterval(clock);cleanups.forEach(f=>f());music.stop();unRsvp();root.removeEventListener('click',onClick);document.body.style.overflow=''};
 target._veloraCleanup=cleanup;return cleanup;
}
