import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),css=read('studio.css');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);return app.slice(i,app.indexOf('\n}',i))};

test('editor libero: tutte le parti dell’invito, senza percorso guidato',()=>{
 assert.match(app,/EDITOR_PARTS=\[\['collection','Collezione'\],\['details','Dati del matrimonio'\],\['envelope','Busta e sigillo'\],\['sections','Sezioni dell’invito'\],\['style','Stile generale'\],\['music','Musica'\],\['guests','Invitati e RSVP'\]\]/);
 assert.match(fn('function editorRail('),/data-step="\$\{id\}"/);
 for(const s of ['GUIDED_STEPS','editorMode','data-mode','wedify-editor-mode','Prossimo passo','rail-num'])assert.ok(!app.includes(s),s);
});

test('Pubblica resta libera nella barra in alto, con link e White Label nel suo pannello',()=>{
 assert.match(fn('function editorPage('),/class="studio-publish" data-step="publish"/);
 assert.match(fn('function stepBody('),/data-publish/);
});

test('Stile generale mostra tutte le opzioni: carta, colori, decori, paesaggio, disposizione ed effetti',()=>{
 assert.match(fn('function stepBody('),/studioStylePane\(doc,\['paper','colors','florals','landscape','layout','effects'\]\)/);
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

test('telefono e tablet: parti in una barra in alto che si nasconde scorrendo, impostazioni in un pannello laterale',()=>{
 assert.match(css,/\.editor-body\{[^}]*grid-template-columns:220px minmax\(0,1fr\) var\(--panel-w,minmax\(340px,420px\)\)/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.editor-rail\{[^}]*position:sticky;top:var\(--topbar-h\)/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.editor-rail\.rail-hidden\{transform:translateY\(-100%\)\}/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.step-panel\{position:fixed;[^}]*top:0;right:0;bottom:0/);
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.step-panel\.sheet-closed\{transform:translateX\(105%\)\}/);
 assert.match(app,/el\.dataset\.sheet!==undefined/);
 assert.match(app,/sheetClosed:true/,'il pannello laterale parte chiuso: l\'invito si vede intero');
 assert.match(app,/classList\.toggle\('rail-hidden',/);
});

test('tour a fumetti in 6 tappe, che si salta e si riapre in qualsiasi momento dalla barra in alto',async()=>{
 const tour=read('editor-tour.js');
 assert.match(tour,/export function startTour\(/);
 const steps=tour.match(/export const TOUR_STEPS=\[[\s\S]*?\n\];/)?.[0];
 assert.ok(steps,'manca TOUR_STEPS');
 assert.equal((steps.match(/\{sel:/g)||[]).length,6);
 for(const s of ['.editor-rail','.studio-live-phone','.step-panel','.studio-publish'])assert.ok(steps.includes(`'${s}'`),s);
 assert.match(tour,/Salta il tour/);
 assert.match(tour,/role="dialog"/);
 assert.match(tour,/Escape/);
 assert.match(fn('function editorPage('),/data-tour[^>]*>\?/);
 assert.match(app,/if\(el\.dataset\.tour!==undefined\)\{startTour\(\);return\}/);
 assert.match(app,/localStorage\.getItem\('wedify-tour-visto'\)/,'al primo ingresso parte da solo');
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/'\/editor-tour\.js'/,'il server deve servire il file del tour');
 assert.match(css,/\.tour-bubble\{[^}]*background:#fdf8f1/);
});

test('su telefono e tablet l’inquadratura dell’anteprima resta quella approvata',()=>{
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.studio-live-wrap \.studio-live-phone\{height:min\(62vh,620px\)\}/);
});

test('Busta e sigillo mostra subito anche carta, colori, decori, paesaggio, disposizione ed effetti; le schede restano nella parte aperta',()=>{
 assert.match(fn('function stepBody('),/step==='envelope'\)return studioStylePane\(doc,\['envelope','seal','paper','colors','florals','landscape','layout','effects'\]\)/);
 assert.match(app,/if\(el\.dataset\.styleTab\)\{[^}]*stepBody\(state\.step,/);
});

test('su telefono e tablet le schede del pannello vanno a capo: si vedono tutte senza scorrere di lato',()=>{
 assert.match(css,/@media\(max-width:1000px\)\{[^\n]*\.style-tabs\{flex-wrap:wrap;overflow:visible\}/);
});
