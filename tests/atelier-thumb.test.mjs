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

test('anteprima animata: livelli dell’apertura caricati solo al passaggio (09/12/2026)',async()=>{
 const {readFileSync}=await import('node:fs');
 const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8'),app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 const c=t('classic');
 assert.match(c,/<img class="at-open-flap" data-src="\/assets\/atelier\/avorio-bordeaux\/flap-in\.webp" alt="">/);
 // aperta la busta compare l'invito (paesaggio e monogramma), non un cartoncino bianco già visibile da chiusa (09/12/2026)
 assert.doesNotMatch(c,/at-open-card/);
 assert.match(c,/<div class="at-reveal"><img data-src="\/assets\/atelier\/avorio-bordeaux\/vista-tuscany\.webp" alt=""><b>S · L<\/b><small>Save the date<\/small><\/div>/);
 assert.match(atelierThumb({monogram:'<A & B>',art:{envelope:'classic'}}),/<b>&lt;A &amp; B&gt;<\/b>/);
 assert.match(t('gate'),/at-reveal/);assert.match(t('gold-rose'),/at-reveal/);
 assert.doesNotMatch(atelierThumb({art:{envelope:'portone'}}),/at-reveal/,'i portoni mostrano già la scena');
 assert.match(css,/\.at-thumb\.at-play \.at-reveal\{opacity:1;transform:none\}/);
 assert.doesNotMatch(c,/class="at-open-[a-z]+" src=/,'niente download prima del passaggio');
 assert.match(t('gold-rose'),/at-open-flap" data-src="\/assets\/atelier\/envelopes\/gold-rose-flap-in\.webp"/);
 const p=atelierThumb({art:{envelope:'portone'}});
 assert.match(p,/<img class="at-open-inner" data-src="\/assets\/atelier\/openings\/portone\/inner-v1\.webp" alt="">/);
 assert.match(p,/at-door l[\s\S]*at-door r/);
 assert.match(t('gate'),/at-open-inner" data-src="\/assets\/atelier\/envelopes\/gate-inner\.webp"/);
 assert.doesNotMatch(t('folder'),/at-open-|at-door/,'la cartella resta ferma');
 for(const e of ['classic','portone'])assert.match(atelierThumb({art:{envelope:e}}),/<span class="at-play-btn" data-thumb-play aria-hidden="true">▶<\/span>/,e);
 assert.doesNotMatch(t('folder'),/at-play-btn/);
 assert.match(css,/\.at-thumb\.at-play \.at-flap\{/);assert.match(css,/\.at-thumb\.at-play \.at-door\.l\{/);
 assert.match(css,/@media \(hover:none\)\{\.at-thumb \.at-play-btn\{display:grid\}\}/);
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)\{\.at-thumb \*\{transition:none!important\}\}/);
 assert.match(app,/const playThumb=t=>\{t\.querySelectorAll\('img\[data-src\]'\)/);
 assert.ok(app.includes("closest?.('[data-thumb-play]')"),'il ▶ non seleziona il template');
});
