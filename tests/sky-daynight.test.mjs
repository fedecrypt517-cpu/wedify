import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const STOPS=['#f7f2ec','#f3dcc8','#d9b1aa','#9d8cc0','#3f4677'];

test('Cielo: gradiente su tutto l’invito, ultime due sezioni con inchiostro chiaro (09/12/2026)',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.layout.sky='daynight';d.design.layout.skyStops=STOPS;
 assert.ok(validateConfig(d).valid);const html=renderAtelier(d,{});
 assert.match(html,/class="atelier [^"]*sky-daynight[^"]*"[^>]*style="[^"]*--sky0:#f7f2ec;--sky1:#f3dcc8;--sky2:#d9b1aa;--sky3:#9d8cc0;--sky4:#3f4677/);
 const secs=[...html.matchAll(/<section class="([^"]+)" data-section="([^"]+)"/g)];
 assert.ok(secs.length>3);
 assert.deepEqual(secs.slice(-2).map(m=>/\bnight\b/.test(m[1])),[true,true]);
 assert.ok(secs.slice(0,-2).every(m=>!/\bnight\b/.test(m[1])));
 assert.match(css,/\.atelier\.sky-daynight main\{[^}]*background-image:linear-gradient\(var\(--sky0\),var\(--sky1\),var\(--sky2\),var\(--sky3\),var\(--sky4\)\)/);
 assert.match(css,/\.atelier\.sky-daynight section\{background:none\}/,'le sezioni lasciano vedere il cielo');
 assert.match(css,/\.atelier \.night:not\(:has\(>\.sheet\)\)\{--ink:#efe7d6;--ink2:#e8d3a6;color:var\(--ink\)\}/,'testo chiaro sul blu, ma non sul foglio di carta (RSVP)');
});
test('Cielo: valori non validi rifiutati, assenti = nessun cielo',()=>{
 const d=makeInvitation('amalfi-botanico');const plain=renderAtelier(d,{});
 assert.doesNotMatch(plain,/sky-daynight|--sky0/);assert.doesNotMatch(plain,/<section class="[^"]*\bnight\b/);
 d.design.layout.sky='daynight';d.design.layout.skyStops=['#fff','red;}x{'];assert.ok(!validateConfig(d).valid);
 assert.doesNotMatch(renderAtelier(d,{}),/sky-daynight/,'il renderer non si fida del documento');
 d.design.layout.skyStops=STOPS;d.design.layout.sky='notte';assert.ok(!validateConfig(d).valid);
 delete d.design.layout.sky;assert.ok(!validateConfig(d).valid,'tappe senza cielo: incoerente');
});
