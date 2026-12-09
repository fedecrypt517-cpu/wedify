import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8'),js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('Viaggio: un unico dipinto dietro tutto l’invito, niente foglio di carta (richiesta utente 09/12/2026)',()=>{
 const d=makeInvitation('castello-lago');assert.ok(validateConfig(d).valid);
 const html=renderAtelier(d,{});
 assert.match(html,/class="atelier [^"]*\bjourney\b/);
 const j=html.indexOf('<div class="journey" aria-hidden="true" hidden>');
 assert.ok(j>0&&j<html.indexOf('<main'),'il dipinto sta fuori dalla colonna che scorre');
 assert.match(html,/<img class="bg" src="\/assets\/atelier\/journeys\/castello\.webp" alt="">/);
 assert.match(html,/<div class="fg" style="background-image:url\(\/assets\/atelier\/journeys\/castello-fiori\.webp\)"><\/div>/);
 for(const f of ['castello','castello-fiori'])assert.ok(existsSync(new URL(`../src/web/assets/atelier/journeys/${f}.webp`,import.meta.url)),f);
 const secs=[...html.matchAll(/<section class="([^"]+)"/g)].map(m=>/\bnight\b/.test(m[1]));
 assert.deepEqual(secs.slice(-2),[true,true],'di notte il testo è chiaro');assert.ok(!secs.slice(0,-2).some(Boolean));
 assert.match(css,/\.atelier \.journey\{position:fixed;/);
 assert.match(css,/\.atelier\.journey :is\(main,section\)\{background:none\}/);
 assert.match(css,/\.atelier\.journey \.sheet\{display:none\}/,'niente fogli strappati');
 assert.match(css,/\.atelier\.journey \.night\{--ink:#efe7d6;--ink2:#e8d3a6;color:var\(--ink\)\}/);
 assert.match(css,/\.atelier\.journey :is\(\.wc\.dusk,\.wc\.loc-art\)\{display:none\}/,'il dipinto ha già castello e padiglione; le foto degli sposi restano');
 assert.match(css,/\.atelier\.journey \.mapwin\{background:rgba\(255,255,255,\.35\);/,'mappa in cornice di vetro, non su carta');
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{\.atelier \.journey \.fg\{display:none\}\}/);
 assert.match(js,/function moveJourney\(\)\{[\s\S]{0,400}?scrollY\/max[\s\S]{0,300}?offsetHeight-innerHeight/,'il dipinto avanza in proporzione allo scorrimento');
 assert.match(js,/backgroundPositionY=`\$\{-scrollY\*1\.25\}px`/,'i fiori in primo piano scorrono più veloci del testo');
});
test('Viaggio: valori sconosciuti rifiutati, gli altri template invariati',()=>{
 const d=makeInvitation('rosa-avorio');assert.doesNotMatch(renderAtelier(d,{}),/class="journey"|\bjourney\b[^"]*"/);
 d.design.layout.journey='mare';assert.ok(!validateConfig(d).valid);
 assert.doesNotMatch(renderAtelier(d,{}),/journeys\//,'il renderer non si fida del documento');
});
