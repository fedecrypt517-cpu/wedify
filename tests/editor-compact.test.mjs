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

test('decoro del menu sinistro intero, in primo piano con profondità e sotto le voci (mai sopra i testi)',()=>{
 const rule=css.match(/\.rail-flor\{[^}]*\}/)[0],img=css.match(/\.rail-flor::before\{[^}]*\}/)?.[0]||'';
 assert.match(rule,/margin-top:auto/);assert.match(rule,/flex:0 1 196px;min-height:84px/);assert.match(rule,/filter:drop-shadow\([^)]*\) drop-shadow/);
 assert.doesNotMatch(rule,/mix-blend-mode|position:absolute|position:fixed/,'non va sovrapposto né stampato sullo sfondo');
 assert.match(img,/corner-br\.webp\) right bottom\/contain no-repeat;transform-origin:50% 100%;transform:[^;]*scaleX\(-1\)/,'il mazzo si vede tutto');
 assert.match(css,/\.editor-shell \.editor-rail\{position:sticky;top:calc\(var\(--topbar-h\) \+ 56px\);height:calc\(100vh - var\(--topbar-h\) - 56px\)/);
 assert.match(css,/\.link-shell \.editor-rail\{top:var\(--topbar-h\);height:calc\(100vh - var\(--topbar-h\)\)\}/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.rail-flor::before\{transition:none\}\}/);
});
test('editor: decoro del mockup (rose e nastro) in fondo al menu, coda del nastro dietro l’anteprima (04/12/2026)',()=>{
 assert.match(css,/\.editor-shell \.editor-rail\{max-height:none\}\n\.rail-flor\.flor-editor\{flex:0 1 161px;min-height:0;margin:auto -10px 0;filter:none;perspective:none\}/,'sotto le voci, mai sopra');
 assert.match(css,/\.rail-flor\.flor-editor::before\{inset:0;background:url\(\/assets\/atelier\/editor\/rail\.webp\) right bottom\/contain no-repeat;transform:none\}/,'con poco spazio si rimpicciolisce, non si taglia');
 assert.match(css,/#app \.editor-body:not\(\.link-body\)>\.editor-rail\{border-right:0;background:linear-gradient\(#eadcc8,#eadcc8\) right\/1px 100% no-repeat,#faf2e8\}/,'la linea del menu è sfondo: in basso la coprono fiori e nastro');
 assert.match(css,/@media\(min-width:1001px\) and \(min-height:880px\)\{\.rail-flor\.flor-editor::before\{background-size:216px auto\}\.editor-shell \.studio-preview-stage:not\(:fullscreen\)\{background:url\(\/assets\/atelier\/editor\/tail\.webp\) left bottom\/224px auto no-repeat,radial-gradient\(/,'primo strato dello sfondo dell’anteprima: passa dietro il telefono');
});
