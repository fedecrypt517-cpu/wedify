import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {textBoxErrors,TEXT_BOXES} from '../src/web/text-boxes.js';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const doc=(boxes={})=>{const d=makeInvitation('rosa-avorio');d.design.textBoxes=boxes;return d};
const inner=(html,k)=>html.match(new RegExp(`data-tb="${k}"[^>]*>([^<]*)`))?.[1];

test('titoli e righe predefiniti si riscrivono come i testi aggiunti (testo libero, mai HTML)',()=>{
 assert.deepEqual(textBoxErrors({'countdown-kicker':{text:'Mancano solo'}}),[]);
 assert.notDeepEqual(textBoxErrors({'countdown-kicker':{text:'x'.repeat(301)}}),[]);
 assert.notDeepEqual(textBoxErrors({'countdown-kicker':{text:5}}),[]);
 const base=renderAtelier(doc());
 assert.equal(inner(base,'countdown-kicker'),'Mancano','vuoto: testo del template');
 const html=renderAtelier(doc({'countdown-kicker':{text:'Ancora <b>poco'},'album-title':{text:'Le vostre foto'},'location-title':{text:'La villa'},'intro-title':{text:'Per voi'}}));
 assert.equal(inner(html,'countdown-kicker'),'Ancora &lt;b&gt;poco');
 assert.equal(inner(html,'album-title'),'Le vostre foto');
 assert.equal(inner(html,'location-title'),'La villa');
 assert.equal(inner(html,'intro-title'),'Per voi');
 assert.equal(inner(html,'hero-place'),inner(base,'hero-place'),'cambia solo la casella scelta');
});

test('anche la frase dell\'album senza link e il suggerimento «Scorri» sono caselle',()=>{
 assert.ok(TEXT_BOXES.some(([k])=>k==='album-soon'));assert.ok(TEXT_BOXES.some(([k])=>k==='hero-scroll'));
 const html=renderAtelier(doc());
 assert.equal(inner(html,'album-soon'),'Album fotografico disponibile prossimamente');
 assert.match(html,/class="scroll-hint"[^>]*data-tb="hero-scroll"[^>]*>Scorri/);
});

test('pannello: testo modificabile e «Elimina testo» anche per titoli e righe predefiniti',()=>{
 assert.match(app,/data-field="design\.textBoxes\.\$\{k\}\.text"/);
 assert.doesNotMatch(app,/'Nascondi testo'/);
});
