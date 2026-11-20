// Entry serverless per Vercel: stesso server Node, inizializzato una volta per istanza.
import {fileURLToPath} from 'node:url';
import {createServer} from '../src/server/api.mjs';
import {loadProviders} from '../src/server/providers.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
let ready;
async function init(){
 if(process.env.DEMO_MODE==='true')throw new Error('DEMO_MODE non ammesso su Vercel: la demo resta solo in locale.');
 const providers=await loadProviders({demo:false});
 const server=await createServer({root,demo:false,appOrigin:process.env.APP_ORIGIN,trustProxy:true,...providers});
 return server.listeners('request')[0];
}
export default async function handler(req,res){
 ready??=init().catch(e=>{ready=null;throw e});
 (await ready)(req,res);
}
