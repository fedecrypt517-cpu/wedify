import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),css=read('studio.css'),org=read('organizer.js');
const fn=name=>{const i=app.search(new RegExp(`(async )?function ${name}\\(`));return i<0?'':app.slice(i,app.indexOf('\n}',i)+2)};

test('scheletro comune delle sezioni: menu sinistro con decoro e area principale (03/12/2026)',()=>{
 const sp=fn('sectionPage');
 for(const s of ['editor-shell link-shell section-shell','class="editor-rail"','rail-flor flor-${flor}','section-main'])assert.ok(sp.includes(s),s);
 assert.match(fn('railItem'),/class="rail-item\$\{on\?' active':''\}"/);
 assert.match(app,/button\[data-scroll-to\]/,'scorrimento alle parti della pagina');
 assert.match(app,/const SECTION_PAGES=new Set\(\['studio','templates','organizer','plans','settings','admin'\]\)/);
 assert.match(app,/editing\|\|p==='guests'\|\|!g&&SECTION_PAGES\.has\(p\)\?' content-editor'/,'gli ospiti non prendono lo scheletro');
});
test('un decoro diverso per ogni sezione, con foglie',()=>{
 for(const [k,f] of [['plans','edelweiss/corner-br']])
  assert.match(css,new RegExp(`\\.rail-flor\\.flor-${k}::before\\{background-image:url\\(/assets/atelier/florals/${f}\\.webp\\)`),k);
});
test('ogni sezione usa lo scheletro con il proprio decoro',()=>{
 for(const [f,k] of [['dashboard','studio'],['settingsPage','settings'],['adminPage','admin']])assert.match(fn(f),new RegExp(String.raw`shell\(sectionPage\(rail,[\s\S]*'${k}'\)\)`),f);
 assert.match(fn('dashboard'),/data-open-project=/);
});
test('organizer come il mockup del 03/12/2026: testata con busta e sigillo senza iniziali, schede a pillola, riquadri con icona',()=>{
 assert.doesNotMatch(org,/editor-rail/);
 for(const s of ['class="org-page"','class="org-env"',"waxSealAsset('gold')",'class="org-tabs" role="tablist"',"org-tab${st.tab===k?' active'",'role="tab"','data-org-tab="${k}"','org-flor org-flor-bl','org-flor org-flor-br'])assert.ok(org.includes(s),s);
 assert.match(org,/import \{waxSealAsset\} from '\.\/wax-assets\.js'/);
 assert.doesNotMatch(org.slice(org.indexOf('class="org-env"'),org.indexOf('</div>',org.indexOf('class="org-env"'))),/couple|monogram/,'sigillo senza iniziali');
 assert.match(org,/metric\('Confermati',[^\n]*,'users'\)/);
 assert.match(org,/const metric=\(l,v,s='',i=''\)=>/);
 assert.match(app,/mountOrganizer\(.*\{project:p,projects:state\.projects,api,toast,ico\}\)/);
 assert.match(css,/\.org-page \.org-grid4 \.metric\{/);
 assert.doesNotMatch(org,/org-tabs filter-strip|filter-pill/,'schede come linguette, non pillole (mockup v2)');
 assert.match(css,/\.org-page \.org-tab\.active::after\{[^}]*background:#4f511e/);
 for(const p of ['envelope','ribbon-tr','flor-left','flor-right','sprig','branch'])assert.match(css+org,new RegExp(`/assets/atelier/organizer/${p}\.webp`),p);
 assert.ok(org.includes('src="/assets/atelier/organizer/envelope.webp"'),'busta del mockup con il sigillo del catalogo sopra');
 assert.match(org,/\$\{pays\.length\?`<h2 class="org-h">/,'pagamenti imminenti solo se ce ne sono');
});
test('Collezioni come il mockup del 03/12/2026: niente menu sinistro, filtri a pillola, decori floreali, card a 6 colonne',()=>{
 const g=fn('templateGallery');
 assert.doesNotMatch(g,/sectionPage\(/);
 for(const s of ['class="tpl-page"','tpl-flor tpl-flor-tr','tpl-flor tpl-flor-tl','class="filter-strip"','data-filter=','data-new-template=','Personalizza questo invito'])assert.ok(g.includes(s),s);
 assert.match(css,/\.tpl-page \.template-grid\{[^}]*grid-template-columns:repeat\(auto-fill,minmax\(/);
 assert.match(css,/\.tpl-page \.filter-pill\.active\{[^}]*background:#5f6219/);
 for(const p of ['ribbon-rose','leaves'])assert.match(css,new RegExp(`/assets/atelier/collezioni/${p}\.webp`),p);
 assert.doesNotMatch(css,/\.tpl-flor\{[^}]*extra\/roses/,'via le rose del catalogo, non sono nel mockup');
});
test('I miei progetti come il mockup del 03/12/2026: decori ritagliati, rametti oro, testi e collegamenti sotto ogni busta',()=>{
 assert.ok(fn('sectionPage').includes('section-shell sec-${flor}'),'classe per sezione');
 for(const p of ['top-flowers','ribbon','rail','sprig'])assert.match(css,new RegExp(`/assets/atelier/studio/${p}\.webp`),p);
 assert.match(css,/\.rail-flor\.flor-studio::before\{background-image:url\(\/assets\/atelier\/studio\/rail\.webp\)/);
 const d=fn('dashboard');
 for(const s of ['class="dash-flor dash-flor-top"','class="dash-flor dash-flor-ribbon"','project-details','data-open-project=','data-project-rename=','Esplora collezioni'])assert.ok(d.includes(s),s);
});
test('Link come il mockup del 03/12/2026: decori ritagliati, funzioni invariate',()=>{
 const g=fn('guestsPage');
 for(const s of ['editor-shell link-shell link-page','class="lp-flor lp-flor-top"','class="lp-flor lp-flor-bottom"','data-copy=','id="new-guest-link"','data-revoke-link=','linkTools(url','data-open-project='])assert.ok(g.includes(s),s);
 for(const p of ['top','bottom','card','sprig'])assert.match(css,new RegExp(`/assets/atelier/link/${p}\.webp`),p);
});
test('Piani e licenze come il mockup del 03/12/2026: niente menu sinistro, decori ritagliati, funzioni invariate',()=>{
 const g=fn('plansPage');
 assert.doesNotMatch(g,/sectionPage\(/);
 for(const s of ['class="pl-page"','class="pl-flor pl-flor-top"','class="pl-flor pl-flor-left"','id="piani"','id="white-label"','data-demo-plan=','data-demo-eventplan=','license-project-select','price-placeholder'])assert.ok(g.includes(s),s);
 for(const p of ['top','left'])assert.match(css,new RegExp(`/assets/atelier/piani/${p}\.webp`),p);
 assert.match(css,/\.pl-page \.price-card\.is-current\{[^}]*border:2px solid #56663a/);
});
test('Impostazioni come il mockup del 03/12/2026: decori ritagliati, funzioni invariate',()=>{
 const g=fn('settingsPage');
 assert.match(g,/shell\(sectionPage\(rail,[\s\S]*'settings'\)\)/);
 for(const s of ['class="st-flor st-flor-top"','class="st-flor st-flor-bottom"','id="integrazioni"','data-logout','data-export-data','data-delete-account'])assert.ok(g.includes(s),s);
 for(const p of ['top','bottom','rail'])assert.match(css,new RegExp(`/assets/atelier/impostazioni/${p}\.webp`),p);
 assert.match(css,/\.sec-settings \.settings-grid\{[^}]*grid-template-columns:repeat\(4,/);
});
test('Gestione sito come il mockup del 03/12/2026: decori ritagliati, funzioni invariate',()=>{
 const g=fn('adminPage');
 assert.match(g,/shell\(sectionPage\(rail,[\s\S]*'admin'\)\)/);
 for(const s of ['class="ad-flor ad-flor-top"','data-admin-setting="bestseller"','data-admin-setting="homeVideo"','Accesso riservato'])assert.ok(g.includes(s),s);
 for(const p of ['top','rail'])assert.match(css,new RegExp(`/assets/atelier/gestione/${p}\.webp`),p);
 assert.match(css,/\.sec-admin \.admin-btn\.on\{[^}]*background:#4f5e2c/);
});
test('sezioni normalizzate sulla home (04/12/2026): sfondo avorio, caratteri e tasti come la home',()=>{
 const i=css.indexOf('/* Normalizzazione sulla home');assert.ok(i>0,'blocco di normalizzazione');
 const n=css.slice(i);
 assert.match(n,/background(-color)?:#f7eee4/,'sfondo avorio della home');
 assert.match(n,/\.primary-button[^{]*\{[^}]*background:#45401a/,'tasto principale oliva della home');
 assert.match(n,/:hover[^{]*\{[^}]*background:#565124/,'hover come la home');
 assert.match(n,/\.outline-button[^{]*\{[^}]*border:1px solid #aba386/,'tasto secondario come «Accedi»');
 assert.match(n,/\.kicker[^{]*\{[^}]*letter-spacing:3\.4px;color:#5a4420/,'occhiello come la home');
 assert.match(n,/h1\{[^}]*font:600 [^}]*color:#16170c/,'titoli come la home');
 for(const s of ['.tpl-page','.org-page','.pl-page','.editor-shell'])assert.ok(n.includes(s),s);
});
