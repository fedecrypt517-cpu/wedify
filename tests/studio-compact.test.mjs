import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');

test('niente barra "← / →" in fondo al pannello: i passi sono già in alto',()=>{
 const app=read('app.js');
 assert.ok(!app.includes('class="step-nav"'));
 assert.ok(!app.includes('data-step-next'));
});

test('in vista telefono/tablet l\'anteprima occupa solo lo spazio del dispositivo e il telefono è più largo',()=>{
 const css=read('studio.css');
 assert.match(css,/\.editor-body:has\(\.studio-preview-stage:not\(\[data-device='desktop'\]\)\)\{grid-template-columns:220px auto var\(--panel-w,minmax\(360px,1fr\)\)\}/);
 assert.match(css,/\.studio-live-wrap \.studio-live-phone\{[^}]*aspect-ratio:9\/17/);
});

test('il passo Stile ha un elenco orizzontale di elementi e mostra solo quello scelto',()=>{
 const app=read('app.js'),css=read('studio.css');
 assert.match(app,/STYLE_TABS=\[\['template','Template'\],\['envelope','Busta'\],\['paper','Carta'\],\['colors','Colori'\],\['seal','Sigillo'\],\['florals','Decori'\],\['landscape','Paesaggio'\],\['layout','Disposizione'\]\]/);
 assert.match(app,/data-style-tab=/);
 assert.match(app,/button\[data-style-tab\]/);
 assert.ok(!app.includes('<h3>Componi il tuo invito</h3>'));
 assert.match(css,/\.style-tabs\{[^}]*display:flex[^}]*overflow-x:auto/);
});

test('nell\'anteprima dello studio niente etichetta "dati dimostrativi", né "Tocca il sigillo" e "Salta animazione"',async()=>{
 const {renderAtelier}=await import('../src/web/atelier.js');const {makeInvitation}=await import('../src/domain/catalog.mjs');
 const prev=renderAtelier(makeInvitation('limoni-toscana'),{preview:true}),live=renderAtelier(makeInvitation('limoni-toscana'),{});
 assert.ok(!prev.includes('preview-ribbon'));
 assert.match(prev,/class="atelier [^"]*\bin-studio\b/);
 assert.doesNotMatch(live,/\bin-studio\b/);
 assert.match(read('atelier.css'),/\.atelier\.in-studio \.hint,\.atelier\.in-studio \.skip\{display:none\}/);
});
