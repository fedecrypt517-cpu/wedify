import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const inv=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');

test('su PC il passo Testi diventa una scheda per sezione, con testi, decori e opzioni di quella sezione',()=>{
 assert.match(app,/const pcSections=\(\)=>matchMedia\('\(min-width:1200px\)'\)\.matches/);
 assert.match(app,/function sectionCards\(doc\)/);
 assert.match(app,/data-sec-card="\$\{s\}"/);
 assert.match(app,/step==='texts'&&pcSections\(\)/);
 assert.match(app,/data-tb-add data-sec="\$\{s\}"/,'si aggiunge un testo direttamente nella sezione');
 assert.match(app,/el\.dataset\.sec\|\|document\.getElementById\('tb-add-section'\)/);
});

test('scorrimento sincronizzato in entrambe le direzioni, senza rimbalzi',()=>{
 assert.match(app,/type:'VELORA_SCROLL_TO'/);
 assert.match(app,/function syncCardToSection\(/);
 assert.match(inv,/e\.data\?\.type!=='VELORA_SCROLL_TO'\)return;const s=root\.querySelector/);
 assert.match(css,/\.sec-card\.is-active/);
});
