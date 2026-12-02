// Deploy di staging tramite API REST di Vercel (la CLI su questo PC è bloccata dall'antivirus).
// Uso: VERCEL_TOKEN nel .env (mai committato), poi `node --env-file=.env scripts/deploy-staging.mjs`.
// Carica solo i file necessari al runtime; nessun segreto viene inviato (le variabili sono nel progetto).
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const token=process.env.VERCEL_TOKEN;
const team=process.env.VERCEL_TEAM_ID||'team_AII3KhqFzvtXUJ2NlMszDMyG';
const project=process.env.VERCEL_PROJECT||'velora-staging';
if(!token)throw new Error('VERCEL_TOKEN mancante nel .env');

const INCLUDE=['api','src','config','deploy','vercel.json','package.json'];
async function walk(p){const s=await stat(p);if(s.isFile())return [p];return (await Promise.all((await readdir(p)).map(n=>walk(join(p,n))))).flat()}
const files=(await Promise.all(INCLUDE.map(x=>walk(join(root,x))))).flat();

const api=(path,opts={})=>fetch(`https://api.vercel.com${path}${path.includes('?')?'&':'?'}teamId=${team}`,{...opts,headers:{authorization:`Bearer ${token}`,...opts.headers}});
const manifest=[];
for(const f of files){
 const data=await readFile(f);const sha=createHash('sha1').update(data).digest('hex');
 const res=await api('/v2/files',{method:'POST',body:data,headers:{'content-type':'application/octet-stream','x-vercel-digest':sha,'content-length':String(data.length)}});
 if(!res.ok)throw new Error(`Upload fallito ${f}: ${res.status} ${await res.text()}`);
 manifest.push({file:relative(root,f).split(sep).join('/'),sha,size:data.length});
}
const res=await api('/v13/deployments?skipAutoDetectionConfirmation=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:project,project,target:'production',files:manifest,regions:JSON.parse(await readFile(join(root,'vercel.json'),'utf8')).regions,projectSettings:{framework:null,buildCommand:null,installCommand:'',outputDirectory:null}})});
const out=await res.json();
if(!res.ok)throw new Error(`Deploy fallito: ${res.status} ${JSON.stringify(out.error||out)}`);
console.log(`File caricati: ${manifest.length}\nDeployment: ${out.id}\nURL: https://${out.url}\nStato: ${out.readyState}`);
