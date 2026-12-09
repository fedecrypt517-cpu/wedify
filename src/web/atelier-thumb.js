// Miniatura di un invito Atelier composta dagli stessi file che vedrà l'invitato: carta, busta chiusa, sigillo, decoro.
// È solo la copertina: al passaggio app.js ci apre sopra l'invito vero (stessa apertura dell'editor), che poi scorre.
import {atelierAssets} from './atelier.js';
import {escapeHtml as h} from './shared.js';
import {envTint} from './envelope-colors.js';

const img=(cls,src)=>`<img class="${cls}" src="${src}" alt="" loading="lazy">`;

/** HTML a strati per galleria, collezioni e tessere dello studio. */
export function atelierThumb(design={},{label=''}={}){
 const a=atelierAssets(design||{}),e=a.env,tint=envTint(design?.art?.envelopeColor);
 const doors=`<div class="at-env at-gate">${img('at-gate-img',a.doors?.closed)}</div>`;
 const env={
  classic:`<div class="at-env at-classic">${img('at-body',a.body)}${img('at-flap',a.flapOut)}</div>`,
  square:`<div class="at-env at-square">${img('at-back',e.sqBack)}${img('at-pocket',e.sqPocket)}${img('at-flap',e.sqFlapOut)}</div>`,
  gate:doors,
  portone:doors,
  persiane:doors,
  folder:`<div class="at-env at-folder">${img('at-folder-img','/assets/atelier/envelopes/folder-closed.webp')}</div>`
 }[a.envelope]||`<div class="at-env at-classic at-wide-${a.envelope}">${img('at-body',a.body)}${tint?img('at-body at-decor',a.bodyDecor):''}${img('at-flap',a.flapOut)}${tint?img('at-flap at-decor',a.flapDecor):''}${img('at-seal',a.seal)}</div>`;
 // buste orizzontali: il sigillo è già dentro la busta, sulla punta
 const seal=a.envelope==='folder'||!env.startsWith('<div class="at-env at-classic at-wide')?(a.envelope==='folder'?'':img('at-seal',a.seal)):'';
 return `<div class="at-thumb env-${a.envelope}${a.dark?' dark':''}${a.wc?' wc':''}" style="--t-paper:url(${a.paper})${tint?`;--envc:${tint.filter}`:''}"${tint?' data-envc':''} data-design="${h(JSON.stringify(design||{}))}">${tint?tint.svg:''}${img('at-corner',a.cornerTl)}${env}${seal}<span class="at-play-btn" data-thumb-play aria-hidden="true">▶</span>${label?`<span class="at-label">${h(label)}</span>`:''}</div>`;
}
