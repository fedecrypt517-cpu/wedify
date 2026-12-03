// Tour a fumetti dell'editor: illumina una zona alla volta; si salta con un tocco e si riapre dal pulsante "? Tour".
import {escapeHtml as h} from './shared.js';

export const TOUR_STEPS=[
 {sel:'.editor-rail',title:'Le parti dell’invito',text:'Da qui apri dati, busta, ogni sezione dell’invito, stile, musica e i link da condividere.',sheet:false},
 {sel:'.editor-toolbar',title:'Aggiungi e sistema',text:'Aggiungi testi, tue immagini e decori; allinea, duplica o elimina l’elemento che hai toccato.',sheet:false},
 {sel:'.studio-live-phone',title:'Tocca e modifica',text:'Tocca un testo o un decoro sull’invito: lo sposti, lo ingrandisci o lo ruoti direttamente lì.',sheet:false},
 {sel:'.step-panel',title:'Le impostazioni',text:'Qui trovi le opzioni della parte aperta o dell’elemento che hai toccato.',sheet:true},
 {sel:'.studio-device-controls',title:'Telefono, tablet, computer',text:'Guarda l’invito come lo vedranno gli invitati su ogni schermo.',sheet:false},
 {sel:'[data-undo]',title:'Niente paura di sbagliare',text:'Ogni modifica si salva da sola e con Indietro torni al passo precedente.',sheet:false},
 {sel:'[data-step="publish"]',title:'Pubblica quando vuoi',text:'Modifica l’invito tutte le volte che vuoi. Quando sei pronto, da qui attivi il link per gli invitati.',sheet:false},
];

let root=null,at=0,wasClosed=true;
const mobile=()=>matchMedia('(max-width:1000px)').matches;

export function startTour(){
 if(!document.querySelector('.editor-rail'))return;
 endTour();at=0;wasClosed=!!document.querySelector('.step-panel')?.classList.contains('sheet-closed');
 root=document.createElement('div');root.className='tour';
 root.innerHTML='<div class="tour-spot"></div><div class="tour-bubble" role="dialog" aria-modal="true" aria-labelledby="tour-title"></div>';
 document.body.append(root);
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(!e.target.closest('.tour-bubble'))endTour();return}if(b.dataset.tourNext!==undefined)at<TOUR_STEPS.length-1?(at++,show()):endTour();else if(b.dataset.tourPrev!==undefined){at--;show()}else if(b.dataset.tourEnd!==undefined)endTour()});
 addEventListener('keydown',onKey);addEventListener('resize',show);
 show();
}

function endTour(){
 if(!root)return;root.remove();root=null;
 removeEventListener('keydown',onKey);removeEventListener('resize',show);
 document.querySelector('.step-panel')?.classList.toggle('sheet-closed',wasClosed);
}
function onKey(e){if(e.key==='Escape')endTour()}

function show(){
 if(!root)return;
 const st=TOUR_STEPS[at],panel=document.querySelector('.step-panel');
 // Su telefono e tablet il pannello laterale coprirebbe l'invito: si apre solo nella tappa che lo spiega.
 const moved=mobile()&&!!panel&&panel.classList.contains('sheet-closed')===!!st.sheet;
 if(mobile())panel?.classList.toggle('sheet-closed',!st.sheet);
 // Il pannello scorre in 0,25 s: si misura a fine movimento.
 if(moved){setTimeout(place,300);return}
 place();
}

function place(){
 if(!root)return;
 const st=TOUR_STEPS[at],el=document.querySelector(st.sel);
 if(!el){at<TOUR_STEPS.length-1?(at++,show()):endTour();return}
 el.scrollIntoView({block:'nearest'});
 const r=el.getBoundingClientRect(),pad=6,spot=root.querySelector('.tour-spot'),bub=root.querySelector('.tour-bubble');
 const top=Math.max(0,r.top-pad),bottom=Math.min(innerHeight,r.bottom+pad);
 Object.assign(spot.style,{left:r.left-pad+'px',top:top+'px',width:r.width+2*pad+'px',height:Math.max(0,bottom-top)+'px'});
 bub.innerHTML=`<div class="tour-count">${at+1} di ${TOUR_STEPS.length}</div><h3 id="tour-title">${h(st.title)}</h3><p>${h(st.text)}</p>
  <div class="tour-actions"><button type="button" class="tour-skip" data-tour-end>${at===TOUR_STEPS.length-1?'Chiudi':'Salta il tour'}</button><span>${at?'<button type="button" class="outline-button" data-tour-prev>← Indietro</button>':''}<button type="button" class="primary-button" data-tour-next>${at===TOUR_STEPS.length-1?'Fine':'Avanti →'}</button></span></div>`;
 const bw=bub.offsetWidth,bh=bub.offsetHeight,m=12;let L,T;
 if(mobile()){L=m;T=(r.top+r.bottom)/2>innerHeight/2?Math.max(m,top-bh-m):Math.min(innerHeight-bh-80,bottom+m);if(T<m||T+bh>innerHeight-70)T=r.top>innerHeight/2?m:innerHeight-bh-80}
 else if(r.right+m+bw<innerWidth){L=r.right+m;T=r.top+20}
 else if(r.left-m-bw>0){L=r.left-m-bw;T=r.top+20}
 else{L=r.left+r.width/2-bw/2;T=bottom+m}
 bub.style.left=Math.min(Math.max(m,L),innerWidth-bw-m)+'px';bub.style.top=Math.min(Math.max(m,T),innerHeight-bh-m)+'px';
 bub.querySelector('[data-tour-next]').focus();
}
