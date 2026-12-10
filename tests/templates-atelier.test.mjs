import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES,templateById,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {requiredTier} from '../src/web/atelier-tiers.js';
import {renderAtelier} from '../src/web/atelier.js';

const IDS=['limoni-toscana','ortensie-lago','rose-acquerello','giardino-peonie','stella-alpina','barocco-pergamena','foglie-oro','spighe-campo','velluto-notte','perle-oro',
 'salvia-oro','rosa-avorio','fiori-di-melo','glicine-oro','giardino-dorato','rilievo-avorio','rosa-rilievo','cigni-gigli','fiori-rilievo','castello-lago','ocean','suite-salvia'];
const ENV={ocean:'persiane','suite-salvia':'suite','castello-lago':'portone','salvia-oro':'salvia','limoni-toscana':'classic','ortensie-lago':'square','rose-acquerello':'classic','giardino-peonie':'folder','stella-alpina':'folder','barocco-pergamena':'classic','foglie-oro':'square','spighe-campo':'square','velluto-notte':'gate','perle-oro':'gate',
 'rosa-avorio':'gold-rose','fiori-di-melo':'gold-blossom','glicine-oro':'gold-wisteria','giardino-dorato':'floral','rilievo-avorio':'embossed','rosa-rilievo':'emb-rose','cigni-gigli':'emb-lily','fiori-rilievo':'emb-blossom'};

test('il catalogo offre i 19 template Atelier',()=>{
 assert.deepEqual(TEMPLATES.map(t=>t.id),IDS);
});

test('ogni template è valido, ha il livello del suo elemento più alto e mostra la sua busta',()=>{
 for(const id of IDS){
  const d=makeInvitation(id),t=templateById(id);
  assert.equal(validateConfig(d).valid,true,`${id}: ${validateConfig(d).errors}`);
  assert.equal(t.tier,requiredTier(d.design).tier,id);
  assert.equal(d.design.engine,'atelier');
  assert.match(renderAtelier(d),new RegExp(`env-${ENV[id]}`),id);
 }
});

test('gli id dei template vecchi portano ai nuovi',()=>{
 assert.equal(templateById('amalfi-botanico').id,'limoni-toscana');
 assert.equal(makeInvitation('noir-velvet').templateId,'velluto-notte');
 assert.equal(makeInvitation().templateId,'limoni-toscana');
 const old=makeInvitation('pure-gold');old.templateId='pure-gold';
 assert.equal(validateConfig(old).valid,true);
});

test('le palette dei template sono per carta chiara: il blu notte schiarisce gli inchiostri da solo',()=>{
 for(const t of TEMPLATES){const n=parseInt(t.palette.paper.slice(1),16),sum=(n>>16)+(n>>8&255)+(n&255);assert.ok(sum>600,`${t.id}: carta ${t.palette.paper}`)}
});
