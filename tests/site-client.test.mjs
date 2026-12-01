import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('il video della home apre il template scelto dall\'amministratore', ()=>{
 assert.match(app,/demo-document\?template=\$\{encodeURIComponent\(state\.homeVideo\|\|'rosa-avorio'\)\}/);
 assert.doesNotMatch(app,/demo-document\?template=rosa-avorio'/);
});

test('ogni caricamento del catalogo salva il template del video', ()=>{
 assert.equal((app.match(/api\('\/api\/catalog'\)/g)||[]).length,(app.match(/state\.homeVideo=catalog\.homeVideo/g)||[]).length);
 assert.ok((app.match(/state\.homeVideo=catalog\.homeVideo/g)||[]).length>=3);
});

test('i template salvati dall\'amministratore portano il loro design completo', ()=>{
 assert.match(app,/function templatePreview\(t\)\{if\(t\.design\)return structuredClone\(\{\.\.\.t\.design,customTexts:undefined\}\)/);
 assert.match(app,/function templateDecos\(t,boxes=\{\}\)\{[^\n]*if\(t\.design\)/);
});
