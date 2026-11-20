import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {waxSealAsset,waxMonogramTone} from '../src/web/wax-assets.js';

const variants=['champagne','burgundy','rose','pearl','black','gold','sage','copper','ink','terracotta','silver','ivory'];

test('each catalogue wax colour resolves to its own photorealistic transparent asset',async()=>{
 const paths=new Set();
 for(const colour of variants){
  const uri=waxSealAsset(colour);
  assert.match(uri,/^\/assets\/wax\/seal-[a-z]+\.webp$/);
  await access(new URL(`../src/web${uri}`,import.meta.url));
  paths.add(uri);
 }
 assert.equal(paths.size,variants.length);
});

test('untrusted colour falls back to gold and monogram contrast adapts to dark wax',()=>{
 assert.equal(waxSealAsset('javascript:alert(1)'),waxSealAsset('champagne'));
 assert.equal(waxMonogramTone('burgundy'),'light');
 assert.equal(waxMonogramTone('black'),'light');
 assert.equal(waxMonogramTone('gold'),'dark');
});

test('the studio uses a clean envelope photo beneath its adjustable seal', async()=>{
 await access(new URL('../src/web/assets/mockup/envelope-blank.webp', import.meta.url));
});
