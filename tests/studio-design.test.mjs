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

test('il pannello mostra solo le scelte reali, con bollini e riepilogo del livello',()=>{
 for(const x of ['tier-summary','data-replace-included','tier-badge','design.art.envelope','design.art.paper','design.art.florals','design.art.landscape','design.wax','design.theme','design.monogram',
  'design.effects.falling','design.effects.amount','design.effects.travelerArt','Sostituisci con alternative incluse'])assert.ok(app.includes(x),x);
 assert.match(app,/function studioStylePane\([^)]*\)[\s\S]*?atelierThumb\(/);
 for(const x of ['studio-emboss-options','studio-envelope-options','data-enable-atelier',"['arch','Arco'","selectControl('Forma busta'","case 'seal'","'Animazione apertura'","'Materiali e patte'"])assert.ok(!app.includes(x),x);
});

test('cambiare stile non azzera busta, carta e decori scelti',()=>{
 assert.match(app,/path==='design\.theme'\)\{[^}]*d\.palette=def\.palette;d\.wax=def\.wax\}/);
});

test('galleria e collezioni mostrano le miniature composte dai file veri',()=>{
 assert.match(app,/import \{atelierThumb\} from '\.\/atelier-thumb\.js'/);
 assert.match(app,/function templateGallery\(\)[\s\S]*?atelierThumb\(/);
 assert.match(app,/function studioCollections\([^)]*\)[\s\S]*?atelierThumb\(/);
 for(const x of ['miniEnvelope(','collection-botanical.webp',"'amalfi-botanico','editorial-film'"])assert.ok(!app.includes(x),x);
});

test('"Busta e apertura" nella barra laterale apre la scheda Stile con le buste vere',()=>{
 assert.match(app,/el\.dataset\.panel==='envelope'\)\{state\.inspectorMode='style';state\.studioDetail=null;/);
});
