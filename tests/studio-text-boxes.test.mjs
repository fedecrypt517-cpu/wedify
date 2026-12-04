import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const invite=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
const fn=(src,name)=>{const i=src.indexOf(name);assert.ok(i>=0,name);return src.slice(i,src.indexOf('\n}',i))};

test('nell\'anteprima i testi si selezionano, spostano e ruotano e lo studio riceve la modifica',()=>{
 const f=fn(invite,'function editTextBoxes(');
 assert.match(f,/type:'WEDIFY_TEXTBOX'/);
 assert.match(f,/patch\.dx=/);assert.match(f,/patch\.rot=/);
 assert.match(invite,/boxes\?\.update\(e\.data\.document,e\.data\.selected\)/);
 assert.match(fn(app,'function sendPreview('),/selected:state\.selectedBox/);
});

test('lo studio unisce la modifica alla casella con annulla disponibile',()=>{
 const f=fn(app,'function applyTextBox(');
 assert.match(f,/state\.selectedBox=key/);
 assert.match(f,/state\.undo\.push\(structuredClone\(state\.current\.document\)\)/);
 assert.match(f,/textBoxes\[key\]=\{\.\.\.d\.textBoxes\?\.\[key\],\.\.\.patch\}/);
 assert.match(app,/e\.data\?\.type==='WEDIFY_TEXTBOX'[^\n]*applyTextBox\(e\.data\.key,e\.data\.patch,false,/);
});

test('il pannello mostra la casella selezionata con carattere, dimensione, colore, rotazione e ripristino singolo',()=>{
 assert.match(fn(app,'function stepBody('),/const sel=boxEditor\(doc\)/);
 const p=fn(app,'function boxEditor(');
 for(const f of ['font','color'])assert.ok(p.includes('design.textBoxes.${k}.'+f),f);
 assert.ok(p.includes('data-tb-num="scale"'),'scale');assert.ok(p.includes("'rot'"),'rot');
 assert.match(p,/data-tb-reset="\$\{k\}"/);
 assert.match(p,/Rimetti al suo posto/);
 const h=fn(app,'async function handleAction(');
 assert.match(h,/if\(el\.dataset\.tbReset\)\{[^\n]*state\.undo\.push[^\n]*delete [^\n]*textBoxes\[el\.dataset\.tbReset\]/);
});

test('Indietro e Avanti sono visibili nella barra e spenti quando non c\'è nulla',()=>{
 const e=fn(app,'function projectBar(');
 assert.match(e,/data-undo[^>]*\$\{state\.undo\.length\?'':' disabled'\}[^>]*>\$\{ico\('undo'\)\}/);
 assert.match(e,/data-redo[^>]*\$\{state\.redo\.length\?'':' disabled'\}[^>]*>\$\{ico\('redo'\)\}/);
});

test('i campi delle caselle creano gli oggetti mancanti e la rotazione non viene divisa per 100',()=>{
 assert.match(app,/node=node\[bits\[i\]\]\?\?=\{\}/);
 assert.match(app,/target\.type==='range'&&!\('raw' in target\.dataset\)\?Number\(target\.value\)\/100/);
});

test('dimensione con cursore e valore (mockup 03/12/2026), rotazione con + [valore] −',()=>{
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 const panel=app.slice(app.indexOf('function boxEditor('),app.indexOf('function applyTextBox('));
 assert.match(panel,/<input type="range" min="40" max="300" step="5" value="\$\{pct\}" data-tb-num="scale"/);
 const st=app.slice(app.indexOf('const stepper='),app.indexOf('function boxEditor('));
 assert.match(st,/data-tb-step="\$\{f\}" data-delta="5"[^>]*>\+<\/button><input type="number"[^>]*data-tb-num="\$\{f\}"[^>]*>(<span[^>]*>[^<]*<\/span>)?<button[^>]*data-tb-step="\$\{f\}" data-delta="-5"[^>]*>−<\/button>/);
 assert.match(panel,/stepper\('Rotazione','rot',/);
 assert.match(app,/button\[data-tb-step\]/);
 assert.match(app,/target\.dataset\.tbNum/);
});

test('il passo calcola il nuovo valore entro i limiti',async()=>{
 const {stepBox}=await import('../src/web/text-boxes.js');
 assert.equal(stepBox({},'scale',5),1.05);
 assert.equal(stepBox({scale:2.98},'scale',5),3);
 assert.equal(stepBox({scale:.4},'scale',-5),.4);
 assert.equal(stepBox({},'rot',-5),-5);
 assert.equal(stepBox({rot:178},'rot',5),180);
 assert.equal(stepBox({},'scale',NaN,75),.75);
 assert.equal(stepBox({},'rot',NaN,999),180);
});
