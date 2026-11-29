import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const inv=read('invite.js'),app=read('app.js'),css=read('atelier.css');

test('tenendo premuto un decoro compare un cestino rosso circolare che lo elimina',()=>{
 assert.match(inv,/trash\.className='tb-trash'/);
 assert.match(inv,/const isDeco=t=>t\.matches\('\.corner,\.vborder,\.divider,\.deco-free,\.wc'\)/);
 assert.match(inv,/if\(isDeco\(t\)\)trashKey=key/);
 assert.match(inv,/type:'VELORA_DECO_DELETE',key:/);
 assert.match(css,/\.tb-trash\{[^}]*border-radius:50%[^}]*background:#c0392b/);
 assert.match(app,/e\.data\?\.type==='VELORA_DECO_DELETE'\)deleteDeco\(e\.data\.key\)/);
 assert.match(app,/function deleteDeco\(key\)\{/);
});
