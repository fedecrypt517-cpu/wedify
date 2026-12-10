import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boxStyle,textBoxErrors,customTextErrors,CUSTOM_SECTIONS,newCustomId} from '../src/web/text-boxes.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('larghezza della casella e testo nascosto',()=>{
 assert.ok(boxStyle({w:60}).includes('width:60cqw;margin-inline:calc(50% - 30cqw)'));
 assert.ok(boxStyle({w:500}).includes('width:150cqw'));
 assert.ok(!boxStyle({scale:.8}).includes('scale:'),'la dimensione cambia il carattere, non la casella');
 assert.ok(boxStyle({hidden:true}).includes('display:none'));
 assert.ok(!boxStyle({hidden:'yes'}).includes('display'));
 assert.deepEqual(textBoxErrors({'hero-names':{w:50,hidden:true}}),[]);
 assert.ok(textBoxErrors({'hero-names':{w:5}}).length);
 assert.ok(textBoxErrors({'hero-names':{hidden:1}}).length);
});

test('testi aggiunti: id, parte dell\'invito e lunghezza controllati',()=>{
 const id=newCustomId();assert.match(id,/^custom-[a-z0-9]{8}$/);
 assert.deepEqual(CUSTOM_SECTIONS.map(([s])=>s),['hero','countdown','location','map','schedule','dressCode','photoAlbum','gifts','rsvp','thankYou']);
 assert.deepEqual(customTextErrors(undefined),[]);
 assert.deepEqual(customTextErrors([{id,section:'hero',text:'Ciao'}]),[]);
 for(const bad of [{},[{id:'x',section:'hero',text:''}],[{id,section:'evil',text:''}],[{id,section:'hero',text:'x'.repeat(301)}],[{id,section:'hero',text:'a'},{id,section:'hero',text:'b'}],Array.from({length:21},()=>({id:newCustomId(),section:'hero',text:''}))])
  assert.ok(customTextErrors(bad).length,JSON.stringify(bad).slice(0,60));
 assert.deepEqual(textBoxErrors({[id]:{dx:3}}),[]);
 const d=makeInvitation('limoni-toscana');d.design.customTexts=[{id,section:'evil',text:''}];
 assert.ok(validateConfig(d).errors.includes('Testi aggiunti non validi'));
});

test('l\'invito mostra i testi aggiunti nella loro parte, con l\'HTML neutralizzato, e nasconde quelli tolti',()=>{
 const d=makeInvitation('limoni-toscana');const id='custom-abcd1234';
 d.design.customTexts=[{id,section:'hero',text:'<b>Benvenuti</b>'}];d.design.textBoxes={'hero-lead':{hidden:true},[id]:{dx:4}};
 const html=renderAtelier(d,{});
 const hero=html.slice(html.indexOf('data-section="hero"'),html.indexOf('data-section="countdown"'));
 assert.match(hero,/<p class="custom-text" data-tb="custom-abcd1234" style="--dx:4">&lt;b&gt;Benvenuti&lt;\/b&gt;<\/p>/);
 assert.match(html,/data-tb="hero-lead" style="display:none"/);
});

test('nell\'anteprima maniglie su angoli (dimensione) e lati (larghezza)',()=>{
 const inv=read('invite.js');
 for(const p of ['nw','ne','sw','se','w','e'])assert.ok(inv.includes(`'${p}'`),p);
 assert.match(inv,/mode:'scale'/);assert.match(inv,/mode:'width'/);
 assert.match(inv,/setProperty\('--fs'/);assert.ok(!inv.includes('t.style.scale'));
 const css=read('atelier.css');
 assert.match(css,/@property --fs0\{syntax:'\*';inherits:false\}/);
 assert.match(css,/\.atelier \[data-tb\]\{font-size:calc\(var\(--fs0,1em\)\*var\(--fs,1\)\)\}\s*$/);
 for(const sel of ['.atelier h1{','.atelier h2{','.atelier .k{','.atelier .lead{','.atelier .date{','.atelier .place,.atelier .address{','.atelier .sign{'])assert.match(css.slice(css.indexOf('\n'+sel)+1).split('}')[0],/--fs0:/,sel);
 assert.match(read('atelier.css'),/\.tb-handle\{/);
});

test('pannello compatto: carattere e colore affiancati, colore piccolo, aggiungi/nascondi/elimina',()=>{
 const app=read('app.js'),css=read('studio.css');
 assert.match(app,/class="tb-row2"/);
 assert.match(css,/\.tb-panel input\[type=color\]\{[^}]*width:44px/);
 assert.match(app,/data-tb-add/);assert.match(app,/data-tb-hide=/);assert.match(app,/data-tb-delete=/);
 assert.match(app,/design\.customTexts\.\$\{ci\}\.text/);
 assert.match(app,/button\[data-tb-add\],button\[data-tb-hide\],button\[data-tb-delete\]/);
});

test('il trascinamento si chiude anche se il rilascio avviene fuori dall\'anteprima',()=>{
 const inv=read('invite.js');
 assert.match(inv,/const move=e=>\{if\(!drag\)return;if\(!e\.buttons\)\{end\(\);return\}/);
 assert.match(inv,/addEventListener\('mouseout',e=>\{if\(!e\.relatedTarget\)end\(\)\}\)/);
});
