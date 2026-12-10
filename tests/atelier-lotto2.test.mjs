import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {CATALOG,ATELIER,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';

const base='src/web/assets/atelier';
const doc=({art={},effects={},...rest}={})=>{const d=makeInvitation('amalfi-botanico');Object.assign(d.design,rest,{art:{...d.design.art,...art},effects:{...d.design.effects,...effects}});return d};

test('buste, carte, decori, elemento del programma e quantità sono liste chiuse del catalogo',()=>{
 assert.deepEqual(ATELIER.envelopes,['classic','gate','portone','persiane','square','folder','floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom','salvia','ocean','suite','suite-rose','bordeaux-rose','grigio-rosa','azzurro-foglie','avorio-foglie','blu-notte']);
 for(const p of ['theme','ivory','handmade','cream-fiber','white-cotton','blush','pearl','parchment','linen','kraft','lace','navy','stars-embossed'])assert.ok(ATELIER.papers.includes(p),p);
 for(const f of ['lemons','hydrangea','roses','tulips','sunflowers','peony','edelweiss','artdeco','pearls','goldleaf','grass','baroque'])assert.ok(CATALOG.florals.some(x=>x.id===f),f);
 for(const k of ['petals','leaves','gold','green','peony','edelweiss','pearls','none'])assert.ok(ATELIER.falling.includes(k),k);
 assert.ok(ATELIER.travelerArt.includes('set')&&ATELIER.travelerArt.includes('edelweiss'));
 assert.deepEqual(ATELIER.amount,['light','normal','rich']);
});

test('valori fuori lista vengono rifiutati, i progetti salvati prima restano validi',()=>{
 const ok=doc();assert.deepEqual(validateConfig(ok).errors.filter(e=>/Illustrazioni|Effetti/.test(e)),[]);
 const old=doc();delete old.design.art.envelope;delete old.design.art.paper;delete old.design.effects.travelerArt;delete old.design.effects.amount;
 assert.deepEqual(validateConfig(old).errors.filter(e=>/Illustrazioni|Effetti/.test(e)),[]);
 assert.ok(validateConfig(doc({art:{envelope:'busta-rubata'}})).errors.some(e=>/Illustrazioni/.test(e)));
 assert.ok(validateConfig(doc({art:{paper:'../x'}})).errors.some(e=>/Illustrazioni/.test(e)));
 assert.ok(validateConfig(doc({effects:{amount:'tantissimi'}})).errors.some(e=>/Effetti/.test(e)));
});

test('ogni busta ha la sua scena e la cartella si apre sciogliendo il nastro',()=>{
 assert.match(renderAtelier(doc({art:{envelope:'classic'}})),/class="flap"/);
 assert.match(renderAtelier(doc({art:{envelope:'gate'}})),/class="gate"[\s\S]*class="panel l"/);
 assert.match(renderAtelier(doc({art:{envelope:'square'}})),/class="sq"[\s\S]*sq-pocket/);
 const f=renderAtelier(doc({art:{envelope:'folder'}}));
 assert.match(f,/<canvas class="ribbon"/);assert.match(f,/data-action="untie"/);assert.doesNotMatch(f,/data-action="open"/);
});

test('carta, decori, elemento del programma e cosa cade seguono le scelte',()=>{
 const n=renderAtelier(doc({art:{paper:'navy',florals:'peony'},effects:{travelerArt:'edelweiss',falling:'gold',amount:'rich'}}));
 assert.match(n,/atelier[^"]* dark/);assert.match(n,/papers\/navy\.webp/);
 assert.match(n,/florals\/peony\/border\.webp/);assert.match(n,/pieces\/edelweiss-2\.webp/);
 assert.match(n,/data-falling="gold"/);assert.match(n,/data-amount="rich"/);
 assert.doesNotMatch(n,/data-par=/,'le illustrazioni non devono scorrere con la pagina');
 assert.match(renderAtelier(doc({effects:{travelerArt:'none'}})),/class="timeline tl-left"/);
 assert.doesNotMatch(renderAtelier(doc({effects:{travelerArt:'none'}})),/class="traveler"/);
});

test('la mappa è una finestra incorniciata che carica Google da sola',()=>{
 const m=renderAtelier(doc());
 assert.match(m,/class="mapwin[\s\S]*class="mapart"[\s\S]*<iframe/);
});

test('ogni busta, carta, decoro ed elemento ha i suoi file',()=>{
 for(const e of ['gate-closed','gate-inner','gate-liner','square-back','square-pocket','square-flap-out','square-flap-in','folder-open','folder-left','folder-front','folder-right'])assert.ok(existsSync(join(base,'envelopes',e+'.webp')),e);
 for(const p of ATELIER.papers.filter(p=>p!=='theme'))assert.ok(existsSync(join(base,'papers',p+'.webp')),p);
 for(const f of CATALOG.florals)for(const c of ['corner-tl','corner-br'])assert.ok(existsSync(join(base,'florals',f.id,c+'.webp')),`${f.id}/${c}`);
 for(const f of ['flare','burst','dust'])assert.ok(existsSync(join(base,'fx',f+'.webp')),f);
 for(const f of CATALOG.florals)for(const t of ATELIER.travelerArt.filter(x=>!['set','none'].includes(x))){
  const a=atelierAssets({art:{florals:f.id},effects:{travelerArt:t}});assert.ok(existsSync(join('src/web',a.traveler)),a.traveler)}
 for(const k of ATELIER.falling.filter(x=>x!=='none'&&x!=='petals'))for(const src of atelierAssets({art:{florals:'peony'},effects:{falling:k}}).leaves)assert.ok(existsSync(join('src/web',src)),src);
});
