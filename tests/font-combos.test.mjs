import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEXT_FONTS,TEXT_STYLES,isScriptFont} from '../src/web/text-boxes.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('l\'invito carica il suo carattere principale (Cormorant), non solo lo studio', ()=>{
 assert.match(css,/@font-face\{font-family:'Cormorant Garamond';font-style:normal;[^}]*\/assets\/cormorant\.woff2/);
 assert.match(css,/@font-face\{font-family:'Cormorant Garamond';font-style:italic;[^}]*\/assets\/cormorant-italic\.woff2/);
});

test('i caratteri calligrafici non vengono spaziati né messi in maiuscolo (le lettere legate si staccherebbero)', ()=>{
 for(const k of ['script','greatvibes','pinyon','parisienne','allura','italianno','alexbrush'])assert.ok(isScriptFont(k),k);
 for(const k of ['serif','sans','classic','cinzel','playfair','bodoni','marcellus'])assert.ok(!isScriptFont(k),k);
 for(const k of Object.keys(TEXT_FONTS))if(isScriptFont(k))assert.match(TEXT_FONTS[k],/cursive|--script/);
 assert.match(css,/\.atelier \[data-tb\]:is\(\[style\*="cursive"\],\[style\*="var\(--script\)"\]\),\.atelier :is\(h1,\.sign\)\[data-tb\]:not\(\[style\*="font-family"\]\)\{letter-spacing:normal!important;text-transform:none!important;font-variant:normal!important\}/);
 assert.match(app,/disabled title="Non adatto ai caratteri calligrafici"/);
});

test('su carta scura luce, inciso, oro e argento non diventano aloni bianchi', ()=>{
 for(const [k,mark] of [['glow','#ffffffd0'],['engraved','#ffffffb8'],['gold','#f6e4b0'],['silver','#4f5258']]){
  assert.ok(TEXT_STYLES[k].includes(mark),k);
  assert.match(css,new RegExp(String.raw`\.atelier\.dark \[data-tb\]\[style\*="${mark}"\]\{text-shadow:[^}]+!important\}`),k);
 }
});

test('i nomi non vanno a capo a metà parola e, se troppo larghi, si adattano alla riga', async ()=>{
 const {makeInvitation}=await import('../src/domain/catalog.mjs');
 const {renderAtelier}=await import('../src/web/atelier.js');
 const d=makeInvitation('rosa-avorio');d.couple.one='Anna Maria';
 const html=renderAtelier(d);
 assert.match(html,/<span class="w"><span class="ch"[^>]*>A<\/span><span class="ch"[^>]*>n<\/span>[^]*?<\/span> <span class="w">/,'una parola = un blocco, lo spazio resta un punto in cui andare a capo');
 assert.match(css,/\.atelier h1 \.w\{display:inline-block;white-space:nowrap\}/);
 const src=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
 assert.match(src,/const fitNames=\(\)=>/);
});
