import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/web/'+p,import.meta.url),'utf8');

test('la sezione si chiama Link e serve solo a generare i link: le risposte stanno nell’Organizer',()=>{
 const app=read('app.js'),page=app.slice(app.indexOf('async function guestsPage'),app.indexOf('\n}',app.indexOf('async function guestsPage')));
 assert.match(app,/\['guests','Link'\]/);
 assert.match(page,/<h1>Link<\/h1>/);assert.match(page,/LINK GENERALE/);assert.match(page,/LINK PERSONALIZZATI/);
 assert.doesNotMatch(page,/responses|\/rsvp`|data-csv|Partecipazioni ricevute/);
 assert.doesNotMatch(read('organizer.js'),/Link e RSVP/);
});

test('pagina Link: QR scaricabile e Condividi per il link generale e per il nuovo link personale',async()=>{
 const app=read('app.js');
 assert.match(app,/function linkTools\(url,name\)/);
 assert.match(app,/linkTools\(url,'qr-invito'\)/);assert.match(app,/linkTools\(state\.lastLink,'qr-/);
 assert.match(app,/download="\$\{name\}\.svg"/);assert.match(app,/button\[data-share\]/);assert.match(app,/navigator\.share\(\{url:el\.dataset\.share\}\)/);
 const {renderQRCodeSvg}=await import('../src/web/shared.js');
 const personal='https://wedify-studio.vercel.app/i/maria-francesca-alessandro-38f709c47cf686adb89ef07b?guest=h7zbV8SBvSvkdoYl6BoopNV3eoTG8bKK';
 assert.match(renderQRCodeSvg(personal,'Codice QR'),/viewBox="0 0 49 49"/,'i link personali entrano nel QR (versione 6)');
});

test('modulo: "Aggiungi persona" breve per il telefono; il tour si chiude toccando fuori dal fumetto',()=>{
 assert.match(read('invite-runtime.js'),/＋ Aggiungi persona</);
 assert.match(read('editor-tour.js'),/if\(!b\)\{if\(!e\.target\.closest\('\.tour-bubble'\)\)endTour\(\);return\}/);
});
