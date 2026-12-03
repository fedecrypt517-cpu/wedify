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
 for(const [k,f] of [['studio','lemons/leaf-b'],['plans','edelweiss/corner-br'],['settings','grass/corner-br'],['admin','hydrangea/leaf-b']])
  assert.match(css,new RegExp(`\\.rail-flor\\.flor-${k}::before\\{background-image:url\\(/assets/atelier/florals/${f}\\.webp\\)`),k);
});
test('ogni sezione usa lo scheletro con il proprio decoro',()=>{
 for(const [f,k] of [['dashboard','studio'],['plansPage','plans'],['settingsPage','settings'],['adminPage','admin']])assert.match(fn(f),new RegExp(String.raw`shell\(sectionPage\(rail,[\s\S]*'${k}'\)\)`),f);
 assert.match(fn('dashboard'),/data-open-project=/);
});
test('organizer come il mockup del 03/12/2026: testata con busta e sigillo senza iniziali, schede a pillola, riquadri con icona',()=>{
 assert.doesNotMatch(org,/editor-rail/);
 for(const s of ['class="org-page"','class="org-env"',"waxSealAsset('gold')",'class="org-tabs filter-strip"','data-org-tab="${k}"','org-flor org-flor-bl','org-flor org-flor-br'])assert.ok(org.includes(s),s);
 assert.match(org,/import \{waxSealAsset\} from '\.\/wax-assets\.js'/);
 assert.doesNotMatch(org.slice(org.indexOf('class="org-env"'),org.indexOf('class="org-env"')+400),/couple|monogram/,'sigillo senza iniziali');
 assert.match(org,/metric\('Confermati',[^\n]*,'users'\)/);
 assert.match(org,/const metric=\(l,v,s='',i=''\)=>/);
 assert.match(app,/mountOrganizer\(.*\{project:p,projects:state\.projects,api,toast,ico\}\)/);
 assert.match(css,/\.org-page \.org-grid4 \.metric\{/);
});
test('Collezioni come il mockup del 03/12/2026: niente menu sinistro, filtri a pillola, decori floreali, card a 6 colonne',()=>{
 const g=fn('templateGallery');
 assert.doesNotMatch(g,/sectionPage\(/);
 for(const s of ['class="tpl-page"','tpl-flor tpl-flor-top','tpl-flor tpl-flor-bottom','class="filter-strip"','data-filter=','data-new-template=','Personalizza questo invito'])assert.ok(g.includes(s),s);
 assert.match(css,/\.tpl-page \.template-grid\{[^}]*grid-template-columns:repeat\(auto-fill,minmax\(/);
 assert.match(css,/\.tpl-page \.filter-pill\.active\{[^}]*background:#66652d/);
});
