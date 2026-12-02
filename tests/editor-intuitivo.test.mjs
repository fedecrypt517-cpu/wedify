import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),css=read('studio.css');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);return app.slice(i,app.indexOf('\n}',i))};

test('percorso guidato in 4 passi, Personalizza raggruppa busta, sezioni, stile e musica',()=>{
 assert.match(app,/GUIDED_STEPS=\[\['collection','Collezione'\],\['details','Dati del matrimonio'\],\['custom','Personalizza'\],\['guests','Invitati e RSVP'\]\]/);
 assert.match(app,/CUSTOM_PARTS=\[\['envelope','Busta e sigillo'\],\['sections','Sezioni dell’invito'\],\['style','Stile generale'\],\['music','Musica'\]\]/);
 assert.match(fn('function editorRail('),/data-step="\$\{id\}"/);
});

test('la pubblicazione non fa parte del percorso: Pubblica resta libera nella barra in alto',()=>{
 assert.ok(!/GUIDED_STEPS=[^\n]*publish/.test(app));
 assert.match(fn('function editorPage('),/class="studio-publish" data-step="publish"/);
 assert.match(fn('function stepBody('),/con calma/);
 assert.match(fn('function stepBody('),/data-publish/);
});

test('modalità Guidata o Atelier, ricordata nel browser',()=>{
 assert.match(app,/localStorage\.getItem\('wedify-editor-mode'\)/);
 assert.match(app,/localStorage\.setItem\('wedify-editor-mode',/);
 assert.match(fn('function editorPage('),/data-mode="guided"[\s\S]*data-mode="atelier"/);
});

test('Stile generale: in Guidata carta, colori e decori; in Atelier anche paesaggio, disposizione ed effetti',()=>{
 assert.match(app,/STYLE_ONLY=\{guided:\['paper','colors','florals'\],atelier:\['paper','colors','florals','landscape','layout','effects'\]\}/);
 assert.match(app,/function studioStylePane\(doc,only\)/);
});

test('proprietà contestuali: con un elemento selezionato il pannello mostra solo quello, con ritorno alla parte',()=>{
 const b=fn('function stepBody(');
 assert.match(b,/boxEditor\(doc\)/);
 assert.match(b,/data-deselect/);
 assert.match(app,/el\.dataset\.deselect!==undefined/);
 assert.match(fn('function applyTextBox('),/body\.innerHTML=stepBody\(state\.step,state\.current\.document\)/);
});

test('Sezioni dell’invito si apre nelle sottosezioni, che seguono lo scorrimento',()=>{
 assert.match(fn('function editorRail('),/data-goto-sec="\$\{s\}"/);
 assert.match(app,/el\.dataset\.gotoSec/);
 assert.match(fn('function stepBody('),/sectionCards\(doc\)/);
});

test('telefono e tablet: parti in una barra in basso, proprietà in un pannello che sale dal basso',()=>{
 assert.match(css,/\.editor-body\{[^}]*grid-template-columns:220px minmax\(0,1fr\) minmax\(340px,420px\)/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.editor-rail\{[^}]*position:fixed[^}]*bottom:0/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.step-panel\{[^}]*position:fixed/);
 assert.match(app,/el\.dataset\.sheet!==undefined/);
});
