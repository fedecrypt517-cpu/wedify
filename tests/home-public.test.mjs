import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const api=readFileSync(new URL('../src/server/api.mjs',import.meta.url),'utf8');
const fn=name=>{const i=app.indexOf(name);assert.ok(i>=0,name);return app.slice(i,app.indexOf('\n}',i))};

test('senza sessione la prima pagina è la home con le anteprime dei template',()=>{
 assert.match(fn('async function route('),/e\.auth\)return currentPage\(\)==='studio'\?homePage\(\):authPage\('login'\)/);
 const home=fn('async function homePage(');
 assert.match(home,/api\('\/api\/catalog'\)/);
 assert.match(home,/atelierThumb\(templatePreview\(t\)\)/);
 assert.match(home,/data-nav="\/prova\?template=\$\{t\.id\}"/);
 assert.match(home,/data-nav="\/accedi"/);
});

test('l\'accesso vive su /accedi e dopo il login si torna allo studio',()=>{
 assert.match(app,/login:'\/accedi'/);
 assert.match(fn('async function route('),/currentPage\(\)==='login'\)return authPage\('login'\)/);
 assert.match(fn('async function submitAuth('),/if\(currentPage\(\)==='login'\)history\.replaceState\(\{\},'','\/'\)/);
 assert.doesNotMatch(app,/data-nav="\/">Ho già un account/);
 assert.match(api,/'\/accedi'\]\.includes\(pathname\)/);
});
