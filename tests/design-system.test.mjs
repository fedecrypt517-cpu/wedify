import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/web/'+f,import.meta.url),'utf8');
const style=read('style.css'),studio=read('studio.css');

test('tutte le pagine usano i caratteri della landing: Cormorant per i titoli, Inter per i testi',()=>{
 assert.match(style,/^:root\{[^}]*--font-serif:'Cormorant Garamond',Garamond,Georgia,serif;--font-sans:Inter,'Segoe UI',system-ui,sans-serif;font-family:var\(--font-sans\)/);
 for(const [n,css] of [['style.css',style],['studio.css',studio]]){
  const rest=css.replace(/--font-serif:[^;]*;--font-sans:[^;]*;/,'');
  assert.doesNotMatch(rest,/Georgia|Arial|-apple-system/,n);
 }
});

test('colori della landing in tutto il sito',()=>{
 for(const v of ['--bg:#f7eee4','--surface:#fdf8f1','--paper:#f3ebdd','--line:#e8dccb','--ink:#16170c','--muted:#6f6555','--accent:#977443','--accent-dark:#604526','--soft:#f3ebdd'])assert.ok(style.startsWith(':root{')&&style.slice(0,600).includes(v),v);
 assert.doesNotMatch(style+studio,/#765a3a|#fffdfa|#f5f3ef/i);
});

test('bottoni con angoli appena arrotondati come nella landing: principale verde oliva, secondario con bordo sottile',()=>{
 assert.match(style,/\.primary-button,\.outline-button\{[^}]*border-radius:8px[^}]*font:500 16px var\(--font-serif\)/);
 assert.match(style,/\.primary-button\{background:#45401a;border:1px solid #45401a;color:white/);
 assert.match(style,/\.outline-button\{background:#fbf5ecd9;border:1px solid #aba386;color:var\(--ink\)\}/);
});

test('numeri normali ovunque, barra in alto senza scorrimento, link di accesso a capo',()=>{
 assert.match(style,/\*\{font-variant-numeric:lining-nums!important\}/);
 assert.match(style,/\.top-brand small\{white-space:nowrap\}/);
 assert.match(style,/\.white-card \.project-buttons\{flex-wrap:wrap/);
 assert.match(style,/@media\(max-width:1440px\)\{\.topnav \.nav-symbol,\.topbar \.server-status\{display:none\}\}/);
});
