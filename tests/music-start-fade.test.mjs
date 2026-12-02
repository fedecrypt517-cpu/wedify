import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMusic} from '../src/web/invite-runtime.js';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
let last;
class FakeAudio{
 constructor(){last=this;this.l={};this.readyState=0;this.paused=true;this._v=1;this.currentTime=0;this.order=[]}
 set volume(v){if(!FakeAudio.fixed)this._v=v}get volume(){return this._v}
 set src(v){this.order.push('src');this._s=v}get src(){return this._s}
 set crossOrigin(v){this.order.push('cors');this._c=v}get crossOrigin(){return this._c}
 addEventListener(t,f){(this.l[t]??=[]).push(f)}removeEventListener(){}
 play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}
 fire(t){this.readyState=1;(this.l[t]||[]).forEach(f=>f())}
}
const ramps=[];
class FakeCtx{constructor(){this.currentTime=3;this.destination={}}
 createGain(){const g={value:1,setValueAtTime:(v,t)=>ramps.push(['set',v,t]),linearRampToValueAtTime:(v,t)=>ramps.push(['ramp',v,t]),cancelScheduledValues(){}};return {gain:g,connect:x=>x}}
 createMediaElementSource(){return {connect:x=>x}}resume(){}close(){}}
globalThis.Audio=FakeAudio;globalThis.requestAnimationFrame=()=>0;globalThis.performance??={now:()=>0};
const doc=m=>({music:{src:'/media/x.mp3',volume:.8,startAtSeconds:42.5,fadeInMs:3000,...m}});

test('la musica parte dal punto scelto anche se il brano non è ancora caricato (Safari ignora il salto prima)', async ()=>{
 FakeAudio.fixed=false;delete globalThis.AudioContext;
 const m=createMusic(doc());m.play();
 assert.equal(last.currentTime,0,'prima dei metadati il salto verrebbe perso');
 last.fire('loadedmetadata');
 assert.equal(last.currentTime,42.5);
 assert.equal(last.volume,0,'con la dissolvenza parte dal silenzio');
});

test('su iPhone e iPad la dissolvenza passa da Web Audio, perché il volume è di sola lettura', async ()=>{
 FakeAudio.fixed=true;globalThis.AudioContext=FakeCtx;ramps.length=0;
 const m=createMusic(doc());
 assert.deepEqual(last.order,['cors','src'],'crossOrigin prima della sorgente');
 m.play();last.fire('loadedmetadata');await new Promise(r=>setTimeout(r,0));
 assert.deepEqual(ramps,[['set',0,3],['ramp',.8,6]]);
 FakeAudio.fixed=false;delete globalThis.AudioContext;
});

test('nello studio si ascolta il brano e si sceglie il momento esatto e la dissolvenza', ()=>{
 assert.match(app,/data-music-start/);
 assert.match(app,/data-music-here/);
 assert.match(app,/data-music-try/);
 assert.match(app,/data-music-fade/);
 assert.match(app,/updateDocField\('music\.startAtSeconds',/);
 assert.match(app,/updateDocField\('music\.fadeInMs',/);
});

test('il tasto Musica toglie e ridà l\'audio senza fermare il brano e senza mostrare l\'avviso',async()=>{
 FakeAudio.fixed=false;delete globalThis.AudioContext;
 const cls=new Set(),button={classList:{toggle:(c,v)=>v?cls.add(c):cls.delete(c)}},warning={hidden:true};
 const m=createMusic(doc({fadeInMs:0}),{button,warning});m.play();await Promise.resolve();await Promise.resolve();
 assert.equal(last.paused,false);assert.ok(cls.has('is-on'));
 m.toggle();
 assert.equal(last.paused,false,'il brano continua');assert.equal(last.muted,true,'solo muto');
 assert.equal(warning.hidden,true,'niente avviso');assert.ok(!cls.has('is-on'));
 m.toggle();
 assert.equal(last.muted,false);assert.equal(last.paused,false);assert.equal(warning.hidden,true);assert.ok(cls.has('is-on'));
});

test('su iPhone (volume fisso) il muto passa dal guadagno Web Audio, senza fermare il brano',async()=>{
 FakeAudio.fixed=true;globalThis.AudioContext=FakeCtx;ramps.length=0;
 const warning={hidden:true},m=createMusic(doc({fadeInMs:0}),{warning});m.play();await Promise.resolve();await Promise.resolve();
 m.toggle();assert.equal(last.paused,false);assert.deepEqual(ramps.at(-1),['set',0,3]);assert.equal(warning.hidden,true);
 m.toggle();assert.deepEqual(ramps.at(-1),['set',.8,3]);
 delete globalThis.AudioContext;FakeAudio.fixed=false;
});
