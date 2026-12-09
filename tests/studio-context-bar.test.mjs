import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('barra contestuale: contesto dell’elemento cliccato (09/12/2026)',()=>{
 assert.ok(app.includes("const contextOf=(doc,k)=>!k?null:isImageBox(doc,k)?'image':decoOf(doc,k)||isStdDeco(k)?'deco':'text';"));
 const map=app.match(/const SETTINGS_OF=\{([^}]*)\}/)?.[1]||'';
 for(const [c,st] of [['text','style'],['image','sections'],['deco','sections'],['opening','envelope'],['section','sections']])assert.match(map,new RegExp(`${c}:'${st}`),c);
 for(const st of ['style','sections','envelope'])assert.ok(app.includes("['"+st+"',"),'step esistente '+st);
});
test('senza selezione: Apertura e Sezione corrente nella barra',()=>{
 assert.match(app,/data-opening-menu/);assert.match(app,/data-section-menu/);
 assert.match(app,/state\.toolMenu==='opening'\?`<div class="tool-menu tool-menu-wide"[^`]*\$\{studioStylePane\(doc,\['envelope','seal'\]\)\}/,'Apertura riusa i controlli della scheda Busta e sigillo');
 assert.match(app,/data-section-move="\$\{sec\}:up"/);assert.match(app,/data-section-hide="\$\{sec\}"/);
 assert.match(app,/if\(el\.dataset\.sectionHide\)\{changeActiveSection\(el\.dataset\.sectionHide,false\)/);
});
test('Tutte le impostazioni porta alla scheda e al gruppo giusti',()=>{
 assert.match(app,/data-open-settings="/);
 assert.match(app,/if\(el\.dataset\.openSettings\)\{const \[st,g\]=el\.dataset\.openSettings\.split\(':'\);state\.step=st;if\(g\)state\.openGroups\[g\]=true;/);
 for(const a of ['data-opening-menu','data-section-menu','data-open-settings','data-section-hide'])assert.ok(app.includes(`button[${a}]`),'clic gestito: '+a);
});
