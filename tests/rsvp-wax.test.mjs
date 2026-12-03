import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
const rsvpSeal=html=>html.match(/<button class="rsvp-seal"[^>]*>.*?<img src="([^"]+)"/)[1];
const envSeal=html=>html.match(/<img class="whole" src="([^"]+)"/)[1];

test('sigillo RSVP: segue la ceralacca della busta finché non se ne sceglie una propria',()=>{
 const doc=makeInvitation('limoni-toscana');doc.design.wax='burgundy';
 assert.equal(rsvpSeal(renderAtelier(doc,{})),'/assets/wax/seal-burgundy.webp');
 doc.design.rsvpWax='gold';const html=renderAtelier(doc,{});
 assert.equal(rsvpSeal(html),'/assets/wax/seal-gold.webp');assert.equal(envSeal(html),'/assets/wax/seal-burgundy.webp','la busta non cambia');
 assert.match(html,/class="rsvp-seal"[^>]*style="--mono:#4a3a2a"/,'scritta scura su ceralacca chiara');
});

test('sigillo RSVP: solo ceralacche del catalogo; i progetti senza scelta restano validi',()=>{
 const doc=makeInvitation('limoni-toscana');
 assert.ok(!validateConfig(doc).errors.some(e=>/rsvpWax/.test(e)));
 doc.design.rsvpWax='gold';assert.ok(!validateConfig(doc).errors.some(e=>/rsvpWax/.test(e)));
 doc.design.rsvpWax='url(x)';assert.ok(validateConfig(doc).errors.some(e=>/rsvpWax/.test(e)));
});

test('editor: nel pannello Sigillo c’è la ceralacca del sigillo RSVP',()=>{
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 assert.match(app,/Ceralacca del sigillo RSVP/);assert.match(app,/'design\.rsvpWax':'rsvp'/);
});
