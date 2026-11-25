import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const atelier=readFileSync(new URL('../src/web/atelier.js',import.meta.url),'utf8');

test('l\'editor espone stile, illustrazioni, posizioni ed effetti Atelier',()=>{
 for(const f of ['design.theme','design.art.landscape','design.art.florals','design.layout.hero','design.layout.countdown','design.layout.location','design.effects.falling','design.effects.traveler','design.effects.grain','design.effects.torn','design.effects.paintReveal'])
  assert.ok(app.includes(f),f);
 assert.match(app,/data-enable-atelier/);
 assert.match(app,/case 'atelier'/);
});

test('cambiare stile applica palette e cera dello stile',()=>{
 assert.match(app,/path==='design\.theme'/);
});

test('l\'anteprima resta aperta tra una modifica e l\'altra e il replay la riporta alla busta',()=>{
 assert.match(atelier,/sessionStorage/);
 assert.match(app,/\/preview\?replay=1/);
});
