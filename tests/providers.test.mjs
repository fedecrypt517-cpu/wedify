import test from 'node:test';
import assert from 'node:assert/strict';
import {loadProviders} from '../src/server/providers.mjs';

test('demo needs no external providers',async()=>{
 const result=await loadProviders({demo:true,env:{}});
 assert.equal(result.authProvider,null);assert.equal(result.storageProvider,null);
});

test('production refuses to start with no adapter configured',async()=>{
 await assert.rejects(()=>loadProviders({demo:false,env:{}}),/PROVIDER_MODULE/);
});

test('production refuses a provider missing critical adapters',async()=>{
 await assert.rejects(()=>loadProviders({demo:false,env:{PROVIDER_MODULE:'./tests/fixture-partial-provider.mjs'}}),/authProvider|storageProvider|storeFactory/);
});
