import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');

test('separatore verticale trascinabile e accessibile tra anteprima e pannello', ()=>{
 assert.match(app,/<div class="panel-resizer" role="separator" aria-orientation="vertical" aria-label="[^"]+" tabindex="0"><\/div>/);
 assert.match(app,/addEventListener\('pointerdown'/);
 assert.match(app,/setPointerCapture/);
 assert.match(app,/ArrowLeft/,'si sposta anche da tastiera');
 assert.match(app,/--panel-w:\$\{state\.panelW\}px/,'la larghezza resta dopo il ridisegno');
 assert.match(css,/\.panel-resizer\{[^}]*cursor:col-resize/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.panel-resizer\{display:none\}/,'su telefono il pannello è laterale: niente separatore');
});

test('il pannello usa --panel-w in ogni modalità; il tablet parte più largo e si adatta alla colonna', ()=>{
 assert.match(css,/\.editor-body\{[^}]*grid-template-columns:220px minmax\(0,1fr\) var\(--panel-w,minmax\(340px,420px\)\)/);
 assert.match(css,/220px auto var\(--panel-w,minmax\(360px,1fr\)\)/);
 assert.match(css,/\.editor-body:has\(\.studio-preview-stage\[data-device='tablet'\]\)\{grid-template-columns:220px minmax\(0,1fr\) var\(--panel-w,520px\)\}/);
 assert.match(css,/@media\(min-width:1001px\)\{\.studio-preview-stage\[data-device='tablet'\] \.studio-live-phone\{aspect-ratio:auto;width:min\(100%/);
});

test('la larghezza del pannello resta anche ricaricando la pagina', ()=>{
 assert.match(app,/panelW:Number\(localStorage\.getItem\('wedify_panel_w'\)\)\|\|null/);
 assert.match(app,/localStorage\.setItem\('wedify_panel_w',state\.panelW\)/);
});
