import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('pagina prezzi pubblica: /prezzi nel menu e nel piè di pagina, con i prezzi del listino',()=>{
 assert.match(app,/prices:'\/prezzi'/);
 assert.match(app,/function pricesPage\(\)/);
 assert.match(app,/href="\/prezzi">Prezzi<\/a>/);
});

test('server: /prezzi indicizzabile con meta propri; 404 in HTML per le pagine; sitemap e robots',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-seo-'));
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const r=await fetch(base+'/prezzi');assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),null);
  assert.match(await r.text(),/<title>Prezzi degli inviti di matrimonio digitali · Wedify<\/title>/);
  const nf=await fetch(base+'/pagina-che-non-esiste');assert.equal(nf.status,404);assert.match(nf.headers.get('content-type'),/text\/html/);
  assert.match(await nf.text(),/Questa pagina non esiste[^]*href="\/"/);
  assert.match((await fetch(base+'/api/nulla')).headers.get('content-type'),/json/,'le API restano JSON');
  const sm=await fetch(base+'/sitemap.xml');assert.equal(sm.status,200);
  const xml=await sm.text();for(const p of ['/','/prezzi','/termini','/privacy'])assert.ok(xml.includes(`${base}${p}</loc>`),p);
  assert.doesNotMatch(xml,/\/i\/|\/prova|\/crea/);
  assert.match(await (await fetch(base+'/robots.txt')).text(),/Sitemap: http:\/\/127\.0\.0\.1:\d+\/sitemap\.xml/);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});

test('pagine pubbliche già scritte nell’HTML (senza JavaScript) e immagine di anteprima 1200×630',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-ssr-'));
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(dir,'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
 const body=async p=>{const t=await (await fetch(base+p)).text();return t.slice(t.indexOf('<div id="app">'),t.indexOf('<script'))};
 try{
  {const p=await body('/prezzi');assert.match(p,/199 €/);assert.match(p,/<a class="primary-button" href="\/crea">Create il vostro invito<\/a>/)}
  assert.match(await body('/termini'),/<h1>Termini d’uso<\/h1>[^]*Chi gestisce Wedify/);
  assert.match(await body('/privacy'),/<h2 id="cookie">Cookie<\/h2>/);
  const home=await body('/home');assert.match(home,/lettera vera/);assert.match(home,/Gli ospiti devono scaricare un’app\?/);assert.match(home,/href="\/prezzi"/);
  assert.doesNotMatch(await body('/crea'),/lettera vera/,'solo le pagine pubbliche');
  // Al ricaricamento chi ha JavaScript non deve vedere per un istante questa versione semplice: sta solo in <noscript>, il caricamento resta.
  for(const p of ['/','/home','/prezzi','/termini','/privacy']){const b=await body(p);assert.match(b,/^<div id="app"><div class="app-loading">[^<]*<\/div><noscript><style>\.app-loading\{display:none\}<\/style><main class="ssr-page">/,p);assert.match(b,/<\/main><\/noscript><\/div>/,p)}
  const page=await (await fetch(base+'/prezzi')).text();
  assert.match(page,/<meta property="og:image" content="http:\/\/127\.0\.0\.1:\d+\/og-wedify\.jpg"\/><meta property="og:image:width" content="1200"\/><meta property="og:image:height" content="630"\/>/);
  assert.match(page,/<meta name="twitter:card" content="summary_large_image"\/>/);
  const img=await fetch(base+'/og-wedify.jpg',{headers:{'sec-fetch-site':'none','sec-fetch-dest':'image'}});
  assert.equal(img.status,200,'i siti che creano le anteprime non hanno il cookie del sito');assert.equal(img.headers.get('content-type'),'image/jpeg');
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
});
