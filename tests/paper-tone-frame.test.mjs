import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const read=p=>readFileSync(new URL('../src/web/'+p,import.meta.url),'utf8');

test('carta a tinta unica: le pagine strappate prendono lo stesso colore della carta',()=>{
 const d=makeInvitation('limoni-toscana');
 assert.doesNotMatch(renderAtelier(d,{}),/class="atelier [^"]*\bone-tone\b/);
 d.design.art.paperTone='single';
 assert.match(renderAtelier(d,{}),/class="atelier [^"]*\bone-tone\b/);
 assert.deepEqual(validateConfig(d).errors,[]);
 d.design.art.paperTone='x';assert.ok(validateConfig(d).errors.includes('Illustrazioni non valide'));
 assert.match(read('atelier.css'),/\.atelier\.one-tone \.sheet i\{background:var\(--a-paper\) 0 0\/384px,var\(--paper\);background-blend-mode:normal\}/);
 assert.match(read('app.js'),/listSelect\('Colore della carta','design\.art\.paperTone',\[\['double','Due tinte'\],\['single','Tinta unica'\]\]\)/);
});

test('cornice dorata spenta di default nei nuovi inviti, attivabile',()=>{
 const d=makeInvitation('limoni-toscana');
 assert.equal(d.design.layout.frame,'none');
 assert.ok(!renderAtelier(d,{}).includes('class="frame"'));
 d.design.layout.frame='gold';assert.ok(renderAtelier(d,{}).includes('<div class="frame"></div>'));
 assert.match(read('app.js'),/layout:\{hero:'bottom',countdown:'above',location:'oval',frame:'none'\}/);
});
