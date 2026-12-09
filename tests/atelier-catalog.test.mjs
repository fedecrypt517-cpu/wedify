import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, makeInvitation, validateConfig, ATELIER } from '../src/domain/catalog.mjs';

test('il catalogo Atelier offre stili, paesaggi e fiori intercambiabili', () => {
  assert.deepEqual(CATALOG.themes.map(t => t.id), ['avorio-bordeaux', 'bianco-salvia']);
  assert.deepEqual(CATALOG.landscapes.map(t => t.id).slice(0, 2), ['tuscany', 'lake']);
  assert.deepEqual(CATALOG.florals.map(t => t.id).slice(0, 2), ['lemons', 'hydrangea']);
  for (const t of CATALOG.themes) {
    for (const k of ['paper', 'ink', 'accent', 'accentSoft', 'background']) assert.match(t.palette[k], /^#[0-9a-f]{6}$/i);
    assert.ok(CATALOG.waxes.some(w => w.id === t.wax));
  }
});

test('i nuovi inviti usano il motore Atelier con default completi', () => {
  const d = makeInvitation('lago-sereno');
  assert.equal(d.design.engine, 'atelier');
  assert.equal(d.design.theme, 'bianco-salvia');
  assert.deepEqual(d.design.art, { landscape: 'lake', florals: 'hydrangea', envelope: 'square', paper: 'theme' });
  assert.deepEqual(d.design.layout, { hero: 'bottom', countdown: 'above', location: 'oval', frame: 'none' });
  assert.equal(d.design.effects.falling, 'leaves');
  assert.equal(makeInvitation('amalfi-botanico').design.theme, 'avorio-bordeaux');
  assert.equal(validateConfig(d).valid, true);
});

test('valori Atelier fuori lista vengono rifiutati', () => {
  const cases = [
    d => { d.design.theme = 'neon'; },
    d => { d.design.art.landscape = '../../etc'; },
    d => { d.design.layout.hero = 'left'; },
    d => { d.design.effects.falling = 'snow'; },
    d => { d.design.effects.grain = 'yes'; },
    d => { d.design.engine = 'webgl'; },
    d => { delete d.design.layout; },
  ];
  for (const mutate of cases) {
    const d = makeInvitation('amalfi-botanico'); mutate(d);
    assert.equal(validateConfig(d).valid, false, String(mutate));
  }
});

test('i progetti salvati senza motore restano sul motore classico e validi', () => {
  const d = makeInvitation('amalfi-botanico');
  for (const k of ['engine', 'theme', 'art', 'layout', 'effects']) delete d.design[k];
  assert.equal(validateConfig(d).valid, true);
  assert.equal(d.design.engine, undefined);
});

test('ATELIER espone le liste chiuse usate da editor e runtime', () => {
  assert.deepEqual(ATELIER.layout.hero, ['bottom', 'top', 'none']);
  assert.deepEqual(ATELIER.layout.countdown, ['above', 'below', 'none']);
  assert.deepEqual(ATELIER.layout.location, ['oval', 'wide', 'none']);
  assert.deepEqual(ATELIER.falling, ['petals', 'leaves', 'gold', 'green', 'peony', 'edelweiss', 'pearls', 'salvia', 'stars', 'ocean', 'none']);
});
