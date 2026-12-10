import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Termini d’uso: pagina pubblica /termini, linkata dal piè di pagina, con i divieti di copia ed estrazione',async()=>{
 const app=await readFile('src/web/app.js','utf8')+await readFile('src/web/public-texts.js','utf8'),api=await readFile('src/server/api.mjs','utf8');
 assert.match(app,/terms:'\/termini'/);assert.match(api,/'\/termini'/);
 assert.match(app,/href="\/termini"[^>]*>Termini d’uso</);
 for(const k of ['diritto d’autore','estrazione','reverse engineering','intelligenza artificiale','filigrana','file audio caricati'])assert.ok(app.includes(k),k);
});
