import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier,journeyY,JOURNEY_STOPS} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8'),js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('Viaggio: un unico dipinto dietro tutto l’invito, niente foglio di carta (richiesta utente 09/12/2026)',()=>{
 const d=makeInvitation('castello-lago');assert.ok(validateConfig(d).valid);
 const html=renderAtelier(d,{});
 assert.match(html,/class="atelier [^"]*\bjourney\b/);
 const j=html.indexOf('<div class="journey" aria-hidden="true" hidden>');
 assert.ok(j>0&&j<html.indexOf('<main'),'il dipinto sta fuori dalla colonna che scorre');
 assert.match(html,/<img class="bg" src="\/assets\/atelier\/journeys\/castello\.webp" alt="">/);
 assert.doesNotMatch(html,/class="fg"|castello-fiori/,'niente tralcio sopra il dipinto (richiesta utente 09/12/2026)');
 assert.match(css,/\.atelier\.journey main :is\(\.corner,\.vborder,\.divider,\.traveler\)\{display:none\}/,'il dipinto basta: niente decori sopra');
 for(const f of ['castello'])assert.ok(existsSync(new URL(`../src/web/assets/atelier/journeys/${f}.webp`,import.meta.url)),f);
 const secs=[...html.matchAll(/<section class="([^"]+)"/g)].map(m=>/\bnight\b/.test(m[1]));
 assert.deepEqual(secs.slice(-2),[true,true],'di notte il testo è chiaro');assert.ok(!secs.slice(0,-2).some(Boolean));
 assert.match(css,/\.atelier \.journey\{position:fixed;/);
 assert.match(css,/\.atelier\.journey :is\(main,section\)\{background:none\}/);
 assert.match(css,/\.atelier\.journey \.sheet\{display:none\}/,'niente fogli strappati');
 assert.match(css,/\.atelier\.journey \.night\{--ink:#efe7d6;--ink2:#e8d3a6;color:var\(--ink\)\}/);
 assert.match(css,/\.atelier\.journey :is\(\.wc\.dusk,\.wc\.loc-art\)\{display:none\}/,'il dipinto ha già castello e padiglione; le foto degli sposi restano');
 assert.match(css,/\.atelier\.journey \.mapwin\{background:rgba\(255,255,255,\.35\);/,'mappa in cornice di vetro, non su carta');
 assert.match(js,/function moveJourney\(\)\{[\s\S]{0,500}?journeyY\(/,'il dipinto segue le sezioni, non la lunghezza della pagina');
});
test('Viaggio: valori sconosciuti rifiutati, gli altri template invariati',()=>{
 const d=makeInvitation('rosa-avorio');assert.doesNotMatch(renderAtelier(d,{}),/class="journey"|\bjourney\b[^"]*"/);
 d.design.layout.journey='mare';assert.ok(!validateConfig(d).valid);
 assert.doesNotMatch(renderAtelier(d,{}),/journeys\//,'il renderer non si fida del documento');
});
test('Viaggio agganciato alle sezioni: ogni sezione arriva sulla sua scena (richiesta utente 09/12/2026)',()=>{
 const st=JOURNEY_STOPS.castello,order=['hero','countdown','location','map','schedule','photoAlbum','gifts','rsvp','thankYou'];
 assert.deepEqual(Object.keys(st),order);
 assert.ok(order.every((k,i)=>st[k]>0&&st[k]<1&&(!i||st[k]>st[order[i-1]])),'tappe crescenti dentro il dipinto');
 const secs=[{name:'countdown',center:100},{name:'location',center:1100},{name:'rsvp',center:2100},{name:'ignota',center:3000}];
 assert.equal(journeyY(st,secs,100,1000),st.countdown*1000,'sezione al centro dello schermo = la sua scena al centro');
 assert.ok(Math.abs(journeyY(st,secs,600,1000)-(st.countdown+st.location)/2*1000)<1e-6,'tra due sezioni il dipinto scorre in modo continuo');
 assert.equal(journeyY(st,secs,-500,1000),st.countdown*1000,'prima della prima sezione resta fermo');
 assert.equal(journeyY(st,secs,9000,1000),st.rsvp*1000,'sezioni sconosciute ignorate, dopo l’ultima resta fermo');
 assert.equal(journeyY(st,[{name:'map',center:50}],400,2000),st.map*2000,'una sola sezione: la sua scena');
 assert.equal(journeyY(st,[],400,2000),0);
 assert.match(css,/\.atelier\.journey main section:not\(\.hero\)::before\{[^}]*backdrop-filter:blur[^}]*mask:radial-gradient/,'velatura sfumata dietro il testo, non un riquadro');
 assert.match(css,/\.atelier\.journey main section\.night:not\(\.hero\)::before\{background:rgba\(/,'di notte la velatura è scura');
 assert.doesNotMatch(css,/\.atelier\.journey main section \.rise\{text-shadow:0 0 16px rgba\(255,255,255/,'niente alone bianco sul testo');
});
