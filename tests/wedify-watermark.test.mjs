import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {readFileSync} from 'node:fs';
import {createServer} from '../src/server/api.mjs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const start=async path=>{const s=await createServer({dataPath:path,demo:true,root:process.cwd()});await new Promise(r=>s.listen(0,'127.0.0.1',r));return [s,`http://127.0.0.1:${s.address().port}`]};
const stop=s=>new Promise(r=>s.close(r));

test('filigrana Wedify: scritta sull\'invito solo se attivata, valore controllato',()=>{
 const d=makeInvitation('rosa-avorio');
 assert.doesNotMatch(renderAtelier(d),/wedify-watermark/);
 d.branding.watermark=true;
 assert.match(renderAtelier(d),/<div class="wedify-watermark" aria-hidden="true"><\/div>/);
 assert.equal(validateConfig(d).valid,true);
 d.branding.watermark='si';assert.equal(validateConfig(d).valid,false);
 assert.match(readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8'),/\.atelier \.wedify-watermark\{position:fixed;inset:0;z-index:290;pointer-events:none/);
 assert.match(readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8'),/state\.me\?\.isAdmin\?checkbox\('Filigrana Wedify','branding\.watermark'/);
});

test('filigrana Wedify: la pubblica solo un amministratore',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-wm-')),path=join(dir,'db.json');
 const H=actor=>({'content-type':'application/json','x-demo-actor':actor});
 let [s,base]=await start(path);
 try{
  const mk=async actor=>{const p=await (await fetch(base+'/api/projects',{method:'POST',headers:H(actor),body:JSON.stringify({templateId:'amalfi-botanico'})})).json();
   const doc=structuredClone(p.document);doc.branding={...doc.branding,watermark:true};
   const u=await fetch(base+`/api/projects/${p.id}`,{method:'PUT',headers:H(actor),body:JSON.stringify({document:doc,revision:p.revision})});assert.equal(u.status,200);return p.id};
  const adminId=await mk('studio-demo'),userId=await mk('couple-demo');
  await stop(s);
  const db=JSON.parse(await readFile(path,'utf8'));db.entitlements['couple-demo']={kind:'pro',plan:'luxury',active:true,whiteLabel:true};await writeFile(path,JSON.stringify(db));
  [s,base]=await start(path);
  const pub=await fetch(base+`/api/projects/${adminId}/publish`,{method:'POST',headers:H('studio-demo')});assert.equal(pub.status,200,await pub.clone().text());
  assert.equal((await pub.json()).published.document.branding.watermark,true);
  const other=await fetch(base+`/api/projects/${userId}/publish`,{method:'POST',headers:H('couple-demo')});assert.equal(other.status,403);
 }finally{await stop(s);await rm(dir,{recursive:true,force:true})}
});
