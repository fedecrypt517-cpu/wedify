import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {watermark,fingerprint} from '../scripts/watermark.mjs';
import {protect} from '../scripts/protect.mjs';

const chunks=b=>{const out=[];for(let o=12;o<b.length;){const t=b.toString('latin1',o,o+4),n=b.readUInt32LE(o+4);out.push([t,b.subarray(o+8,o+8+n)]);o+=8+n+(n%2)}return out};
test('filigrana WebP: diritti e impronta nei metadati, immagine identica, formato valido',async()=>{
 for(const rel of ['src/web/assets/wax/seal-black.webp','src/web/assets/atelier/envelopes/folder-closed.webp','src/web/assets/home-photo.webp','src/web/assets/atelier/avorio-bordeaux/dusk-lake.webp']){
  const src=await readFile(rel),out=watermark(rel,src),c=chunks(out),orig=chunks(src);
  assert.equal(out.readUInt32LE(4),out.length-8,'dimensione RIFF');
  assert.equal(c[0][0],'VP8X');assert.ok(c[0][1][0]&0x04,'segnale XMP');
  const x=c.find(([t])=>t==='XMP ')[1].toString();assert.match(x,/© Wedify/);assert.ok(x.includes(fingerprint(rel)));
  const img=t=>t==='VP8 '||t==='VP8L'||t==='ALPH';
  assert.deepEqual(c.filter(([t])=>img(t)).map(([t,d])=>[t,d.length]),orig.filter(([t])=>img(t)).map(([t,d])=>[t,d.length]),'dati immagine invariati');
  assert.deepEqual(watermark(rel,out),out,'una sola filigrana');
 }
});
test('filigrana PNG e passaggio nel deploy; le musiche non si toccano',async()=>{
 const {readdir}=await import('node:fs/promises');
 const f=(await readdir('src/web/assets',{recursive:true})).find(n=>n.endsWith('.png'));
 const rel='src/web/assets/'+f.split(String.fromCharCode(92)).join('/'),src=await readFile(rel),out=await protect(rel,src);
 assert.ok(out.includes(fingerprint(rel)));assert.equal(out.toString('latin1',out.length-8,out.length-4),'IEND');
 const mp3='src/web/assets/music/green-fields.mp3',m=await readFile(mp3);assert.deepEqual(await protect(mp3,m),m);
});
