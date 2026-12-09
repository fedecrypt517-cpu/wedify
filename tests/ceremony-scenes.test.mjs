import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CATALOG,makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {atelierAssets,renderAtelier} from '../src/web/atelier.js';

const SCENES=['arco-drappi','sposi-anelli','sposi-candele'];

test('le 3 scene di cerimonia sono anche tra le scelte di Paesaggio (in testa) e di Location (sezione Luogo)', ()=>{
 for(const id of SCENES){
  assert.ok(CATALOG.landscapes.some(l=>l.id===id&&l.label),`paesaggio ${id}`);
  assert.ok(CATALOG.venueArts.some(v=>v.id===id&&v.label),`location ${id}`);
  const a=atelierAssets({art:{landscape:id}});
  assert.equal(a.vista,`/assets/atelier/venues/${id}.webp`,'usa lo stesso file della location, senza copie');
  assert.ok(existsSync(new URL(`../src/web${a.vista}`,import.meta.url)));
  const d=makeInvitation('rosa-avorio');d.design.art={...d.design.art,landscape:id,venueArt:id};
  assert.equal(validateConfig(d).valid,true,id);
  const html=renderAtelier(d);
  assert.match(html,new RegExp(`<div class="wc vista [a-z]+ pano shape-[a-z]+"[^>]*><img src="/assets/atelier/venues/${id}\.webp"`));
  assert.match(html,new RegExp(`loc-art shape-[a-z]+"[^>]*><img src="/assets/atelier/venues/${id}\.webp"`));
 }
});
