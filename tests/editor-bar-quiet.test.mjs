import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const studio=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');

test('barra dell\'editor: Indietro, Avanti, Tour e Rivedi apertura senza contorno; Pubblica resta l\'unico pieno', ()=>{
 assert.match(studio,/\.editor-actions \.studio-top-btn\{border-color:transparent;background:transparent;/);
 assert.match(studio,/\.editor-actions \.studio-top-btn:hover:not\(:disabled\)\{background:#f3ebdd;border-color:transparent\}/);
});

test('su telefono e tablet i tasti a sola icona sono da 46px e hanno un nome per i lettori vocali', ()=>{
 assert.match(studio,/@media\(max-width:960px\)\{\.editor-actions \.studio-top-btn\{min-width:46px;min-height:46px;/);
 for(const [attr,name] of [['data-undo','Annulla'],['data-redo','Rifai']])
  assert.match(app,new RegExp(`<button class="studio-top-btn pb-icon" ${attr} aria-label="${name}"`),name);
 assert.match(app,/<button class="studio-top-btn pb-icon" data-replay title="Rivedi l’apertura della busta" aria-label="Rivedi apertura">/);
});
