import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateConfig,makeInvitation as createDocument} from '../src/domain/catalog.mjs';
import {guestView} from '../src/domain/invitations.mjs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const style=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const studio=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
const dash=app.slice(app.indexOf('function dashboard('),app.indexOf('function templateGallery('));

test('tasti della barra dell\'editor un po\' più grandi', ()=>{
 assert.match(studio,/\.editor-actions \.studio-top-btn\{border-color:transparent;background:transparent;font-size:17px;padding:9px 16px\}/);
 assert.match(studio,/@media\(max-width:960px\)\{\.editor-actions \.studio-top-btn\{min-width:46px;min-height:46px;justify-content:center;padding:0;font-size:22px\}/);
});

test('ogni progetto ha un menu a 3 punti accanto ad Apri editor: preferito, rinomina, elimina', ()=>{
 assert.match(dash,/<details class="card-menu"><summary aria-label="Altre azioni per il progetto">⋯<\/summary><div class="card-menu-list" role="menu">/);
 for(const a of ['data-project-fav','data-project-rename','data-project-delete'])assert.match(dash,new RegExp(`role="menuitem" ${a}="\\$\\{project\\.id\\}"`),a);
 assert.ok(dash.indexOf('data-open-project')<dash.indexOf('class="card-menu"'),'il menu viene dopo Apri editor');
 assert.match(style,/\.card-menu-list\{[^}]*position:absolute;[^}]*bottom:calc\(100% \+ 6px\)/);
});

test('i preferiti vengono per primi e la scheda mostra il titolo del progetto', ()=>{
 assert.match(dash,/\.sort\(\(a,b\)=>\(b\.document\.favorite===true\)-\(a\.document\.favorite===true\)\)/);
 assert.match(dash,/<p>\$\{h\(project\.document\.title\|\|/);
});

test('le azioni passano dalle API esistenti, con conferma prima di eliminare', ()=>{
 assert.match(app,/async function projectAction\(/);
 assert.match(app,/api\(`\/api\/projects\/\$\{id\}`,\{method:'PUT',body:\{document,revision:p\.revision\}\}\)/);
 assert.match(app,/api\(`\/api\/projects\/\$\{id\}`,\{method:'DELETE'\}\)/);
});

test('titolo e preferito sono validati e il preferito non arriva agli invitati', ()=>{
 const doc=createDocument('limoni-toscana');
 assert.ok(validateConfig({...doc,title:'Il nostro sì',favorite:true}).valid);
 assert.ok(!validateConfig({...doc,title:'x'.repeat(121)}).valid,'titolo troppo lungo');
 assert.ok(!validateConfig({...doc,title:''}).valid,'titolo vuoto');
 assert.ok(!validateConfig({...doc,favorite:'sì'}).valid,'preferito non booleano');
 assert.equal(guestView({...doc,favorite:true},null).favorite,undefined);
});

test('accanto ad Apri editor non c\'è più l\'icona RSVP, e Invitati e RSVP non sta nel menu', ()=>{
 assert.match(dash,/class="outline-button">Apri editor<\/button><button data-view-project="\$\{project\.id\}" class="outline-button">Guarda invito<\/button>\$\{project\.status==='published'\?`<button data-open-link="\/i\/\$\{h\(project\.slug\)\}" class="icon-button" title="Apri invito">↗<\/button>`:''\}<details class="card-menu">/);
 assert.doesNotMatch(dash,/data-guests-project/);
});

test('eliminare chiede conferma in una finestra nello stile del sito, con Annulla già selezionato', ()=>{
 assert.match(app,/function confirmDialog\(title,text,okLabel\)/);
 assert.match(app,/<dialog class="confirm-dialog"/);
 assert.match(app,/<button type="button" class="outline-button" value="cancel" autofocus>Annulla<\/button><button type="button" class="primary-button danger" value="ok">/);
 assert.match(app,/if\(!await confirmDialog\('Eliminare questo progetto\?'/);
 assert.doesNotMatch(app.slice(app.indexOf('async function projectAction('),app.indexOf('function templateGallery(')),/confirm\(`/,'non più la finestrella del browser');
 assert.match(style,/\.confirm-dialog\{/);
});
