// Velocità di caricamento senza cambiare nulla di ciò che si vede: codice scaricato in parallelo,
// catalogo chiesto una volta sola, file già in cache confermati con 304 invece di riscaricati.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

const web=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const imports=f=>[...web(f).matchAll(/^import(?:[^'"]*from)?\s*'\.\/([a-z0-9-]+\.js)'/gm)].map(m=>m[1]);

test('index.html precarica tutti i moduli importati da app.js (niente cascata di richieste)',()=>{
 const seen=new Set(),todo=['app.js'];while(todo.length){const f=todo.pop();for(const m of imports(f))if(!seen.has(m)){seen.add(m);todo.push(m)}}
 const html=web('index.html');
 for(const m of seen)assert.match(html,new RegExp(`<link rel="modulepreload" href="/${m.replace('.','\.')}"/>`),m);
});

test('il catalogo della home riusa la richiesta già partita',()=>{
 const app=web('app.js');
 assert.match(app,/state\.catalogP=api\('\/api\/catalog'\)/);
 assert.match(app,/const p=state\.catalogP\|\|api\('\/api\/catalog'\);state\.catalogP=null;[^\n]*\n[^\n]*api\('\/api\/me'\)[^\n]*\n const catalog=await p;/);
});

test('file statici: ETag e 304 se il browser ha già la stessa versione',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-etag-'));
 const server=await createServer({dataPath:join(dir,'s.json'),root:process.cwd(),demo:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const a=await fetch(base+'/app.js');assert.equal(a.status,200);const tag=a.headers.get('etag');assert.match(tag||'',/^"[A-Za-z0-9_-]{16,}"$/);await a.text();
  const b=await fetch(base+'/app.js',{headers:{'if-none-match':tag}});assert.equal(b.status,304);assert.equal((await b.text()).length,0);
  const c=await fetch(base+'/app.js',{headers:{'if-none-match':'"altro"'}});assert.equal(c.status,200);await c.text();
 }finally{await new Promise(r=>server.close(r));await rm(dir,{force:true,recursive:true})}
});

test('home dei visitatori: immagini e font della parte alta partono con l’HTML; le altre pagine non scaricano le immagini della home',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-pre-'));
 const server=await createServer({dataPath:join(dir,'s.json'),root:process.cwd(),demo:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const page=async(path,headers={})=>(await fetch(base+path,{headers})).text();
 const img='<link rel="preload" as="image" href="/assets/home-photo.webp" fetchpriority="high"/>';
 const font='<link rel="preload" as="font" href="/assets/cormorant.woff2" type="font/woff2" crossorigin/>';
 try{
  for(const p of ['/home','/']){const t=await page(p);assert.ok(t.includes(img),p);assert.ok(t.includes(font),p);assert.ok(t.indexOf(img)<t.indexOf('</head>'),p)}
  const prova=await page('/prova');assert.ok(prova.includes(font));assert.ok(!prova.includes('home-photo'));
  const signed=await page('/',{cookie:'wedify_rt=x'});assert.ok(!signed.includes('home-photo'),'chi ha l’accesso vede lo studio, non la home');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{force:true,recursive:true})}
});
