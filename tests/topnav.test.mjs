import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),css=read('style.css');

test('barra principale dello studio come il mockup: voci, progetti a tendina, Gestione sito solo admin', ()=>{
 assert.match(app,/const NAV_ITEMS=\[\['studio','I miei progetti'\],\['templates','Collezioni'\],\['editor','Editor inviti'\],\['guests','Link'\],\['organizer','Organizer'\],\['plans','Piani e licenze'\],\['settings','Impostazioni'\]\]/);
 assert.match(app,/state\.me\?\.isAdmin\?\[\['admin','Gestione sito'\]\]/);
 assert.match(app,/<button class="nav-link nav-home" data-nav="\/home">/,'Home porta alla home');
 assert.match(app,/<details class="nav-drop"><summary class="nav-link/,'I miei progetti a tendina');
 assert.match(app,/data-open-project="\$\{x\.id\}"/);
});
test('menu dell\'avatar: piano, guida dell\'editor, demo Sposi/Professionisti ed Esci', ()=>{
 const m=app.match(/const avatarMenu=[^\n]*/)?.[0]||'';
 for(const s of ['class="avatar-menu"','data-nav="/plans"','data-tour','data-actor="couple-demo"','data-logout'])assert.ok(m.includes(s),s);
});
test('stile della barra principale (solo studio, la home resta com\'è)', ()=>{
 assert.match(css,/\.layout:not\(\.guest\) \.topbar\{[^}]*height:var\(--topbar-h\)[^}]*background:#f9f5ee/);
 assert.match(css,/\.layout:not\(\.guest\) \.topnav \.nav-link\.active::after\{[^}]*background:#4f5e43/);
 assert.match(css,/\.drop-menu\{/);
});
