import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('l\'anteprima della prova senza account porta la filigrana Wedify',()=>{
 assert.match(read('app.js'),/postMessage\(\{type:'WEDIFY_PREVIEW',document:state\.current\?\.document,watermark:!!state\.guest[,}]/);
 const inv=read('invite.js');
 assert.match(inv,/e\.data\.watermark/);
 assert.match(inv,/preview-watermark/);
 assert.match(read('invite.css'),/\.preview-watermark\{[^}]*pointer-events:none/);
 assert.match(read('invite.css'),/Wedify · Anteprima/);
});
