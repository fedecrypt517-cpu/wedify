import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('musica solo da file (MP3 caricato o libreria): niente lettori Spotify o YouTube',()=>{
 for(const f of ['src/web/app.js','src/web/invite-runtime.js','src/web/shared.js','src/web/atelier.css','src/server/api.mjs'])
  assert.doesNotMatch(read(f),/spotify|youtube/i,f);
});
