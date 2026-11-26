import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('l\'editor procede in 4 passi: Stile, Testi, Effetti, Condividi',()=>{
 assert.match(app,/EDITOR_STEPS=\[\['style','Stile'\],\['texts','Testi'\],\['effects','Effetti'\],\['share','Condividi'\]\]/);
 assert.match(app,/data-step="/);
 assert.match(app,/data-step-next/);
});

test('spariscono le zone di comandi doppie',()=>{
 for(const s of ['data-inspector-mode','studioAccordion','studio-bottom-status','studio-device-select','studioCollections('])assert.ok(!app.includes(s),s);
});

test('ogni impostazione resta raggiungibile da un passo',()=>{
 for(const f of ['design.art.envelope','design.art.paper','design.theme','design.wax','design.monogram','design.art.florals','design.art.landscape','design.layout.hero','design.effects.falling','design.effects.amount','design.effects.travelerArt','couple.one','couple.dateLocal','venue.name','venue.mapsUrl','albumUrl','thankYou','music.src','rsvp.enabled','branding.whiteLabel','data-select-template','data-section-move','data-manage-duplicate'])
  assert.ok(app.includes(f),f);
});

test('i pannelli dei passi trovano tutte le funzioni di cui hanno bisogno',()=>{
 for(const f of ['listSelect','atelierDefaults','fields','checkbox','sectionToggle','studioStylePane','studioEffectsPane','editorInspector','tierSummary'])
  assert.match(app,new RegExp(String.raw`(function ${f}\(|const ${f}=)`),f);
});
