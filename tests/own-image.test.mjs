import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {decorationErrors,PHOTO_LIMIT} from '../src/web/text-boxes.js';

const ph=(src,i=1)=>({id:`custom-ph${i}x`,piece:'photo',src,mirror:false,section:'countdown'});
test('foto propria: solo media dell\'utente, al massimo 12', ()=>{
 assert.equal(PHOTO_LIMIT,12);
 assert.deepEqual(decorationErrors([ph('/media/0123456789abcdef0123456789abcdef0123.webp')]),[]);
 assert.deepEqual(decorationErrors([ph('/media/0b6f2a52-1c1e-4c1a-9a9a-0123456789ab/0123456789abcdef0123456789abcdef0123.jpg')]),[]);
 for(const bad of ['https://x.y/a.jpg','/assets/home-photo.webp','/media/a.mp3','/media/../x.webp',undefined])assert.notDeepEqual(decorationErrors([ph(bad)]),[],String(bad));
 assert.notDeepEqual(decorationErrors(Array.from({length:13},(_,i)=>ph('/media/0123456789abcdef0123456789abcdef0123.webp',i+10))),[]);
});
test('foto propria disegnata nella sua sezione come immagine libera', ()=>{
 const d=makeInvitation('rosa-avorio');d.design.decorations=[ph('/media/0123456789abcdef0123456789abcdef0123.webp')];
 assert.equal(validateConfig(d).valid,true);
 assert.match(renderAtelier(d),/<div class="deco-free deco-img shape-[a-z]+ rise"[^>]*data-tb="custom-ph1x"><div><div class="sway"><img src="\/media\/0123456789abcdef0123456789abcdef0123\.webp"/);
});
