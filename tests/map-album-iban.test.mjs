import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {CUSTOM_SECTIONS} from '../src/web/text-boxes.js';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const doc=()=>makeInvitation('limoni-toscana');
const IBAN='IT60X0542811101000000123456';
const withGifts=g=>{const d=doc();d.gifts=g;if(!d.sections.includes('gifts'))d.sections.splice(d.sections.indexOf('rsvp'),0,'gifts');return d};

test('Mappa: collegamento ai Dati del matrimonio per cambiare indirizzo (04/12/2026)',()=>{
 assert.equal(app.match(/s==='hero'\|\|s==='location'\|\|s==='map'\?/g)?.length,2);
});
test('la mappa interattiva si carica da sola con l’indirizzo',()=>{
 const d=doc();d.venue.address='Piazza Duomo 1, Milano';
 const html=renderAtelier(d,{});
 assert.match(html,/<iframe title="Mappa: Piazza Duomo 1, Milano" loading="lazy"[^>]*src="https:\/\/www\.google\.com\/maps\?q=Piazza%20Duomo%201%2C%20Milano&amp;output=embed"/);
 assert.doesNotMatch(html,/data-action="load-map"/);
});
test('album: QR di esempio solo nell’anteprima quando manca il link',()=>{
 const d=doc();d.albumUrl='';
 const pre=renderAtelier(d,{preview:true}),pub=renderAtelier(d,{});
 assert.match(pre,/class="qr demo rise"[\s\S]*QR di esempio/);
 assert.doesNotMatch(pub,/class="qr/);assert.match(pub,/prossimamente/);
 d.albumUrl='https://photos.app.goo.gl/abc';assert.doesNotMatch(renderAtelier(d,{preview:true}),/QR di esempio/);
});
test('IBAN: dati validati sul server',()=>{
 assert.ok(validateConfig(withGifts({holder:'Sofia e Leonardo',iban:IBAN,bank:'Banca X',note:'Grazie!'})).valid);
 assert.ok(validateConfig(withGifts({holder:'',iban:'',bank:'',note:''})).valid,'vuoto ammesso');
 for(const g of [{holder:'a',iban:'IT60<script>'},{holder:'x'.repeat(81),iban:''},{holder:'',iban:'I'.repeat(43)},{holder:'',iban:'',note:'x'.repeat(301)},'IT60',{holder:1,iban:''}])
  assert.ok(!validateConfig(withGifts(g)).valid,JSON.stringify(g).slice(0,40));
 assert.ok(CUSTOM_SECTIONS.some(([s])=>s==='gifts'));
});
test('IBAN: sezione nell’invito con IBAN leggibile e tasto copia; nascosta se manca o non è valido',()=>{
 const html=renderAtelier(withGifts({holder:'Sofia & Leonardo',iban:IBAN.toLowerCase(),bank:'',note:''}),{});
 assert.match(html,/data-section="gifts"/);assert.match(html,/IT60 X054 2811 1010 0000 0123 456/);
 assert.match(html,/Sofia &amp; Leonardo/);assert.match(html,/data-action="copy-iban" data-iban="IT60X0542811101000000123456"/);
 assert.doesNotMatch(renderAtelier(withGifts({holder:'A',iban:'IT00X0542811101000000123456'}),{}),/data-section="gifts"/,'controllo IBAN fallito: niente sezione');
 assert.doesNotMatch(renderAtelier(withGifts({holder:'A',iban:''}),{}),/data-section="gifts"/);
 assert.match(renderAtelier(withGifts({holder:'A',iban:''}),{preview:true}),/data-section="gifts"[\s\S]*IBAN/,'in anteprima resta visibile per compilarla');
});
test('IBAN: modulo nei Dati del matrimonio e nella sezione, avviso di visibilità',()=>{
 assert.match(app,/case 'gifts':\{[^\n]*return `<h3>Regalo/);
 for(const f of ['gifts.holder','gifts.iban','gifts.bank','gifts.note'])assert.ok(app.includes(`'${f}'`),f);
 assert.match(app,/SEC_FORM=\{[^}]*gifts:'gifts'/);
 assert.match(app,/\['gifts','Regalo · IBAN'\]/);
 assert.match(app,/visibili a chiunque abbia il link/);
 assert.match(app,/path==='gifts\.iban'[^;]*secs\.includes\('gifts'\)/,'compilando l’IBAN la sezione entra nell’invito');
 assert.match(app,/secs\.splice\([^;]*'gifts'\);[^}]*editorRail\(state\.current\.document\)/,'e compare subito nel menu');
});
