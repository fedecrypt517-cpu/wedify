import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation} from '../src/domain/catalog.mjs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');

test('Sezioni dell’invito: tutte in elenco, aperta solo quella scelta',()=>{
 assert.match(app,/<button type="button" class="sec-head" data-goto-sec="\$\{s\}" aria-expanded="\$\{open\}">/);
 assert.match(css,/\.sec-card:not\(\.is-active\)>:not\(\.sec-head\)\{display:none\}/);
 assert.doesNotMatch(app,/cards\.find\(x=>x\.getBoundingClientRect\(\)\.bottom>top\)/,'scorrere il pannello non cambia sezione');
});

test('niente doppioni: nomi e luogo restano in Dati del matrimonio, tappe solo quelle esistenti',()=>{
 assert.match(app,/const SEC_FORM=\{schedule:'schedule',photoAlbum:'album',gifts:'gifts',dressCode:'dress',rsvp:'rsvp'\}/);
 assert.match(app,/data-step="details">Nomi, data e luogo si cambiano in Dati del matrimonio/);
 assert.match(app,/filter\(id=>!\/\^step-\/\.test\(id\)\|\|id===k\)/);
 assert.doesNotMatch(app,/replace\(\/\^\(Apertura\|Busta chiusa\|/,'«Busta chiusa · frase» non diventa un secondo «frase»');
 assert.match(app,/,previewText\(id\)\]\}/,'accanto al nome, il testo vero');
});

test('Programma: 4 tappe di default, compatte, apribili una per una, con il loro aspetto',()=>{
 assert.equal(makeInvitation('limoni-toscana').schedule.length,4);
 assert.match(app,/<details class="event-edit-card" data-group="ev\$\{i\}"/);
 assert.match(app,/＋ Aggiungi tappa/);assert.match(app,/state\.openGroups\['ev'\+\(sch\.length-1\)\]=true/);
 assert.match(app,/s==='schedule'\?listSelect\('Disegno del programma','design\.layout\.timeline'/);
});

test('un tocco su un testo dell’anteprima apre subito il suo editor nel pannello',()=>{
 const inv=readFileSync(new URL('../src/web/invite.js',import.meta.url),'utf8');
 assert.match(inv,/const was=key;key=t\.dataset\.tb;place\(\);if\(key!==was\)post\(key,\{\},o\)/);
});

test('nelle Sezioni il testo toccato si evidenzia nella sua scheda e si modifica nella scheda Proprietà',()=>{
 assert.match(app,/if\(sel&&step!=='sections'\)return/);
 assert.match(app,/const open=sel\?ids\.includes\(k\):state\.viewSection===s/);
 assert.match(app,/is-selected/);assert.match(app,/sel\|\|sectionProps\(doc/);
});

test('righe di Testi e decori: nome in grassetto, contenuto a parte, Nascondi o Elimina con conferma',()=>{
 assert.match(app,/<button class="sec-item" data-tb-select="\$\{id\}"><strong>\$\{h\(name\)\}<\/strong>/);
 assert.match(app,/<span class="sec-text">/);
 assert.match(app,/class="sec-act"/);
 assert.match(app,/data-confirm="Eliminare questo testo\?"/);
 assert.match(app,/data-confirm="Eliminare questo decoro\?"/);
 assert.match(app,/if\(el\.dataset\.confirm&&!await confirmDialog\(el\.dataset\.confirm/);
 assert.match(css,/\.sec-item strong\{[^}]*font-weight:600/);
});
