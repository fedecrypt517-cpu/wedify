import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseMusicLink,validMusicEmbed,musicEmbedSrc} from '../src/web/shared.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';

test('link Spotify e YouTube riconosciuti; tutto il resto rifiutato',()=>{
 const id22='4uLU6hMCjMI75M1A2tKUQC';
 assert.deepEqual(parseMusicLink(`https://open.spotify.com/track/${id22}?si=abc`),{provider:'spotify',kind:'track',id:id22});
 assert.deepEqual(parseMusicLink(`https://open.spotify.com/intl-it/playlist/${id22}`),{provider:'spotify',kind:'playlist',id:id22});
 for(const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3','https://youtu.be/dQw4w9WgXcQ','https://m.youtube.com/watch?v=dQw4w9WgXcQ','https://music.youtube.com/watch?v=dQw4w9WgXcQ','https://www.youtube.com/shorts/dQw4w9WgXcQ'])
  assert.deepEqual(parseMusicLink(u),{provider:'youtube',id:'dQw4w9WgXcQ'},u);
 for(const u of ['https://evil.example/track/x','javascript:alert(1)','https://open.spotify.com/artist/'+id22,'https://youtube.com/watch?v=short','',null])assert.equal(parseMusicLink(u),null,String(u));
 assert.ok(!validMusicEmbed({provider:'youtube',id:'dQw4w9WgXcQ',x:1}));assert.ok(!validMusicEmbed({provider:'spotify',kind:'artist',id:id22}));
 assert.match(musicEmbedSrc({provider:'youtube',id:'dQw4w9WgXcQ'},12),/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?.*enablejsapi=1.*loop=1&playlist=dQw4w9WgXcQ&start=12$/);
 assert.equal(musicEmbedSrc({provider:'spotify',kind:'track',id:id22}),`https://open.spotify.com/embed/track/${id22}`);
});

test('il documento accetta solo un brano esterno valido',()=>{
 const doc=makeInvitation('limoni-toscana');
 doc.music.embed={provider:'youtube',id:'dQw4w9WgXcQ'};assert.deepEqual(validateConfig(doc).errors.filter(e=>/Spotify|YouTube/.test(e)),[]);
 doc.music.embed=null;assert.deepEqual(validateConfig(doc).errors.filter(e=>/Spotify|YouTube/.test(e)),[]);
 doc.music.embed={provider:'youtube',id:'"><script>'};assert.ok(validateConfig(doc).errors.some(e=>/Spotify|YouTube/.test(e)));
});

test('invito: lettore ufficiale visibile al tocco del sigillo; editor con campo per il link; CSP solo per i due lettori',async()=>{
 const rt=await readFile('src/web/invite-runtime.js','utf8'),app=await readFile('src/web/app.js','utf8'),api=await readFile('src/server/api.mjs','utf8'),css=await readFile('src/web/atelier.css','utf8');
 assert.match(rt,/allow="autoplay; encrypted-media"/);assert.match(rt,/referrerpolicy="strict-origin-when-cross-origin"/);
 assert.ok(rt.includes("send('play')"));assert.match(rt,/playVideo/);
 assert.match(app,/data-music-embed/);assert.match(app,/updateDocField\('music\.embed',null\)/);
 assert.match(api,/frame-src https:\/\/www\.google\.com https:\/\/www\.youtube-nocookie\.com https:\/\/open\.spotify\.com;/);
 assert.match(css,/\.music-embed\.youtube iframe\{[^}]*width:200px;height:200px/,'YouTube richiede un lettore di almeno 200×200');
});
