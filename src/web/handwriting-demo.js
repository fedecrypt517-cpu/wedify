// Pagina di confronto delle quattro modalità del motore di scrittura (prototipo da approvare).
import {hwMount,loadHwFont,hwMissing,HW_MODES,HW_FONTS,HW_THEME_PRESETS} from './handwriting.js';
const form=document.getElementById('controls'),grid=document.getElementById('grid'),warn=document.getElementById('warn');
const MODES=['handwriting','writeon','stroke','calligraphy'];
const USE={handwriting:'Dediche, messaggi, ringraziamenti',writeon:'Frasi introduttive, benvenuto',stroke:'Nomi, monogrammi, iniziali',calligraphy:'Nomi degli sposi, copertine, titoli'};
form.font.innerHTML=Object.entries(HW_FONTS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
form.font.value='moderna';
form.theme.innerHTML+=Object.entries(HW_THEME_PRESETS).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('');
// Il tema propone font, inchiostro e carta; la modalità consigliata è evidenziata sulla sua scheda.
form.theme.addEventListener('change',()=>{const p=HW_THEME_PRESETS[form.theme.value];
 if(p){form.font.value=p.font;form.color.value=p.color;form.speed.value=p.speed}
 grid.querySelectorAll('.hd-card').forEach(c=>{c.style.backgroundImage=`url(/assets/atelier/papers/${p?.paper||'ivory'}.webp)`;c.classList.toggle('hd-pick',c.dataset.mode===p?.mode)});
});
grid.innerHTML=MODES.map(m=>`<section class="hd-card" data-mode="${m}"><header><h2>${HW_MODES[m]}<small>${USE[m]}</small></h2><button type="button">Riproduci</button></header><div class="hd-paper"></div></section>`).join('');
const runs=new Map();
const opts=()=>{const f=new FormData(form);return{font:f.get('font'),speed:+f.get('speed'),duration:+f.get('duration'),variation:+f.get('variation'),letterPause:+f.get('letterPause'),wordPause:+f.get('wordPause'),strokeWidth:+f.get('strokeWidth'),color:f.get('color'),opacity:+f.get('opacity'),ink:form.ink.checked,pen:form.pen.checked}};
// Una scheda: tre blocchi concatenati (nomi, poi data, poi frase), come nella sequenza dell'invito.
async function build(card){
 const mode=card.dataset.mode,paper=card.querySelector('.hd-paper'),o=opts(),token={};runs.set(card,token);
 const lines=form.text.value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,4);
 paper.innerHTML=lines.map(()=>'<div></div>').join('');
 const ctls=[];
 for(const [i,text] of lines.entries()){
  const size=i===0?76:40;
  ctls.push(await hwMount(paper.children[i],{...o,mode,text,size,flourish:i===0,loop:false}));
 }
 if(runs.get(card)!==token)return;
 card._play=async()=>{
  ctls.forEach(c=>c.reset());
  do{for(const c of ctls){if(runs.get(card)!==token)return;await c.play();await new Promise(r=>setTimeout(r,180))}
   if(form.loop.checked)await new Promise(r=>setTimeout(r,2200))}
  while(form.loop.checked&&runs.get(card)===token);
 };
 card._play();
}
async function rebuild(){
 const font=await loadHwFont(form.font.value),miss=hwMissing(font,form.text.value);
 warn.hidden=!miss.length;warn.textContent=miss.length?`Questo font non può scrivere: ${miss.join(' ')} — quei caratteri restano fuori dall’animazione.`:'';
 grid.querySelectorAll('.hd-card').forEach(build);
}
const out=(n,v)=>form[n].value=v;
const labels=()=>{const f=new FormData(form);out('speedOut',`${f.get('speed')}×`);out('durOut',+f.get('duration')?`${f.get('duration')} s`:'automatica');out('varOut',`${Math.round(f.get('variation')*100)}%`);out('lpOut',`${f.get('letterPause')} ms`);out('wpOut',`${f.get('wordPause')} ms`);out('swOut',+f.get('strokeWidth')?`${f.get('strokeWidth')} px`:'auto');out('opOut',`${Math.round(f.get('opacity')*100)}%`)};
let t;form.addEventListener('input',()=>{labels();clearTimeout(t);t=setTimeout(rebuild,350)});
grid.addEventListener('click',e=>{const c=e.target.closest('button')&&e.target.closest('.hd-card');if(c)c._play?.()});
document.getElementById('playAll').addEventListener('click',()=>grid.querySelectorAll('.hd-card').forEach(c=>c._play?.()));
labels();rebuild();
