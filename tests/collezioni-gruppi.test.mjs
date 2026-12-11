import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {envelopeGroup,styleGroup} from '../src/web/shared.js';
import {TEMPLATES,ATELIER} from '../src/domain/catalog.mjs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('ogni busta e ogni decoro del catalogo ha un gruppo',()=>{
 for(const e of ATELIER.envelopes)assert.ok(envelopeGroup(e),e);
 for(const t of TEMPLATES)assert.ok(styleGroup(t.atelier.art.florals),t.id);
 assert.equal(envelopeGroup('gate'),'Classica');assert.equal(envelopeGroup('gold-rose'),'Decorata');
 assert.equal(envelopeGroup('emb-lily'),'In rilievo');assert.equal(envelopeGroup('portone'),'Apertura a tema');
 assert.equal(styleGroup('lemons'),'Acquerello botanico');assert.equal(styleGroup('peony'),'Romantico floreale');
 assert.equal(styleGroup('artdeco'),'Classico elegante');assert.equal(styleGroup('ocean'),'Tematico');
 assert.equal(envelopeGroup('sconosciuta'),'Classica');assert.equal(styleGroup(undefined),'Tematico');
});
test('Collezioni: due file di filtri, Busta e Stile, combinabili',()=>{
 assert.ok(app.includes("row('Busta','filter-env'"));assert.ok(app.includes("row('Stile','filter-style'"));assert.ok(app.includes('data-${attr}='));
 assert.match(app,/envelopeGroup\(templatePreview\(t\)\.art\?\.envelope\)/);
 assert.match(app,/styleGroup\(templatePreview\(t\)\.art\?\.florals\)/);
});
