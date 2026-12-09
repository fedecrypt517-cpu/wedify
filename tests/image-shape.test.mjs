import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier,shapeOf} from '../src/web/atelier.js';
import {textBoxErrors,SHAPES} from '../src/web/text-boxes.js';

test('shape validata per casella',()=>{
 assert.deepEqual(SHAPES,['none','oval','fade','polaroid','collage','soft']);
 assert.deepEqual(textBoxErrors({'location-art':{shape:'polaroid'}}),[]);
 for(const v of ['oval;x','<b>','',1])assert.equal(textBoxErrors({'location-art':{shape:v}}).length,1,String(v));
});
test('compatibilità: senza shape vale layout.location',()=>{
 const d=makeInvitation('rosa-avorio');
 assert.equal(shapeOf(d,'location-art'),'oval');
 d.design.layout.location='wide';assert.equal(shapeOf(d,'location-art'),'fade','il wide di oggi ha già i bordi sfumati');
 assert.equal(shapeOf(d,'countdown-art'),'fade');
 assert.equal(shapeOf(d,'hero-vista'),'fade');
});
test('ogni forma arriva nel markup; valori sconosciuti ignorati',()=>{
 const d=makeInvitation('rosa-avorio');
 for(const s of ['none','oval','fade','polaroid','soft']){d.design.textBoxes={'location-art':{shape:s}};assert.match(renderAtelier(d,{}),new RegExp(`class="wc villa[^"]*shape-${s}`),s)}
 d.design.textBoxes={'location-art':{shape:'oval;x'}};const html=renderAtelier(d,{});assert.doesNotMatch(html,/shape-oval;x/);assert.match(html,/class="wc villa[^"]*shape-oval\b/);
 d.design.textBoxes={'countdown-art':{shape:'polaroid'}};assert.match(renderAtelier(d,{}),/class="wc dusk[^"]*shape-polaroid/);
});
test('collage solo con 2+ foto, altrimenti ovale',()=>{
 const d=makeInvitation('rosa-avorio');d.design.textBoxes={'location-art':{shape:'collage'}};
 d.venue.images=['https://a.example/1.jpg'];assert.equal(shapeOf(d,'location-art'),'oval');
 d.venue.images.push('https://a.example/2.jpg','https://a.example/3.jpg');
 const html=renderAtelier(d,{});assert.match(html,/shape-collage/);assert.equal((html.match(/class="collage-ph"/g)||[]).length,3);
});
test('ogni forma ha il suo aspetto nel CSS',async()=>{
 const css=(await import('node:fs')).readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
 for(const s of ['none','oval','fade','polaroid','collage','soft'])assert.ok(css.includes('.shape-'+s+'{')||css.includes('.shape-'+s+' ')||css.includes('.shape-'+s+',')||css.includes('.shape-'+s+')'),s);
 assert.match(css,/\.collage-ph:nth-child\(3\)/);
});
// Richiesta utente 09/12/2026: poter sfumare il distacco netto tra immagine e sfondo (foto, paesaggi, location)
test('«Bordi sfumati»: rettangolo con i bordi che si fondono nella carta, anche per foto e decori',async()=>{
 const css=(await import('node:fs')).readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
 assert.match(css,/shape-soft[^{]*\{[^}]*mask:linear-gradient\(90deg,transparent,#000 \d+%,#000 \d+%,transparent\),linear-gradient\(transparent,#000 \d+%,#000 \d+%,transparent\)[^}]*mask-composite:intersect/);
 assert.match(css,/\.deco-img\.shape-soft img/);
 assert.match((await import('node:fs')).readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8'),/\['soft','Bordi sfumati'\]/);
});
