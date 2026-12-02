import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CATALOG,TEMPLATES,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {createServer} from '../src/server/api.mjs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('musiche di base senza diritti da pagare: titolo, autore, fonte e file presenti e leggeri', ()=>{
 assert.equal(CATALOG.music.length,9);
 assert.ok(['romantic-music','piano-background','violin-waltz','piano-strings-waltz','morning-waltz'].every(id=>CATALOG.music.some(m=>m.id===id)),'brani di pianoforte e violino');
 for(const m of CATALOG.music){
  assert.match(m.src,/^\/assets\/music\/[a-z0-9-]+\.mp3$/,m.id);
  assert.ok(m.label&&m.author,m.id);
  assert.match(m.source,/^https:\/\/pixabay\.com\/music\//,m.id);
  const f=new URL('../src/web'+m.src,import.meta.url);
  assert.ok(existsSync(f),m.src);assert.ok(statSync(f).size<4_500_000,'peso adatto al telefono: '+m.src);
  assert.equal(readFileSync(f).subarray(0,3).toString('latin1').length,3);
 }
});

test('ogni template parte con una musica di base valida', ()=>{
 for(const t of TEMPLATES){const d=makeInvitation(t.id);assert.ok(CATALOG.music.some(m=>m.src===d.music.src),t.id);assert.equal(validateConfig(d).valid,true,t.id)}
});

test('le musiche di base si servono a pezzi (Range), come chiede Safari', async ()=>{
 const server=await createServer({demo:false,root:process.cwd(),dataPath:join(mkdtempSync(join(tmpdir(),'wedify-mus-')),'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{const r=await fetch(`http://127.0.0.1:${server.address().port}${CATALOG.music[0].src}`,{headers:{range:'bytes=0-9'}});
  assert.equal(r.status,206);assert.equal(r.headers.get('content-type'),'audio/mpeg');assert.equal((await r.arrayBuffer()).byteLength,10);
 }finally{server.close()}
});

test('nell\'editor si sceglie una musica di base e chi carica un brano vede l\'avviso sui diritti', ()=>{
 assert.match(app,/data-music-pick="\$\{x\.id\}"/);
 assert.match(app,/updateDocField\('music\.src',m\.src\)/);
 assert.match(app,/Carica solo brani di cui hai i diritti/);
});
