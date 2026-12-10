import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DECO_PIECES,decoSrc,decorationErrors,newCustomId,textBoxErrors} from '../src/web/text-boxes.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const css=read('atelier.css'),app=read('app.js'),js=read('atelier.js');

test('elemento dinamico del programma più piccolo',()=>{
 assert.match(css,/\.atelier \.traveler\{position:absolute;left:18px;top:0;width:64px;/);
});

test('timeline: a sinistra (predefinita), a destra, sentiero verticale o obliquo',()=>{
 const d=makeInvitation('limoni-toscana');
 assert.match(renderAtelier(d,{}),/<div class="timeline tl-left">/);
 for(const m of ['right','path','oblique']){d.design.layout.timeline=m;assert.deepEqual(validateConfig(d).errors,[],m);assert.match(renderAtelier(d,{}),new RegExp(`<div class="timeline tl-${m}">`))}
 d.design.layout.timeline='path';assert.match(renderAtelier(d,{}),/<svg class="tl-svg" aria-hidden="true"><path class="tl-base"\/><path class="tl-lit"\/><\/svg>/);
 d.design.layout.timeline='zigzag';assert.ok(validateConfig(d).errors.includes('Posizioni non valide'));
 assert.match(app,/design\.layout\.timeline',\[\['left','Linea a sinistra'\],\['right','Linea a destra'\],\['path','Sentiero curvo verticale'\],\['oblique','Sentiero curvo obliquo'\],\['illustrated','Illustrato con figure'\],\['icons','Linea con icone acquerello'\]\]/);
 assert.match(js,/function layoutPath\(tl\)/);assert.match(js,/getPointAtLength\(/);
 assert.match(css,/\.atelier \.tl-right \.rail\{left:auto;right:18px\}/);
});

test('decori liberi: ogni pezzo del set anche speculare, in una parte dell\'invito, validati',()=>{
 assert.deepEqual(DECO_PIECES.map(([k])=>k),['cornerTl','cornerBr','divider','border','traveler','leaf0','leaf1','leaf2']);
 const a=atelierAssets(makeInvitation('limoni-toscana').design);
 assert.equal(decoSrc(a,'cornerTl'),a.cornerTl);assert.equal(decoSrc(a,'leaf1'),a.leaves[1]);assert.equal(decoSrc(a,'evil'),null);
 const id=newCustomId();
 assert.deepEqual(decorationErrors([{id,piece:'cornerTl',mirror:true,section:'hero'}]),[]);
 for(const bad of [{},[{id:'x',piece:'cornerTl',mirror:false,section:'hero'}],[{id,piece:'evil',mirror:false,section:'hero'}],[{id,piece:'cornerTl',mirror:'si',section:'hero'}],[{id,piece:'cornerTl',mirror:false,section:'evil'}],Array.from({length:21},()=>({id:newCustomId(),piece:'divider',mirror:false,section:'hero'}))])
  assert.ok(decorationErrors(bad).length,JSON.stringify(bad).slice(0,50));
 const d=makeInvitation('limoni-toscana');d.design.decorations=[{id,piece:'cornerTl',mirror:true,section:'countdown'}];d.design.textBoxes={[id]:{dx:5}};
 assert.deepEqual(validateConfig(d).errors,[]);
 const html=renderAtelier(d,{});const cd=html.slice(html.indexOf('data-section="countdown"'),html.indexOf('data-section="location"'));
 assert.ok(cd.includes(`<div class="deco-free rise" data-tb="${id}" style="--dx:5"><div><div class="sway"><img class="mirror" src="${a.cornerTl}" alt=""></div></div></div>`),'animato come i decori standard: comparsa e oscillazione');
 d.design.decorations[0].piece='evil';assert.ok(validateConfig(d).errors.includes('Decori aggiunti non validi'));
 assert.match(css,/\.atelier \.deco-free img\.mirror\{transform:scaleX\(-1\)\}/);
 assert.match(app,/data-deco-mirror="\$\{k\}"/);assert.match(app,/data-deco-delete=/);
});

test('anche i decori standard (angoli, divisori, bordi) si spostano, ridimensionano e nascondono come i testi',()=>{
 const d=makeInvitation('amalfi-botanico');
 for(const k of ['hero-ctl','hero-cbr','map-div','schedule-div','thanks-ctl','thanks-cbr','thanks-bdl','thanks-bdr'])assert.deepEqual(textBoxErrors({[k]:{dx:3,hidden:true}}),[],k);
 d.design.textBoxes={'hero-ctl':{dx:-4,scale:.8}};
 const html=renderAtelier(d,{});
 assert.match(html,/<div class="corner tl" data-tb="hero-ctl" style="--dx:-4;--fs:0\.8"><div class="sway">/);
 assert.match(html,/<img class="divider" data-tb="schedule-div"/);
 assert.match(css,/\.atelier \.corner\{width:calc\(min\(266\.6px,380px\)\*var\(--fs,1\)\)\}/);
 assert.match(css,/\.tb-editing \.atelier :is\(\.corner,\.vborder\)\{pointer-events:auto\}/);
 assert.match(app,/STD_DECOS/);
});

// 10/12/2026: i bordi verticali della location si selezionano, spostano ed eliminano come quelli dei ringraziamenti.
test('bordi della location modificabili ed eliminabili',()=>{
 for(const k of ['location-bdl','location-bdr'])assert.deepEqual(textBoxErrors({[k]:{dx:3,hidden:true}}),[],k);
 const d=makeInvitation('ocean');d.design.textBoxes={...d.design.textBoxes,'location-bdl':{hidden:true}};
 const html=renderAtelier(d,{});
 assert.match(html,/class="vborder l" data-tb="location-bdl" style="display:none"/);
 assert.match(html,/class="vborder r" data-tb="location-bdr"/);
});
