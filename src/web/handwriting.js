// Handwriting Animation Engine — scrittura a mano su SVG, modulo indipendente da editor e invito.
// Ogni lettera ha il contorno originale del font e i tratti centrali ordinati come li traccia una penna
// (scripts/handwriting/build.py). Il contorno viene rivelato da una maschera che segue quei tratti:
// l'inchiostro compare lungo il percorso reale delle lettere, non da sinistra a destra.
const NS='http://www.w3.org/2000/svg';
export const HW_MODES={none:'Nessuna animazione',handwriting:'Handwriting Animation',writeon:'Write-on Effect',stroke:'SVG Stroke Animation',calligraphy:'Animated Calligraphy'};
export const HW_FONTS={classica:'Calligrafia classica',moderna:'Calligrafia moderna',romantica:'Scrittura romantica',naturale:'Scrittura naturale',italiano:'Corsivo italiano',firma:'Firma elegante',copperplate:'Copperplate',spencerian:'Spencerian',pennello:'Brush lettering',minimal:'Scrittura minimalista'};
export const HW_DEFAULTS={mode:'handwriting',font:'moderna',size:56,color:'#2e2a36',opacity:1,speed:1,duration:0,delay:0,letterPause:35,wordPause:240,variation:.5,strokeWidth:0,ink:true,pen:false,loop:false,flourish:true,align:'center',lineHeight:1.15};
// Preset per tema: punto di partenza coerente con l'identità del tema, sempre modificabile dall'utente.
export const HW_THEME_PRESETS={
 mare:{label:'Mare',font:'romantica',color:'#1f5e66',mode:'handwriting',speed:1.1,paper:'ocean'},
 ambre:{label:'Ambre d’Autunno',font:'classica',color:'#7a4321',mode:'calligraphy',speed:.9,paper:'kraft'},
 inverno:{label:'Invernale',font:'spencerian',color:'#2b3d5c',mode:'writeon',speed:1,paper:'white-cotton'},
 giardino:{label:'Romantic Garden',font:'moderna',color:'#5b3a46',mode:'calligraphy',speed:.95,paper:'blush'},
 classico:{label:'Modern Classic',font:'minimal',color:'#2a2a2e',mode:'stroke',speed:1,paper:'ivory'},
 noir:{label:'Noir & Velvet',font:'copperplate',color:'#d9bd7a',mode:'calligraphy',speed:.85,paper:'navy'},
 amalfi:{label:'Amalfi',font:'naturale',color:'#2c4f7c',mode:'handwriting',speed:1.15,paper:'linen'}
};
// Carattere di ogni modalità: velocità (em di tratto al secondo), quanto rallenta in curva, rallentamento a inizio/fine tratto.
const MODE={handwriting:{em:11,curve:2.2,ramp:.42,lift:90,reveal:true},writeon:{em:12,curve:1.1,ramp:.62,lift:70,reveal:true},
 stroke:{em:9.5,curve:1.7,ramp:.45,lift:80,reveal:false},calligraphy:{em:8,curve:3,ramp:.26,lift:130,reveal:true}};
const ALT={'’':"'",'‘':"'",'“':'"','”':'"','–':'-','—':'-'};
const fonts=new Map(),warps=new Map();
let uid=0;

