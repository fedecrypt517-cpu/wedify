import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);return app.slice(i,app.indexOf('\n}',i))};

test('la prova senza account vive su /prova e salva solo nel browser',()=>{
 assert.match(app,/demo:'\/prova'/);
 assert.match(app,/wedify_guest_draft/);
 assert.match(fn('async function saveCurrent('),/if\(state\.guest\)\{localStorage\.setItem\(GUEST_KEY/);
 assert.match(app,/\/api\/demo-document\?template=/);
});

test('pubblicare, condividere, caricare file o creare progetti chiede l\'iscrizione',()=>{
 const h=fn('async function handleAction(');
 for(const k of ['publish','guestsProject','newTemplate','openProject'])assert.match(h,new RegExp(String.raw`if\(el\.dataset\.${k}[^\n]*guestGate\(`),k);
 assert.match(fn('async function uploadFile('),/guestGate\(/);
});

test('dopo l\'accesso la bozza passa nell\'account e si toglie dal browser solo a salvataggio riuscito',()=>{
 const f=fn('async function importGuestDraft(');
 const post=f.indexOf("'/api/projects',{method:'POST'"),put=f.indexOf("method:'PUT'"),del=f.indexOf('localStorage.removeItem(GUEST_KEY)',put);
 assert.ok(post>0&&put>post&&del>put,'POST, poi PUT, poi rimozione');
 assert.match(app,/data-nav="\/prova"/);   // invito alla prova dalla pagina di accesso
});
