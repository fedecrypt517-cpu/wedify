// Miniatura di un invito Atelier composta dagli stessi file che vedrà l'invitato: carta, busta chiusa, sigillo, decoro.
import {atelierAssets} from './atelier.js';
import {escapeHtml as h} from './shared.js';
import {envTint} from './envelope-colors.js';

const img=(cls,src)=>`<img class="${cls}" src="${src}" alt="" loading="lazy">`;
// Livelli dell'apertura animata: senza src finché il mouse non passa (o non si tocca ▶), così la galleria resta leggera.
const later=(cls,src)=>src?`<img class="${cls}" data-src="${src}" alt="">`:'';

/** HTML a strati per galleria, collezioni e tessere dello studio. */
export function atelierThumb(design={},{label=''}={}){
 const a=atelierAssets(design||{}),e=a.env,tint=envTint(design?.art?.envelopeColor);
 const doors=`<div class="at-env at-gate">${later('at-open-inner',a.doors?.inner)}${img('at-gate-img at-door l',a.doors?.closed)}${img('at-gate-img at-door r',a.doors?.closed)}</div>`;
 const env={
  classic:`<div class="at-env at-classic">${img('at-body',a.body)}${later('at-open-card',a.card)}${img('at-flap',a.flapOut)}${later('at-open-flap',a.flapIn)}</div>`,
  square:`<div class="at-env at-square">${img('at-back',e.sqBack)}${later('at-open-card',a.card)}${img('at-pocket',e.sqPocket)}${img('at-flap',e.sqFlapOut)}${later('at-open-flap',e.sqFlapIn)}</div>`,
  gate:doors,
  portone:doors,
  persiane:doors,
  folder:`<div class="at-env at-folder">${img('at-folder-img','/assets/atelier/envelopes/folder-closed.webp')}</div>`
 }[a.envelope]||`<div class="at-env at-classic at-wide-${a.envelope}">${img('at-body',a.body)}${tint?img('at-body at-decor',a.bodyDecor):''}${later('at-open-card',a.card)}${img('at-flap',a.flapOut)}${tint?img('at-flap at-decor',a.flapDecor):''}${later('at-open-flap',a.flapIn)}${img('at-seal',a.seal)}</div>`;
 // buste orizzontali: il sigillo è già dentro la busta, sulla punta
 const seal=a.envelope==='folder'||!env.startsWith('<div class="at-env at-classic at-wide')?(a.envelope==='folder'?'':img('at-seal',a.seal)):'';
 return `<div class="at-thumb env-${a.envelope}${a.dark?' dark':''}${a.wc?' wc':''}" style="--t-paper:url(${a.paper})${tint?`;--envc:${tint.filter}`:''}"${tint?' data-envc':''}>${tint?tint.svg:''}${img('at-corner',a.cornerTl)}${env}${seal}${a.envelope==='folder'?'':'<span class="at-play-btn" data-thumb-play aria-hidden="true">▶</span>'}${label?`<span class="at-label">${h(label)}</span>`:''}</div>`;
}
