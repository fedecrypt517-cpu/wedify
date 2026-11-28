import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEMPLATES} from '../src/domain/catalog.mjs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const src=app.match(/function templateDecos\([\s\S]*?\n/)?.[0];
const templateDecos=src&&new Function(`${src};return templateDecos`)();

test('cambiare template nell\'editor porta anche i decori extra del template', ()=>{
 assert.ok(templateDecos,'manca templateDecos in app.js');
 const t=TEMPLATES.find(x=>x.id==='cigni-gigli');
 const r=templateDecos(t,{names:{dx:3},'custom-abcd':{dx:1}});
 assert.deepEqual(r.decorations.map(c=>c.piece),['xSwansLilies','xSwans']);
 assert.deepEqual(r.textBoxes[r.decorations[0].id],t.decos[0].box);
 assert.deepEqual(r.textBoxes.names,{dx:3},'le posizioni dei testi restano');
 assert.equal(r.textBoxes['custom-abcd'],undefined,'i decori del template precedente spariscono');
 assert.deepEqual(templateDecos(TEMPLATES.find(x=>!x.decos),{}).decorations,[]);
 assert.match(app,/\.\.\.templatePreview\(t\),\.\.\.templateDecos\(t,d\.design\.textBoxes\)/);
});
