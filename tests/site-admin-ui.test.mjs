import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server/api.mjs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');

test('la pagina /admin si apre (HTML dello studio)', async()=>{
 const server=await createServer({demo:true,root:process.cwd(),dataPath:join(mkdtempSync(join(tmpdir(),'velora-ui-')),'db.json')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{const r=await fetch(`http://127.0.0.1:${server.address().port}/admin`);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/text\/html/);await r.text()}finally{server.close()}
});

test('la voce "Gestione sito" compare solo agli amministratori', ()=>{
 assert.match(app,/admin:'\/admin'/);
 assert.match(app,/state\.me\?\.isAdmin\?\[\['admin','Gestione sito'\]\]:\[\]/);
 assert.match(app,/page==='admin'\)await adminPage\(\)/);
});

test('Gestione sito: Bestseller, video e comandi di ogni template', ()=>{
 for(const k of ['bestseller','homeVideo'])assert.match(app,new RegExp(`data-admin-setting="${k}"`));
 for(const a of ['data-admin-toggle="hidden"','data-admin-toggle="featured"','data-admin-move="up"','data-admin-move="down"','data-admin-edit=','data-admin-duplicate='])assert.ok(app.includes(a),a);
 assert.match(app,/t\.origin==='db'\?`<button[^`]*data-admin-delete=/);
 assert.match(app,/t\.modified\?`<button[^`]*data-admin-restore=/);
});

test('editor: Salva come template e Aggiorna template solo per gli amministratori', ()=>{
 assert.match(app,/state\.me\?\.isAdmin\?adminSaveBlock\(doc\):''/);
 assert.match(app,/data-admin-save/);
 assert.match(app,/doc\.adminTemplateId\?`<button[^`]*data-admin-update=/);
});

test('comandi admin comodi col dito', ()=>{
 assert.match(css,/\.admin-btn\{[^}]*min-height:44px/);
 assert.match(css,/@media\(max-width:690px\)\{[^}]*\.admin-card\{[^}]*grid-template-columns:1fr/);
});

test('"Salva come template nuovo" funziona anche se il suo attributo è vuoto', ()=>{
 assert.match(app,/const save='adminSave' in b\.dataset/);
 assert.doesNotMatch(app,/if\(b\.dataset\.adminSave\|\|b\.dataset\.adminUpdate\)/);
});

test('Aggiorna template usa l\'elenco completo (anche nascosti) e invia solo i campi cambiati', ()=>{
 assert.match(app,/function adminSaveBlock\(doc\)\{const all=state\.adminSite\?\.templates\|\|state\.templates/);
 assert.match(app,/page==='editor'[\s\S]{0,400}state\.me\?\.isAdmin[\s\S]{0,80}state\.adminSite=await api\('\/api\/admin\/site'\)/);
 assert.match(app,/\.\.\.\(description!==\(cur\?\.description\|\|''\)&&\{description\}\),\.\.\.\(collection!==cur\?\.collection&&\{collection\}\)/);
});
