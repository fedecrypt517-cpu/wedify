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

test('nessun riferimento al vecchio nome Velora nel codice (solo il nome del progetto di hosting resta)',async()=>{
 const {execSync}=await import('node:child_process');
 const files=execSync('git ls-files src api deploy config supabase package.json package-lock.json',{encoding:'utf8'}).split('\n').filter(f=>/\.(m?js|css|html|json|sql)$/.test(f));
 const bad=files.filter(f=>/v[eé]lora/i.test(readFileSync(new URL('../'+f,import.meta.url),'utf8')));
 assert.deepEqual(bad,[]);
});
