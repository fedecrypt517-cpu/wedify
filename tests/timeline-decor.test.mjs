import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DECO_PIECES,decoSrc,decorationErrors,newCustomId} from '../src/web/text-boxes.js';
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
 assert.match(app,/design\.layout\.timeline',\[\['left','Linea a sinistra'\],\['right','Linea a destra'\],\['path','Sentiero curvo verticale'\],\['oblique','Sentiero curvo obliquo'\]\]/);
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
 assert.ok(cd.includes(`<img class="deco-free mirror" data-tb="${id}" style="--dx:5" src="${a.cornerTl}" alt="">`));
 d.design.decorations[0].piece='evil';assert.ok(validateConfig(d).errors.includes('Decori aggiunti non validi'));
 assert.match(css,/\.atelier \.deco-free\.mirror\{transform:scaleX\(-1\)\}/);
 assert.match(app,/data-deco-add="\$\{k\}" data-mirror="1"/);assert.match(app,/data-deco-delete=/);
});
