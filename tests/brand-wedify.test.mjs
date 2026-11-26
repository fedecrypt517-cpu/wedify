import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('il marchio visibile è Wedify in studio e invito',()=>{
 for(const f of ['index.html','invite.html','app.js','invite.js','atelier.js','studio.css']){
  assert.doesNotMatch(read(f),/VÉLORA|Vélora/,f);
 }
 assert.match(read('index.html'),/<title>Wedify/);
 assert.match(read('atelier.js'),/REALIZZATO CON WEDIFY/);
});
