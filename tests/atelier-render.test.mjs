import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';

const doc=()=>makeInvitation('amalfi-botanico');

test('i testi degli sposi vengono sempre resi innocui',()=>{
 const d=doc();d.couple.one='<img src=x onerror=alert(1)>';d.venue.name='"><script>x()</script>';
 const html=renderAtelier(d,{});
 assert.doesNotMatch(html,/<img src=x/);assert.doesNotMatch(html,/<script>x/);
 assert.match(html,/&lt;img src=x/);
});

test('le sezioni seguono l\'ordine scelto nel documento',()=>{
 const d=doc();d.sections=['rsvp','hero','countdown'];
 const html=renderAtelier(d,{});
 const pos=['data-section="rsvp"','data-section="hero"','data-section="countdown"'].map(s=>html.indexOf(s));
 assert.ok(pos.every(p=>p>0)&&pos[0]<pos[1]&&pos[1]<pos[2]);
 assert.doesNotMatch(html,/data-section="schedule"/);
});

test('stile, paesaggio e fiori scelti si riflettono negli asset',()=>{
 const d=doc();d.design.theme='bianco-salvia';d.design.art={landscape:'tuscany',florals:'hydrangea'};
 const a=atelierAssets(d.design);
 assert.equal(a.vista,'/assets/atelier/bianco-salvia/vista-tuscany.webp');
 assert.equal(a.traveler,'/assets/atelier/florals/hydrangea/traveler.webp');
 const html=renderAtelier(d,{});
 assert.match(html,/bianco-salvia\/vista-tuscany\.webp/);assert.match(html,/florals\/hydrangea\/corner-tl\.webp/);
});

test('posizione "nessuna" toglie l\'illustrazione, le altre la spostano',()=>{
 const d=doc();d.design.layout={hero:'none',countdown:'below',location:'wide'};
 const html=renderAtelier(d,{});
 assert.doesNotMatch(html,/class="wc vista/);
 assert.match(html,/class="wc dusk[^"]*"[\s\S]*data-countdown|data-countdown[\s\S]*class="wc dusk/);
 assert.ok(html.indexOf('data-countdown')<html.indexOf('class="wc dusk'));
 assert.match(html,/class="wc villa wide/);
});

test('la cartina si carica da sola (richiesta utente 04/12/2026)',()=>{
 const html=renderAtelier(doc(),{});
 assert.match(html,/<iframe title="Mappa:[^>]*loading="lazy"/);
 assert.doesNotMatch(html,/data-action="load-map"/);
 assert.match(html,/Apri in Maps/);
});

test('RSVP con sigillo che pulsa e modulo reale',()=>{
 const html=renderAtelier(doc(),{maxGuests:3,greeting:'Anna'});
 assert.match(html,/class="rsvp-seal"/);
 assert.match(html,/data-rsvp/);
 assert.match(html,/data-add-person/);
 assert.match(html,/value="Anna"/);
});

test('effetti disattivati non producono i loro elementi',()=>{
 const d=doc();d.design.effects={falling:'none',traveler:false,grain:false,torn:false,paintReveal:false};
 const html=renderAtelier(d,{});
 assert.doesNotMatch(html,/class="grain"/);assert.doesNotMatch(html,/class="traveler"/);assert.doesNotMatch(html,/class="sheet"/);
 assert.match(html,/no-paint/);
});
