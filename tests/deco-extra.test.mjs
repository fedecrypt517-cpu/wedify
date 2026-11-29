import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {EXTRA_PIECES,decoSrc,decorationErrors,newCustomId} from '../src/web/text-boxes.js';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

test('decori extra singoli (ghirlanda, cigni, rose, arco, festone, glicine) disponibili con ogni template',()=>{
 assert.deepEqual(EXTRA_PIECES.slice(0,11).map(([k,,f])=>[k,f]),[['xWreath','wreath'],['xSwans','swans'],['xSwansLilies','swans-lilies'],['xRoses','roses'],['xArch','arch'],['xArchFull','arch-full'],['xGarland','garland'],['xWisteria','wisteria'],['xRings','rings'],['xRingsBow','rings-bow'],['xRingsRibbon','rings-ribbon']]);
 for(const [k,,f] of EXTRA_PIECES){assert.ok(statSync(new URL(`../src/web/assets/atelier/extra/${f}.webp`,import.meta.url)).size<300000,f);assert.equal(decoSrc({},k),`/assets/atelier/extra/${f}.webp`)}
 const id=newCustomId();assert.deepEqual(decorationErrors([{id,piece:'xSwans',mirror:true,section:'hero'}]),[]);
 const d=makeInvitation('stella-alpina');d.design.decorations=[{id,piece:'xArch',mirror:false,section:'location'}];
 assert.deepEqual(validateConfig(d).errors,[]);assert.ok(renderAtelier(d,{}).includes('src="/assets/atelier/extra/arch.webp"'));
 const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
 assert.match(app,/Decori extra/);assert.match(app,/EXTRA_PIECES/);
});
