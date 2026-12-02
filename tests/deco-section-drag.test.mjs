import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const app=read('app.js'),invite=read('invite.js');

test('la parte dell\'invito per i decori nuovi è quella che si vede nell\'anteprima', ()=>{
 assert.match(invite,/type:'WEDIFY_SECTION',section:sec,open\}/,'l\'anteprima comunica la sezione visibile');
 assert.match(app,/e\.data\?\.type==='WEDIFY_SECTION'/);
 assert.doesNotMatch(app,/<select id="deco-add-section">/,'niente scelta manuale');
 assert.match(app,/addDeco\(el\.dataset\.decoAdd,el\.dataset\.mirror==='1',state\.viewSection\)/);
});

test('da computer un decoro del catalogo si trascina nell\'anteprima', ()=>{
 assert.match(app,/class="deco-btn" draggable="true" data-deco-add/);
 assert.match(app,/setData\('application\/x-wedify-deco'/);
 assert.match(invite,/addEventListener\('drop'/);
 assert.match(invite,/type:'WEDIFY_DECO_DROP'/);
 assert.match(app,/e\.data\?\.type==='WEDIFY_DECO_DROP'\)addDeco\(e\.data\.piece,e\.data\.mirror,e\.data\.section,e\.data\.box\)/);
});

test('l\'anteprima ricorda lo scorrimento reale, non quello di partenza', ()=>{
 const atelier=read('atelier.js');
 assert.match(atelier,/store\.setItem\('wedify-atelier-y',String\(Math\.round\(window\.scrollY\)\)\)/);
});
