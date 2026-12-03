import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/web/'+p,import.meta.url),'utf8');
const app=read('app.js'),css=read('studio.css'),tour=read('editor-tour.js');
const fn=n=>{const a=app.indexOf(n);return app.slice(a,app.indexOf('\n}',a))};

test('anteprima live senza scelta dello schermo né barra zoom (03/12/2026): la larghezza si regola trascinando il pannello',()=>{
 const page=fn('function editorPage');
 assert.doesNotMatch(page,/studio-device-controls|data-device="\$\{d\}"|zoomBar\(\)/);
 for(const s of ['function zoomBar','function applyZoom','const ZOOMS','el.dataset.device','el.dataset.zoom','el.dataset.pan!==','zoomSelect','.studio-preview-stage.panning'])assert.ok(!app.includes(s),s);
 assert.doesNotMatch(css,/\.zoom-bar|\.zoom-pct|\.panning|@container/);
 assert.match(page,/class="studio-preview-stage" data-device="\$\{state\.deviceMode\}"/);
});

test('Rivedi apertura sta accanto ad Annulla e Rifai nella barra del progetto',()=>{
 assert.match(fn('function projectBar'),/data-redo[^\n]*?<\/button><button class="studio-top-btn pb-icon" data-replay title="Rivedi l’apertura della busta" aria-label="Rivedi apertura">\$\{ico\('replay'\)\}<\/button>/);
 assert.doesNotMatch(tour,/studio-device-controls/);assert.match(tour,/sel:'\[data-replay\]'/);
});

test('barra del progetto, menu sinistro e pannello destro più compatti',()=>{
 assert.match(css,/\.editor-shell \.editor-bar\{top:var\(--topbar-h\);height:56px/);
 assert.match(css,/\.editor-shell \.rail-item\{[^}]*height:32px[^}]*font:600 16px/);
 assert.match(css,/\.panel-tabs\{[^}]*height:50px/);
 assert.match(css,/\.editor-shell \.editor-body\{grid-template-columns:208px minmax\(0,1fr\) var\(--panel-w,320px\)\}/);
 assert.doesNotMatch(css,/\+ 72px|- 72px/);
});

test('la voce della sezione visibile si accende nel menu solo quando è aperto il passo Sezioni',()=>{
 assert.match(app,/forEach\(b=>b\.classList\.toggle\('active',state\.step==='sections'&&b\.dataset\.gotoSec===state\.viewSection\)\)/);
});