/** Carica (una volta sola) i tracciati di un font. */
export function loadHwFont(id,base='/assets/handwriting/'){
 if(!fonts.has(id))fonts.set(id,fetch(`${base}${id}.json`).then(r=>{if(!r.ok)throw new Error(`Font di scrittura non disponibile: ${id}`);return r.json()}).catch(e=>{fonts.delete(id);throw e}));
 return fonts.get(id);
}
const glyphOf=(f,c)=>f.glyphs[c]||f.glyphs[ALT[c]];
/** Caratteri del testo che il font non sa scrivere: l'editor li mostra invece di ripiegare in silenzio. */
export const hwMissing=(font,text)=>[...new Set([...text].filter(c=>c!==' '&&c!=='\n'&&!glyphOf(font,c)))];
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261);
const light=c=>{const n=parseInt(String(c).slice(1,7),16);return isNaN(n)?0:((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
const el=(tag,attrs={},parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent?.appendChild(e);return e};

/** Profilo di velocità lungo un tratto: più lento nelle curve, accelerazione e frenata agli estremi. */
function warpOf(path,key,m,upm){
 if(key&&warps.has(key))return warps.get(key);
 const L=path.getTotalLength(),N=Math.max(8,Math.min(40,Math.round(L/upm*14))),P=[];
 for(let i=0;i<=N;i++)P.push(path.getPointAtLength(L*i/N));
 const T=new Float32Array(N+1);let prev=null;
 for(let i=0;i<N;i++){
  const a=Math.atan2(P[i+1].y-P[i].y,P[i+1].x-P[i].x);let k=0;
  if(prev!==null){k=Math.abs(a-prev);if(k>Math.PI)k=2*Math.PI-k}
  prev=a;const u=(i+.5)/N,v=(m.ramp+(1-m.ramp)*Math.sin(Math.PI*u)**.7)/(1+m.curve*k*2.5);
  T[i+1]=T[i]+1/v;
 }
 for(let i=1;i<=N;i++)T[i]/=T[N];
 const w={L,T,N};if(key)warps.set(key,w);return w;
}
// Frazione di tratto scritta al tempo normalizzato u.
function along(w,u){
 if(u<=0)return 0;if(u>=1)return 1;
 const T=w.T;let i=1;while(T[i]<u)i++;
 return (i-1+(u-T[i-1])/(T[i]-T[i-1]||1))/w.N;
}

/** Monta un testo animato in el. Restituisce il controllo dell'animazione. */
export async function hwMount(host,options={}){
 const o={...HW_DEFAULTS,...options},m=MODE[o.mode]||MODE.handwriting,font=await loadHwFont(o.font,o.base);
 const upm=font.upm,k=o.size/upm,rand=rng(hash(o.text+o.font+o.mode)),id=`hw${++uid}`;
 host.querySelector(':scope>svg.hw')?.remove();
 const svg=el('svg',{class:'hw','aria-label':o.text.replace(/\n/g,' '),role:'img',overflow:'visible'});
 svg.style.cssText=`display:block;width:100%;height:auto;overflow:visible;${o.ink&&o.mode!=='none'&&light(o.color)<.55?'mix-blend-mode:multiply;':''}`;
 const defs=el('defs',{},svg),root=el('g',{transform:`scale(${k})`},svg);
 if(o.ink){                                       // inchiostro su carta: bordi assorbiti e densità non uniforme
  const f=el('filter',{id:`${id}-ink`,x:'-4%',y:'-10%',width:'108%',height:'120%','color-interpolation-filters':'sRGB'},defs);
  el('feTurbulence',{type:'fractalNoise',baseFrequency:(2.4/o.size).toFixed(4),numOctaves:2,seed:hash(id)%97,result:'grain'},f);
  el('feDisplacementMap',{in:'SourceGraphic',in2:'grain',scale:(upm*.006).toFixed(1),xChannelSelector:'R',yChannelSelector:'G',result:'edge'},f);
  el('feGaussianBlur',{in:'edge',stdDeviation:(upm*.0022).toFixed(2),result:'soft'},f);
  el('feTurbulence',{type:'fractalNoise',baseFrequency:(.5/o.size).toFixed(4),numOctaves:1,seed:(hash(id)+7)%97,result:'blot'},f);
  el('feColorMatrix',{in:'blot',type:'matrix',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .32 0 0 0 .78',result:'dens'},f);
  el('feComposite',{in:'soft',in2:'dens',operator:'in'},f);
 }
 const ink=el('g',{fill:o.color,opacity:o.opacity,...(o.ink?{filter:`url(#${id}-ink)`}:{})},root);
 // Impaginazione: righe centrate, avanzamento e crenatura del font.
 const lines=String(o.text).split('\n'),lh=upm*o.lineHeight,segs=[],missing=hwMissing(font,o.text);
 let n=0,words=[];
 lines.forEach((line,li)=>{
  const chars=[...line];let w=0;const xs=[];
  chars.forEach((c,i)=>{xs.push(w);const g=glyphOf(font,c);w+=(g?g.a:upm*.3)+(font.kern[c+(chars[i+1]||'')]||0)});
  const x0=o.align==='left'?0:o.align==='right'?-w:-w/2,y=li*lh;let word=[];
  chars.forEach((c,i)=>{
   const g=glyphOf(font,c);
   if(c===' '||!g){if(c===' '&&word.length){words.push(word);word=[]}return}
   const gx=x0+xs[i],gg=el('g',{transform:`translate(${gx.toFixed(1)} ${y})`},ink);
   const glyph={c,strokes:[]};
   if(m.reveal){
    const mask=el('mask',{id:`${id}-m${n}`,maskUnits:'userSpaceOnUse',x:-upm*2,y:-upm*3,width:upm*6,height:upm*6},defs);
    // la maschera usa lo spazio dell'elemento mascherato (già traslato da gg): tratti in unità del glifo
    const mg=el('g',{fill:'none',stroke:'#fff','stroke-linecap':'round','stroke-linejoin':'round'},mask);
    glyph.ink=el('path',{d:g.o,mask:`url(#${id}-m${n})`},gg);
    // Write-on: inchiostro fresco più scuro che asciuga, densità leggermente diversa da lettera a lettera
    if(o.mode==='writeon'&&o.ink)glyph.dry=(.84+.12*rand()).toFixed(2);
    g.s.forEach(([sw,d,mark],si)=>glyph.strokes.push({p:el('path',{d,'stroke-width':sw},mg),mark,key:`${o.font}|${c}|${si}|${o.mode}`,gx,y,g:glyph}));
   }else{
    const sw=o.strokeWidth?o.strokeWidth/k:upm*.034;
    const sg=el('g',{fill:'none',stroke:o.color,'stroke-width':sw.toFixed(1),'stroke-linecap':'round','stroke-linejoin':'round'},gg);
    g.s.forEach(([,d,mark],si)=>glyph.strokes.push({p:el('path',{d},sg),mark,key:`${o.font}|${c}|${si}|${o.mode}`,gx,y}));
   }
   word.push(glyph);n++;
  });
  if(word.length)words.push(word);
 });
 // Svolazzo finale (calligrafia): curva piena che si assottiglia, rivelata come un tratto di penna.
 if(o.mode==='calligraphy'&&o.flourish&&words.length){
  const last=lines.length-1,lw=[...lines[last]].reduce((s,c)=>s+(glyphOf(font,c)?.a||upm*.3),0),x0=o.align==='left'?0:o.align==='right'?-lw:-lw/2;
  const y=last*lh+upm*.2,sx=x0+lw*.12,ex=x0+lw*1.02,W=upm*.05,C=[],L=[],R=[];
  const bz=(t,a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
  for(let i=0;i<=48;i++){const t=i/48;C.push([bz(t,ex,ex+upm*.35,sx+lw*.35,sx),bz(t,y-upm*.25,y+upm*.28,y+upm*.34,y+upm*.12)])}
  C.forEach(([x,yy],i)=>{const a=C[Math.min(i+1,48)],b=C[Math.max(i-1,0)],dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1,w=W*Math.sin(Math.PI*i/48)**.85+upm*.004;L.push([x-dy/l*w,yy+dx/l*w]);R.push([x+dy/l*w,yy-dx/l*w])});
  const d='M'+[...L,...R.reverse()].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z',cd='M'+C.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');
  const mask=el('mask',{id:`${id}-mf`,maskUnits:'userSpaceOnUse',x:-upm*4,y:-upm*3,width:upm*12,height:upm*8},defs);
  const fp=el('path',{d:cd,fill:'none',stroke:'#fff','stroke-width':(W*2.6).toFixed(1),'stroke-linecap':'round'},mask);
  el('path',{d,mask:`url(#${id}-mf)`},ink);
  words.push([{c:'~',strokes:[{p:fp,key:null,gx:0,y:0,flourish:1}]}]);
 }
 const pen=o.pen?el('g',{class:'hw-pen',opacity:0},root):null;
 if(pen){el('path',{d:`M0 0L${upm*.05} ${-upm*.55}L${upm*.11} ${-upm*.6}L${upm*.06} ${-upm*.04}Z`,fill:'#3a3128',opacity:.82},pen);el('path',{d:`M${upm*.05} ${-upm*.55}L${upm*.08} ${-upm*.9}`,stroke:'#b8925a','stroke-width':upm*.035,'stroke-linecap':'round'},pen)}
 host.appendChild(svg);
 // Inquadratura: la forma reale delle lettere (svolazzi compresi), con un margine.
 const bb=root.getBBox(),pad=o.size*.18;
 svg.setAttribute('viewBox',`${(bb.x*k-pad).toFixed(1)} ${(bb.y*k-pad).toFixed(1)} ${(bb.width*k+2*pad).toFixed(1)} ${(bb.height*k+2*pad).toFixed(1)}`);
 // Calendario: tratti nell'ordine della penna; punti e accenti alla fine della parola, come si fa a mano.
 const sched=[];let t=0;const J=v=>1+(rand()*2-1)*o.variation*v;
 words.forEach((word,wi)=>{
  const marks=[];
  word.forEach((g,gi)=>{
   g.strokes.forEach((s,si)=>{if(s.mark){marks.push(s);return}
    if(si>0)t+=m.lift*J(.5);push(s)});
   if(gi<word.length-1)t+=o.letterPause*J(.6)*(g.strokes.length?1:0);
  });
  marks.forEach(s=>{t+=m.lift*1.4*J(.5);push(s)});
  if(wi<words.length-1)t+=o.wordPause*J(.5);
 });
 function push(s){
  const w=warpOf(s.p,s.key,m,upm),dur=w.L/upm/(m.em*o.speed)*1000*J(.25)*(s.flourish?1.4:1);
  s.p.style.strokeDasharray=`${w.L} ${w.L}`;s.p.style.strokeDashoffset=w.L;
  sched.push({s,w,t0:t,t1:t+dur,o:.9+.1*rand()});t+=dur;
 }
 const total=t||1,scale=o.duration>0?o.duration*1000/total:1;
 sched.forEach(e=>{e.t0*=scale;e.t1*=scale});
 const end=total*scale;
 let raf=0,start=0,done=null,last=-1;
 const paint=ms=>{
  let head=null;
  for(let i=Math.max(0,last);i<sched.length;i++){
   const e=sched[i];if(ms<e.t0)break;
   const f=along(e.w,(ms-e.t0)/(e.t1-e.t0||1));
   e.s.p.style.strokeDashoffset=e.w.L*(1-f);
   if(f>=1){last=i+1;const g=e.s.g;if(g?.dry&&!g.dried){g.dried=1;g.ink.style.transition='opacity 1.6s ease-out';g.ink.style.opacity=g.dry}}else head={e,f};
  }
  if(pen){
   if(head&&!head.e.s.flourish){const p=head.e.s.p.getPointAtLength(head.e.w.L*head.f);pen.setAttribute('transform',`translate(${(p.x+head.e.s.gx).toFixed(1)} ${(p.y+head.e.s.y).toFixed(1)})`);pen.setAttribute('opacity',.9)}
   else if(ms>=end)pen.setAttribute('opacity',0);
  }
 };
 const finish=()=>{cancelAnimationFrame(raf);sched.forEach(e=>{e.s.p.style.strokeDashoffset=0;const g=e.s.g;if(g?.dry){g.dried=1;g.ink.style.opacity=g.dry}});last=sched.length;pen?.setAttribute('opacity',0);done?.()};
 const reset=()=>{cancelAnimationFrame(raf);sched.forEach(e=>{e.s.p.style.strokeDashoffset=e.w.L;const g=e.s.g;if(g?.dry){g.dried=0;g.ink.style.transition='none';g.ink.style.opacity=1}});last=0;pen?.setAttribute('opacity',0)};
 const ctl={svg,missing,duration:end+o.delay,
  play(){
   reset();
   if(reduced()||o.mode==='none'){finish();return Promise.resolve()}
   return new Promise(res=>{
    done=()=>{done=null;res();if(o.loop)setTimeout(()=>svg.isConnected&&ctl.play(),2600)};
    start=performance.now()+o.delay;
    const tick=now=>{const ms=now-start;if(ms>=0)paint(ms);if(ms>=end){finish();return}raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);
   });
  },
  replay(){return ctl.play()},finish,reset,
  destroy(){cancelAnimationFrame(raf);svg.remove()}
 };
 reset();
 return ctl;
}
