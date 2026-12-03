import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8'),css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
const fn=name=>{const i=app.indexOf(`function ${name}(`);return i<0?'':app.slice(i,app.indexOf('\n}',i)+2)};

test('pannello delle sezioni a schede: Proprietà, Livelli, Stili', ()=>{
 const t=fn('panelTabs');
 for(const s of ['data-panel-tab="${v}"',"['props','Proprietà']","['layers','Livelli']","['styles','Stili']"])assert.ok(t.includes(s),s);
 const b=fn('stepBody');
 assert.match(b,/state\.panelTab==='layers'\?`<div class="sec-cards">\$\{sectionCards\(doc\)\}<\/div>`/);
 assert.match(b,/state\.panelTab==='styles'\?stylesTab\(doc\)/);
 assert.match(app,/if\(el\.dataset\.panelTab\)\{state\.panelTab=el\.dataset\.panelTab;/);
});
test('Proprietà di un testo nell\'ordine del mockup', ()=>{
 const e=fn('boxEditor'),order=['Contenuto','data-count','Tipografia','data-tb-toggle="bold"','data-tb-toggle="italic"','data-tb-toggle="underline"','Colore testo','Dimensione','data-tb-align','Effetti e stile','Posizione e dimensioni','Livello','Elimina elemento'];
 let at=-1;for(const s of order){const i=e.indexOf(s,at+1);assert.ok(i>at,s);at=i}
 assert.match(e,/style="font-family:\$\{TEXT_FONTS\[v\]\}"/,'ogni carattere scritto nel suo carattere');
 assert.match(app,/\['bold','italic','underline'\]\.includes\(f\)/);
});
test('Stili: salva, applica, rinomina ed elimina', ()=>{
 const st=fn('stylesTab');
 for(const s of ['data-style-save','data-style-apply','data-field="design.textStyles.${i}.name"','data-style-delete'])assert.ok(st.includes(s),s);
 assert.match(app,/function applyStyle\(/);
 assert.match(fn('applyStyle'),/state\.undo\.push/);
});
test('Duplica: un testo del template diventa un testo aggiunto, l\'originale resta', ()=>{
 const d=fn('duplicateBox');
 assert.match(d,/d\.customTexts\.push\(\{id,section:c\?c\.section:secOf\(key\),text:/);
 assert.doesNotMatch(d,/delete d\.textBoxes\[key\]/);
 assert.match(app,/if\(el\.dataset\.moreAction\)/);
});
test('stile del pannello senza card come il mockup', ()=>{
 assert.match(css,/\.panel-tabs\{[^}]*border-bottom:1px solid #e6dfd3/);
 assert.match(css,/\.panel-tabs button\.active::after\{[^}]*background:#4f5e43/);
 assert.match(css,/\.pp-kill\{[^}]*color:#b33a2a/);
});
