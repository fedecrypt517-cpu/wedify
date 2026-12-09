// Entry serverless per Vercel: stesso server Node, inizializzato una volta per istanza.
import {fileURLToPath} from 'node:url';
import {createHmac} from 'node:crypto';
import {createServer} from '../src/server/api.mjs';
import {loadProviders} from '../src/server/providers.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
let ready;
async function init(){
 if(process.env.DEMO_MODE==='true')throw new Error('DEMO_MODE non ammesso su Vercel: la demo resta solo in locale.');
 const providers=await loadProviders({demo:false});
 // Chiave dello scudo uguale su ogni istanza: derivata da un segreto già presente, mai inviata al browser.
 const secret=process.env.SHIELD_SECRET||process.env.SUPABASE_SERVICE_ROLE_KEY,shieldKey=secret?createHmac('sha256',secret).update('wedify-shield-v1').digest():null;
 const server=await createServer({root,demo:false,appOrigin:process.env.APP_ORIGIN,trustProxy:true,shieldKey,drafts:process.env.VERCEL_ENV==='preview',...providers});
 return server.listeners('request')[0];
}
export default async function handler(req,res){
 ready??=init().catch(e=>{ready=null;throw e});
 (await ready)(req,res);
}
