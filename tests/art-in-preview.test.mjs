import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {STD_DECOS,textBoxErrors} from '../src/web/text-boxes.js';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),inv=read('invite.js'),css=read('atelier.css');

test('paesaggio, tramonto e illustrazione della location si spostano, ridimensionano, ruotano e nascondono dall\'anteprima', ()=>{
 for(const k of ['hero-vista','countdown-art','location-art'])assert.ok(STD_DECOS.some(([x])=>x===k),k);
 const d=makeInvitation('rosa-avorio');d.design.art.landscape='faraglioni';d.design.art.landscapeLook='boho';
 d.design.textBoxes={...d.design.textBoxes,'hero-vista':{dx:5,scale:1.2},'location-art':{look:'emboss'}};
 assert.equal(validateConfig(d).valid,true);
 const html=renderAtelier(d);
 assert.match(html,/<div class="wc vista [a-z]+ pano shape-[a-z]+" style="--dx:5;--fs:1\.2;--look:sepia[^"]*" data-tb="hero-vista">/,'stile del paesaggio dentro lo stesso attributo');
 assert.match(html,/<div class="wc villa [a-z]+ shape-[a-z]+" style="--look:url\(#look-emboss\)" data-tb="location-art">/,'lo stile della singola immagine vince su quello generale');
 assert.match(html,/<div class="wc dusk shape-[a-z]+" style="--look:sepia[^"]*" data-tb="countdown-art">/);
 assert.match(css,/\.atelier \.wc\[data-tb\]\{scale:var\(--fs,1\)\}/);
 assert.match(inv,/const isDeco=t=>t\.matches\('\.corner,\.vborder,\.divider,\.deco-free,\.wc'\)/);
 assert.deepEqual(textBoxErrors({'countdown-art':{hidden:true}}),[]);
});

test('l\'illustrazione della location scelta vince sulla foto caricata', ()=>{
 const d=makeInvitation('rosa-avorio');d.venue.images=['/assets/home-hero-ref.webp'];d.design.art.venueArt='glicine';
 assert.match(renderAtelier(d),/venues\/glicine\.webp/);
 d.design.art.venueArt='villa';
 assert.match(renderAtelier(d),/own-photo/);
});

test('da computer paesaggi e location si trascinano dal catalogo nell\'anteprima', ()=>{
 assert.match(app,/draggable="\$\{DRAG_ART\.includes\(path\)\}"/);
 assert.match(app,/setData\('application\/x-wedify-deco',JSON\.stringify\(\{art:a\.dataset\.choose,value:a\.dataset\.value\}\)\)/);
 assert.match(inv,/type:'WEDIFY_ART_DROP',art:p\.art,value:p\.value,/);
 assert.match(app,/e\.data\?\.type==='WEDIFY_ART_DROP'\)dropArt\(e\.data\.art,e\.data\.value,/);
});

test('i decori non oscillano', ()=>{
 assert.doesNotMatch(css,/animation:at-sway/);
});
