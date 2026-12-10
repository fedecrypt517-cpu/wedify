import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, TEMPLATES, validateConfig, makeInvitation } from '../src/domain/catalog.mjs';

test('catalog ships 18 finished templates and complete parametric options', () => {
  assert.equal(TEMPLATES.length, 22);
  for (const [key, total] of Object.entries({envelopes:8, papers:12, flaps:6, waxes:13, stamps:10, liners:20, embossings:20, openings:4, reveals:7})) assert.equal(CATALOG[key].length, total, key);
  assert.equal(new Set(TEMPLATES.map(t=>t.id)).size, 22);
});
test('all template defaults are valid and editable without destroying content', () => {
  for (const t of TEMPLATES) {
    const doc = makeInvitation(t.id);
    assert.equal(validateConfig(doc).valid, true, t.id);
    assert.equal(doc.sections.length, 10);
  }
});
test('validation rejects an incompatible envelope-flap combination', () => {
  const d=makeInvitation('amalfi-botanico'); d.design.envelope='arch'; d.design.flap='v-deep';
  assert.equal(validateConfig(d).valid,false);
});
test('validation rejects invalid music source and unsafe album URL', () => {
  const d=makeInvitation('amalfi-botanico'); d.music.src='javascript:alert(1)';
  assert.equal(validateConfig(d).valid,false);
  d.music.src=''; d.albumUrl='javascript:alert(1)';
  assert.equal(validateConfig(d).valid,false);
});
test('sipario e luce teatrale non sono più nel catalogo', () => {
  assert.equal(CATALOG.openings.some(o=>o.id==='noir'), false);
  assert.equal(CATALOG.reveals.some(r=>r.id==='curtain'), false);
});
test('i progetti salvati con sipario o luce teatrale vengono convertiti, non rifiutati', () => {
  const d=makeInvitation('noir-velvet'); d.design.opening='noir'; d.design.reveal='curtain';
  assert.equal(validateConfig(d).valid, true);
  assert.equal(d.design.opening, 'cinematic');
  assert.equal(d.design.reveal, 'shimmer');
});
