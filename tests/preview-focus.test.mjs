import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),atelier=read('atelier.js'),invite=read('invite.js');

test('cambiare busta riporta l\'anteprima alla busta chiusa, i decori alla loro sezione', ()=>{
 const src=app.match(/const PREVIEW_FOCUS=\{[^}]*\};/)?.[0];
 assert.ok(src,'manca PREVIEW_FOCUS in app.js');
 const F=new Function(`${src};return PREVIEW_FOCUS`)();
 assert.equal(F['design.art.envelope'],'closed');
 assert.equal(F['design.art.envelopeColor'],'closed');
 assert.equal(F['design.art.florals'],'hero');
 assert.equal(F['design.layout.countdown'],'countdown');
 assert.match(app,/updateDocField\(el\.dataset\.choose,el\.dataset\.value\);state\.previewFocus=PREVIEW_FOCUS\[el\.dataset\.choose\]\?\?state\.previewFocus;editorPage\(\)/);
 assert.match(app,/addEventListener\('load',\(\)=>sendPreview\(focus\)\)/,'solo il nuovo iframe riceve il punto da mostrare');assert.match(app,/selected:state\.selectedBox,focus\}/);
 assert.match(app,/state\.previewFocus=section/,'un decoro aggiunto porta alla sua sezione');
 assert.match(app,/monogram:d\.design\.monogram\};markModified\(\);state\.previewFocus='closed';editorPage\(\)/,'il template cambia la busta');
});

test('l\'anteprima Atelier sa chiudersi o andare a una sezione', ()=>{
 assert.match(invite,/focus:e\.data\.focus/);
 assert.match(invite,/mountAtelier\(target,doc,\{preview,(hints,)?slug,guestToken,greeting,maxGuests,focus\}\)/);
 assert.match(atelier,/focus==='closed'/);
 assert.match(atelier,/store\.removeItem\('wedify-atelier-open'\);store\.removeItem\('wedify-atelier-y'\)/);
 assert.match(atelier,/\[data-section="\$\{sec\}"\]/);
});

test('selezionare un testo o un decoro aggiorna solo il pannello, senza ricaricare l\'anteprima', ()=>{
 assert.match(app,/if\(body\)\{body\.innerHTML=stepBody\(state\.step,state\.current\.document\);state\.previewFocus=null;[^\n]*?\}else if\(key\)editorPage\(\)/);
});
