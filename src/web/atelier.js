// Motore invito "Atelier": busta fotorealistica a strati, illustrazioni ad acquerello fuse nella carta,
// effetti legati allo scroll. Ogni scelta arriva da doc.design (stile, illustrazioni, posizioni, effetti).
import {escapeHtml as h,safeLink,zonedTimestamp,formatDuration,renderQRCodeSvg,safeCssColor} from './shared.js';
import {tbAttr,boxStyle,decoSrc,DECO_LOOKS,lookOf,LOOK_SVG,SHAPES} from './text-boxes.js';
import {envTint} from './envelope-colors.js';
import {waxSealAsset,waxMonogramTone} from './wax-assets.js';
import {formatWeddingDate,rsvpFormHtml,bindRsvp,createMusic} from './invite-runtime.js';
import {hwWriteText,hwPrepare} from './handwriting.js';

const ID=/^[a-z0-9-]+$/;
const pick=(v,list,def)=>list.includes(v)?v:def;
const THEMES=['avorio-bordeaux','bianco-salvia'],LANDS=['tuscany','lake'],VENUES=['salvia-panorama','salvia-piscina','salvia-sala','imperiale-rose','rotondo-ortensie','lago-candele','classico-oro','glicine','boho-pampas','provenzale-lavanda','inverno-velluto','luci-uliveto','ortensie-azzurre','arco-drappi','sposi-anelli','sposi-candele','castello-padiglione','villa-mare','sposi-riva','villa-toscana'],SCENES=['arco-drappi','sposi-anelli','sposi-candele','sposi-riva'],PANO=['villa-salvia','piscina-salvia','villa-giardino','borgo-mare','faraglioni','tramonto-costiera','lago-borgo','lago-alba','castello-lago','castello-notte','costa-giorno','costa-notte','spiaggia',...SCENES];
const WIDE_ENV=['floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom','salvia','ocean','suite','suite-rose','bordeaux-rose','grigio-rosa','azzurro-foglie','avorio-foglie','blu-notte'],DOORS=['gate','portone','persiane'],ENVELOPES=['classic',...DOORS,'square','folder',...WIDE_ENV],PAPERS=['plain','ivory','handmade','cream-fiber','white-cotton','blush','pearl','parchment','linen','kraft','lace','navy','stars-embossed','salvia','ocean'];
// Set di decori: legacy = ha divisorio, elemento e foglie propri; wc = acquerello su fondo bianco (si fonde con multiply);
// border/div = bordo verticale e divisorio; fall/trav = cosa cade e quale elemento scende lungo il programma, se non scelti.
const SETS={lemons:{legacy:1},hydrangea:{legacy:1},roses:{wc:1,fall:'petals',trav:'rosebud'},tulips:{wc:1,fall:'petals',trav:'jasmine'},sunflowers:{wc:1,fall:'green',trav:'leaf'},
 peony:{border:1,fall:'peony',trav:'peonybud'},edelweiss:{fall:'edelweiss',trav:'edelweiss'},artdeco:{border:1,fall:'gold',trav:'goldleaf'},
 pearls:{border:1,div:1,fall:'pearls',trav:'pearlflower'},salvia:{border:1,div:1,fall:'salvia',trav:'salviarose'},goldleaf:{border:1,fall:'gold',trav:'goldleaf'},fiaba:{border:1,div:1,fall:'stars',trav:'lucciola'},grass:{border:1,div:1,fall:'green',trav:'leaf'},ocean:{border:1,div:1,edge:'foam',fall:'ocean',trav:'gelsomino'},suite:{border:1,div:1,fall:'salvia',trav:'salviarose'},baroque:{fall:'gold',trav:'ginkgo'}};
const TRAV={salviarose:'salvia-2',rosebud:'peony-7',peonybud:'peony-5',rose:'peony-2',wildrose:'peony-3',edelweiss:'edelweiss-2',pearlflower:'pearls-4',goldleaf:'goldleaf-2',ginkgo:'pearls-3',jasmine:'sp4',leaf:'sp5',lucciola:'lucciola',gelsomino:'ocean-0'};
const G=(n,k)=>Array.from({length:k},(_,i)=>`${n}-${i}`);
const FALL={green:['sp3','sp5','peony-4','peony-6'],gold:G('goldleaf',6),peony:['peony-0','peony-1','peony-2','peony-3','peony-5','peony-7'],edelweiss:G('edelweiss',6),pearls:['pearls-2','pearls-3','pearls-4'],salvia:['salvia-0','salvia-1','salvia-4','salvia-5','salvia-0'],stars:G('stars',4),ocean:G('ocean',4)};
const FALLING=['petals','leaves',...Object.keys(FALL),'none'];
// Cartella con nastro: la parte chiusa occupa il 60,3% della foto aperta (misure prese sulle due foto).
const RF={aspect:'2760/2399',tx:28.78,s:1.45,leftW:18.6,frontL:18.6,frontW:41.7,bowX:30.2,bowY:49,cardL:22.4,cardT:18,cardW:34};

