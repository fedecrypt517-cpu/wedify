import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),inv=read('invite.js'),css=read('atelier.css');

test('tasto "Rivedi apertura" nella barra dell\'editor',()=>{
 assert.match(app,/<button class="studio-top-btn pb-icon" data-replay title="Rivedi l’apertura della busta" aria-label="Rivedi apertura">\$\{ico\('replay'\)\}<\/button>/);
});

test('l\'anteprima parte in modalità tablet',()=>{
 assert.match(app,/deviceMode:'tablet'/);
});

test('spostare un testo: pressione prolungata su telefono/tablet, doppio clic su computer',()=>{
 assert.match(inv,/const HOLD_MS=450/);
 assert.match(inv,/const dbl=lastDown\.k===key&&e\.timeStamp-lastDown\.t<400/);
 assert.ok(inv.indexOf("if(e.pointerType!=='mouse')")<inv.indexOf('const dbl='),'il doppio clic vale solo col mouse: dito e penna escono prima');
 assert.match(inv,/setTimeout\(\(\)=>\{hold=null;select\(t,\{open:false\}\);arm\(/);
 assert.match(inv,/addEventListener\('touchmove',e=>\{if\(drag\?\.mode==='move'\)e\.preventDefault\(\)\},\{passive:false\}\)/);
 assert.match(css,/\.tb-editing \.atelier \[data-tb\]\{cursor:pointer;touch-action:manipulation;[^}]*-webkit-touch-callout:none;user-select:none/);
 assert.match(css,/\.tb-editing \.atelier \[data-tb\]\.tb-armed\{cursor:move/);
});
