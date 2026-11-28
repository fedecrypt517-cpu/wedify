// Miniatura di un invito Atelier composta dagli stessi file che vedrà l'invitato: carta, busta chiusa, sigillo, decoro.
import {atelierAssets} from './atelier.js';
import {escapeHtml as h} from './shared.js';
import {envTint} from './envelope-colors.js';

const img=(cls,src)=>`<img class="${cls}" src="${src}" alt="" loading="lazy">`;

/** HTML a strati per galleria, collezioni e tessere dello studio. */
export function atelierThumb(design={},{label=''}={}){
 const a=atelierAssets(design||{}),e=a.env;
 const env={
  classic:`<div class="at-env at-classic">${img('at-body',a.body)}${img('at-flap',a.flapOut)}</div>`,
  floral:`<div class="at-env at-classic at-wide-floral">${img('at-body',a.body)}${img('at-flap',a.flapOut)}</div>`,
  embossed:`<div class="at-env at-classic at-wide-embossed">${img('at-body',a.body)}${img('at-flap',a.flapOut)}</div>`,
  square:`<div class="at-env at-square">${img('at-back',e.sqBack)}${img('at-pocket',e.sqPocket)}${img('at-flap',e.sqFlapOut)}</div>`,
  gate:`<div class="at-env at-gate">${img('at-gate-img',e.gateClosed)}</div>`,
  folder:`<div class="at-env at-folder">${img('at-folder-img','/assets/atelier/envelopes/folder-closed.webp')}</div>`
 }[a.envelope];
 const seal=a.envelope==='folder'?'':img('at-seal',a.seal);
 const tint=envTint(design?.art?.envelopeColor);
 return `<div class="at-thumb env-${a.envelope}${a.dark?' dark':''}${a.wc?' wc':''}" style="--t-paper:url(${a.paper})${tint?`;--envc:${tint.filter}`:''}"${tint?' data-envc':''}>${tint?tint.svg:''}${img('at-corner',a.cornerTl)}${env}${seal}${label?`<span class="at-label">${h(label)}</span>`:''}</div>`;
}
