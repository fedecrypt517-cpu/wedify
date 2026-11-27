import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js'),css=read('style.css');
const fn=name=>app.slice(app.indexOf(name),app.indexOf('\n}\n',app.indexOf(name)));
const home=fn('async function homePage(');
const asset=f=>new URL('../src/web/assets/'+f,import.meta.url);

test('hero: etichetta, titolo con "lettera vera." in corsivo oro, frase, CTA e demo',()=>{
 assert.match(home,/<section class="lp-hero">/);
 assert.match(home,/<p class="lp-eyebrow">INVITI DI MATRIMONIO DIGITALI<\/p>/);
 assert.match(home,/<h1>Il vostro invito,<br>aperto come una<br><em>lettera vera\.<\/em><\/h1>/);
 assert.match(home,/Busta, sigillo in ceralacca e musica: gli ospiti lo aprono dal telefono, voi lo create in pochi minuti\./);
 assert.match(home,/<button class="lp-primary" data-nav="\/crea">Crea il tuo invito <span aria-hidden="true">→<\/span><\/button>/);
 assert.match(home,/<button class="lp-play" data-demo>/);
 assert.match(css,/\.lp-hero h1 em\{[^}]*font-style:italic[^}]*color:var\(--lp-gold\)/);
});

test('foto a destra con maschera curva e profilo oro, rami botanici ai margini',()=>{
 assert.ok(statSync(asset('home-photo.webp')).size<250000);
 assert.ok(!existsSync(asset('home-hero.webp')));
 for(const f of ['home-leaf-a.webp','home-leaf-b.webp'])assert.ok(statSync(asset(f)).size<120000,f);
 assert.match(home,/<figure class="lp-photo"><img src="\/assets\/home-photo\.webp" alt="[^"]+"[^>]*><svg class="lp-curve"[^>]*preserveAspectRatio="none"/);
 assert.match(css,/\.lp-photo\{[^}]*mask-image:url\("data:image\/svg\+xml/);
 assert.match(home,/class="lp-leaf lp-leaf-a" src="\/assets\/home-leaf-a\.webp" alt=""/);
});

test('fascia vantaggi con tre icone lineari e sezione collezioni a carosello collegata ai template',()=>{
 assert.match(home,/<ul class="lp-benefits" id="servizi">(<li><svg[^]*?<\/svg><span>[^<]+<\/span><\/li>){3}<\/ul>/);
 for(const t of ['10 collezioni pronte','Anteprima dal vivo','Account solo per pubblicare'])assert.ok(home.includes(t),t);
 assert.match(home,/<section class="lp-collections" id="collezioni"><p class="lp-eyebrow lp-center">LE COLLEZIONI<\/p><h2><em>Scegli da dove partire<\/em><\/h2>/);
 assert.match(home,/data-carousel="-1"/);assert.match(home,/data-carousel="1"/);
 assert.match(home,/<button class="lp-card" data-nav="\/prova\?template=\$\{t\.id\}">\$\{atelierThumb\(templatePreview\(t\)\)\}<span class="lp-pill">\$\{h\(t\.name\)\}<\/span><\/button>/);
 assert.match(app,/button\[data-carousel\]/);assert.match(app,/button\[data-demo\]/);
});

test('navbar ospiti: logo, menu centrale con Collezioni a tendina, Accedi e Crea account, hamburger su telefono',()=>{
 const shell=fn('function shell(');
 assert.match(shell,/<nav class="guest-nav"/);
 assert.match(shell,/<details class="guest-drop"><summary>Collezioni<\/summary>/);
 for(const l of ['Servizi','Chi siamo','Contatti'])assert.ok(shell.includes(`>${l}</a>`),l);
 assert.match(shell,/data-nav="\/accedi">Accedi/);
 assert.match(css,/body\.menu-open \.guest-nav\{/);
 assert.match(app,/classList\.toggle\('scrolled',scrollY>8\)/);
});

test('animazioni leggere che rispettano prefers-reduced-motion',()=>{
 assert.match(css,/@keyframes lp-rise/);assert.match(css,/@keyframes lp-sway/);
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{[^@]*\.lp-hero[^@]*animation:none/);
});

test('la demo apre l\'invito vero in sola lettura: niente maniglie di modifica',()=>{
 const inv=read('invite.js');
 assert.match(inv,/const demo=new URLSearchParams\(location\.search\)\.has\('demo'\);const boxes=demo\?null:editTextBoxes\(root\)/);
 assert.match(inv,/boxes\?\.update\(/);
 assert.match(app,/src="\/preview\?demo=1"/);
});
