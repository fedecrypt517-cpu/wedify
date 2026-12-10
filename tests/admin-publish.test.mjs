import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
const start=async path=>{const s=await createServer({dataPath:path,demo:true,root:process.cwd()});await new Promise(r=>s.listen(0,'127.0.0.1',r));return [s,`http://127.0.0.1:${s.address().port}`]};
const stop=s=>new Promise(r=>s.close(r));

test('l\'amministratore pubblica senza piano, con opzioni Luxury e White Label; gli altri no',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'wedify-admin-')),path=join(dir,'db.json');
 const H=actor=>({'content-type':'application/json','x-demo-actor':actor});
 let [s,base]=await start(path);
 try{
  const mk=async actor=>{const p=await (await fetch(base+'/api/projects',{method:'POST',headers:H(actor),body:JSON.stringify({templateId:'amalfi-botanico'})})).json();
   const doc=structuredClone(p.document);doc.design.art={...doc.design.art,paper:'navy'};doc.branding={...doc.branding,whiteLabel:true};
   const u=await fetch(base+`/api/projects/${p.id}`,{method:'PUT',headers:H(actor),body:JSON.stringify({document:doc,revision:p.revision})});assert.equal(u.status,200);return p.id};
  const adminId=await mk('studio-demo'),userId=await mk('couple-demo');
  await stop(s);
  // L'amministratore senza alcun piano attivo.
  const db=JSON.parse(await readFile(path,'utf8'));db.entitlements['studio-demo']={kind:'private',plan:'none',active:false,whiteLabel:false};await writeFile(path,JSON.stringify(db));
  [s,base]=await start(path);
  const pub=await fetch(base+`/api/projects/${adminId}/publish`,{method:'POST',headers:H('studio-demo')});assert.equal(pub.status,200,await pub.clone().text());
  const live=await pub.json();assert.equal(live.status,'published');assert.equal(live.expiresAt,null);
  const page=await fetch(base+`/i/${live.slug}`);assert.equal(page.status,200);assert.doesNotMatch(await page.text(),/\bprova\b/i);
  const other=await fetch(base+`/api/projects/${userId}/publish`,{method:'POST',headers:H('couple-demo')});assert.equal(other.status,402);
 }finally{await stop(s);await rm(dir,{recursive:true,force:true})}
});

test('niente limite di progetti per gli amministratori, nel server e nel database',async()=>{
 const {readFileSync}=await import('node:fs');
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/if\(demo\|\|await S\(a\)\.isAdmin\?\.\(a\.id\)\)return;/);
 const sql=readFileSync(new URL('../supabase/migrations/20261202000007_admin_no_quota.sql',import.meta.url),'utf8');
 assert.match(sql,/p\.id = new\.owner_id and p\.is_admin\) then\s+return new;/);
 assert.match(sql,/revoke execute on function public\.enforce_project_quota\(\) from public, anon, authenticated/);
});
