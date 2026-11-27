import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const invite=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
const fn=(src,name)=>{const i=src.indexOf(name);assert.ok(i>=0,name);return src.slice(i,src.indexOf('\n}',i))};

test('nell\'anteprima i testi si selezionano, spostano e ruotano e lo studio riceve la modifica',()=>{
 const f=fn(invite,'function editTextBoxes(');
 assert.match(f,/type:'VELORA_TEXTBOX'/);
 assert.match(f,/patch\.dx=/);assert.match(f,/patch\.rot=/);
 assert.match(invite,/boxes\.update\(e\.data\.document,e\.data\.selected\)/);
 assert.match(fn(app,'function sendPreview('),/selected:state\.selectedBox/);
});

test('lo studio unisce la modifica alla casella con annulla disponibile',()=>{
 const f=fn(app,'function applyTextBox(');
 assert.match(f,/state\.selectedBox=key/);
 assert.match(f,/state\.undo\.push\(structuredClone\(state\.current\.document\)\)/);
 assert.match(f,/textBoxes\[key\]=\{\.\.\.d\.textBoxes\?\.\[key\],\.\.\.patch\}/);
 assert.match(app,/e\.data\?\.type==='VELORA_TEXTBOX'[^\n]*applyTextBox\(e\.data\.key,e\.data\.patch\)/);
});

test('il passo Testi mostra la casella selezionata con carattere, dimensione, colore, rotazione e ripristino singolo',()=>{
 assert.match(fn(app,'function stepBody('),/if\(step==='texts'\)return textBoxPanel\(doc\)\+/);
 const p=fn(app,'function textBoxPanel(');
 for(const f of ['font','scale','color','rot'])assert.ok(p.includes('design.textBoxes.${k}.'+f),f);
 assert.match(p,/data-raw/);
 assert.match(p,/data-tb-reset="\$\{k\}"/);
 assert.match(p,/Rimetti al suo posto/);
 const h=fn(app,'async function handleAction(');
 assert.match(h,/if\(el\.dataset\.tbReset\)\{[^\n]*state\.undo\.push[^\n]*delete [^\n]*textBoxes\[el\.dataset\.tbReset\]/);
});

test('Indietro e Avanti sono visibili nella barra e spenti quando non c\'è nulla',()=>{
 const e=fn(app,'function editorPage(');
 assert.match(e,/data-undo[^>]*\$\{state\.undo\.length\?'':' disabled'\}[^>]*>↶ <span>Indietro<\/span>/);
 assert.match(e,/data-redo[^>]*\$\{state\.redo\.length\?'':' disabled'\}[^>]*>↷ <span>Avanti<\/span>/);
});

test('i campi delle caselle creano gli oggetti mancanti e la rotazione non viene divisa per 100',()=>{
 assert.match(app,/node=node\[bits\[i\]\]\?\?=\{\}/);
 assert.match(app,/target\.type==='range'&&!\('raw' in target\.dataset\)\?Number\(target\.value\)\/100/);
});
