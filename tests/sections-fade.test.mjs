import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {boxStyle,textBoxErrors,FADE_LABELS} from '../src/web/text-boxes.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),css=read('atelier.css');
test('sezioni: si aggiungono dal menu e dal pannello, al loro posto nell’ordine (04/12/2026)',()=>{
 assert.match(app,/<button data-sections-add class="rail-item rail-add">\$\{ico\('plus'\)\}<span>Aggiungi sezione<\/span><\/button>/,'voce nel menu a sinistra');
 assert.match(app,/button\[data-sections-add\]/,'il clic è gestito');
 assert.match(app,/if\(el\.dataset\.sectionsAdd!==undefined\)\{[^\n]*state\.openGroups\.sections=true/);
 const sp=app.slice(app.indexOf('function sectionProps('),app.indexOf('// Stili di testo salvati'));
 assert.equal(app.split('Sezioni dell’invito · aggiungi').length,2,'una sola volta');
 assert.ok(sp.includes("fold('sections','Sezioni dell’invito · aggiungi, togli, riordina',editorInspector('sections'))"),'nel pannello Proprietà, non solo in Livelli');
 const ch=app.slice(app.indexOf('function changeActiveSection('),app.indexOf('\n',app.indexOf('function changeActiveSection(')));
 assert.ok(ch.includes("const ord=CUSTOM_SECTIONS.map(([s])=>s),at=arr.findIndex(x=>ord.indexOf(x)>ord.indexOf(name));arr.splice(at<0?arr.length:at,0,name)"),'il programma va prima dell’RSVP, non dopo i ringraziamenti');
});
test('sfumatura ad acquerello su ogni decoro o immagine, ovunque sia (04/12/2026)',()=>{
 assert.deepEqual(Object.keys(FADE_LABELS),['','oval','wide','vista','soft','bottom']);
 assert.match(boxStyle({fade:'oval'}),/--fade:var\(--a-m-tall\)/);
 assert.match(boxStyle({fade:'soft'}),/--fade:radial-gradient\(closest-side,#000 55%,transparent\)/);
 assert.equal(boxStyle({fade:'x;color:red'}),'');
 assert.deepEqual(textBoxErrors({'hero-vista':{fade:'wide'}}),[]);
 assert.notDeepEqual(textBoxErrors({'hero-vista':{fade:'x'}}),[]);
 const d=makeInvitation('amalfi-botanico');d.design.decorations=[{id:'custom-ab12',piece:'ezio/chiesa',mirror:false,section:'schedule'}];d.design.textBoxes={'custom-ab12':{fade:'oval'}};
 assert.ok(validateConfig(d).valid);assert.match(renderAtelier(d,{}),/style="--fade:var\(--a-m-tall\)" data-tb="custom-ab12"|data-tb="custom-ab12" style="--fade:var\(--a-m-tall\)"/);
 assert.match(css,/\.atelier \[data-tb\]\[style\*="--fade"\] img\{-webkit-mask:var\(--fade\) center\/100% 100% no-repeat;mask:var\(--fade\) center\/100% 100% no-repeat\}/);
 assert.match(app,/<div class="pp-h">Sfumatura<\/div><div class="envc-row">\$\{Object\.entries\(FADE_LABELS\)\.map\(\(\[v,l\]\)=>`<button data-choose="design\.textBoxes\.\$\{k\}\.fade"/,'scelta nel pannello di ogni decoro e immagine');
});
test('anteprima live: aggiungendo o spostando una sezione si apre lì (04/12/2026)',()=>{
 const line=n=>app.slice(app.indexOf(`function ${n}(`),app.indexOf('\n',app.indexOf(`function ${n}(`)));
 assert.match(line('changeActiveSection'),/if\(enabled\)state\.previewFocus=name;markModified\(\);editorPage\(\);/);
 assert.match(line('reorderSection'),/state\.previewFocus=name;markModified\(\);editorPage\(\)/);
});
