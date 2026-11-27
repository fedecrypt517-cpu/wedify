import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const asset=f=>new URL('../src/web/assets/'+f,import.meta.url);

test('la home mostra la scritta Wedify scontornata (senza riquadro)',()=>{
 assert.ok(statSync(asset('wedify-wordmark.webp')).size<150000);
 assert.ok(!existsSync(asset('wedify-logo.webp')),'il vecchio logo su fondo nero è sostituito');
 const home=app.slice(app.indexOf('async function homePage('),app.indexOf('async function createPage('));
 assert.match(home,/<img class="home-logo" src="\/assets\/wedify-wordmark\.webp" alt="Wedify"/);
 const rule=css.match(/(^|\n)\.home-logo\{[^}]*\}/)[0];
 assert.match(rule,/width:min\(/);assert.doesNotMatch(rule,/box-shadow|border-radius/);
});

test('il marchio W scontornato sostituisce la W in alto a sinistra in ogni pagina',()=>{
 assert.ok(statSync(asset('wedify-mark.webp')).size<60000);
 assert.doesNotMatch(app,/class="brand-glyph"/);
 assert.equal(app.match(/<img class="brand-mark" src="\/assets\/wedify-mark\.webp" alt=""/g).length,2);
 assert.match(css,/\.brand-mark\{[^}]*height:/);
});

test('la hero della home ha la foto della cerimonia, testi e pulsanti a sinistra sulla parte sfumata',()=>{
 assert.ok(statSync(asset('home-hero.webp')).size<250000);
 const home=app.slice(app.indexOf('async function homePage('),app.indexOf('async function createPage('));
 assert.match(home,/<section class="page-head home-head home-hero"><div class="home-hero-text">[^]*<div class="home-cta">[^]*<\/div><\/div><\/section>/);
 const rule=css.match(/\.home-hero\{[^}]*\}/)[0];
 assert.match(rule,/url\(\/assets\/home-hero\.webp\)/);
 assert.match(css,/@media\(max-width:690px\)\{\.home-hero\{[^}]*\}/);
});
