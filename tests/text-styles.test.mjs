import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {STYLE_FIELDS} from '../src/web/text-boxes.js';

const withStyles=list=>{const d=makeInvitation('rosa-avorio');d.design.textStyles=list;return validateConfig(d).valid};
const ok={id:'custom-st01',name:'Titoli oro',font:'alexbrush',color:'#4f5e43',bold:false,italic:true,underline:true,scale:1.4,align:'center',style:'gold'};
test('stili di testo salvati nell\'invito: campi in lista, nome breve, al massimo 20', ()=>{
 assert.deepEqual(STYLE_FIELDS,['font','color','bold','italic','underline','scale','align','style']);
 assert.equal(withStyles([ok]),true);
 assert.equal(withStyles([{...ok,name:''}]),false);
 assert.equal(withStyles([{...ok,name:'x'.repeat(41)}]),false);
 assert.equal(withStyles([{...ok,dx:3}]),false);
 assert.equal(withStyles([{...ok,color:'red'}]),false);
 assert.equal(withStyles([{...ok,id:'x'}]),false);
 assert.equal(withStyles([ok,{...ok}]),false,'id doppio');
 assert.equal(withStyles(Array.from({length:21},(_,i)=>({...ok,id:`custom-st${String(i).padStart(2,'0')}`}))),false);
});
