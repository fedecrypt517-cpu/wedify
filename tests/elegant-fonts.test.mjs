import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEXT_FONTS,FONT_LABELS,boxStyle,textBoxErrors} from '../src/web/text-boxes.js';

const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const NEW={greatvibes:'Great Vibes',pinyon:'Pinyon Script',parisienne:'Parisienne',allura:'Allura',italianno:'Italianno',alexbrush:'Alex Brush',cinzel:'Cinzel',playfair:'Playfair Display',bodoni:'Bodoni Moda',marcellus:'Marcellus'};

test('caratteri eleganti e di lusso inclusi nell\'app e scelti per ogni testo', ()=>{
 for(const [k,fam] of Object.entries(NEW)){
  assert.ok(FONT_LABELS[k],k);assert.match(TEXT_FONTS[k],new RegExp(`'${fam}'`));
  assert.match(boxStyle({font:k}),new RegExp(`font-family:'${fam}'`));
  assert.deepEqual(textBoxErrors({'hero-names':{font:k}}),[]);
  const faces=[...css.matchAll(new RegExp(String.raw`@font-face\{font-family:'${fam}';[^}]*url\((/assets/fonts/[a-z-]+\.woff2)\)`,'g'))];
  assert.ok(faces.length,`@font-face di ${fam}`);
  for(const [,url] of faces)assert.equal(readFileSync(new URL('../src/web'+url,import.meta.url)).subarray(0,4).toString(),'wOF2',url);
 }
});

test('il server distribuisce i caratteri della cartella fonts', ()=>{
 const api=readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8');
 assert.ok(api.includes(String.raw`/^\/assets\/fonts\/[a-z-]+\.woff2$/.test(pathname)`));
});
