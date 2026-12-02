import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const style=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const studio=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
// l'ultima regola con quel selettore è quella che vince
const rule=(css,sel)=>[...css.matchAll(new RegExp('(?:^|\\})'+sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{[^}]*\\}','gm'))].map(m=>m[0]).filter(r=>/border-radius/.test(r)).at(-1)??'';

test('bottoni d\'azione con angoli appena arrotondati (8px), non a pillola (scelta B, 02/12/2026)', ()=>{
 for(const [css,sel] of [[style,'.primary-button,.outline-button'],[style,'.layout.guest .top-actions .outline-button,.layout.guest .top-actions .primary-button'],[style,'.lp-primary'],[style,'.home-btn'],[studio,'.studio-top-btn,.studio-publish'],[studio,'.admin-btn']]){
  const r=rule(css,sel);
  assert.ok(r,`manca ${sel}`);
  assert.match(r,/border-radius:8px/,sel);
  assert.doesNotMatch(r,/border-radius:999px/,sel);
 }
});