// Immagine del conto alla rovescia scelta a parte (doppio tocco nell'editor); senza scelta segue il paesaggio.
const dusk=(k,b,t)=>PANO.includes(k)?`${b}/${SCENES.includes(k)?'venues':'landscapes'}/${k}.webp`:LANDS.includes(k)?`${t}/dusk-${k}.webp`:null;
/** Percorsi degli asset per le scelte di design (con fallback sicuri: niente valori arbitrari negli URL). */
export function atelierAssets(d={}){
 const th=pick(d.theme,THEMES,THEMES[0]),pano=pick(d.art?.landscape,PANO,null),l=pano?(pano.startsWith('lago')?'lake':'tuscany'):pick(d.art?.landscape,LANDS,LANDS[0]),f=Object.hasOwn(SETS,d.art?.florals)?d.art.florals:'lemons',S=SETS[f],E=d.effects||{};
 const b='/assets/atelier',t=`${b}/${th}`,fl=`${b}/florals/${f}`,c=`${b}/common`,pc=n=>`${b}/pieces/${n}.webp`,ev=n=>`${b}/envelopes/${n}.webp`;
 const paperId=pick(d.art?.paper,PAPERS,null),fall=pick(E.falling,FALLING,'petals'),trav=pick(E.travelerArt,[...Object.keys(TRAV),'set','none'],'set');
 const own=S.legacy?['a','b','c'].map(x=>`${fl}/leaf-${x}.webp`):null;
 const fallSet=k=>FALL[k]?FALL[k].map(pc):own||FALL[S.fall==='petals'||!S.fall?'green':S.fall].map(pc);
 return{theme:th,set:f,wc:!!S.wc,dark:paperId==='navy',tinted:['kraft','blush','navy'].includes(paperId),oneTone:d.art?.paperTone==='single',envelope:pick(d.art?.envelope,ENVELOPES,'classic'),
  paper:paperId?`${b}/papers/${paperId}.webp`:`${t}/paper.webp`,...(WIDE_ENV.includes(d.art?.envelope)?{body:ev(`${d.art.envelope}-body`),flapOut:ev(`${d.art.envelope}-flap-out`),...(!['ocean','suite','suite-rose','bordeaux-rose','grigio-rosa','azzurro-foglie','avorio-foglie','blu-notte'].includes(d.art.envelope)&&{bodyDecor:ev(`${d.art.envelope}-body-decor`),flapDecor:ev(`${d.art.envelope}-flap-out-decor`)}),flapIn:ev(`${d.art.envelope}-flap-in`)}:{body:`${t}/env-body.webp`,flapOut:`${t}/flap-out.webp`,flapIn:`${t}/flap-in.webp`}),card:`${t}/card.webp`,
  // Aperture a due ante: busta «gate» (anta destra = sinistra specchiata) e aperture a tema con metà vere.
  doors:(env=>env==='gate'?{closed:ev('gate-closed'),inner:ev('gate-inner'),back:ev('gate-liner'),mirror:true}:DOORS.includes(env)?{...Object.fromEntries(['closed','inner','back'].map(k=>[k,`${b}/openings/${env}/${k}-v1.webp`])),mirror:false}:null)(pick(d.art?.envelope,ENVELOPES,'classic')),
  pano:!!pano,vista:pano?`${b}/${SCENES.includes(pano)?'venues':'landscapes'}/${pano}.webp`:`${t}/vista-${l}.webp`,dusk:dusk(d.art?.duskArt,b,t)??`${t}/dusk-${l}.webp`,villa:`${t}/villa.webp`,
  cornerTl:`${fl}/corner-tl.webp`,cornerBr:`${fl}/corner-br.webp`,divider:S.legacy||S.div?`${fl}/divider.webp`:null,border:S.border?`${fl}/border.webp`:null,edge:S.edge?`${b}/edges/${S.edge}.webp`:null,
  sprig:S.legacy?`${fl}/traveler.webp`:pc(TRAV[S.trav]),
  traveler:trav==='none'?null:trav==='set'?(S.legacy?`${fl}/traveler.webp`:pc(TRAV[S.trav])):pc(TRAV[trav]),
  leaves:fallSet(fall==='leaves'||fall==='petals'?null:fall),
  env:{gateClosed:ev('gate-closed'),gateInner:ev('gate-inner'),gateLiner:ev('gate-liner'),sqBack:ev('square-back'),sqPocket:ev('square-pocket'),sqFlapOut:ev('square-flap-out'),sqFlapIn:ev('square-flap-in'),
   rfOpen:ev('folder-open'),rfLeft:ev('folder-left'),rfFront:ev('folder-front'),rfRight:ev('folder-right')},
  fx:{flare:`${b}/fx/flare.webp`,burst:`${b}/fx/burst.webp`,dust:`${b}/fx/dust.webp`},
  mVista:`${c}/m-vista.png`,mWide:`${c}/m-wide.png`,mTall:`${c}/m-tall.png`,tearTop:`${c}/tear-top.png`,tearBot:`${c}/tear-bot.png`,
  seal:waxSealAsset(d.wax),rsvpSeal:waxSealAsset(d.rsvpWax||d.wax)};
}
function opts(d){
 const L=d.layout||{},E=d.effects||{};
 // Stile artistico del paesaggio (stessi filtri dei decori), sul paesaggio e sul tramonto del countdown.
 const lookCss=lookOf(d.art?.landscapeLook)?`--look:${DECO_LOOKS[lookOf(d.art.landscapeLook)]}`:'';
 return{hero:pick(L.hero,['bottom','top','none'],'bottom'),countdown:pick(L.countdown,['above','below','none'],'above'),location:pick(L.location,['oval','wide','none'],'oval'),
  falling:pick(E.falling,FALLING,'petals'),amount:pick(E.amount,['light','normal','rich'],'normal'),traveler:E.traveler!==false,grain:E.grain!==false,torn:E.torn!==false,paint:E.paintReveal!==false,lookCss};
}
// Lettere animate una a una, raggruppate per parola: si va a capo solo tra le parole.
const split=s=>{let i=0;return String(s).split(/(\s+)/).map(w=>/^\s*$/.test(w)?(w?' ':''):`<span class="w">${[...w].map(c=>`<span class="ch" style="transition-delay:${(.35+i++*.07).toFixed(2)}s">${h(c)}</span>`).join('')}</span>`).join('')};
const corner=(pos,src,attr='')=>`<div class="corner ${pos}"${attr}><div class="sway"><img src="${src}" alt=""></div></div>`;
const sheet=o=>o.torn?'<div class="sheet"><i></i></div>':'';
// Due copie consecutive per lato: con le proporzioni originali coprono le sezioni alte senza stirarsi.
const vborder=(a,l='',r='')=>{const i=`<img src="${a.border}" alt="">`.repeat(2);return a.border?`<div class="vborder l"${l}>${i}</div><div class="vborder r"${r}>${i}</div>`:''};
const divider=(a,attr='')=>a.divider?`<img class="divider"${attr} src="${a.divider}" alt="">`:'';
const mapsLink=v=>safeLink(v.mapsUrl)||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address||v.name||'')}`;

// Cartina disegnata (nessuna richiesta a Google finché l'invitato non tocca "Mostra la mappa").
const MAP_ART=`<svg class="mapart" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="#F1EEE7"/>
<path d="M-10 40 C60 20 110 70 170 50 S300 10 410 30 L410 -10 -10 -10Z" fill="#D6E8CC"/><path d="M250 300 C260 240 330 220 410 235 L410 310Z" fill="#D6E8CC"/>
<path d="M-10 210 C40 190 90 215 140 200 S230 170 260 185 S340 240 410 220 L410 320 -10 320Z" fill="#B8DAF2"/><ellipse cx="300" cy="90" rx="46" ry="26" fill="#DDEBD3"/>
<g fill="none" stroke-linecap="round"><path d="M-10 150 C80 140 150 160 210 130 S330 100 410 120" stroke="#E2CC8A" stroke-width="13"/><path d="M-10 150 C80 140 150 160 210 130 S330 100 410 120" stroke="#FBE7A6" stroke-width="9"/>
<path d="M190 -10 C185 60 205 100 210 130 S200 220 230 310" stroke="#DCD6CB" stroke-width="9"/><path d="M190 -10 C185 60 205 100 210 130 S200 220 230 310" stroke="#fff" stroke-width="6"/>
<path d="M60 -10 C70 60 50 110 80 146 M330 -10 C320 50 345 80 340 112 M120 300 C130 240 110 200 150 160 M360 300 C350 260 370 230 360 180" stroke="#E4DFD5" stroke-width="6"/>
<path d="M60 -10 C70 60 50 110 80 146 M330 -10 C320 50 345 80 340 112 M120 300 C130 240 110 200 150 160 M360 300 C350 260 370 230 360 180" stroke="#fff" stroke-width="4"/></g>
<g fill="#E7E2D8"><rect x="225" y="140" width="22" height="14" rx="2"/><rect x="252" y="146" width="16" height="12" rx="2"/><rect x="168" y="96" width="18" height="12" rx="2"/><rect x="92" y="160" width="20" height="13" rx="2"/></g></svg>
<div class="pin" aria-hidden="true"><svg viewBox="0 0 34 48"><path d="M17 47C17 47 2 28 2 17A15 15 0 0 1 32 17C32 28 17 47 17 47Z" fill="#C5403A" stroke="#8E2A25" stroke-width="1.2"/><circle cx="17" cy="17" r="6" fill="#7A211D"/></svg></div>
<div class="zoom" aria-hidden="true"><span>+</span><span>−</span></div>`;

// Programma illustrato: figura scelta dal titolo del momento, altrimenti a giro.
const PROG_ART=[['arco',/cerimon|rito|chiesa|promess|sì|unione/i],['brindisi',/aperitiv|brindisi|cocktail|benvenut|drink/i],['cena',/cena|pranzo|banchett|ricevimento|buffet|tavol/i],['festa',/festa|party|ball|dj|music|torta|notte/i]];
const progArt=(t,i)=>(PROG_ART.find(([,r])=>r.test(t||''))||PROG_ART[i%4])[0];
// Programma a icone (Suite Salvia): disegno scelto dal titolo, altrimenti a rotazione.
const ICO_ART=[['chiesa',/chiesa|messa/i],['arco',/cerimon|rito|promess|sì|unione/i],['fedi',/fedi|anell/i],['benvenuto',/benvenut|arrivo|accoglienza/i],['cocktail',/cocktail|drink/i],['brindisi',/aperitiv|brindisi/i],['cena',/cena|pranzo|banchett|ricevimento|buffet/i],['torta',/torta|dolce|taglio/i],['ballo',/ballo|primo ballo/i],['musica',/festa|party|dj|music/i],['scintille',/scintill|fuochi|saluti|notte/i],['auto',/auto|partenza|navetta/i]];
// Data a blocchi dei cartoncini: GIUGNO | 20 | 2027 (dalla data locale validata, senza fusi).
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const dateBlock=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v||'');return m?`<span class="db"><i>${MESI[+m[2]-1]}</i><b>${+m[3]}</b><i>${m[1]}</i></span>`:''};
const icoArt=(t,i)=>(ICO_ART.find(([,r])=>r.test(t||''))||ICO_ART[[1,5,6,9][i%4]])[0];
const TL=['left','right','path','oblique','illustrated','icons'],CLOCKS=['tiles','pearls','frame','tags'];
// Testi e decori aggiunti dall'utente in fondo alla loro parte dell'invito.
// Testo di una casella predefinita: quello riscritto nell'editor (solo testo, mai HTML) o quello del template.
const textOf=(doc,k,def)=>{const t=doc.design?.textBoxes?.[k]?.text;return typeof t==='string'&&t.trim()?h(t):def};
// IBAN: formato e cifra di controllo (mod 97); un IBAN sbagliato non viene mostrato agli invitati.
const ibanOk=s=>/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)&&[...s.slice(4)+s.slice(0,4)].reduce((r,c)=>(r*(c>='A'?100:10)+parseInt(c,36))%97,0)===1;
// Stessa regola di skyStopsOk in catalog.mjs (il dominio non è servito al browser).
const skyStopsOk=s=>Array.isArray(s)&&s.length===5&&s.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c));
// Con il cielo dal giorno alla notte le ultime due sezioni sono sul blu: inchiostro chiaro.
// Forma effettiva di un'immagine: quella scelta, altrimenti l'aspetto di prima (inviti già pubblicati identici).
// Paesaggi e location hanno la sfumatura dentro il file: con una forma scelta si usa la versione rettangolare (full/),
// così «Nessuna» è davvero un rettangolo e ovale/sfumata vengono dalla maschera. Senza scelta resta l'immagine di sempre.
export const FULL_SCENES=new Set([...['borgo-mare','castello-lago','castello-notte','costa-giorno','costa-notte','faraglioni','lago-alba','spiaggia','lago-borgo','piscina-salvia','tramonto-costiera','villa-giardino','villa-salvia'].map(n=>'landscapes/'+n),...['boho-pampas','castello-padiglione','classico-oro','glicine','imperiale-rose','inverno-velluto','lago-candele','luci-uliveto','ortensie-azzurre','provenzale-lavanda','rotondo-ortensie','salvia-panorama','salvia-piscina','salvia-sala','sposi-riva','villa-mare'].map(n=>'venues/'+n)]);
export function sceneSrc(doc,key,src){const m=/^\/assets\/atelier\/((?:landscapes|venues)\/[a-z0-9-]+)\.webp$/.exec(src||'');return m&&FULL_SCENES.has(m[1])&&(SHAPES.includes(doc.design?.textBoxes?.[key]?.shape)||hasEdges(doc,key))?`/assets/atelier/full/${m[1]}.webp`:src}
// Bordi regolati a mano: l'immagine si libera dalla forma predefinita (ovale/sfumata), resta solo la sfumatura scelta.
const hasEdges=(doc,key)=>['edgeT','edgeR','edgeB','edgeL'].some(e=>typeof doc.design?.textBoxes?.[key]?.[e]==='number');
export function shapeOf(doc,key){
 const s=doc.design?.textBoxes?.[key]?.shape,photos=(doc.venue?.images||[]).filter(x=>safeLink(x)).length;
 if(!SHAPES.includes(s)&&hasEdges(doc,key))return 'none';
 if(SHAPES.includes(s))return s==='collage'&&(key!=='location-art'||photos<2)?'oval':s;
 return key==='location-art'?(doc.design?.layout?.location==='wide'?'fade':'oval'):['hero-vista','countdown-art'].includes(key)?'fade':'none';
}
const nightTail=(list,sky)=>sky?list.map((x,i)=>i<list.length-2?x:x.replace('<section class="','<section class="night ')):list;
function section(name,doc,ctx,a,o){
 // Altezza scelta per la sezione (frazione dello schermo intero): meno carta vuota, il resto sale.
 const sh=doc.design?.layout?.heights?.[name];let html=sectionBody(name,doc,ctx,a,o);if(typeof sh==='number'&&html)html=html.replace(`data-section="${name}"`,`data-section="${name}" style="--sh:${sh}"`);
 const D=doc.design||{},extra=(D.customTexts||[]).filter(c=>c.section===name),decos=(D.decorations||[]).filter(c=>c.section===name&&decoSrc(a,c.piece,c.src));
 if(!(extra.length||decos.length)||!html)return html;
 const i=html.lastIndexOf('</section>');
 return html.slice(0,i)+extra.map(c=>`<p class="custom-text"${tbAttr(c.id,D.textBoxes?.[c.id])}>${h(c.text)}</p>`).join('')
  +decos.map(c=>`<div class="deco-free${/^(landscapes|venues)\/|^photo$/.test(c.piece)?` deco-img shape-${shapeOf(doc,c.id)}`:''} rise"${tbAttr(c.id,D.textBoxes?.[c.id])}><div><div class="sway"><img${c.mirror?' class="mirror"':''} src="${sceneSrc(doc,c.id,decoSrc(a,c.piece,c.src))}" alt=""></div></div></div>`).join('')+html.slice(i);
}
// Sentiero del programma: una sinusoide regolare attorno a un asse dritto (verticale, o di traverso per l'obliquo).
// Tappe alte uguali, così il passo è costante; ogni tappa sta su una cresta, alternata a sinistra e a destra.
function layoutPath(tl){
 const svg=tl.querySelector('.tl-svg');if(!svg)return;
 const ob=tl.classList.contains('tl-oblique'),steps=[...tl.querySelectorAll('.step')],W=tl.clientWidth,amp=Math.min(60,W*.12);
 for(let pass=0;pass<2;pass++){
  steps.forEach(s=>s.style.minHeight='');const hMax=Math.max(1,...steps.map(s=>s.offsetHeight));steps.forEach(s=>s.style.minHeight=hMax+'px');
  const H=tl.offsetHeight||1,y0=steps.length?steps[0].offsetTop+14:0,S=steps.length>1?(steps.at(-1).offsetTop-steps[0].offsetTop)/(steps.length-1)||hMax:hMax;
  const axis=y=>ob?W*(.3+.4*y/H):W/2,xAt=y=>axis(y)+amp*Math.cos(Math.PI*(y-y0)/S);
  steps.forEach((s,i)=>{const left=i%2===0,x=xAt(y0+i*S);
   s.classList.toggle('side-l',left);s.classList.toggle('side-r',!left);s.style.setProperty('--x',x.toFixed(1));
   s.style.paddingLeft=left?'0':(x+22)+'px';s.style.paddingRight=left?(W-x+22)+'px':'0'});
  // Campioni ogni 6 px: la curva resta morbida e uguale su tutta l'altezza.
  let d='';for(let y=0;y<=H;y+=6)d+=(y?' L':'M')+xAt(y).toFixed(1)+' '+y;d+=' L'+xAt(H).toFixed(1)+' '+H;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
 }
 const lit=svg.querySelector('.tl-lit'),L=lit.getTotalLength();lit.style.strokeDasharray=L;lit.style.strokeDashoffset=L;tl._path={lit,L};tl._w=W;
}
function sectionBody(name,doc,ctx,a,o){
 const {couple,venue}=doc,T=k=>tbAttr(k,doc.design?.textBoxes?.[k]),X=(k,def)=>textOf(doc,k,def);
 // Immagini (paesaggio, tramonto, location): casella spostabile come i decori; lo stile della singola immagine vince su quello generale.
 const W=k=>{const b=doc.design?.textBoxes?.[k],s=[boxStyle(b),lookOf(b?.look)?'':o.lookCss].filter(Boolean).join(';');return `${s?` style="${s}"`:''} data-tb="${k}"`};
 switch(name){
 case 'hero':{
  const scene=a.doors&&!a.doors.mirror;   // aperture a tema: la prima pagina è la scena oltre il portone
  const vista=o.hero==='none'||scene?'':`<div class="wc vista ${o.hero}${a.pano?' pano':''} shape-${shapeOf(doc,'hero-vista')}"${W('hero-vista')}><img src="${sceneSrc(doc,'hero-vista',a.vista)}" alt="Paesaggio dipinto ad acquerello"></div>`;
  return `<section class="hero${scene?' has-scene':''}" data-section="hero">${scene?`<div class="scene" aria-hidden="true"><img src="${a.doors.inner}" alt=""></div>`:''}${a.dark?'<div class="dust"></div>':''}${doc.design?.layout?.frame==='none'?'':'<div class="frame"></div>'}${corner('tl',a.cornerTl,T('hero-ctl'))}${o.hero==='bottom'?'':corner('br',a.cornerBr,T('hero-cbr'))}
   ${doc.design?.layout?.eclipse?`<div class="eclipse" aria-hidden="true">${[['sky','cielo-giorno'],['sky2','cielo-eclissi']].map(([c,f])=>`<img class="${c}" src="/assets/atelier/ezio/${f}.webp" alt="">`).join('')}<div class="orbit"${W('hero-eclipse')}><img class="sun" src="/assets/atelier/ezio/sole-alone.webp" alt=""><img class="moon" src="/assets/atelier/ezio/luna-piena.webp" alt=""></div></div>`:''}${o.hero==='top'?vista:''}<div class="rise">${ctx.greeting?`<div class="k"${T('hero-kicker')}>Per ${h(ctx.greeting)}</div>`:`<div class="k"${T('hero-kicker')}>${X('hero-kicker','Insieme alle loro famiglie')}</div>`}
   <h1${T('hero-names')}><span class="split">${split(couple.one)}</span><span class="amp">${doc.design?.layout?.amp==='e'?'e':'&amp;'}</span><span class="split">${split(couple.two)}</span></h1>
   <p class="lead"${T('hero-lead')}>${X('hero-lead',`${h(couple.intro)}`)}</p><div class="date"${T('hero-date')}>${X('hero-date',doc.design?.layout?.cards?dateBlock(couple.dateLocal):`${h(formatWeddingDate(couple))}`)}</div><div class="place"${T('hero-place')}>${X('hero-place',`${h(venue.name)}`)}</div></div>${o.hero==='bottom'?vista:''}<div class="scroll-hint"${T('hero-scroll')}>${X('hero-scroll','Scorri')}<span aria-hidden="true">↓</span></div></section>`;}
 case 'countdown':{
  const art=o.countdown==='none'?'':`<div class="wc dusk shape-${shapeOf(doc,'countdown-art')}"${W('countdown-art')}><img src="${sceneSrc(doc,'countdown-art',a.dusk)}" alt="Paesaggio al tramonto dipinto ad acquerello"></div>`;
  return `<section class="count-s" data-section="countdown"><div class="rise"><div class="k"${T('countdown-kicker')}>${X('countdown-kicker','Mancano')}</div><h2${T('countdown-title')}>${X('countdown-title','Il nostro giorno')}</h2></div>${o.countdown==='above'?art:''}
   <div class="rise">${(c=>`<div class="count${CLOCKS.includes(c)?' '+c:''}" data-countdown${T('countdown-clock')}>${['giorni','ore','minuti','secondi'].map(u=>`<div><b>—</b><span>${u}</span></div>`).join(clockSep(doc.design?.layout?.clockSep,a))}</div>${['frame','tags'].includes(c)&&a.divider?`<img class="count-orn" src="${a.divider}" alt="">`:''}`)(doc.design?.layout?.clock)}</div>${o.countdown==='below'?art:''}</section>`;}
 case 'location':{
  // Illustrazione scelta > foto caricata > villa dello stile.
  const va=pick(doc.design?.art?.venueArt,VENUES,null),own=va?'':safeLink(venue.images?.[0]);
  const shp=shapeOf(doc,'location-art'),photos=(venue.images||[]).map(safeLink).filter(Boolean).slice(0,3);
  const pic=shp==='collage'?photos.map(u=>`<img class="collage-ph" src="${h(u)}" alt="${h(venue.name)}">`).join(''):`<img src="${va?sceneSrc(doc,'location-art',`/assets/atelier/venues/${va}.webp`):own?h(own):a.villa}" alt="${h(venue.name)}">`;
  const art=o.location==='none'?'':`<div class="wc villa ${o.location}${shp==='collage'?' own-photo':va?' loc-art':own?' own-photo':''} shape-${shp}"${W('location-art')}>${pic}</div>`;
  return `<section class="loc" data-section="location">${sheet(o)}${vborder(a,T('location-bdl'),T('location-bdr'))}<div class="rise"><div class="k"${T('location-kicker')}>${X('location-kicker','Dove')}</div><h2${T('location-title')}>${X('location-title',`${h(venue.name)}`)}</h2><p class="lead"${T('location-lead')}>${X('location-lead',`${h(venue.description)}`)}</p></div>${art}<p class="address"${T('location-address')}>${X('location-address',`${h(venue.address)}`)}</p></section>`;}
 case 'map':
  return `<section class="map-s" data-section="map"><div class="rise"><div class="k"${T('map-kicker')}>${X('map-kicker','Come arrivare')}</div><h2${T('map-title')}>${X('map-title','La mappa')}</h2><p class="lead"${T('map-lead')}>${X('map-lead',`${h(venue.address)}`)}</p></div>${divider(a,T('map-div'))}
   <div class="mapwin rise"><div class="mapbar"><i></i><b>${h(venue.name)}</b><small>Mappa</small></div>
    <div class="map-slot live">${MAP_ART}<iframe title="Mappa: ${h(venue.address||venue.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(venue.address||venue.name||'')}&amp;output=embed"></iframe></div></div>
   <a class="btn solid" href="${h(mapsLink(venue))}" target="_blank" rel="noopener noreferrer">Apri in Maps ↗</a>
   <p class="mapnote"${T('map-note')}>${X('map-note','La mappa di Google si carica solo quando la tocchi')}</p></section>`;
 case 'schedule':
  {const ill=doc.design?.layout?.timeline==='illustrated',ico=doc.design?.layout?.timeline==='icons';
  return `<section class="prog" data-section="schedule"><div class="rise"><div class="k"${T('schedule-kicker')}>${X('schedule-kicker','Programma')}</div><h2${T('schedule-title')}>${X('schedule-title','La giornata')}</h2></div>${divider(a,T('schedule-div'))}
   <div class="timeline tl-${TL.includes(doc.design?.layout?.timeline)?doc.design.layout.timeline:'left'}"><div class="rail"><i></i></div>${['path','oblique'].includes(doc.design?.layout?.timeline)?'<svg class="tl-svg" aria-hidden="true"><path class="tl-base"/><path class="tl-lit"/></svg>':''}${o.traveler&&a.traveler?`<div class="traveler"><img src="${a.traveler}" alt=""></div>`:''}
   ${(doc.schedule||[]).map((s,i)=>`<div class="step rise${ill&&i%2?' alt':''}"${i<12?T('step-'+'abcdefghijkl'[i]):''}><b>${h(s.time)}</b><strong>${h(s.title)}</strong><span>${h(s.detail||'')}</span>${ill?`<img class="step-art" src="/assets/atelier/pieces/prog-${progArt(s.title,i)}.webp" alt="">`:ico?`<img class="step-ico" src="/assets/atelier/pieces/ico-${icoArt(s.title,i)}.webp" alt="">`:''}</div>`).join('')}</div></section>`}
 case 'dressCode':{const g=doc.dressCode||{};
  if(!g.code&&!g.note&&!ctx.hints)return '';
  return `<section class="dress" data-section="dressCode"><div class="rise"><div class="k"${T('dress-kicker')}>${X('dress-kicker','Dress code')}</div><h2${T('dress-title')}>${X('dress-title','Cosa indossare')}</h2></div>${divider(a,T('dress-div'))}
   <div class="dress-art"${W('dress-art')}><img src="/assets/atelier/extra/suite-dresscode.webp" alt="Abiti suggeriti"></div><div class="rise">${g.code||!g.note?`<p class="dress-code">${h(g.code||'Elegante')}</p>`:''}${g.note?`<p class="lead">${h(g.note)}</p>`:ctx.hints&&!g.code?'<p class="lead soft">Esempio: scrivi il dress code in Dati del matrimonio.</p>':''}</div></section>`}
 case 'photoAlbum':
  return `<section class="album" data-section="photoAlbum"><div class="rise"><div class="k"${T('album-kicker')}>${X('album-kicker','I nostri ricordi')}</div><h2${T('album-title')}>${X('album-title','Condividi un momento')}</h2><p class="lead"${T('album-lead')}>${X('album-lead','Durante la giornata raccogliamo insieme fotografie e ricordi')}</p></div>
   ${safeLink(doc.albumUrl)?`<div class="qr rise">${renderQRCodeSvg(doc.albumUrl)}</div><a class="btn" href="${h(safeLink(doc.albumUrl))}" target="_blank" rel="noopener noreferrer">Apri l’album ↗</a>`:ctx.hints?`<div class="qr demo rise">${renderQRCodeSvg('https://photos.google.com/')}</div><p class="lead soft">QR di esempio: inserisci il link del tuo album in Dati del matrimonio.</p>`:`<p class="lead soft"${T('album-soon')}>${X('album-soon','Album fotografico disponibile prossimamente')}</p>`}</section>`;
 case 'gifts':{const g=doc.gifts||{},iban=String(g.iban||'').replace(/\s+/g,'').toUpperCase(),ok=ibanOk(iban);
  if(!ok&&!ctx.hints)return '';
  const row=(l,v)=>v?`<div class="iban-row"><small>${l}</small><b>${h(v)}</b></div>`:'';
  return `<section class="gifts" data-section="gifts"><div class="rise"><div class="k"${T('gifts-kicker')}>${X('gifts-kicker','Lista nozze')}</div><h2${T('gifts-title')}>${X('gifts-title','Un pensiero per noi')}</h2><p class="lead"${T('gifts-lead')}>${X('gifts-lead','La vostra presenza è il dono più bello. Per chi desidera farci un regalo, ecco i nostri riferimenti')}</p></div>
   <div class="iban-card rise">${ok?`${row('Intestatario',g.holder)}<div class="iban-row"><small>IBAN</small><b class="iban-code">${iban.replace(/(.{4})(?=.)/g,'$1 ')}</b></div>${row('Banca',g.bank)}${g.note?`<p class="iban-note">${h(g.note)}</p>`:''}<button class="btn" type="button" data-action="copy-iban" data-iban="${iban}">Copia IBAN</button>`
    :`<p class="lead soft">Inserisci l’IBAN in Dati del matrimonio: comparirà qui nell’invito.</p>`}</div></section>`;}
 case 'rsvp':
  return `<section class="rsvp" data-section="rsvp">${sheet(o)}<div class="rise"><div class="k"${T('rsvp-kicker')}>${X('rsvp-kicker','RSVP')}</div><h2${T('rsvp-title')}>${X('rsvp-title','Ci sarai?')}</h2>${doc.rsvp?.deadline?`<p class="lead"${T('rsvp-lead')}>${X('rsvp-lead',`Ti chiediamo di confermare entro il ${h(new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long'}).format(new Date(doc.rsvp.deadline+'T12:00:00')))}`)}</p>`:''}</div>
   <button class="rsvp-seal" type="button" data-action="rsvp-open" aria-expanded="false" aria-controls="rsvp-form" style="--mono:${waxMonogramTone(doc.design?.rsvpWax||doc.design?.wax)==='light'?'#efd8ba':'#4a3a2a'}"><span class="ring"></span><span class="ring r2"></span><img src="${a.rsvpSeal}" alt=""><span class="mono">RSVP</span></button>
   <div class="k tap"${T('rsvp-tap')}>${X('rsvp-tap','Tocca il sigillo per confermare')}</div>
   <div class="rsvp-form-wrap" id="rsvp-form" hidden>${rsvpFormHtml(h,ctx)}<button class="btn solid" type="submit">Invia la conferma</button><p class="form-message" aria-live="polite"></p></form></div></section>`;
 case 'thankYou':
  return `<section class="end" data-section="thankYou">${vborder(a,T('thanks-bdl'),T('thanks-bdr'))}${corner('tl',a.cornerTl,T('thanks-ctl'))}${corner('br',a.cornerBr,T('thanks-cbr'))}<div class="rise"><div class="k"${T('thanks-kicker')}>${X('thanks-kicker','Grazie')}</div><h2${T('thanks-title')}>${X('thanks-title','Grazie di cuore')}</h2><p class="lead"${T('thanks-lead')}>${X('thanks-lead',`${h(doc.thankYou)}`)}</p><p class="sign"${T('thanks-sign')}>${X('thanks-sign',`${h(couple.one)} &amp; ${h(couple.two)}`)}</p></div></section>`;
 default:return'';
 }
}

// Su carta blu notte gli inchiostri diventano chiari.
const DARK_INK={paper:'#1f2b38',ink:'#efe7d6',accent:'#c9a96a',accentSoft:'#e8d3a6',background:'#26333f'};
/** Scena della busta chiusa: classica a punta, due ante a schermo intero, quadrata con patta, cartella con nastro. */
function stageScene(a,mono,seal,tinted=false){
 const e=a.env;
 if(a.doors)return `<div class="gate${a.doors.mirror?'':' split'}"><img class="inner" src="${a.doors.inner}" alt=""><div class="inner-light"></div>${a.doors.mirror?`<img class="card" src="${a.card}" alt="">`:''}
  ${['l','r'].map(x=>`<div class="panel ${x}"><div class="face front"><img src="${a.doors.closed}" alt=""><div class="shade"></div></div><div class="face back"></div></div>`).join('')}<div class="sheen"></div>${seal}</div>`;
 if(a.envelope==='square')return `<div class="sq"><img class="sq-back" src="${e.sqBack}" alt=""><img class="card" src="${a.card}" alt=""><img class="sq-pocket" src="${e.sqPocket}" alt="">
  <div class="sq-flap"><img class="out" src="${e.sqFlapOut}" alt=""><img class="in" src="${e.sqFlapIn}" alt=""></div>${seal}</div>`;
 if(a.envelope==='folder')return `<div class="rf" style="--rfa:${RF.aspect};--rftx:${RF.tx}%;--rfs:${RF.s}"><div class="cam2">
  <img class="open-img" src="${e.rfOpen}" alt=""><img class="card" src="${a.card}" alt="" style="left:${RF.cardL}%;top:${RF.cardT}%;width:${RF.cardW}%">
  <img class="lft" src="${e.rfLeft}" alt="" style="left:0;width:${RF.leftW}%">
  <div class="front" style="left:${RF.frontL}%;width:${RF.frontW}%"><div class="face f"><img src="${e.rfFront}" alt=""></div><div class="face b"><img src="${e.rfRight}" alt=""></div></div>
  <canvas class="ribbon" aria-hidden="true"></canvas><button class="bow" type="button" data-action="untie" aria-label="Sciogli il fiocco e apri l'invito" style="left:${RF.bowX}%;top:${RF.bowY}%"></button></div></div>`;
 return `<div class="cam"><div class="float"><div class="env">
   <div class="inner-light"></div><img class="body" src="${a.body}" alt="">${tinted&&a.bodyDecor?`<img class="body decor" src="${a.bodyDecor}" alt="">`:''}
   <div class="mouth"><img class="card" src="${a.card}" alt=""></div>
   <div class="flap"><img class="out" src="${a.flapOut}" alt="">${tinted&&a.flapDecor?`<img class="out decor" src="${a.flapDecor}" alt="">`:''}<img class="in" src="${a.flapIn}" alt=""><div class="shade"></div></div>
   <div class="sheen"></div>
   ${seal}
  </div></div></div>`;
}

/** Monogramma del sigillo: due iniziali in obliquo (prima in alto a sinistra, & al centro, seconda in basso a destra). */
// Viaggio: per ogni sezione, l'altezza (0–1) della sua scena nel dipinto. Castello: pergola, castello, gazebo, lago, tramonto, riflessi, lanterne, luna, notte.
export const JOURNEY_STOPS={castello:{hero:.05,countdown:.14,location:.29,map:.38,schedule:.46,photoAlbum:.55,gifts:.69,rsvp:.8,thankYou:.92}};
// Altezza del dipinto da mettere al centro dello schermo: interpola tra le scene delle sezioni vicine al centro.
export function journeyY(stops,secs,center,H){
 const pts=secs.filter(s=>stops[s.name]!=null).map(s=>[s.center,stops[s.name]*H]);
 if(!pts.length)return 0;
 if(center<=pts[0][0])return pts[0][1];
 for(let i=1;i<pts.length;i++)if(center<=pts[i][0]){const [a,ya]=pts[i-1],[b,yb]=pts[i];return b===a?yb:ya+(yb-ya)*(center-a)/(b-a)}
 return pts[pts.length-1][1];
}
export function monoHtml(m){
 const p=String(m||'').split(/\s*(?:&|·|\+|\s)\s*/).filter(Boolean);
 return p.length===2&&p.every(x=>[...x].length<=2)?`<span class="mono-diag"><b class="m1">${h(p[0])}</b><i>&amp;</i><b class="m2">${h(p[1])}</b></span>`:h(m||'');
}
/** HTML completo dell'invito Atelier (puro: usabile anche in Node per i test). */
export function renderAtelier(doc,ctx={}){
 // Gli aiuti per chi compone (esempi e «Dati del matrimonio») solo nell'editor, non nella demo per i visitatori.
 ctx={...ctx,hints:ctx.hints??ctx.preview};
 const d=doc.design||{},a=atelierAssets(d),o=opts(d),p=a.dark?DARK_INK:(d.palette||{}),X=(k,def)=>textOf(doc,k,def);
 const sky=d.layout?.sky==='daynight'&&skyStopsOk(d.layout.skyStops)?d.layout.skyStops:null;
 const jr=d.layout?.journey==='castello'?'castello':null;   // un unico dipinto dietro tutto l'invito
 const vars=[['--paper',safeCssColor(p.paper,'#f3ece0')],['--ink',safeCssColor(p.ink,'#3a2c26')],['--gold',safeCssColor(p.accent,'#b08d57')],['--ink2',safeCssColor(p.accentSoft,'#6e2b30')],['--sheet',safeCssColor(p.background,'#ede3d4')],
  ...(sky?sky.map((c,i)=>[`--sky${i}`,c]):[]),...appear(d.effects).vars,['--outer',safeCssColor(d.layout?.outer,'#ffffff')],['--mono',waxMonogramTone(d.wax)==='light'?'#efd8ba':'#4a3a2a'],
  ...Object.entries({paper:a.paper,liner:a.doors?.back||a.env.gateLiner,dust:a.fx.dust,'m-vista':a.mVista,'m-wide':a.mWide,'m-tall':a.mTall,'tear-top':a.tearTop,'tear-bot':a.tearBot,...(a.edge&&{edge:a.edge})}).map(([k,v])=>[`--a-${k}`,`url(${v})`])].map(([k,v])=>`${k}:${v}`).join(';');
 const mono=monoHtml(d.monogram),tint=envTint(d.art?.envelopeColor);
 // Decori in "Tono del tema": filtro definito solo se serve.
 // Foto della location caricata dagli sposi: resa come un acquerello stampato sulla carta (bordi mossi, colori lavati).
 const photoPaint=safeLink(doc.venue?.images?.[0])?'<svg class="envc-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="photo-paint" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".6" result="b"/><feColorMatrix in="b" type="saturate" values=".72" result="s"/><feComponentTransfer in="s"><feFuncR type="linear" slope=".8" intercept=".2"/><feFuncG type="linear" slope=".8" intercept=".2"/><feFuncB type="linear" slope=".8" intercept=".19"/></feComponentTransfer></filter></svg>':'';
 // Filtri SVG solo se un decoro o il paesaggio usa rilievo a secco o incisione.
 const themeLook=[d.art?.landscapeLook,...Object.values(d.textBoxes||{}).map(b=>b?.look)].map(lookOf).some(k=>k==='emboss'||k==='etching')?LOOK_SVG:'';
 return `<div class="atelier theme-${a.theme} env-${a.envelope}${o.paint?'':' no-paint'}${a.dark?' dark':''}${a.tinted?' tinted':''}${a.oneTone?' one-tone':''}${d.layout?.cards?' cards':''}${a.edge?' has-edge':''}${a.wc?' wc-decor':''}${ctx.preview?' in-studio':''}${sky?' sky-daynight':''}${jr?' journey':''} anim-${appear(d.effects).anim}"${appear(d.effects).type?` data-type="${appear(d.effects).type}"`:''} style="${vars}${tint?`;--envc:${tint.filter}`:''}"${tint?' data-envc':''} data-falling="${o.falling}" data-amount="${o.amount}">${tint?tint.svg:''}${themeLook}${photoPaint}
 ${o.grain?'<div class="grain"></div>':''}<div class="vignette"></div><div class="leak"></div>
 <div class="stage" aria-label="Busta chiusa. Tocca il sigillo per aprire"><div class="backdrop"></div><div class="godray"></div>
  <div class="intro"${tbAttr('intro-title',d.textBoxes?.['intro-title'])}>${X('intro-title','Un invito speciale per te')}<small>${h(doc.couple.one)} &amp; ${h(doc.couple.two)}</small></div>
  ${stageScene(a,mono,`<button class="seal" type="button" data-action="open" aria-label="Rompi il sigillo e apri l'invito"><div class="halo"></div><div class="bloom"></div>
    <img class="whole" src="${a.seal}" alt=""><div class="half l"><img src="${a.seal}" alt=""></div><div class="half r"><img src="${a.seal}" alt=""></div>
    <div class="mono">${mono}</div><svg class="crack" viewBox="0 0 100 100" aria-hidden="true"><path d="M52 2 L47 17 L54 34 L46 51 L53 69 L47 85 L51 99"/><path d="M54 34 L66 30 L74 22"/><path d="M46 51 L33 56 L24 54"/><path d="M53 69 L64 76 L70 86"/><path d="M47 17 L38 12"/></svg></button>`,!!tint)}
  <div class="hint">${a.envelope==='folder'?'Tocca il fiocco':'Tocca il sigillo'}</div><button class="skip" type="button" data-action="skip">Salta animazione</button></div>
 <canvas class="sparks"></canvas><canvas class="fall"></canvas><img class="fxi flare" src="${a.fx.flare}" alt=""><img class="fxi burst" src="${a.fx.burst}" alt="">
 ${doc.branding?.watermark?'<div class="wedify-watermark" aria-hidden="true"></div>':''}${jr?`<div class="journey" aria-hidden="true" hidden><img class="bg" src="/assets/atelier/journeys/${jr}.webp" alt=""></div>`:''}<main hidden>${nightTail((doc.sections||[]).map(s=>section(s,doc,ctx,a,o)).filter(Boolean),sky||jr).join('')}${doc.branding?.whiteLabel?'':'<footer class="foot">REALIZZATO CON WEDIFY</footer>'}</main>
 <button class="music" type="button" data-action="music" hidden aria-label="Attiva o disattiva musica">♫ <span>Musica</span></button>
 <div class="audio-warning" hidden role="status">La musica non è partita automaticamente <button type="button" data-action="music">Attiva musica</button></div>
 </div>`;
}

// Nastro di raso disegnato in tempo reale sopra la cartella chiusa (stessa forma del fiocco della foto).
// Coordinate "griglia": 800 unità sulla larghezza della parte chiusa, y = 0.38 + gy*0.000862 dell'altezza.
function createRibbon(cv){
 const g=cv.getContext('2d'); let W2=0,H2=0,dpr=1;
 const K=[400,130];
 const REST={
  bandL:[[-12,124],[120,124],[260,124.5],[392,125]],
  bandR:[[408,125],[540,124.5],[680,124],[812,124]],
  loopL:[[396,122],[330,95],[256,60],[206,39],[176,49],[169,70],[192,91],[262,110],[340,125],[396,134]],
  loopR:[[404,122],[470,95],[544,60],[597,37],[626,47],[632,70],[610,91],[538,110],[460,125],[404,134]],
  tailL:[[395,137],[360,196],[318,266],[277,346],[236,432]],
  tailR:[[405,137],[442,196],[488,271],[536,351],[578,428]]};
 const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W2=cv.offsetWidth;H2=cv.offsetHeight;cv.width=W2*dpr;cv.height=H2*dpr;g.setTransform(dpr,0,0,dpr,0,0)};
 const X=p=>[p[0]/800*W2,(0.38+p[1]*0.000862)*H2], U=()=>W2/800*1.9;  // 1.9: la larghezza reale del raso nella foto
 const L=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
 const rot=(p,c,ang)=>{const s=Math.sin(ang),co=Math.cos(ang),x=p[0]-c[0],y=p[1]-c[1];return[c[0]+x*co-y*s,c[1]+x*s+y*co]};
 const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 // curva morbida che passa per i punti (Catmull-Rom)
 function dense(pts,n=10){const o=[];for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
   for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
  o.push(pts[pts.length-1]);return o}
 // raso: quadrilateri ombreggiati secondo l'orientamento, riflesso centrale, bordi appena più scuri, ombra portata
 function strand(pts,wg,alpha,twist=0){if(alpha<=0.01)return;const P=dense(pts.map(X)),w=wg*U(),Lp=[],Rp=[],sh=[];
  for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   const f=i/(P.length-1), ww=w*(1-twist*Math.sin(f*Math.PI)**6)/2, nx=-dy,ny=dx;Lp.push([P[i][0]+nx*ww,P[i][1]+ny*ww]);Rp.push([P[i][0]-nx*ww,P[i][1]-ny*ww]);
   sh.push(.8+.2*(nx*-.45+ny*-.89)) /* raso steso: luce quasi piena, varia dove il nastro gira */}
  g.save();g.globalAlpha=alpha;
  g.save();g.translate(w*.12,w*.26);g.filter=`blur(${Math.max(1,w*.14)}px)`;g.fillStyle='rgba(70,48,28,.38)';g.beginPath();Lp.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));for(let i=Rp.length-1;i>=0;i--)g.lineTo(...Rp[i]);g.fill();g.restore();
  for(let i=0;i<P.length-1;i++){const k=sh[i],c=[Math.round(198+57*k),Math.round(186+64*k),Math.round(162+82*k)];
   g.fillStyle=g.strokeStyle=`rgb(${c})`;g.lineWidth=.6;g.beginPath();g.moveTo(...Lp[i]);g.lineTo(...Lp[i+1]);g.lineTo(...Rp[i+1]);g.lineTo(...Rp[i]);g.closePath();g.fill();g.stroke()}
  const line=(arr,st,lw)=>{g.strokeStyle=st;g.lineWidth=lw;g.beginPath();arr.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
  line(P.map((p,i)=>L(p,Lp[i],.35)),'rgba(255,253,245,.55)',w*.16);   // riflesso del raso
  line(P.map((p,i)=>L(p,Rp[i],.55)),'rgba(160,138,104,.16)',w*.12);   // lato in ombra
  line(Lp,'rgba(140,118,86,.38)',.7);line(Rp,'rgba(140,118,86,.45)',.7);
  g.restore()}
 function knot(c,r,alpha){if(alpha<=0.01||r<=.5)return;const[x,y]=X(c),R=r*U();g.save();g.globalAlpha=alpha;
  g.save();g.translate(R*.15,R*.35);g.filter=`blur(${R*.25}px)`;g.fillStyle='rgba(70,48,28,.35)';g.beginPath();g.ellipse(x,y,R*1.05,R*.92,0,0,7);g.fill();g.restore();
  const gr=g.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R*1.1);gr.addColorStop(0,'#FFFDF6');gr.addColorStop(.55,'#EDE3CF');gr.addColorStop(1,'#CDBEA2');
  g.fillStyle=gr;g.beginPath();g.ellipse(x,y,R,R*.86,0,0,7);g.fill();
  g.strokeStyle='rgba(150,128,96,.45)';g.lineWidth=.8;for(const d of[-.35,.3]){g.beginPath();g.ellipse(x+d*R,y,R*.35,R*.8,d,0,7);g.stroke()}
  g.restore()}
 // posa del nastro al tempo t (0 = fiocco intatto, 1 = nastro sfilato): si tira la coda destra
 function pose(t){
  const a=sm(t/.42), b=sm((t-.3)/.34), c=sm((t-.58)/.42), pull=[690,585];
  const gap=c*820, dL=-gap*.7-30*b, dR=gap*.7+30*b;   // le due metà della fascia si separano; ogni coda resta attaccata alla sua metà
  const loopR=REST.loopR.map(p=>L(p,K,a)), tailR=REST.tailR.map((p,i)=>{const k=i/4,q=L(p,L(K,pull,k),a);return[q[0]+dR+40*c*k,q[1]+8*c+90*c*k]});
  const loopL=REST.loopL.map(p=>L(rot(p,K,-.18*a),K,b)), tailL=REST.tailL.map((p,i)=>{const k=i/4,q=rot(p,K,.16*a+.12*b);return[q[0]+dL-40*c*k,q[1]+8*c+90*c*k]});
  return{bandL:REST.bandL.map(p=>[p[0]-gap*.7-30*b,p[1]+8*c]),bandR:REST.bandR.map(p=>[p[0]+gap*.7+30*b,p[1]+8*c]),
   loopL,loopR,tailL,tailR,oLoopR:a<.97?1:0,oLoopL:b<.97?1:0,oEnds:1-sm((t-.78)/.22),knotR:16*(1-b*.85),oKnot:1-sm((t-.5)/.15)}}
 function draw(t){g.clearRect(0,0,W2,H2);const s=pose(t);
  strand(s.tailL,28,s.oEnds,.15);strand(s.tailR,28,s.oEnds,.15);
  strand(s.bandL,40,s.oEnds);strand(s.bandR,40,s.oEnds);
  strand(s.loopL,24,s.oLoopL,.55);strand(s.loopR,24,s.oLoopR,.55);
  knot(K,s.knotR,s.oKnot)}
 return{frame(t){draw(t)},redraw(){size();draw(0)},untie(ms=2600){return new Promise(res=>{const t0=performance.now();(function f(now){const t=Math.min(1,(now-t0)/ms);draw(t);t<1?requestAnimationFrame(f):res()})(t0)})}};
}

/** Monta l'invito e avvia animazioni ed effetti. Ritorna la funzione di pulizia. */
// Pagina dell'invito progettata su 430 px e ingrandita a tutta larghezza su ogni schermo (telefono, tablet, PC).
// Tutto si ingrandisce insieme, quindi ciò che si sistema su un dispositivo resta uguale sugli altri.
export const DESIGN_W=430;
// Telefono e tablet a tutta larghezza; sul PC una colonna di 640 px (fuori, il colore scelto).
export const APPEAR_ORDERS=['decor-text-image','decor-image-text','text-decor-image','text-image-decor','image-decor-text','image-text-decor','together'];
const appear=E=>{const o=APPEAR_ORDERS.includes(E?.order)?E.order:'decor-text-image',st=g=>o==='together'?0:o.split('-').indexOf(g)*.7;
 return{vars:[['--st-decor',`${st('decor')}s`],['--st-text',`${st('text')}s`],['--st-img',`${st('image')}s`]],anim:['fade','zoom'].includes(E?.anim)?E.anim:'rise',type:E?.textAnim&&E.textAnim!=='same'&&['typewriter','handwriting','writeon','stroke','calligraphy'].includes(E.textAnim)?E.textAnim:''}};
export const CLOCK_SEPS=['none','template','line','diamond','colon','heart','dot'];
// Separatore tra giorni, ore, minuti e secondi: «template» è il rametto del set di decori.
const clockSep=(k,a)=>!CLOCK_SEPS.includes(k)||k==='none'?'':`<i class="sep sep-${k}" aria-hidden="true">${k==='template'?`<img src="${a.sprig}" alt="">`:{diamond:'◆',colon:':',heart:'♥'}[k]||''}</i>`;
export const columnZoom=w=>(w<=820?w:640)/DESIGN_W;
export function mountAtelier(target,doc,{preview=false,hints=preview,slug='',guestToken='',greeting='',maxGuests=2,focus=null}={}){
 // In anteprima editor l'invito resta aperto tra una modifica e l'altra (anche se l'iframe si ricarica); ?replay=1 riparte dalla busta.
 const store=preview?sessionStorage:null;if(store&&/[?&]replay=1/.test(location.search)&&!target._atelierReplayed){store.removeItem('wedify-atelier-open');target._atelierReplayed=true}
 // Studio: busta cambiata = di nuovo chiusa; decoro cambiato = apri alla sua sezione.
 if(preview&&focus==='closed'){store.removeItem('wedify-atelier-open');store.removeItem('wedify-atelier-y');target._atelierOpened=false;target._atelierScroll=0}
 const sec=preview&&/^[a-zA-Z]+$/.test(focus||'')&&focus!=='closed'?focus:null;
 const keepOpen=preview&&(target._atelierOpened||store?.getItem('wedify-atelier-open')==='1'),restoreY=target._atelierScroll||Number(store?.getItem('wedify-atelier-y'))||0;
 target.innerHTML=renderAtelier(doc,{greeting,maxGuests,preview,hints});
 const root=target.firstElementChild,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 const stage=$('.stage'),seal=$('.seal'),flap=$('.flap'),card=$('.card'),main=$('main'),env=root.className.match(/env-(\w+)/)?.[1]||'classic';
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
  if(opening)return;opening=true;if(seal)seal.disabled=true;$('.hint').classList.add('fade');$('.intro').classList.add('fade');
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
  const r=seal.getBoundingClientRect(),sx=r.left+r.width/2,sy=r.top+r.height/2;sparks(sx,sy);
  for(const [el,s0,s1,d] of [[$('.fxi.flare'),.2,.9,1500],[$('.fxi.burst'),.15,1.1,1800]]){el.style.left=sx+'px';el.style.top=sy+'px';
   el.animate([{opacity:0,transform:`translate(-50%,-50%) scale(${s0})`},{opacity:1,offset:.25},{opacity:0,transform:`translate(-50%,-50%) scale(${s1})`}],{duration:d,easing:'cubic-bezier(.2,.7,.2,1)'})}
  $('.bloom').animate([{opacity:0,transform:'translate(-50%,-50%) scale(.2)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.3},{opacity:0,transform:'translate(-50%,-50%) scale(1.4)'}],{duration:1300,easing:'ease-out',fill:'forwards'});
  await wait(260);if(dead)return;
  stage.classList.remove('push');
  $('.crack').animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});$('.halo').animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'});
  $('.whole').style.opacity=0;$$('.half').forEach(x=>x.style.opacity=1);
  const fall=(el,dx,rot,ry)=>el.animate([{transform:'none'},{transform:`translate(${dx*.35}%,-8%) rotate(${rot*.25}deg) rotateY(${ry*.3}deg)`,offset:.22},
   {transform:`translate(${dx}%,175%) rotate(${rot}deg) rotateY(${ry}deg)`,opacity:1,offset:.82},{transform:`translate(${dx*1.04}%,168%) rotate(${rot*1.04}deg) rotateY(${ry}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
  fall($('.half.l'),-30,-34,-38);fall($('.half.r'),26,28,42);
  await wait(320);if(dead)return;
  if($('.gate')){ // le due ante si aprono verso l'esterno, luce dall'interno
   const E='cubic-bezier(.55,0,.25,1)',sw=(el,d)=>el.animate([{transform:'rotateY(0)'},{transform:`rotateY(${8*d}deg)`,offset:.12},{transform:`rotateY(${118*d}deg)`,offset:.85},{transform:`rotateY(${112*d}deg)`}],{duration:2100,easing:E,fill:'forwards'});
   $$('.panel .shade').forEach(x=>x.animate([{opacity:0},{opacity:1,offset:.5},{opacity:.6}],{duration:2100,fill:'forwards'}));
   $('.gate .inner-light').animate([{opacity:0},{opacity:1,offset:.5},{opacity:.35}],{duration:2600,fill:'forwards'});
   $('.gate').animate([{transform:'scale(1)'},{transform:'scale(.92)'}],{duration:2400,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
   sw($('.panel.l'),-1);await sw($('.panel.r'),1).finished;if(dead)return;
   if(!card)return walkIn();
   await card.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(-50%,-52%) scale(1.06)'}],{duration:900,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  }else if(env==='square'){ // la patta si solleva, il biglietto sale dalla tasca
   const f=$('.sq-flap'),fa=f.animate([{transform:'rotateX(0)'},{transform:'rotateX(186deg)',offset:.78},{transform:'rotateX(177deg)',offset:.9},{transform:'rotateX(180deg)'}],{duration:1900,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
   await wait(820);f.style.zIndex=1;await fa.finished;if(dead)return;
   await card.animate([{transform:'translateY(0)'},{transform:'translateY(-62%) rotateX(-4deg)'}],{duration:1500,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  }else{
  stage.classList.add('opening');
   const fa=flap.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(186deg)',offset:.78},{transform:'rotateX(177deg)',offset:.9},{transform:'rotateX(180deg)'}],{duration:1900,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
   $('.flap .shade').animate([{opacity:0},{opacity:.35,offset:.4},{opacity:0,offset:.7}],{duration:1900,fill:'forwards'});
   $('.inner-light').animate([{opacity:0},{opacity:1,offset:.55},{opacity:.45}],{duration:2800,delay:400,fill:'forwards'});
   await wait(820);flap.style.zIndex=1;await fa.finished;if(dead)return;
   await card.animate([{transform:'translateY(0) rotateX(0)'},{transform:'translateY(-30%) rotateX(-6deg)',offset:.45},{transform:'translateY(-76%) rotateX(0)'}],{duration:1700,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  }
  await flyCard();
 }

 // portone a tema: niente biglietto, si attraversa il varco verso la scena e si entra nell'invito
 async function walkIn(){
  $('.leak').animate([{opacity:0},{opacity:.75,offset:.45},{opacity:0}],{duration:1800,easing:'ease-in-out',fill:'forwards'});
  await $('.gate').animate([{transform:'scale(.92)'},{transform:'scale(1.6)'}],{duration:1600,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'}).finished;
  if(dead)return;reveal();
  // la scena resta: sotto c'è la stessa immagine nella prima pagina, si dissolve solo il palco
  stage.hidden=false;stage.animate([{opacity:1},{opacity:0}],{duration:700,fill:'forwards'}).finished.then(()=>{stage.hidden=true});
 }
 // Il dipinto segue le sezioni: quando una sezione è al centro dello schermo, al centro c'è la sua scena.
 function moveJourney(){
  const bg=$('.journey .bg'),H=bg.offsetHeight,vh=innerHeight,stops=JOURNEY_STOPS[doc.design?.layout?.journey]||{};
  const secs=$$('main [data-section]').map(s=>{const r=s.getBoundingClientRect();return{name:s.dataset.section,center:r.top+r.height/2}});
  bg.style.transform=`translateY(${-Math.min(Math.max(0,H-vh),Math.max(0,journeyY(stops,secs,vh/2,H)-vh/2))}px)`;
 }
 // il biglietto vola verso lo schermo e diventa la prima pagina
 async function flyCard(){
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

 async function untie(){
  if(opening)return;opening=true;$('.bow').disabled=true;$('.hint').classList.add('fade');$('.intro').classList.add('fade');music.play();
  if(reduce)return reveal();navigator.vibrate?.(14);
  await ribbon.untie(2600);if(dead)return;   // si tira la coda: l'asola si sfila nel nodo, il nodo si apre, i capi ricadono
  $('.ribbon').animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
  const rf=$('.rf'),fr=$('.rf .front');rf.classList.add('open');
  $('.rf .lft').animate([{opacity:1},{opacity:0}],{duration:700,delay:700,fill:'forwards'});
  await fr.animate([{transform:'rotateY(0)'},{transform:'rotateY(-186deg)',offset:.8},{transform:'rotateY(-178deg)',offset:.92},{transform:'rotateY(-180deg)'}],{duration:2000,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished;
  if(dead)return;rf.classList.add('done');
  await card.animate([{transform:'translateY(0)'},{transform:'translateY(-10%) scale(1.04)'}],{duration:900,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  await flyCard();
 }
 const ribbonCv=$('.ribbon'),ribbon=ribbonCv?createRibbon(ribbonCv):null;
 // Una parola dei nomi più larga della riga (carattere largo, maiuscolo, ingrandito) si rimpicciolisce fino a starci (zoom: riduce anche la spaziatura).
 const fitNames=()=>{for(const w of $$('h1 .w')){w.style.zoom='';const sec=w.closest('section'),cs=sec&&getComputedStyle(sec),a=sec?sec.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight):0,x=w.scrollWidth;if(a&&x>a)w.style.zoom=(a/x*.97).toFixed(3)}};
 const fitColumn=()=>{main.style.zoom=columnZoom(root.clientWidth);main.style.setProperty('--col-vh',`${innerHeight/main.style.zoom}px`)};fitColumn();addEventListener('resize',fitColumn);cleanups.push(()=>removeEventListener('resize',fitColumn));
 fitNames();addEventListener('resize',fitNames);document.fonts?.addEventListener('loadingdone',fitNames);cleanups.push(()=>{removeEventListener('resize',fitNames);document.fonts?.removeEventListener('loadingdone',fitNames)});
 if(ribbon){requestAnimationFrame(()=>ribbon.redraw());const rs=()=>ribbon.redraw();addEventListener('resize',rs);cleanups.push(()=>removeEventListener('resize',rs))}

 function reveal(scrollY=0){
  stage.hidden=true;main.hidden=false;document.body.style.overflow='';target._atelierOpened=true;fitNames();
  const hint=$('.scroll-hint');if(hint&&!preview){const f=()=>hint.classList.toggle('gone',scrollY>40);addEventListener('scroll',f,{passive:true});cleanups.push(()=>removeEventListener('scroll',f))}
  if(sec){const s=$(`[data-section="${sec}"]`);if(s)scrollY=Math.max(0,Math.round(s.getBoundingClientRect().top+pageYOffset-12))}
  if(store){store.setItem('wedify-atelier-open','1');const keep=()=>{if(!dead&&innerHeight>100&&!document.hidden)store.setItem('wedify-atelier-y',String(Math.round(window.scrollY)))};addEventListener('scroll',keep,{passive:true});cleanups.push(()=>removeEventListener('scroll',keep))}
  $('.music').hidden=!music.has;const go=()=>scrollTo({top:scrollY,behavior:'instant'});go();if(scrollY)[150,600].forEach(ms=>timers.push(setTimeout(go,ms)));
  // Testi scritti a mano: nascosti finché la penna non li traccia; quelli della copertina subito dopo l'apertura, in fila.
  if(!reduce){$$('[data-tb]:not([data-countdown])').forEach(el=>{if(HW.includes(modeOf(el))&&!el.closest('.deco-free'))hwPrepare(el)});
   $$('.hero .hw-hide').forEach((el,i)=>hwQueue(el,i?0:700))}
  requestAnimationFrame(()=>{$('.hero')?.classList.add('in');$('.vista')?.classList.add('in')});
  // Bordo di schiuma: scorre con la pagina; col movimento ridotto resta fermo.
  if(root.classList.contains('has-edge')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const surf=()=>root.style.setProperty('--sy',Math.round(scrollY));surf();addEventListener('scroll',surf,{passive:true});cleanups.push(()=>removeEventListener('scroll',surf))}
  const jy=$('.journey');if(jy){jy.hidden=false;moveJourney();addEventListener('scroll',moveJourney,{passive:true});addEventListener('resize',moveJourney);cleanups.push(()=>{removeEventListener('scroll',moveJourney);removeEventListener('resize',moveJourney)})}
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
  const QF={light:.5,normal:1,rich:1.8}[root.dataset.amount]||1,petals=tint.map(petal),leafSet=atelierAssets(doc.design).leaves.map(src=>{const i=new Image();i.src=src;return i});
  let parts=[],lastY=scrollY,wind=0;
  const spawn=top=>{const depth=Math.random(),leaf=mode==='petals'?Math.random()<.4:mode==='leaves'?Math.random()<.75:true,img=leaf?leafSet[(Math.random()*leafSet.length)|0]:petals[(Math.random()*3)|0];
   parts.push({img,depth,size:(leaf?22:14)+depth*(leaf?20:16),x:Math.random()*innerWidth,y:top?Math.random()*innerHeight*.9-40:-40,vy:.35+depth*.6,vx:-.15+Math.random()*.3,ph:Math.random()*6.28,spin:(Math.random()-.5)*.02,rot:Math.random()*6.28,flip:Math.random()*6.28,fs:.02+Math.random()*.03,a:(leaf?.45:.6)+depth*.35})};
  for(let i=0;i<14*QF;i++)spawn(true);
  raf(()=>{const dy=scrollY-lastY;lastY=scrollY;wind+=(Math.min(40,Math.abs(dy))*.012-wind)*.08;
   if(parts.length<(12+Math.min(16,Math.abs(dy)*.6))*QF&&Math.random()<(.06+Math.abs(dy)*.01)*QF)spawn(false);
   fx.clearRect(0,0,innerWidth,innerHeight);
   for(const p of parts){p.ph+=.012;p.flip+=p.fs*(1+wind*3);p.rot+=p.spin*(1+wind*4);
    p.x+=p.vx+Math.sin(p.ph)*.5*(.4+p.depth)+wind*(1.4+p.depth*2);p.y+=p.vy*(1+wind*.6)-dy*(.15+p.depth*.35);
    const fl=Math.cos(p.flip);fx.save();fx.globalAlpha=p.a;fx.translate(p.x,p.y);fx.rotate(p.rot);fx.scale(Math.sign(fl||1)*(.15+Math.abs(fl)*.85),1);
    fx.filter=p.depth>.88?'blur(1.5px)':'none';const w=p.size,hh=p.img.width?w*p.img.height/p.img.width:w;if(p.img.width)fx.drawImage(p.img,-w/2,-hh/2,w,hh);fx.restore()}
   parts=parts.filter(p=>p.y<innerHeight+80&&p.y>-innerHeight&&p.x>-100&&p.x<innerWidth+100)});
 }

 // Macchina da scrivere: i testi dell'elemento compaiono una lettera dopo l'altra, dopo il suo ritardo di comparsa.
 function typewrite(el,delay){let n=0;
  for(const t of [el,...el.querySelectorAll('[data-tb]')].filter(x=>x.matches('[data-tb]:not([data-countdown])')&&modeOf(x)==='typewriter')){const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT),parts=[];
   while(w.nextNode())if(w.currentNode.nodeValue.trim())parts.push([w.currentNode,w.currentNode.nodeValue]);if(!parts.length)continue;parts.forEach(([x])=>x.nodeValue='');
   let i=0,k=0;const tick=()=>{if(dead)return;const [x,full]=parts[i];x.nodeValue=full.slice(0,++k);if(k>=full.length){i++;k=0}if(i<parts.length)timers.push(setTimeout(tick,38))};timers.push(setTimeout(tick,delay+250*n++))}}
 // Scrittura a mano: un testo alla volta, ognuno non prima del suo ritardo di comparsa (busta → nomi → data → frase…).
 const HW=['handwriting','writeon','stroke','calligraphy'];let hwChain=Promise.resolve();
 const modeOf=el=>el.dataset.anim||root.dataset.type||'same';   // la comparsa della casella vince su quella generale
 function hwQueue(el,delay){const at=performance.now()+delay;
  hwChain=hwChain.then(()=>new Promise(r=>timers.push(setTimeout(r,Math.max(0,at-performance.now()))))).then(()=>dead?null:hwWriteText(el,{mode:modeOf(el)})).catch(()=>el.classList.remove('hw-hide'))}
 // Ogni elemento delle sezioni compare quando entra nello schermo: prima il gruppo scelto (--st), poi dall'alto in basso.
 const APPEAR='main section:not(.hero) :is(.rise>*,.divider,.wc,.corner,.vborder,.custom-text)';
 function startScroll(){
  const io=new IntersectionObserver(es=>{const hit=es.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
   const st=hit.map(e=>parseFloat(getComputedStyle(e.target).getPropertyValue('--st'))||0),stages=[...new Set(st)].sort((a,b)=>a-b),seen={};
   hit.forEach((e,i)=>{const el=e.target,k=stages.indexOf(st[i]),ad=Math.round((k*.7+(seen[k]=(seen[k]??-1)+1)*.15)*100)/100;
    el.style.setProperty('--ad',ad+'s');el.classList.add('in');io.unobserve(el);
    if(!reduce&&el.matches('.rise>*,.custom-text')&&!el.closest('.deco-free'))typewrite(el,ad*1000);
    [el,...el.querySelectorAll('.hw-hide')].filter(x=>x.classList.contains('hw-hide')).forEach(x=>hwQueue(x,ad*1000))})},{rootMargin:'0px 0px -12% 0px'});
  $$(`${APPEAR}, .step, .divider, .wc:not(.vista), .mapwin`).forEach(el=>io.observe(el));cleanups.push(()=>io.disconnect());
  const tl=$('.timeline'),trav=$('.traveler'),steps=$$('.step');let tCur=0,tPrev=0;
  if(tl?.querySelector('.tl-svg')){layoutPath(tl);document.fonts?.ready.then(()=>!dead&&layoutPath(tl));const ro=new ResizeObserver(()=>{if(tl.clientWidth!==tl._w)layoutPath(tl)});ro.observe(tl);cleanups.push(()=>ro.disconnect())}
  if(reduce){$$(`main section, ${APPEAR}, .step, .divider, .wc, .mapwin`).forEach(el=>el.classList.add('in'));if(tl?._path)tl._path.lit.style.strokeDashoffset=0;return}
  raf(()=>{const vh=innerHeight;
   if(tl){const r=tl.getBoundingClientRect(),target=Math.min(1,Math.max(0,(vh*.62-r.top)/r.height));tCur+=(target-tCur)*.08;const vel=tCur-tPrev;tPrev=tCur;const y=tCur*(r.height-40);
    const rot=`rotate(${-14+tCur*40+Math.max(-25,Math.min(25,vel*900))}deg) scale(${.85+Math.sin(tCur*Math.PI)*.2})`,P=tl._path;
    if(P){const p=P.lit.getPointAtLength(P.L*tCur);P.lit.style.strokeDashoffset=(P.L*(1-tCur)).toFixed(1);if(trav)trav.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%) ${rot}`;steps.forEach(s=>s.classList.toggle('lit',s.offsetTop<=p.y+10))}
    else{const yz=tCur*(r.height/(parseFloat(main.style.zoom)||1)-40);if(trav)trav.style.transform=`translate(-50%,${yz-30}px) ${rot}`;steps.forEach(s=>s.classList.toggle('lit',s.offsetTop<=yz+10))}
    tl.style.setProperty('--t',tCur.toFixed(4))}});
 }
 function updateClock(){const el=$('[data-countdown]');if(!el)return;const cells=el.querySelectorAll(':scope>div');const v=formatDuration(zonedTimestamp(doc.couple.dateLocal,doc.couple.timezone)-Date.now());
  [v.days,v.hours,v.minutes,v.seconds].forEach((n,i)=>{const b=cells[i]?.querySelector('b');if(b&&b.textContent!==String(n)){b.textContent=n;b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick')}})}

 const onClick=e=>{const btn=e.target.closest('[data-action]');if(!btn||!root.contains(btn))return;const act=btn.dataset.action;
  if(act==='open')open(false);if(act==='untie')untie();if(act==='skip')open(true);if(act==='music')music.toggle();
  if(act==='copy-iban')navigator.clipboard?.writeText(btn.dataset.iban).then(()=>{btn.textContent='IBAN copiato ✓'},()=>{});
  if(act==='rsvp-open'){btn.animate([{transform:'scale(1)'},{transform:'scale(.92)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:700,easing:'cubic-bezier(.3,0,.2,1)'});navigator.vibrate?.(12);
   // I decori stanno a una percentuale dell'altezza della sezione, che il modulo allunga (e il contenuto centrato sale):
   // si fissano in pixel e seguono lo spostamento del sigillo, così restano dove l'utente li ha messi rispetto al resto.
   const decos=[...root.querySelectorAll('.rsvp .deco-free')].map(d=>[d,d.offsetTop]),seal0=btn.offsetTop;
   const wrap=$('#rsvp-form');wrap.hidden=false;{const dy=btn.offsetTop-seal0;decos.forEach(([d,t])=>d.style.top=t+dy+'px')}btn.setAttribute('aria-expanded','true');wrap.classList.add('show');$('.rsvp .tap').hidden=true;timers.push(setTimeout(()=>wrap.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}),450))}};
 root.addEventListener('click',onClick);
 const unRsvp=bindRsvp(root,{preview,slug,guestToken,maxGuests,onDone:()=>{const m=$('.rsvp-seal .mono');if(m)m.textContent='✓'}});
 if(keepOpen||sec){opening=true;reveal(restoreY)}

 const cleanup=()=>{dead=true;if(target._atelierOpened)target._atelierScroll=scrollY;timers.forEach(clearTimeout);clearInterval(clock);cleanups.forEach(f=>f());music.stop();unRsvp();root.removeEventListener('click',onClick);document.body.style.overflow=''};
 target._wedifyCleanup=cleanup;return cleanup;
}
