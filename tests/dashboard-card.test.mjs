import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('la scheda del progetto mostra nome del template, titolo e pulsanti sotto la miniatura',()=>{
 assert.match(read('app.js'),/selectedTemplate\(project\.document\.templateId\)\?\.name\|\|'Invito su misura'/);
 assert.match(read('style.css'),/\.project-cover\{height:255px;overflow:hidden\}/);
 assert.match(read('studio.css'),/\.project-cover \.at-thumb\{[^}]*height:100%/);
});
