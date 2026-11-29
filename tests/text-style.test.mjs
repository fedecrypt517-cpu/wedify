import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boxStyle,textBoxErrors,TEXT_STYLES,TEXT_STYLE_LABELS} from '../src/web/text-boxes.js';

const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');

test('ogni testo può essere in grassetto, corsivo e con uno stile di scrittura elegante', ()=>{
 assert.match(boxStyle({bold:true}),/font-weight:700/);
 assert.match(boxStyle({italic:true}),/font-style:italic/);
 assert.doesNotMatch(boxStyle({bold:false,italic:false}),/font-weight|font-style/);
 for(const k of ['caps','smallcaps','gold','silver','engraved','glow'])assert.ok(Object.hasOwn(TEXT_STYLES,k)&&TEXT_STYLE_LABELS[k],k);
 assert.match(boxStyle({style:'caps'}),/text-transform:uppercase/);
 assert.equal(boxStyle({style:'evil'}),'');
 assert.deepEqual(textBoxErrors({'hero-names':{bold:true,italic:false,style:'gold'},'hero-date':{style:''}}),[]);
 for(const b of [{bold:'si'},{italic:1},{style:'red;background:url(x)'}])assert.equal(textBoxErrors({'hero-names':b}).length,1,JSON.stringify(b));
});

test('il pannello del testo selezionato (tenendo premuto) ha grassetto, corsivo e stile di scrittura', ()=>{
 const app=read('app.js');
 assert.match(app,/data-tb-toggle="bold"/);assert.match(app,/data-tb-toggle="italic"/);
 assert.match(app,/data-choose="design\.textBoxes\.\$\{k\}\.style"/);
});

test('nelle miniature della home la busta è centrata e lascia vedere il decoro d\'angolo', ()=>{
 const css=read('style.css');
 assert.match(css,/\.lp-card \.at-thumb\{[^}]*aspect-ratio:4\/3/);
 assert.match(css,/\.lp-card \.at-thumb \.at-env\{top:50%;width:66%\}/);
 assert.match(css,/\.lp-card \.at-thumb \.at-corner\{width:42%\}/);
 assert.match(css,/\.lp-best\{position:absolute;top:-9px;right:12px/,'l\'etichetta non copre il decoro in alto a sinistra');
});
