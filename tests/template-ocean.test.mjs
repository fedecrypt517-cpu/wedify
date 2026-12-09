import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig,templateById,CATALOG} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {OPTION_TIERS,OPTION_LABELS} from '../src/web/atelier-tiers.js';
import {waxSealAsset,waxMonogramTone} from '../src/web/wax-assets.js';
import {DECO_CATALOG} from '../src/web/text-boxes.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');
const file=p=>existsSync(new URL(`../src/web${p}`,import.meta.url));

test('Océan: universo 1, preset valido con le scelte del kit (spec universi tematici 09/12/2026)',()=>{
 const d=makeInvitation('ocean');assert.ok(validateConfig(d).valid,JSON.stringify(validateConfig(d).errors));
 const t=templateById('ocean');assert.equal(t.name,'Océan');assert.equal(t.collection,'Universi tematici');assert.equal(t.tier,'premium');
 const a=d.design.art;
 assert.deepEqual([a.envelope,a.florals,a.paper,a.landscape,a.duskArt,a.venueArt],['persiane','ocean','ocean','costa-giorno','sposi-riva','villa-mare']);
 assert.equal(d.design.wax,'ocean');assert.equal(d.design.effects.falling,'ocean');assert.equal(d.design.effects.travelerArt,'gelsomino');
 assert.deepEqual(d.design.palette,CATALOG.palettes.find(p=>p.id==='mare').palette,'palette esistente «Blu mare»');
});
test('Océan: ogni file esiste e arriva nell’invito',()=>{
 const d=makeInvitation('ocean'),html=renderAtelier(d,{}),a=atelierAssets(d.design);
 const paths=[...['closed','inner','back'].map(k=>`/assets/atelier/openings/persiane/${k}-v1.webp`),
  '/assets/atelier/edges/foam.webp',...['corner-tl','corner-br','divider','border'].map(k=>`/assets/atelier/florals/ocean/${k}.webp`),
  '/assets/atelier/papers/ocean.webp','/assets/wax/seal-ocean.webp','/assets/atelier/landscapes/costa-giorno.webp','/assets/atelier/venues/villa-mare.webp','/assets/atelier/venues/sposi-riva.webp',
  '/assets/atelier/landscapes/costa-notte.webp','/assets/atelier/extra/fedi-conchiglia.webp'];
 for(const p of paths){assert.ok(file(p),p);assert.ok(html.includes(p)||html.includes(p.replace('/atelier/','/atelier/full/')),`nell’invito: ${p}`)}
 assert.deepEqual(a.leaves,[0,1,2,3].map(i=>`/assets/atelier/pieces/ocean-${i}.webp`),'cadono gelsomino, petalo, bagliore, perla');
 assert.equal(a.traveler,'/assets/atelier/pieces/ocean-0.webp');
 assert.equal(waxSealAsset('ocean'),'/assets/wax/seal-ocean.webp');assert.equal(waxMonogramTone('ocean'),'light','iniziali chiare sulla cera blu');
 assert.match(html,/<section class="hero has-scene"[\s\S]*?openings\/persiane\/inner-v1\.webp/,'dopo le persiane la prima pagina è il mare');
});
test('Océan: notte sull’RSVP sfumata, fedi nella conchiglia sui Grazie',()=>{
 const d=makeInvitation('ocean'),dec=d.design.decorations,box=k=>d.design.textBoxes[k];
 const night=dec.find(x=>x.piece==='landscapes/costa-notte'),rings=dec.find(x=>x.piece==='extra/fedi-conchiglia');
 assert.equal(night.section,'rsvp');assert.equal(box(night.id).shape,'fade','niente rettangoli incollati');
 assert.equal(rings.section,'thankYou');
});
test('Océan: bordo di schiuma tra le sezioni al posto della carta strappata',()=>{
 const html=renderAtelier(makeInvitation('ocean'),{});
 assert.match(html,/class="atelier [^"]*\bhas-edge\b/);assert.match(html,/--a-edge:url\(\/assets\/atelier\/edges\/foam\.webp\)/);
 assert.match(css,/\.atelier\.has-edge \.sheet i\{-webkit-mask:none;mask:none\}/);
 const foam=css.match(/\.atelier\.has-edge main section:not\(\.hero\)::after\{[^}]*\}/)?.[0]||'';
 assert.match(foam,/background:var\(--a-edge\)[^;]*repeat-x,var\(--a-edge\)[^;]*repeat-x/,'due strati di schiuma');
 assert.match(foam,/calc\(var\(--sy,0\)\*[-.\d]+px\)/,'la schiuma scorre con la pagina');
 assert.match(foam,/mask-image:linear-gradient\(transparent,#000 2\d%,#000 4\d%,transparent 9\d%\)/,'bordi sfumati, niente stacchi netti (richiesta utente 09/12/2026)');
 assert.match(foam,/animation:at-surf /,'leggera risacca');assert.match(css,/@keyframes at-surf\{/);
 assert.match(css,/\.atelier\.has-edge \.sheet\{filter:none\}/,'niente ombra del foglio tra le sezioni');
 assert.equal(makeInvitation('ocean').design.art.paperTone,'single','carta di un solo tono: sotto la schiuma il colore non cambia');
 const js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
 assert.match(js,/classList\.contains\('has-edge'\)&&!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches[\s\S]{0,200}?setProperty\('--sy'/,'movimento legato allo scorrimento, spento col movimento ridotto');
 assert.doesNotMatch(renderAtelier(makeInvitation('rosa-avorio'),{}),/has-edge/,'gli altri template restano con la carta strappata');
});
test('Océan: scelte nuove nello studio con livello ed etichetta',()=>{
 assert.equal(OPTION_TIERS.envelope.persiane,'premium');assert.equal(OPTION_TIERS.florals.ocean,'premium');assert.equal(OPTION_TIERS.paper.ocean,'premium');
 assert.ok(OPTION_LABELS.envelope.persiane&&OPTION_LABELS.florals.ocean&&OPTION_LABELS.paper.ocean);
 const ids=new Set(DECO_CATALOG.map(x=>x[0]));
 for(const p of ['florals/ocean/corner-tl','florals/ocean/border','florals/ocean/divider','extra/conchiglia','extra/ulivo-perle','extra/fedi-conchiglia','venues/villa-mare','venues/sposi-riva','landscapes/costa-giorno','landscapes/costa-notte',...[0,1,2,3].map(i=>`pieces/ocean-${i}`)])assert.ok(ids.has(p),p);
});
