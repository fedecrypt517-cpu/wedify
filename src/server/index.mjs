import {createServer} from './api.mjs';
import {resolve} from 'node:path';
import {loadProviders} from './providers.mjs';
const demo=process.env.DEMO_MODE!=='false' && process.env.NODE_ENV!=='production';
if(process.env.NODE_ENV==='production'&&process.env.DEMO_MODE==='true'){
 throw new Error('Impossibile pubblicare DEMO_MODE=true in produzione: le API demo non hanno autenticazione reale.');
}
const port=Number(process.env.PORT||4173);
const host=process.env.HOST||(demo?'127.0.0.1':'0.0.0.0');
if(demo&&!['127.0.0.1','::1','localhost'].includes(host)){
 throw new Error('DEMO MODE deve restare su localhost (127.0.0.1 o ::1): autenticazione reale non attiva.');
}
const providers=await loadProviders({demo});
const server=await createServer({dataPath:resolve(process.env.DATA_PATH||'data/local-dev.json'),root:process.cwd(),demo,drafts:true,appOrigin:demo?null:process.env.APP_ORIGIN,trustProxy:process.env.TRUST_PROXY==='true',...providers});
server.listen(port,host,()=>{
 console.log(`Wedify Studio ${demo?'DEMO locale':'runtime'}: http://${host}:${port}`);
 if(demo)console.log('DEMO MODE: utenti di prova e acquisti simulati. NON ESPORRE PUBBLICAMENTE.');
 else console.log('Produzione: configura Auth, Billing, Storage e Database nel server prima di abilitare lo studio.');
});
