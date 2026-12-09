import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const doc=(look)=>{const d=makeInvitation('rosa-avorio');d.venue.images=['/assets/home-hero-ref.webp'];if(look)d.design.art.landscapeLook=look;return d};

test('la foto caricata della location diventa un acquerello che si fonde con la carta', ()=>{
 const html=renderAtelier(doc());
 assert.match(html,/<div class="wc villa [a-z]+ own-photo shape-[a-z]+"/);
 assert.match(html,/<filter id="photo-paint"/,'filtro pittura definito solo quando serve');
 assert.doesNotMatch(renderAtelier(makeInvitation('rosa-avorio')),/photo-paint/);
 assert.match(css,/\.atelier \.wc\.own-photo img\{filter:url\(#photo-paint\)\}/);
});

test('la foto caricata segue anche lo stile artistico scelto per i paesaggi', ()=>{
 assert.match(renderAtelier(doc('boho')),/<div class="wc villa [a-z]+ own-photo shape-[a-z]+" style="--look:sepia/);
 assert.match(css,/\.atelier \.wc\.own-photo\[style\*="--look"\] img\{filter:url\(#photo-paint\) var\(--look\)\}/);
});
