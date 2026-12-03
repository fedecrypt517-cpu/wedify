import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),css=read('studio.css'),tour=read('editor-tour.js');
const fn=name=>{const i=app.indexOf(`function ${name}(`);return i<0?'':app.slice(i,app.indexOf('\n}',i)+2)};

test('menu sinistro a gruppi: Progetto, Invito (una voce per sezione), Personalizzazione, Condivisione → Link', ()=>{
 assert.match(app,/const EDITOR_GROUPS=\[\['PROGETTO',\['collection','details','envelope'\]\],\['INVITO','sections'\],\['PERSONALIZZAZIONE',\['style','music'\]\],\['CONDIVISIONE',\['link'\]\]\]/);
 assert.match(app,/\['details','Dati matrimonio'\]/);
 assert.doesNotMatch(app,/Invitati e RSVP/);
 const rail=fn('editorRail');
 assert.match(rail,/data-goto-sec="\$\{s\}"/);
 assert.match(rail,/data-guests-project/);
 assert.match(rail,/class="rail-flor"/);
});
test('le impostazioni RSVP stanno nella sezione RSVP dell\'invito', ()=>{
 assert.match(app,/const SEC_FORM=\{schedule:'schedule',photoAlbum:'album',rsvp:'rsvp'\}/);
 assert.match(app,/rsvp:'sections'/,'il vecchio passo guests porta alle sezioni');
});
test('barra del progetto: miniatura vera, nomi con matita, salvataggio, annulla/rifai, Anteprima, Condividi, Pubblica', ()=>{
 const bar=fn('projectBar');
 for(const s of ['atelierThumb(','data-step="details"','id="save-status"','data-undo','data-redo','data-open-full','data-guests-project','data-step="publish"'])assert.ok(bar.includes(s),s);
 assert.match(app,/if\(el\.dataset\.openFull!==undefined\)\{[^\n]*requestFullscreen/);
 assert.match(app,/'Salvato ora'/);
});
test('barra strumenti: testo, immagine, decoro, allineamento, elimina, altro; disattivati senza selezione', ()=>{
 const tb=fn('editorToolbar');
 for(const s of ['data-tb-add','data-upload="photo-deco"','data-open-decos','data-align-menu','data-more'])assert.ok(tb.includes(s),s);
 assert.match(tb,/off=k\?'':' disabled'/);
 assert.match(app,/else if\(target==='photo-deco'\)addDeco\('photo',false,state\.viewSection\|\|'hero',null,uploaded\.url\)/);
 assert.match(fn('uploadFile'),/guestGate\(/);
});
test('zoom dell\'anteprima: menu, meno, più, adatta, manina; cambiare schermo torna ad Adatta', ()=>{
 const z=fn('zoomBar');
 for(const s of ['data-zoom="out"','data-zoom="in"','data-zoom="fit"','data-pan','data-zoom-select'])assert.ok(z.includes(s),s);
 assert.match(app,/if\(el\.dataset\.device\)\{state\.deviceMode=el\.dataset\.device;state\.zoom=100;/);
 assert.match(css,/\.studio-preview-stage\[data-zoom\] \.studio-live-wrap\{[^}]*zoom:var\(--zoom\)/);
});
test('il tour indica i nuovi elementi', ()=>{
 assert.match(tour,/sel:'\.editor-toolbar'/);
 assert.match(tour,/sel:'\[data-step="publish"\]'/);
});
