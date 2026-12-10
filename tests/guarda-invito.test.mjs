import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');

test('«Guarda invito» accanto a «Apri editor» nei progetti e a «Personalizza» nelle collezioni',()=>{
 assert.match(app,/data-view-project="\$\{project\.id\}"[^>]*>Guarda invito</);
 assert.match(app,/data-view-template="\$\{t\.id\}"[^>]*>Guarda invito</);
 assert.match(app,/button\[data-view-project\],button\[data-view-template\]/);
 assert.match(app,/dataset\.viewProject\|\|el\.dataset\.viewTemplate/);
});

test('la vista è solo da guardare (anteprima demo, senza caselle modificabili) e porta all’editor',()=>{
 const v=app.slice(app.indexOf('function openViewer('),app.indexOf('function openViewer(')+2200);
 assert.ok(v.length>100,'openViewer presente');
 assert.match(v,/src="\/preview\?demo=1"/);
 assert.match(v,/Modifica nell’editor/);
 assert.match(v,/data-open-project|data-new-template/);
 assert.match(v,/handleAction\(/);
 assert.match(css,/\.invite-viewer/);
});
