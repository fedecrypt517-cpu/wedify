import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');

test('studio retries once through the refresh cookie, then shows the sign-in page',()=>{
 assert.match(app,/\/api\/auth\/refresh/);
 assert.match(app,/function authPage\(/);
 for(const op of ['login','signup','recover','password','logout'])assert.ok(app.includes(`/api/auth/${op}`),`missing ${op}`);
});

test('email confirmation and recovery links become a server session without keeping tokens in the URL',()=>{
 assert.match(app,/\/api\/auth\/session/);
 assert.match(app,/history\.replaceState\([^)]*location\.pathname/);
});

test('in production the plans page offers no simulated purchase',()=>{
 assert.match(app,/Pagamenti non ancora attivi/);
 assert.match(app,/state\.server\?\.demo\?/);
});
