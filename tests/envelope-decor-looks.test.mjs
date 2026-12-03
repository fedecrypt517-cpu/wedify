import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {makeInvitation,validateConfig} from '../src/domain/catalog.mjs';
import {renderAtelier} from '../src/web/atelier.js';
import {atelierThumb} from '../src/web/atelier-thumb.js';
import {envTint} from '../src/web/envelope-colors.js';
import {boxStyle,textBoxErrors,DECO_LOOKS} from '../src/web/text-boxes.js';

const WIDE=['floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom'];
const read=f=>readFileSync(new URL(`../src/web/${f}`,import.meta.url),'utf8');
const withEnv=(env,color)=>{const d=makeInvitation('rosa-avorio');d.design.art={...d.design.art,envelope:env,envelopeColor:color};return d};

test('la tinta della busta colora la carta in base alla luminosità, non moltiplicando l\'avorio', ()=>{
 const m=envTint('navy').svg.match(/values="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
 assert.ok(m.slice(0,3).every(v=>v>0),'il rosso dipende da R, G e B (luminanza)');
 assert.ok(m[1]>m[0]&&m[1]>m[2],'il verde pesa di più nella luminanza');
});

test('rilievi e fiori delle buste orizzontali restano del loro colore sopra la tinta', ()=>{
 for(const env of WIDE)for(const part of ['body','flap-out'])
  assert.ok(existsSync(new URL(`../src/web/assets/atelier/envelopes/${env}-${part}-decor.webp`,import.meta.url)),`${env}-${part}-decor`);
 const html=renderAtelier(withEnv('gold-rose','navy'));
 assert.match(html,/<img class="body decor" src="[^"]*gold-rose-body-decor\.webp"/);
 assert.match(html,/<img class="out decor" src="[^"]*gold-rose-flap-out-decor\.webp"/);
 assert.doesNotMatch(renderAtelier(withEnv('gold-rose','natural')),/-decor\.webp/,'senza tinta niente immagini in più');
 assert.match(atelierThumb(withEnv('emb-lily','sage').design),/class="at-body at-decor"/);
 assert.match(read('atelier.css'),/\.atelier\[data-envc\] :is\(\.env,\.flap\) img\.decor\{filter:none\}/);
 assert.match(read('studio.css'),/\.at-thumb\[data-envc\] \.at-env img\.at-decor\{filter:none\}/);
});

test('stili artistici dei decori e dei paesaggi (29/11): acquerello, botanico, rilievo a secco, incisione, editoriale, boho', ()=>{
 assert.deepEqual(Object.keys(DECO_LOOKS),['romantic','fineart','emboss','etching','editorial','boho']);
 assert.equal(boxStyle({look:'nope'}),'');
 assert.match(boxStyle({look:'etching'}),/--look:url\(#look-etching\)/);
 assert.match(boxStyle({look:'sepia'}),/--look:/,'gli stili di prima restano validi e diventano uno dei nuovi');
 assert.deepEqual(textBoxErrors({'hero-ctl':{look:'emboss'},'custom-abcd':{look:''},'hero-cbr':{look:'gold'}}),[]);
 assert.equal(textBoxErrors({'hero-ctl':{look:'blur(9px)'}}).length,1);
 assert.match(read('atelier.css'),/\.atelier \[data-tb\]\[style\*="--look"\] img\{filter:var\(--look\)\}/);
 const d=makeInvitation('rosa-avorio');d.design.textBoxes={...d.design.textBoxes,'hero-ctl':{look:'emboss'}};
 assert.equal(validateConfig(d).valid,true);
 assert.match(renderAtelier(d),/<filter id="look-emboss"/);
 assert.doesNotMatch(renderAtelier(makeInvitation('rosa-avorio')),/look-emboss/);
 for(const v of ['sepia','pencil','gold','pastel','theme'])assert.doesNotMatch(read('app.js'),new RegExp(`data-value="${v}"`));
});

test('un decoro selezionato si modifica nel pannello delle proprietà, con la scelta dello stile', ()=>{
 const app=read('app.js');
 assert.match(app,/const sel=boxEditor\(doc\)[^\n]*\n if\(sel&&step!=='sections'\)return/);
 assert.match(app,/data-choose="design\.textBoxes\.\$\{k\}\.look"/);
 assert.match(app,/florals:\(\)=>boxEditor\(doc,true\)\+decoPicker\(doc\)/);
});
