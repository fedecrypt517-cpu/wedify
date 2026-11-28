import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('menu laterale aperto su telefono: la pagina sotto non scorre, il menu non cambia altezza scorrendo',()=>{
 const css=read('style.css');
 assert.match(css,/body\.menu-open\{[^}]*overflow:hidden/);
 assert.match(css,/\.sidebar\{[^}]*overscroll-behavior:contain/);
});

test('catalogo dei decori: colonne e pulsanti non possono superare il riquadro',()=>{
 const css=read('studio.css');
 assert.match(css,/\.deco-grid\{[^}]*minmax\(min\(\d+px,100%\),1fr\)/);
 assert.match(css,/\.deco-item,\.deco-btn\{min-width:0\}/);
 assert.match(css,/\.deco-add select\{[^}]*max-width:100%/);
});

test('i riquadri dell\'editor non si allargano oltre lo schermo con nomi lunghi (elenco dei decori aggiunti)',()=>{
 const css=read('studio.css');
 assert.match(css,/\.share-card\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/\.tb-moved \.simple-button\{[^}]*white-space:normal/);
});

test('barra in alto da ospite: su schermi molto stretti i bottoni si riducono per non sbordare',()=>{
 assert.match(read('style.css'),/@media\(max-width:400px\)\{[^@]*\.layout\.guest \.top-actions \.primary-button\{[^}]*padding:0 \d+px/);
});

test('nessuna larghezza minima fissa sulla pagina: si adatta a qualunque schermo',()=>{
 assert.doesNotMatch(read('style.css'),/body\{[^}]*min-width:\d+px/);
});

test('schermi minuscoli (sotto 360 px): la barra in alto si compatta invece di sbordare',()=>{
 assert.match(read('style.css'),/@media\(max-width:360px\)\{[^@]*\.home-btn\{[^}]*width:3\dpx/);
});
