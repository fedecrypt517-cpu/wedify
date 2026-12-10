import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js')+read('public-texts.js'),css=read('style.css');
const fn=name=>app.slice(app.indexOf(name),app.indexOf('\n}\n',app.indexOf(name)));
const home=fn('async function homePage(');
const asset=f=>new URL('../src/web/assets/'+f,import.meta.url);

test('hero: etichetta, titolo con "lettera vera" in corsivo oro, frase, CTA e demo',()=>{
 assert.match(home,/<section class="lp-hero">/);
 assert.match(home,/<p class="lp-eyebrow">INVITI DI MATRIMONIO DIGITALI<\/p>/);
 assert.match(home,/<h1>\$\{HERO\.title\}<\/h1>/);assert.match(app,/title:'Il vostro invito,<br>aperto come una<br><em>lettera vera<\/em>'/);
 assert.match(home,/\$\{HERO\.lead\}/);assert.match(app,/Busta, sigillo in ceralacca e musica: gli ospiti lo aprono dal telefono e vi rispondono dall’invito\./);
 assert.match(home,/<button class="lp-primary" data-nav="\/crea">Create il vostro invito <span aria-hidden="true">→<\/span><\/button>/);
 assert.match(home,/<button class="lp-play" data-demo>[^]*?Aprite un invito di esempio<\/button>/);
 assert.match(css,/\.lp-hero h1 em\{[^}]*font-style:italic[^}]*color:var\(--lp-gold\)/);
});

test('foto a destra con maschera curva e profilo oro, rami botanici ai margini',()=>{
 assert.ok(statSync(asset('home-photo.webp')).size<250000);
 assert.ok(!existsSync(asset('home-hero.webp')));
 for(const f of ['home-olive-a.webp','home-olive-b.webp','home-olive-c.webp'])assert.ok(statSync(asset(f)).size<60000,f);
 assert.match(home,/<figure class="lp-photo"><img src="\/assets\/home-photo\.webp" alt="[^"]+"[^>]*><svg class="lp-curve"[^>]*preserveAspectRatio="none"/);
 assert.match(css,/\.lp-photo\{[^}]*mask-image:url\("data:image\/svg\+xml/);
 for(const l of ['a','b','c'])assert.match(home,new RegExp(`class="lp-leaf lp-leaf-${l}" src="/assets/home-olive-${l}\.webp" alt=""`));
});

test('fascia vantaggi con tre icone lineari e sezione collezioni a carosello collegata ai template',()=>{
 assert.match(home,/<ul class="lp-benefits" id="servizi">(<li><svg[^]*?<\/svg><span>[^<]+<\/span><\/li>){3}<\/ul>/);
 for(const t of ['${state.templates.length} collezioni, ognuna modificabile','Ogni modifica si vede subito sul telefono','Provate tutto senza registrarvi'])assert.ok(home.includes(t),t);
 assert.match(home,/<section class="lp-collections" id="collezioni"><p class="lp-eyebrow lp-center">LE COLLEZIONI<\/p><h2><em>Scegliete la busta da cui partire<\/em><\/h2>/);
 assert.match(home,/data-carousel="-1"/);assert.match(home,/data-carousel="1"/);
 assert.match(home,/<button class="lp-card" data-nav="\/prova\?template=\$\{t\.id\}">[^`]*?\$\{atelierThumb\(templatePreview\(t\)\)\}<span class="lp-pill">\$\{h\(t\.name\)\}<\/span><\/button>/);
 assert.match(app,/button\[data-carousel\]/);assert.match(app,/button\[data-demo\]/);
});

test('navbar ospiti: logo, menu centrale con Collezioni a tendina, Accedi e Crea account, hamburger su telefono',()=>{
 const shell=fn('function shell(');
 assert.match(shell,/<nav class="guest-nav"/);
 assert.match(shell,/<details class="guest-drop"><summary>Collezioni<\/summary>/);
 for(const l of ['Servizi','Chi siamo'])assert.ok(shell.includes(`>${l}</a>`),l);
 assert.ok(shell.includes('#contatti">Contatti</a>'),'Contatti porta al piè di pagina');
 assert.ok(home.includes('id="contatti"'));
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

test('caratteri incorporati come nel riferimento: Cormorant Garamond e Inter serviti dal sito',()=>{
 for(const f of ['cormorant.woff2','cormorant-italic.woff2','inter.woff2']){const b=readFileSync(asset(f));assert.equal(b.subarray(0,4).toString(),'wOF2',f)}
 assert.match(css,/@font-face\{font-family:'Cormorant Garamond';font-style:normal;font-weight:300 700;font-display:swap;src:url\(\/assets\/cormorant\.woff2\) format\('woff2'\)\}/);
 assert.match(css,/@font-face\{font-family:'Cormorant Garamond';font-style:italic;[^}]*cormorant-italic\.woff2/);
 assert.match(css,/@font-face\{font-family:'Inter';[^}]*inter\.woff2/);
 assert.match(readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8'),/'\.woff2':'font\/woff2'/);
});

test('collezioni: miniature piccole con il nome sotto la busta, scorrimento lento automatico',()=>{
 assert.doesNotMatch(css,/\.lp-hero \.lp-eyebrow::after\{display:none\}/);
 assert.doesNotMatch(css,/\.lp-pill\{[^}]*position:absolute/,'il nome non copre la busta');
 assert.match(css,/\.lp-card \.at-thumb\{[^}]*aspect-ratio:4\/3/);
 assert.match(css,/\.lp-track\{[^}]*grid-auto-columns:calc\(\(100% - 72px\)\/4\)/,'quattro miniature per riga su computer');
 assert.match(app,/function autoScroll\(track\)/);
 assert.match(app,/prefers-reduced-motion: reduce\)'\)\.matches\)return/,'niente movimento automatico con riduzione del movimento');
});

test('su computer lo sfondo è quello del riferimento (crema, luci, curva e foto) e i colori sono campionati',()=>{
 assert.ok(statSync(asset('home-hero-ref.webp')).size<250000);
 assert.match(css,/@media\(min-width:1101px\)\{body\.landing \.content\{background:url\(\/assets\/home-hero-ref\.webp\) top center\/100% auto no-repeat\}/);
 assert.match(css,/--lp-ink:#16170c/);assert.match(css,/--lp-olive:#45401a/);assert.match(css,/--lp-gold:#977443/);
});

test('su computer la pagina è il riferimento a 1536 px scalato in blocco, così testi e sfondo coincidono a ogni larghezza',()=>{
 assert.match(css,/@media\(min-width:1101px\)\{body\.landing \.layout\.guest\{width:1536px;zoom:var\(--lp-zoom,1\)\}/);
 assert.match(app,/setProperty\('--lp-zoom',document\.documentElement\.clientWidth\/1536\)/);
});

test('menu ☰ su telefono: le voci stanno sopra il velo scuro e si possono toccare (10/12/2026)',()=>{
 assert.ok(css.includes('@media(max-width:690px){body.menu-open .sidebar{z-index:130}body.menu-open .menu-scrim{z-index:125}body.menu-open .layout.guest .topbar{z-index:126}}'));
});
