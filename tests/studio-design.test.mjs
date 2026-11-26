import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const app=readFileSync(resolve(root,'src/web/app.js'),'utf8');
const css=readFileSync(resolve(root,'src/web/studio.css'),'utf8');

test("al centro dello studio c'è sempre l'invito reale, niente scene del mockup",()=>{
  for(const x of ['studio-collections','studio-preview-stage','studio-live-phone','invite-preview','Riproduci dalla busta'])assert.ok(app.includes(x),x);
  for(const x of ['studio-filmstrip','STUDIO_SCENES','studio-phone--closed','studioPhoneContent(','studio-live-preview-head'])assert.ok(!app.includes(x),x);
  assert.match(css,/\.studio-layout/);
});

test('studio inspector exposes envelope, paper, embossing, wax and section settings',()=>{
 for(const x of ['studio-envelope-options','studio-paper-options','studio-emboss-options','studio-wax-options','studio-section-options'])assert.match(app,new RegExp(x));
});

test('galleria e collezioni mostrano le miniature composte dai file veri',()=>{
 assert.match(app,/import \{atelierThumb\} from '\.\/atelier-thumb\.js'/);
 assert.match(app,/function templateGallery\(\)[\s\S]*?atelierThumb\(/);
 assert.match(app,/function studioCollections\([^)]*\)[\s\S]*?atelierThumb\(/);
 for(const x of ['miniEnvelope(','collection-botanical.webp',"'amalfi-botanico','editorial-film'"])assert.ok(!app.includes(x),x);
});
