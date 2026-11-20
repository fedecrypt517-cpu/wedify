import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const app=readFileSync(resolve(root,'src/web/app.js'),'utf8');
const css=readFileSync(resolve(root,'src/web/studio.css'),'utf8');

test('studio editor presents carousel, three invitation stages and scene filmstrip',()=>{
  for(const x of ['studio-collections','studio-preview-stage','studio-phone--closed','studio-phone--open','studio-phone--invite','studio-filmstrip'])assert.match(app,new RegExp(x));
  assert.match(css,/\.studio-layout/);
});

test('studio inspector exposes envelope, paper, embossing, wax and section settings',()=>{
 for(const x of ['studio-envelope-options','studio-paper-options','studio-emboss-options','studio-wax-options','studio-section-options'])assert.match(app,new RegExp(x));
});

test('editor uses original mockup artwork as reusable previews',()=>{
 for(const x of ['envelope-closed.webp','envelope-open.webp','floral-corner.webp','collection-botanical.webp']){
   assert.ok(existsSync(resolve(root,'src/web/assets/mockup',x)),`Missing ${x}`);
 }
});
