import test from 'node:test';
import assert from 'node:assert/strict';
import {boxStyle,textBoxErrors} from '../src/web/text-boxes.js';

test('sottolineato e allineamento diventano stile e sono validati', ()=>{
 assert.match(boxStyle({underline:true}),/text-decoration:underline/);
 assert.match(boxStyle({align:'right'}),/text-align:right/);
 assert.doesNotMatch(boxStyle({align:'middle'}),/text-align/);
 assert.deepEqual(textBoxErrors({'hero-lead':{align:'justify',underline:true}}),[]);
 assert.notDeepEqual(textBoxErrors({'hero-lead':{align:'middle'}}),[]);
 assert.notDeepEqual(textBoxErrors({'hero-lead':{underline:'si'}}),[]);
});
