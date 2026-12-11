import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('navbar della home: ogni voce porta alla sua sezione, anche arrivando da un’altra pagina',async()=>{
 const app=await readFile('src/web/app.js','utf8'),css=await readFile('src/web/style.css','utf8');
 for(const id of ['collezioni','come-funziona','professionisti','faq']){assert.ok(app.includes(`href="\${hp}#${id}"`),id);assert.ok(app.includes(`id="${id}"`),id)}
 assert.match(app,/route\(\)\.then\(toHash\)/);assert.match(app,/await route\(\);toHash\(\)\|\|toTop\(\)/);
 assert.match(css,/#contatti\{scroll-margin-top/);
});
