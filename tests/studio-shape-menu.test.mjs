import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('menu Forma nella barra, solo per le immagini (09/12/2026)',()=>{
 assert.ok(app.includes(String.raw`const isImageBox=(doc,k)=>ART_KEYS.includes(k)||/^(landscapes|venues)\/|^photo$/.test(decoOf(doc,k)?.piece||'');`),'isImageBox');
 assert.match(app,/data-shape-menu/);
 assert.match(app,/image=k&&isImageBox\(doc,k\)/,'il bottone Forma dipende da isImageBox');
 assert.match(app,/\$\{image\?`<div class="tool-pop"><button data-shape-menu/,'senza immagine selezionata il bottone non c’è');
 assert.match(app,/applyTextBox\(state\.selectedBox,\{shape:el\.dataset\.tbShape\},true\)/);
 assert.match(app,/k==='location-art'&&\(doc\.venue\?\.images\|\|\[\]\)\.length>=2/,'Collage solo con 2+ foto del luogo');
 assert.match(app,/button\[data-shape-menu\],button\[data-tb-shape\]/,'clic gestiti');
 assert.doesNotMatch(app,/listSelect\('Location','design\.layout\.location'/,'la forma globale sparisce dal pannello');
});
