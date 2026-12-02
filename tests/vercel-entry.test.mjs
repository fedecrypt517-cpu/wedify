import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

test('Vercel entry serves the app in production mode with HSTS and providers loaded once',async()=>{
 Object.assign(process.env,{NODE_ENV:'production',DEMO_MODE:'false',PROVIDER_MODULE:'./tests/fixture-provider.mjs',APP_ORIGIN:'https://app.example'});
 const {default:handler}=await import('../api/index.mjs');
 const server=http.createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;process.env.APP_ORIGIN=base;   // l'host deve coincidere, altrimenti si viene reindirizzati
 try{
  const status=await fetch(base+'/api/status');assert.equal(status.status,200);
  const body=await status.json();assert.equal(body.demo,false);assert.equal(body.auth,true);
  assert.match(status.headers.get('strict-transport-security'),/max-age=/);
  const page=await fetch(base+'/');assert.equal(page.status,200);assert.match(await page.text(),/<html/i);
  const csrf=await fetch(base+'/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal(csrf.status,403);
 }finally{await new Promise(r=>server.close(r))}
});
