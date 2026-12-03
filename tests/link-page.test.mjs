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
