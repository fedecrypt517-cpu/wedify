import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
import {requiredTier,OPTION_LABELS} from '../src/web/atelier-tiers.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
const css=readFileSync(new URL('../src/web/atelier.css',import.meta.url),'utf8');

test('Portone: due ante non specchiate dai file del portone, retro proprio (09/12/2026)',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.art.envelope='portone';
 assert.ok(validateConfig(d).valid);
 assert.deepEqual(atelierAssets(d.design).doors,{closed:'/assets/atelier/openings/portone/closed-v1.webp',inner:'/assets/atelier/openings/portone/inner-v1.webp',back:'/assets/atelier/openings/portone/back-v1.webp',mirror:false});
 const html=renderAtelier(d,{});
 assert.match(html,/<div class="gate split">/);
 assert.match(html,/<img class="inner" src="\/assets\/atelier\/openings\/portone\/inner-v1\.webp"/);
 assert.equal((html.match(/openings\/portone\/closed-v1\.webp/g)||[]).length,2,'stessa foto, metà diverse');
 assert.match(html,/--a-liner:url\(\/assets\/atelier\/openings\/portone\/back-v1\.webp\)/,'retro delle ante proprio');
 assert.match(css,/\.atelier \.gate\.split \.panel\.r \.face>img\{right:0;transform:none\}/,'anta destra non specchiata');
 assert.equal(requiredTier(d.design).tier,'premium');
 assert.equal(OPTION_LABELS.envelope.portone,'Portone del castello');
 assert.match(atelierThumb(d.design),/openings\/portone\/closed-v1\.webp/);
});
test('Portone: dietro le ante il giardino, nessun biglietto di carta; si attraversa il varco (richiesta utente 09/12/2026)',()=>{
 const d=makeInvitation('castello-lago'),gate=html=>html.slice(html.indexOf('<div class="gate'),html.indexOf('<div class="sheen">'));
 assert.doesNotMatch(gate(renderAtelier(d,{})),/class="card"/);
 assert.match(gate(renderAtelier(makeInvitation('velluto-notte'),{})),/class="card"/,'la busta a due ante tiene il biglietto');
 const js=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');
 assert.match(js,/if\(!card\)return walkIn\(\);/);
 assert.match(js,/async function walkIn\(\)\{[\s\S]{0,400}?\.gate'\)\.animate\([\s\S]{0,200}?scale\(1\.9\)/);
});
test('Gate di sempre invariato: ante specchiate e file envelopes/gate-*',()=>{
 const d=makeInvitation('velluto-notte');const html=renderAtelier(d,{});
 assert.match(html,/<div class="gate">/);assert.doesNotMatch(html,/openings\//);
 assert.match(html,/envelopes\/gate-closed\.webp/);assert.match(html,/--a-liner:url\(\/assets\/atelier\/envelopes\/gate-liner\.webp\)/);
 assert.equal(atelierAssets(d.design).doors.mirror,true);
 assert.equal(atelierAssets(makeInvitation('limoni-toscana').design).doors,null);
});
