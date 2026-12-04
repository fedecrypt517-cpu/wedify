import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const css=read('atelier.css'),app=read('app.js');
test('altezza indipendente per ogni sezione: si riduce la carta vuota e il resto sale (04/12/2026)',()=>{
 const d=makeInvitation('amalfi-botanico');
 assert.doesNotMatch(renderAtelier(d,{}),/--sh:/,'di base altezza piena');
 d.design.layout.heights={countdown:.5,hero:.8};const html=renderAtelier(d,{});
 assert.match(html,/<section class="count-s" data-section="countdown" style="--sh:0\.5">/);
 assert.match(html,/<section class="hero" data-section="hero" style="--sh:0\.8">/);
 assert.doesNotMatch(html,/data-section="location" style="--sh/,'le altre sezioni non cambiano');
 assert.ok(validateConfig(d).valid);
 for(const bad of [{countdown:.1},{countdown:2},{countdown:'0.5'},{nope:.5},[.5],'x']){d.design.layout.heights=bad;assert.ok(!validateConfig(d).valid,JSON.stringify(bad))}
 assert.match(css,/\.atelier section\{[^}]*min-height:calc\(932px\*max\(var\(--sh,1\),1\)\)/,'sopra il 100% la sezione si allunga');
 assert.match(css,/\.atelier main section\[style\*="--sh"\]\{margin-bottom:calc\(932px\*\(min\(var\(--sh\),1\) - 1\)\)\}/,'sotto il 100% si taglia la carta in fondo: la sezione dopo sale e la copre');
 assert.doesNotMatch(css,/padding-block:calc\(111\.84px\*min\(var\(--sh\)/,'testi e decori della sezione non si spostano');
 assert.match(app,/const heightField=\(d,s\)=>`<label class="prop-field"><span>Altezza della sezione · \$\{Math\.round\(\(d\.layout\?\.heights\?\.\[s\]\?\?1\)\*100\)\}%<\/span><input type="range" min="30" max="150" step="5" value="\$\{Math\.round\(\(d\.layout\?\.heights\?\.\[s\]\?\?1\)\*100\)\}" data-field="design\.layout\.heights\.\$\{s\}"/);
 assert.equal(app.match(/\$\{heightField\(d,s\)\}\$\{extra\}/g)?.length,2,'cursore nel pannello della sezione e nella scheda Sezioni');
 assert.match(app,/target\.dataset\.field\.startsWith\('design\.layout\.heights\.'\)\)\{[^}]*editorPage\(\)\}/,'al rilascio la percentuale si aggiorna');
});
