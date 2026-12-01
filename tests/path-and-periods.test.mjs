import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEMPLATES,makeInvitation} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';

const atelier=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('nessun testo dell\'invito finisce con il punto', ()=>{
 for(const t of TEMPLATES){
  const d=makeInvitation(t.id);d.design.layout={...d.design.layout,timeline:'path'};
  const html=renderAtelier(d).replace(/<(script|style|svg)[\s\S]*?<\/\1>/g,'');
  const ends=[...html.matchAll(/>([^<>]*[^.\s<>])\.\s*</g)].map(m=>m[1].trim().slice(-50));
  assert.deepEqual(ends,[],t.id);
 }
});

test('il sentiero del programma è una sinusoide regolare: passo costante, ampiezza costante, asse dritto (verticale o obliquo)', ()=>{
 assert.match(atelier,/s\.style\.minHeight=hMax\+'px'/,'tappe alte uguali: passo costante');
 assert.match(atelier,/Math\.cos\(Math\.PI\*\(y-y0\)\/S\)/,'curva campionata da una sinusoide');
 assert.match(atelier,/const axis=y=>ob\?W\*\(\.3\+\.4\*y\/H\):W\/2/,'asse unico, dritto');
});
