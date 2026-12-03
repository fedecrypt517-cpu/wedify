import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
import {ENVELOPE_COLORS,envTint} from '../src/web/envelope-colors.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('colori della busta: la carta prende il colore dalla sua luminosità, ombre e pieghe restano',()=>{
 assert.ok(ENVELOPE_COLORS.length>=6);assert.equal(ENVELOPE_COLORS[0][0],'natural');
 assert.equal(envTint('natural'),null);assert.equal(envTint('evil'),null);
 const t=envTint('sage');
 assert.match(t.svg,/<filter id="envc-sage" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="(?:[\d.]+ [\d.]+ [\d.]+ 0 0 ){3}0 0 0 1 0"\/><\/filter>/);
 assert.equal(t.filter,'url(#envc-sage)');
});

test('l\'invito e le miniature applicano il colore solo alla busta, non al biglietto',()=>{
 const d=makeInvitation('limoni-toscana');d.design.art.envelopeColor='sage';
 const html=renderAtelier(d,{});
 assert.match(html,/class="atelier [^"]*" style="[^"]*--envc:url\(#envc-sage\)/);
 assert.match(html,/data-envc/);assert.ok(html.includes('id="envc-sage"'));
 const th=atelierThumb(d.design);assert.ok(th.includes('id="envc-sage"')&&th.includes('--envc:url(#envc-sage)'));
 assert.doesNotMatch(renderAtelier(makeInvitation('limoni-toscana'),{}),/envc/);
 const css=read('atelier.css');assert.match(css,/\.atelier\[data-envc\] :is\([^)]*\.env img\.body[^)]*\)\{filter:var\(--envc\)\}/);assert.doesNotMatch(css.match(/\.atelier\[data-envc\] :is\(([^)]*)\)/)[1],/card/);
 assert.match(read('studio.css'),/\.at-thumb\[data-envc\] \.at-env img\{filter:var\(--envc\)\}/);
});

test('cornice della prima pagina rimovibile, facoltativa per gli inviti già salvati',()=>{
 const d=makeInvitation('limoni-toscana');
 assert.ok(!renderAtelier(d,{}).includes('class="frame"'));
 delete d.design.layout.frame;assert.ok(renderAtelier(d,{}).includes('<div class="frame"></div>'),'inviti già salvati senza scelta: cornice come prima');
 d.design.layout.frame='none';assert.ok(!renderAtelier(d,{}).includes('class="frame"'));
 assert.deepEqual(validateConfig(d).errors,[]);
 d.design.layout.frame='x';assert.ok(validateConfig(d).errors.includes('Posizioni non valide'));
 const e=makeInvitation('limoni-toscana');e.design.art.envelopeColor='x';assert.ok(validateConfig(e).errors.includes('Illustrazioni non valide'));
 e.design.art.envelopeColor='sage';assert.deepEqual(validateConfig(e).errors,[]);
});

test('lo studio offre colore della busta sotto le buste e la cornice in Disposizione',()=>{
 const app=read('app.js');
 assert.match(app,/envelope:\(\)=>group\('Busta'[\s\S]*?\+envelopeColorPicker\(d\)/);
 assert.match(app,/data-choose="design\.art\.envelopeColor"/);
 assert.match(app,/listSelect\('Cornice della prima pagina','design\.layout\.frame',\[\['gold','Cornice dorata'\],\['none','Senza cornice'\]\]\)/);
});

test('il server distribuisce envelope-colors.js',()=>{
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/'\/envelope-colors\.js'/);
});
