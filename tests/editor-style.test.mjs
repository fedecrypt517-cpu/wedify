import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const studio=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
const DECOR=/studio-invite|studio-mini-count|studio-ornament|thumb-seal/;

test('editor: nessuna scritta in serif sotto i 14 px (illeggibile in Cormorant), tranne le prove d\'invito decorative',()=>{
 for(const m of studio.matchAll(/([^{}]*)\{[^}]*font:[^;}]*?(\d+(?:\.\d+)?)px[^;}]*var\(--font-serif\)/g))
  if(+m[2]<14&&!DECOR.test(m[1]))assert.fail(m[1].trim()+' '+m[2]+'px');
});

test('editor: pulsanti della barra con angoli appena arrotondati, Pubblica verde oliva, schede attive e spunte in oliva',()=>{
 assert.match(studio,/\.studio-top-btn,\.studio-publish\{[^}]*border-radius:8px[^}]*border:1px solid #aba386/);
 assert.match(studio,/\.studio-publish\{background:#45401a;border-color:#45401a;color:#fff/);
 assert.match(studio,/\.style-tabs button\.active\{background:#45401a;border-color:#45401a/);
 assert.match(studio,/input\[type=checkbox\],input\[type=radio\],input\[type=range\]\{accent-color:#45401a\}/);
 assert.doesNotMatch(studio,/#3b2c21|#fffdf9|#e3d8cc|#e6dccf|#f3ede4/i);
});
