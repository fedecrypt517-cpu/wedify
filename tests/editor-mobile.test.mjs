import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const inv=read('invite.js'),css=read('studio.css');
test('telefono: toccare l’anteprima per scorrere non seleziona il testo (04/12/2026)',()=>{
 const down=inv.slice(inv.indexOf("root.addEventListener('pointerdown'"),inv.indexOf("root.addEventListener('pointermove'"));
 const touch=down.slice(down.indexOf("if(e.pointerType!=='mouse')"));
 assert.ok(touch.length>0,'ramo per dito e penna');
 assert.ok(touch.indexOf('return')>=0&&touch.indexOf('return')<(touch.indexOf('post(')<0?1e9:touch.indexOf('post(')),'col dito la selezione non parte alla pressione');
 assert.match(inv,/root\.addEventListener\('pointerup',e=>\{if\(hold&&[^}]*select\(/,'un tocco fermo seleziona al rilascio');
 assert.ok(inv.indexOf("root.addEventListener('pointerup',e=>{if(hold")<inv.indexOf("x.addEventListener('pointerup',end)"),'il tocco va letto prima che end() azzeri hold');
});
test('telefono: la tendina dei progetti sta sopra il menu a striscia',()=>{
 assert.match(css,/\.editor-bar:has\(\.pb-switch\[open\]\)\{[^}]*z-index:(\d+)/);
 assert.ok(+css.match(/\.editor-bar:has\(\.pb-switch\[open\]\)\{[^}]*z-index:(\d+)/)[1]>9);
});
test('telefono: la X per chiudere il pannello destro resta visibile sopra le schede',()=>{
 assert.match(css,/\.step-panel \.sheet-handle\{[^}]*z-index:(\d+)/);
 assert.ok(+css.match(/\.step-panel \.sheet-handle\{[^}]*z-index:(\d+)/)[1]>3,'sopra .panel-tabs (z 3)');
});
