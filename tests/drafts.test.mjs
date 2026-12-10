import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';
import {DRAFTS,TEMPLATES} from '../src/domain/catalog.mjs';

// Bozze (richiesta utente 09/12/2026): i template in lavorazione si vedono solo in progettazione, non sul sito pubblico.
const run=async(opts,fn)=>{const dir=await mkdtemp(join(tmpdir(),'wedify-drafts-'));const server=await createServer({dataPath:join(dir,'db.json'),demo:true,root:process.cwd(),...opts});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await fn(`http://127.0.0.1:${server.address().port}`)}finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}};

test('Fiaba e Océan sono bozze',()=>{assert.deepEqual([...DRAFTS].sort(),['castello-lago','ocean','suite-salvia']);for(const id of DRAFTS)assert.ok(TEMPLATES.some(t=>t.id===id))});

test('pubblico (predefinito): bozze assenti dal catalogo e non apribili per indirizzo',()=>run({},async base=>{
 const ids=(await (await fetch(base+'/api/catalog')).json()).templates.map(t=>t.id);
 for(const id of DRAFTS)assert.ok(!ids.includes(id),id);assert.equal(ids.length,TEMPLATES.length-DRAFTS.size);
 for(const id of DRAFTS)assert.notEqual((await (await fetch(base+'/api/demo-document?template='+id)).json()).document.templateId,id);
}));

test('progettazione: bozze visibili e apribili',()=>run({drafts:true},async base=>{
 const ids=(await (await fetch(base+'/api/catalog')).json()).templates.map(t=>t.id);
 for(const id of DRAFTS)assert.ok(ids.includes(id),id);
 assert.equal((await (await fetch(base+'/api/demo-document?template=ocean')).json()).document.templateId,'ocean');
}));

test('Vercel: bozze solo nelle anteprime, mai in produzione; in locale sempre',()=>{
 assert.match(readFileSync('api/index.mjs','utf8'),/drafts:process\.env\.VERCEL_ENV==='preview'/);
 assert.match(readFileSync('src/server/index.mjs','utf8'),/drafts:true/);
});

// Flusso di progettazione (richiesta utente 09/12/2026): crea → modifica → approva → pubblico.
const admin=async(opts,fn)=>run(opts,async base=>{
 const call=async(who,method,path,body)=>{const r=await fetch(base+path,{method,headers:{'x-demo-actor':who,...(body!==undefined?{'content-type':'application/json'}:{})},body:body!==undefined?JSON.stringify(body):undefined});let j=null;try{j=await r.json()}catch{}return {status:r.status,body:j}};
 const ids=async()=>(await call('couple-demo','GET','/api/catalog')).body.templates.map(t=>t.id);
 await fn({call,ids});
});

test('template nuovo creato dall\'admin: nasce bozza, si approva, torna in bozza',()=>admin({},async({call,ids})=>{
 const p=(await call('studio-demo','POST','/api/projects',{templateId:'salvia-oro'})).body;
 const id=(await call('studio-demo','POST','/api/admin/templates',{name:'Prova bozza',description:'',collection:"Buste d'autore",projectId:p.id})).body.id;
 assert.ok(!(await ids()).includes(id),'il pubblico non vede la bozza');
 const site=(await call('studio-demo','GET','/api/admin/site')).body;
 assert.equal(site.templates.find(t=>t.id===id).draft,true,'l\'admin la vede come bozza');
 assert.equal(site.templates.find(t=>t.id==='ocean').draft,true);assert.equal(site.templates.find(t=>t.id==='rosa-avorio').draft,false);
 assert.equal((await call('studio-demo','POST',`/api/admin/templates/${id}/edit`,{})).status,201,'l\'admin la modifica anche dal sito pubblico');
 assert.equal((await call('couple-demo','POST',`/api/admin/templates/${id}/approve`,{})).status,403);
 assert.equal((await call('studio-demo','POST',`/api/admin/templates/${id}/approve`,{})).status,200);
 assert.ok((await ids()).includes(id),'approvata: pubblica');
 assert.equal((await call('studio-demo','POST',`/api/admin/templates/${id}/draft`,{})).status,200);
 assert.ok(!(await ids()).includes(id),'rimessa in bozza: sparisce dal pubblico');
}));

test('bozza di codice (Océan) approvata dall\'admin: pubblica senza nuovo deploy',()=>admin({},async({call,ids})=>{
 assert.ok(!(await ids()).includes('ocean'));
 assert.equal((await call('studio-demo','POST','/api/admin/templates/ocean/approve',{})).status,200);
 assert.ok((await ids()).includes('ocean'));
 assert.equal((await call('couple-demo','GET','/api/demo-document?template=ocean')).body.document.templateId,'ocean');
 assert.equal((await call('studio-demo','POST','/api/admin/templates/ocean/draft',{})).status,200);
 assert.ok(!(await ids()).includes('ocean'));
 assert.equal((await call('studio-demo','POST','/api/admin/templates/nessuno/approve',{})).status,404);
}));

test('bozza non scelta come Bestseller o video della home',()=>admin({},async({call})=>{
 assert.equal((await call('studio-demo','PUT','/api/admin/settings',{bestseller:'ocean'})).status,400);
 assert.equal((await call('studio-demo','PUT','/api/admin/settings',{drafts:[]})).status,200,'chiavi di bozza non modificabili da qui: ignorate');
 assert.ok(!(await call('couple-demo','GET','/api/catalog')).body.templates.some(t=>t.id==='ocean'));
}));

test('database: le chiavi drafts e approved sono ammesse in site_settings',()=>{
 const sql=readFileSync('supabase/migrations/20261209000001_site_drafts.sql','utf8');
 assert.match(sql,/'drafts'/);assert.match(sql,/'approved'/);
});

test('Gestione sito: bozza segnalata, pulsanti Approva e Rimetti in bozza',()=>{
 const app=readFileSync('src/web/app.js','utf8');
 assert.match(app,/t\.draft\?'[^']*is-draft/);
 assert.match(app,/data-admin-approve="\$\{escapeAttr\(t\.id\)\}">Approva e pubblica<\/button>/);
 assert.match(app,/data-admin-redraft="\$\{escapeAttr\(t\.id\)\}">Rimetti in bozza<\/button>/);
 assert.match(app,/\[data-admin-approve\],\[data-admin-redraft\]/,'click gestito');
 assert.ok(app.includes("?'approve':'draft'}"));
 assert.match(app,/confirm\('Questo template è già pubblico/,'aggiornare un template pubblico chiede conferma');
});

test('progettazione riconoscibile a colpo d’occhio: contrassegno sulle pagine dello studio, mai sul pubblico né dentro l’invito',async()=>{
 await run({drafts:true},async base=>{
  assert.match(await (await fetch(base+'/')).text(),/<html lang="it"[^>]* data-env="progettazione"/);
  assert.doesNotMatch(await (await fetch(base+'/preview?demo=1')).text(),/data-env=/,'l’invito nell’anteprima resta pulito');
 });
 await run({},async base=>assert.doesNotMatch(await (await fetch(base+'/')).text(),/data-env=/));
 const css=readFileSync('src/web/studio.css','utf8');
 assert.match(css,/html\[data-env=progettazione\] body::after\{[^}]*content:"PROGETTAZIONE[^}]*pointer-events:none/);
});
