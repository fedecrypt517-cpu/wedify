import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {makeInvitation,validateConfig,ATELIER} from '../src/domain/catalog.mjs';
import {renderAtelier,atelierAssets} from '../src/web/atelier.js';
const rd=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const css=rd('../src/web/atelier.css'),studio=rd('../src/web/studio.css'),tiers=rd('../src/web/atelier-tiers.js');
const NEW={'bordeaux-rose':'Busta bordeaux con rose','grigio-rosa':'Busta grigio perla con rosa','azzurro-foglie':'Busta azzurra con foglie','avorio-foglie':'Busta avorio con foglie','blu-notte':'Busta blu notte con roselline'};

test('buste nuove: nel catalogo, con livelli, nome, stile busta e miniatura',()=>{
 for(const [id,name] of Object.entries(NEW)){
  assert.ok(ATELIER.envelopes.includes(id),id);
  const d=makeInvitation('suite-salvia');d.design.art.envelope=id;
  assert.deepEqual(validateConfig(d).errors,[],id);
  const a=atelierAssets(d.design);
  for(const k of ['body','flapOut','flapIn'])assert.match(a[k],new RegExp(`envelopes/${id}-`),id+k);
  assert.equal(a.bodyDecor,undefined,id);
  for(const f of ['body','flap-out','flap-in'])assert.ok(existsSync(new URL(`../src/web/assets/atelier/envelopes/${id}-${f}.webp`,import.meta.url)),id+f);
  assert.match(renderAtelier(d,{}),new RegExp(`env-${id}`));
  assert.ok(css.includes(`.atelier.env-${id} .env{`),id);
  assert.ok(studio.includes(`at-wide-${id}{`),id);
  assert.ok(tiers.includes(`'${id}':'${name}'`),id);
 }
});

test('buste nuove: patta interna con la punta in su, esterna con la punta in giù',()=>{
 const out=execFileSync('python',['-c',`
from PIL import Image
import numpy as np,sys
for n in sys.argv[1:]:
  for k in ['flap-in','flap-out']:
    a=np.asarray(Image.open('src/web/assets/atelier/envelopes/%s-%s.webp'%(n,k)).convert('RGBA'))[...,3]
    print(n,k,int((a[2]>128).mean()*100),int((a[-3]>128).mean()*100))`,...Object.keys(NEW)],{encoding:'utf8'});
 for(const l of out.trim().split('\n')){
  const [n,k,top,bot]=l.trim().split(/\s+/);
  if(k==='flap-in'){assert.ok(+bot>90&&+top<40,`${n} ${k} ${top}/${bot}`)}else{assert.ok(+top>90&&+bot<40,`${n} ${k} ${top}/${bot}`)}
 }
});
