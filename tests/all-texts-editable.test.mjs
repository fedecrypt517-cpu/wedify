import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {textBoxErrors,TEXT_BOXES} from '../src/web/text-boxes.js';

test('ogni testo del template si può modificare: busta chiusa, countdown, tappe del programma, note', ()=>{
 const d=makeInvitation('rosa-avorio');d.design.textBoxes={};
 const html=renderAtelier(d);
 for(const k of ['intro-title','countdown-clock','map-note','rsvp-tap','step-a'])assert.match(html,new RegExp(`data-tb="${k}"`),k);
 assert.ok(TEXT_BOXES.some(([k])=>k==='step-l'));
 assert.deepEqual(textBoxErrors({'intro-title':{font:'serif',bold:true,scale:1.2},'step-d':{italic:true}}),[]);
});

test('carattere, grassetto e corsivo valgono anche per le parti interne del testo', ()=>{
 const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
 assert.match(css,/\.atelier \[data-tb\]\[style\*="font-family"\] \*\{font-family:inherit\}/);
 assert.match(css,/\.atelier :is\(\.count,\.step\)\[data-tb\]\{scale:var\(--fs,1\)\}/);
 const inv=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
 assert.match(inv,/t\.closest\('section'\)\|\|root/,'la frase sulla busta chiusa non è in una sezione');
});
