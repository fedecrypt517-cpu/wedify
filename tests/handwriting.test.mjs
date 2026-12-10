import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {HW_MODES,HW_FONTS,HW_DEFAULTS,hwMissing} from '../src/web/handwriting.js';
const dir=new URL('../src/web/assets/handwriting/',import.meta.url);
const font=id=>JSON.parse(readFileSync(new URL(`${id}.json`,dir),'utf8'));
const DEMO='Ezio & Simona\n02 Agosto 2026\nInsieme, verso il nostro per sempre.';

test('cinque scelte nell’editor: nessuna più le quattro modalità di scrittura (10/12/2026)',()=>{
 assert.deepEqual(Object.keys(HW_MODES),['none','handwriting','writeon','stroke','calligraphy']);
 assert.equal(HW_DEFAULTS.pen,false,'pennino nascosto di default');
 assert.equal(Object.keys(HW_FONTS).length,10);
});

test('ogni font ha contorni e tratti di scrittura per testi italiani, numeri e punteggiatura',()=>{
 for(const id of Object.keys(HW_FONTS)){
  assert.ok(existsSync(new URL(`${id}.json`,dir)),id);
  const f=font(id);
  assert.deepEqual(hwMissing(f,DEMO+'àèéìòù ÀÈÉÌÒÙ l’amore 1234567890 !?.,;:'),[],id);
  assert.match(f.license,/SIL Open Font License/,id);
  for(const [c,g] of Object.entries(f.glyphs)){
   if(!g.o)continue;
   assert.ok(g.s.length>0,`${id} ${c}: contorno senza tratti`);
   for(const [w,d] of g.s){assert.ok(w>0,`${id} ${c}`);assert.match(d,/^M-?\d+ -?\d+[CL]/,`${id} ${c}`)}
  }
 }
});

test('i segni staccati (puntino della i, accenti) sono riconosciuti e scritti dopo la lettera',()=>{
 const f=font('moderna');
 for(const c of 'ià'){const s=f.glyphs[c].s;assert.equal(s.at(-1)[2],1,c);assert.ok(!s[0][2],c)}
});

test('il prototipo si vede solo dove si vedono le bozze; i tracciati sono serviti come file statici',()=>{
 const api=readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8');
 assert.ok(api.includes("drafts&&pathname==='/scrittura'"));
 assert.ok(api.includes(String.raw`/^\/assets\/handwriting\/[a-z]+\.json$/`));
 assert.ok(api.includes("'/handwriting.js'"));
});
