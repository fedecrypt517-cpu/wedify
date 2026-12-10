import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {CATALOG,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const IDS=['imperiale-rose','rotondo-ortensie','lago-candele','classico-oro','glicine','boho-pampas','provenzale-lavanda','inverno-velluto','luci-uliveto','ortensie-azzurre','arco-drappi','sposi-anelli','sposi-candele','castello-padiglione','villa-mare','sposi-riva','villa-toscana'];
const withVenue=v=>{const d=makeInvitation('rosa-avorio');d.design.art.venueArt=v;return d};

test('illustrazioni della location (tavoli allestiti) nel catalogo e nell\'invito', ()=>{
 assert.deepEqual(CATALOG.venueArts.map(v=>v.id),['villa','salvia-sala','salvia-piscina','salvia-panorama',...IDS]);
 for(const id of IDS){
  assert.ok(existsSync(new URL(`../src/web/assets/atelier/venues/${id}.webp`,import.meta.url)),id);
  assert.equal(validateConfig(withVenue(id)).valid,true,id);
  assert.match(renderAtelier(withVenue(id)),new RegExp(`<div class="wc villa [a-z]+ loc-art shape-[a-z]+" data-tb="location-art"><img src="/assets/atelier/venues/${id}\\.webp"`));
 }
 assert.equal(validateConfig(withVenue('../x')).valid,false);
 assert.match(app,/realTile\('design\.art\.venueArt'/);
 assert.match(app,/'design\.art\.venueArt':'location'/);
});

test('paesaggi, illustrazioni e foto non prendono il colore della carta', ()=>{
 assert.match(css,/\.atelier \.wc:is\(\.pano,\.loc-art,\.own-photo\)\{mix-blend-mode:normal\}/);
 assert.match(css,/\.atelier \.wc:is\(\.pano,\.loc-art,\.own-photo\)::after\{display:none\}/);
});

test('carte colorate (kraft, cipria, blu notte): illustrazioni e decori tengono i loro colori', ()=>{
 const html=p=>{const d=makeInvitation('rosa-avorio');d.design.art.paper=p;return renderAtelier(d)};
 for(const p of ['kraft','blush','navy'])assert.match(html(p),/class="atelier [^"]*\btinted\b/,p);
 assert.doesNotMatch(html('ivory'),/class="atelier [^"]*\btinted\b/);
 assert.match(css,/\.atelier\.tinted \.wc\{mix-blend-mode:normal\}\.atelier\.tinted \.wc::after\{display:none\}\.atelier\.tinted\.wc-decor \.corner\{mix-blend-mode:normal\}/);
 assert.match(css,/\.atelier\.tinted\.wc-decor :is\(\.corner,\.vborder\) img\{filter:drop-shadow/);
});
