import test from 'node:test';
import assert from 'node:assert/strict';
import {TEXT_BOXES,TEXT_FONTS,boxStyle,textBoxErrors} from '../src/web/text-boxes.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

test('le chiavi delle caselle non contengono punti (servono nei percorsi data-field)',()=>{
 assert.ok(TEXT_BOXES.length>=20);
 for(const [k,label] of TEXT_BOXES){assert.match(k,/^[a-z]+-[a-z]+$/);assert.ok(label)}
 for(const k of ['classic','sans','script','serif'])assert.ok(Object.hasOwn(TEXT_FONTS,k),k);
});

test('lo stile usa solo numeri limitati, colori esadecimali e caratteri in lista',()=>{
 const s=boxStyle({dx:10,dy:-5,rot:15,scale:1.5,color:'#aa0000',font:'script'});
 for(const part of ['--dx:10','--dy:-5','rotate:15deg','--fs:1.5','color:#aa0000','font-family:var(--script)'])assert.ok(s.includes(part),part);
 const bad=boxStyle({dx:999,dy:'x',rot:-500,scale:99,color:'red;background:url(x)',font:'evil'});
 assert.ok(bad.includes('--dx:100')&&bad.includes('rotate:-180deg')&&bad.includes('--fs:3'));
 assert.doesNotMatch(bad,/url|red|evil|NaN/);
 assert.equal(boxStyle(undefined),'');
});

test('il backend rifiuta caselle con chiavi o valori non validi',()=>{
 assert.deepEqual(textBoxErrors(undefined),[]);
 assert.deepEqual(textBoxErrors({'hero-names':{dx:5,dy:0,rot:10,scale:1.2,color:'#112233',font:'serif'}}),[]);
 assert.ok(textBoxErrors({'hero.names':{}}).length);
 assert.ok(textBoxErrors({'hero-names':{dx:'1'}}).length);
 assert.ok(textBoxErrors({'hero-names':{color:'red'}}).length);
 assert.ok(textBoxErrors([]).length);
 const d=makeInvitation('amalfi-botanico');d.design.textBoxes={'hero-names':{font:'comic'}};
 assert.ok(validateConfig(d).errors.includes('Caselle di testo non valide'));
});

test('l\'invito marca ogni testo come casella e applica lo stile salvato',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.textBoxes={'hero-names':{dx:12,rot:-8}};
 const html=renderAtelier(d,{});
 assert.match(html,/<h1 data-tb="hero-names" style="--dx:12;rotate:-8deg"/);
 for(const k of ['hero-lead','hero-date','location-title','thanks-sign'])assert.ok(html.includes(`data-tb="${k}"`),k);
});

test('il server distribuisce text-boxes.js al browser',async()=>{
 const {readFileSync}=await import('node:fs');
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/'\/atelier-thumb\.js','\/text-boxes\.js'/);
});
