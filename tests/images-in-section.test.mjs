import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {DECO_CATEGORIES,DECO_CATALOG,decoSrc} from '../src/web/text-boxes.js';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),inv=read('invite.js'),css=read('atelier.css');
const files=d=>readdirSync(new URL(`../src/web/assets/atelier/${d}/`,import.meta.url)).map(f=>`${d}/${f.replace(/\.webp$/,'')}`);

test('paesaggi e location sono nel catalogo decori, ciascuno nella sua categoria', ()=>{
 for(const [c,dir] of [['landscapes','landscapes'],['venues','venues']]){
  assert.ok(DECO_CATEGORIES.some(([k])=>k===c),c);
  const ids=DECO_CATALOG.filter(x=>x[2]===c&&x[0].startsWith(dir+'/')).map(x=>x[0]).sort();
  assert.deepEqual(ids,files(dir).sort(),dir);
 }
 assert.equal(decoSrc({},'venues/glicine'),'/assets/atelier/venues/glicine.webp');
});

test('un\'immagine aggiunta sta nella sezione scelta, coi suoi colori e più grande di un decoro', ()=>{
 const d=makeInvitation('rosa-avorio');d.design.decorations=[{id:'custom-img1',piece:'landscapes/faraglioni',mirror:false,section:'countdown'}];
 assert.equal(validateConfig(d).valid,true);
 assert.match(renderAtelier(d),/<div class="deco-free deco-img shape-[a-z]+ rise"[^>]*data-tb="custom-img1"><div><div class="sway"><img src="\/assets\/atelier\/landscapes\/faraglioni\.webp"/);
 assert.match(css,/\.atelier \.deco-free\.deco-img\{[^}]*width:calc\(260px\*var\(--fs,1\)\)/);
});

test('paesaggio o location trascinati nell\'anteprima si aggiungono nella sezione e nel punto in cui si lasciano', ()=>{
 assert.match(inv,/type:'WEDIFY_ART_DROP',art:p\.art,value:p\.value,section:s\?\.dataset\.section\|\|'hero',box/);
 assert.match(app,/dropArt\(e\.data\.art,e\.data\.value,e\.data\.section,e\.data\.box\)/);
 assert.match(app,/function dropArt\(field,value,section,box\)\{[^]*?addDeco\(piece,false,section,box\)/);
});

test('testi e decori si ridimensionano da ogni lato e angolo, col lato opposto fermo', ()=>{
 assert.match(inv,/\['nw','ne','sw','se','w','e','n','s'\]/);
 assert.match(css,/\.tb-h-n,\.tb-h-s\{cursor:ns-resize/);
 assert.match(inv,/anchor/);
});

test('col dito maniglie, rotazione e cestino hanno un\'area da toccare ampia e non si sovrappongono', ()=>{
 assert.match(css,/@media \(pointer:coarse\)\{[^@]*\.tb-handle::before\{content:"";position:absolute;inset:-12px\}/);
 assert.match(inv,/const coarse=matchMedia\('\(pointer:coarse\)'\)\.matches/);
 assert.match(inv,/knob\.style\.top=Math\.max\(14,r\.top-\(coarse\?40:22\)\)/);
});

test('le maniglie seguono la casella anche dopo le animazioni di entrata e il caricamento dei caratteri', ()=>{
 assert.match(inv,/for\(const ev of \['transitionend','animationend'\]\)root\.addEventListener\(ev,place,true\);document\.fonts\?\.ready\.then\(place\)/);
});
