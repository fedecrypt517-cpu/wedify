import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/web/'+p,import.meta.url),'utf8');

test('ogni cambio di pagina o scheda riparte dall’alto, in tutto il sito ed editor compreso',()=>{
 const app=read('app.js'),org=read('organizer.js');
 assert.match(app,/history\.scrollRestoration='manual'/);
 assert.match(app,/const toTop=\(\)=>\{scrollTo\(\{top:0,left:0,behavior:'instant'\}\);document\.querySelectorAll\('\.step-panel,\.inspector-scroll'\)/);
 assert.match(app,/const navigate=async\(path\)=>\{history\.pushState\(\{\},'',path\);await route\(\);toHash\(\)\|\|toTop\(\)\}/);
 assert.match(app,/addEventListener\('popstate',async\(\)=>\{await route\(\);toHash\(\)\|\|toTop\(\)\}\)/);
 assert.match(app,/if\(el\.dataset\.step\)\{[^\n]*editorPage\(\);toTop\(\);return\}/);
 assert.match(app,/if\(el\.dataset\.styleTab\)\{[^\n]*toTop\(\);return\}/);
 assert.match(org,/if\(ds\.orgTab\)\{[^\n]*render\(\);scrollTo\(\{top:0,left:0,behavior:'instant'\}\)\}/);
 assert.match(org,/else if\(ds\.orgView\)\{[^\n]*render\(\);scrollTo\(\{top:0,left:0,behavior:'instant'\}\)\}/);
});
