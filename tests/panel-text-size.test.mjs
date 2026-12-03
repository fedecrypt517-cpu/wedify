import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/web/studio.css',import.meta.url),'utf8');
test('pannelli dello studio con testi leggibili',()=>{
 assert.match(css,/\.step-group-body \.prop-field>span\{font-size:14px\}/);
 assert.match(css,/\.studio-pane \.prop-field select,\.studio-pane \.prop-field input\{font-size:14\.5px;min-height:38px\}/);
 assert.match(css,/\.sec-item\{font-size:14\.5px\}/);
});
