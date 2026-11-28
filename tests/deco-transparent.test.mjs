import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

// WebP con canale alfa: VP8X con il flag alfa, oppure VP8L con il bit alpha_is_used.
const hasAlpha=b=>{const k=b.toString('ascii',12,16);return k==='VP8X'?!!(b[20]&0x10):k==='VP8L'?!!((b[24]>>4)&1):false};
const dir=new URL('../src/web/assets/atelier/',import.meta.url);

test('nessun decoro del catalogo ha lo sfondo: tutte le immagini sono trasparenti', ()=>{
 const files=[];
 for(const set of readdirSync(new URL('florals/',dir)))for(const f of readdirSync(new URL(`florals/${set}/`,dir)))files.push(`florals/${set}/${f}`);
 for(const f of readdirSync(new URL('extra/',dir)))files.push(`extra/${f}`);
 for(const f of readdirSync(new URL('pieces/',dir)))files.push(`pieces/${f}`);
 const opaque=files.filter(f=>f.endsWith('.webp')&&!hasAlpha(readFileSync(new URL(f,dir))));
 assert.deepEqual(opaque,[]);
});
