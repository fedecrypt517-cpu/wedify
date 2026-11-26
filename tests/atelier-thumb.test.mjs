import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {atelierThumb} from '../src/web/atelier-thumb.js';

const t=env=>atelierThumb({theme:'avorio-bordeaux',wax:'burgundy',art:{envelope:env,paper:'theme',florals:'peony'}});

test('ogni busta usa i suoi file veri, la cartella senza sigillo',()=>{
 assert.match(t('classic'),/avorio-bordeaux\/env-body\.webp[\s\S]*avorio-bordeaux\/flap-out\.webp/);
 assert.match(t('square'),/square-back\.webp[\s\S]*square-pocket\.webp[\s\S]*square-flap-out\.webp/);
 assert.match(t('gate'),/envelopes\/gate-closed\.webp/);
 assert.match(t('folder'),/envelopes\/folder-closed\.webp/);
 assert.doesNotMatch(t('folder'),/\/assets\/wax\//);
 for(const e of ['classic','square','gate'])assert.match(t(e),/\/assets\/wax\/seal-burgundy\.webp/,e);
 assert.match(t('gate'),/florals\/peony\/corner-tl\.webp/);
 assert.match(t('gate'),/class="at-thumb env-gate"/);
});

test('carta blu notte: miniatura scura con la texture vera',()=>{
 const h=atelierThumb({art:{paper:'navy'}});
 assert.match(h,/class="at-thumb env-classic dark"/);assert.match(h,/papers\/navy\.webp/);
});

test('documenti incompleti usano i default, etichetta opzionale protetta',()=>{
 assert.doesNotThrow(()=>atelierThumb({}));assert.doesNotThrow(()=>atelierThumb());
 assert.match(atelierThumb({},{label:'<b>x</b>'}),/<span class="at-label">&lt;b&gt;x&lt;\/b&gt;<\/span>/);
 assert.ok(existsSync('src/web/assets/atelier/envelopes/folder-closed.webp'));
});
