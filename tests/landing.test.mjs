import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const app=read('app.js')+read('public-texts.js'),css=read('style.css');
const fn=name=>app.slice(app.indexOf(name),app.indexOf('\n}\n',app.indexOf(name)));
const home=fn('async function homePage(');
const asset=f=>new URL('../src/web/assets/'+f,import.meta.url);

test('navbar ospiti: logo, menu centrale con Collezioni a tendina, Accedi e Crea account, hamburger su telefono',()=>{
 const shell=fn('function shell(');
 assert.match(shell,/<nav class="guest-nav"/);
 assert.match(shell,/<details class="guest-drop"><summary>Collezioni<\/summary>/);
 for(const l of ['Come funziona','Per i professionisti','FAQ'])assert.ok(shell.includes(`>${l}</a>`),l);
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
