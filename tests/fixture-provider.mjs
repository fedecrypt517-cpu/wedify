import {createStore} from '../src/server/store.mjs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
export async function makeProviders(env){
 return {authProvider:{verifyRequest:async()=>({id:'u1',token:'t'})},storageProvider:{upload:async()=>({url:'https://x/y'})},storeFactory:async()=>createStore(join(tmpdir(),`velora-vercel-${process.pid}.json`))};
}
