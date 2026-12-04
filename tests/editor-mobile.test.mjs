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
const app=read('app.js');
test('telefono: il menu a striscia dell’editor scorre in orizzontale (04/12/2026)',()=>{
 assert.match(css,/@media\(max-width:1000px\)\{\.editor-shell \.editor-rail\{overflow:auto hidden\}\}/);
});
test('il pannello destro si apre col tocco prolungato, non col tocco singolo',()=>{
 assert.match(inv,/const post=\(k,patch=\{\},o=\{\}\)=>window\.parent\.postMessage\(\{type:'WEDIFY_TEXTBOX',key:k,patch,\.\.\.o\}/);
 assert.match(inv,/select\(t,\{open:false\}\)/,'il tocco singolo seleziona senza aprire');
 assert.match(inv,/post\(key,patch,drag\.touch\?\{open:!moved\}:\{\}\)/,'pressione prolungata senza spostamento apre il pannello');
 assert.match(app,/applyTextBox\(e\.data\.key,e\.data\.patch,false,\{open:e\.data\.open,replace:e\.data\.replace\}\)/);
 assert.match(app,/if\(key&&\(opts\.open\?\?true\)\)\{state\.sheetClosed=false/);
});
test('doppio tocco o doppio clic su un’immagine apre il menu per sostituirla',()=>{
 assert.match(inv,/isDeco\(t\)[^;]*\{replace:true\}/);
 const r=app.slice(app.indexOf('function openReplace('),app.indexOf('\n}',app.indexOf('function openReplace(')));
 assert.ok(r.includes(".deco-replace"),'scorre al menu di sostituzione');
 const be=app.slice(app.indexOf('function boxEditor('),app.indexOf('\n}',app.indexOf('function boxEditor(')));
 for(const s of ['landTiles(doc)','venueTiles(doc)','floralTiles(doc)','class="deco-replace"'])assert.ok(be.includes(s),s);
 for(const s of ["realTile('design.art.landscape'","realTile('design.art.venueArt'","realTile('design.art.florals'"])assert.ok(app.includes(s),s);
 assert.match(app,/data-deco-replace="\$\{p\}"/,'griglia di sostituzione per i decori aggiunti');
 assert.match(app,/data-upload="photo-replace"/,'una foto si sostituisce caricandone un’altra');
 assert.match(app,/target==='photo-replace'/);
 assert.match(app,/button\[data-deco-replace\]/);
});
test('RSVP: aprendo il modulo i decori della sezione restano dove sono (04/12/2026)',()=>{
 const at=read('atelier.js'),h=at.slice(at.indexOf("if(act==='rsvp-open')"),at.indexOf("wrap.classList.add('show')"));
 assert.ok(h.includes("const decos=[...root.querySelectorAll('.rsvp .deco-free')].map(d=>[d,d.offsetTop]),seal0=btn.offsetTop;"),'posizioni lette prima che la sezione si allunghi');
 assert.ok(h.includes("wrap.hidden=false;{const dy=btn.offsetTop-seal0;decos.forEach(([d,t])=>d.style.top=t+dy+'px')}"),'i decori seguono il sigillo');
});
