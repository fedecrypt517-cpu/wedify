import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blankInvitation,validateConfig} from '../src/domain/catalog.mjs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const api=readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);return app.slice(i,app.indexOf('\n}',i))};

test('la base "da zero" è valida e sobria: niente paesaggi né effetti',()=>{
 const d=blankInvitation();
 assert.deepEqual(validateConfig(d).errors,[]);
 assert.equal(d.design.art.paper,'ivory');
 assert.deepEqual(d.design.layout,{hero:'none',countdown:'none',location:'none',frame:'none'});
 assert.equal(d.design.effects.falling,'none');assert.equal(d.design.effects.traveler,false);
 assert.match(api,/if\(u\.searchParams\.get\('start'\)==='zero'\)return send\(res,200,\{document:blankInvitation\(\)\}\)/);
});

test('la home invita a creare l\'invito e /crea offre da zero o da template',()=>{
 assert.match(fn('async function homePage('),/data-nav="\/crea">Create il vostro invito/);
 assert.match(app,/create:'\/crea'/);
 assert.match(fn('async function route('),/currentPage\(\)==='create'\)return await createPage\(\)/);
 const c=fn('async function createPage(');
 assert.match(c,/'\/prova\?start=zero'/);
 assert.match(c,/'\/crea\?da=template'/);
 assert.match(app.slice(app.indexOf("function createTemplates("),app.indexOf("async function createPage(")),/data-nav="\/prova\?template=\$\{t\.id\}"/);
 assert.match(api,/'\/prova','\/accedi','\/crea'(,'\/admin')?(,'\/home')?(,'\/termini')?(,'\/privacy')?(,'\/prezzi')?\]\.includes\(pathname\)/);
});

test('da zero l\'editor mostra i componenti senza il selettore dei template',()=>{
 assert.match(fn('async function guestEditor('),/state\.fromScratch=query\(\)\.get\('start'\)==='zero'/);
 assert.match(fn('async function guestEditor('),/demo-document\?start=zero/);
 assert.match(fn('function stepBody('),/if\(step==='collection'\)return \(state\.fromScratch\?[^\n]*:templatePicker\(doc\)\)/);
});
