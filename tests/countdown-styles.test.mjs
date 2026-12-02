import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const at=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const doc=l=>{const d=makeInvitation('rosa-avorio');Object.assign(d.design.layout,l);return d};
const clock=html=>html.match(/<div class="count[^"]*" data-countdown[\s\S]*?<\/div><\/div><\/div>/)[0];

test('di base il countdown resta quello attuale, senza separatori',()=>{
 const c=clock(renderAtelier(doc({})));
 assert.match(c,/class="count"/);assert.doesNotMatch(c,/class="sep/);
});

test('stile a tessere e separatori a scelta, validati',()=>{
 const c=clock(renderAtelier(doc({clock:'tiles',clockSep:'diamond'})));
 assert.match(c,/class="count tiles"/);
 assert.equal((c.match(/class="sep sep-diamond"/g)||[]).length,3,'tre separatori tra quattro voci');
 for(const s of ['template','line','diamond','colon','heart','dot','none'])assert.equal(validateConfig(doc({clockSep:s})).valid,true,s);
 assert.equal(validateConfig(doc({clockSep:'x'})).valid,false);
 assert.equal(validateConfig(doc({clock:'x'})).valid,false);
});

test('il separatore «come il template» usa il rametto del set di decori',()=>{
 assert.match(clock(renderAtelier(doc({clockSep:'template'}))),/class="sep sep-template"[^>]*><img src="\/assets\/atelier\/[^"]+\.webp"/);
});

test('l\'orologio aggiorna solo le voci, non i separatori; tessere nei colori del template; scelta nello studio',()=>{
 assert.match(at,/querySelectorAll\(':scope>div'\)/);
 assert.match(css,/\.atelier \.count\.tiles b\{[^}]*var\(--paper\)[^}]*var\(--gold\)/);
 assert.match(app,/'design\.layout\.clock'/);assert.match(app,/'design\.layout\.clockSep'/);
});
