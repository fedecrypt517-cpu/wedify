import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('su Vercel ogni richiesta passa dalla funzione: i sorgenti caricati (src, config, deploy) non sono serviti come file statici',()=>{
 const v=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 assert.equal(v.rewrites,undefined,'le rewrites lasciano servire prima i file statici');
 assert.deepEqual(v.routes,[{src:'/(.*)',dest:'/api/index'}]);
 assert.ok(!JSON.stringify(v.routes).includes('filesystem'));
});
