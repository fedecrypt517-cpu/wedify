import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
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

// Richiesta utente 09/12/2026: apertura identica all'invito reale e all'editor, poi scorrimento come un vero invito.
test('anteprima: al passaggio parte l’invito vero e scorre da solo',()=>{
 const css=readFileSync('src/web/studio.css','utf8'),app=readFileSync('src/web/app.js','utf8'),inv=readFileSync('src/web/invite.js','utf8');
 const c=t('classic');
 assert.doesNotMatch(c,/at-open-|at-reveal|at-door/,'niente animazioni finte: la miniatura ferma è solo la copertina');
 assert.match(c,/data-design="\{&quot;theme&quot;:&quot;avorio-bordeaux&quot;/,'il design viaggia con la miniatura');
 for(const e of ['classic','portone','folder'])assert.match(atelierThumb({art:{envelope:e}}),/<span class="at-play-btn" data-thumb-play aria-hidden="true">▶<\/span>/,e);
 assert.ok(app.includes('src="/preview?demo=1&tour=1"'));
 assert.ok(app.includes("type:'WEDIFY_PREVIEW',document:{...base,design}"));
 assert.ok(app.includes("closest?.('[data-thumb-play]')"),'il ▶ non seleziona il template');
 assert.ok(app.includes('const stopThumb='),'uscendo col mouse l’iframe si chiude (memoria)');
 assert.ok(inv.includes("tour=new URLSearchParams(location.search).has('tour')"));
 assert.ok(inv.includes("music:{...e.data.document.music,src:''}"),'anteprima muta');
 assert.ok(inv.includes('[data-action=open],[data-action=untie]'),'si apre da sola con il gesto vero');
 assert.ok(inv.includes('scrollBy('),'poi scorre come un invito');
 assert.match(css,/\.at-thumb \.at-live\{[^}]*pointer-events:none/);
 assert.match(css,/@media \(hover:none\)\{\.at-thumb \.at-play-btn\{display:grid\}\}/);
});
