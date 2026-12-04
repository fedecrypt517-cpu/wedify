import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('il video della home parte sempre dalla busta chiusa', ()=>{
 assert.match(app,/postMessage\(\{type:'WEDIFY_PREVIEW',document:doc,watermark:true,focus:'closed'\}/);
});

test('solo busta, colore della busta, ceralacca e testi dell\'intro riportano alla busta chiusa: il resto lascia l\'invito aperto', ()=>{
 const src=app.match(/const closesEnvelope=[^\n]*;/)?.[0];
 assert.ok(src,'manca closesEnvelope');
 const closes=new Function(`${src};return closesEnvelope`)();
 for(const p of ['design.wax','design.art.envelope','design.art.envelopeColor','design.textBoxes.intro-title.style'])assert.ok(closes(p),p);
 for(const p of ['design.palette','design.palette.accent','design.theme','couple.one','couple.intro','couple.dateLocal','design.textBoxes.hero-names.font','venue.address','design.textBoxes.rsvp-title.font','design.art.landscape','schedule.0.title','design.textBoxes.custom-abcd.look'])assert.ok(!closes(p),p);
 assert.match(app,/if\(closesEnvelope\(path\)\)state\.previewFocus='closed'/);
 assert.match(app,/sendPreview\(state\.previewFocus==='closed'\?'closed':null\)\}/,'anche senza ricreare l\'anteprima (testo scritto)');
 assert.match(app,/state\.previewFocus=PREVIEW_FOCUS\[el\.dataset\.choose\]\?\?state\.previewFocus;editorPage\(\)/);
 assert.doesNotMatch(app,/dataset\.palette[^\n]*state\.previewFocus='closed'/,'cambiare palette lascia l\'invito aperto');
});

test('dal pannello solo i testi dell\'intro chiudono la busta; quelli della prima pagina no', ()=>{
 assert.match(app,/function applyTextBox\(key,patch,panel=false,opts=\{\}\)/);
 assert.match(app,/if\(panel&&\/\^intro-\/\.test\(key\)\)state\.previewFocus='closed'/);
 assert.match(app,/applyTextBox\(k,\{\[el\.dataset\.tbStep\]:stepBox\(b,el\.dataset\.tbStep,Number\(el\.dataset\.delta\)\)\},true\)/);
});
