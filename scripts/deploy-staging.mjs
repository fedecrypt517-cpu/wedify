// Deploy di staging tramite API REST di Vercel (la CLI su questo PC è bloccata dall'antivirus).
// Uso: VERCEL_TOKEN nel .env (mai committato), poi `node --env-file=.env scripts/deploy-staging.mjs`.
// Carica solo i file necessari al runtime; nessun segreto viene inviato (le variabili sono nel progetto).
import {readFile,readdir,stat} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const token=process.env.VERCEL_TOKEN;
const team=process.env.VERCEL_TEAM_ID||'team_AII3KhqFzvtXUJ2NlMszDMyG';
const project=process.env.VERCEL_PROJECT||'wedify';
if(!token)throw new Error('VERCEL_TOKEN mancante nel .env');

const INCLUDE=['api','src','config','deploy','vercel.json','package.json'];
async function walk(p){const s=await stat(p);if(s.isFile())return [p];return (await Promise.all((await readdir(p)).map(n=>walk(join(p,n))))).flat()}
const files=(await Promise.all(INCLUDE.map(x=>walk(join(root,x))))).flat();

const api=(path,opts={})=>fetch(`https://api.vercel.com${path}${path.includes('?')?'&':'?'}teamId=${team}`,{...opts,headers:{authorization:`Bearer ${token}`,...opts.headers}});
// Prima si crea il deployment col solo elenco dei file: Vercel risponde con quelli che non ha già,
// e si caricano solo quelli (il piano free ha un tetto di 5000 caricamenti al giorno).
const manifest=[],bytes={};
for(const f of files){const data=await readFile(f),sha=createHash('sha1').update(data).digest('hex');bytes[sha]=data;manifest.push({file:relative(root,f).split(sep).join('/'),sha,size:data.length})}
const create=()=>api('/v13/deployments?skipAutoDetectionConfirmation=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:project,project,target:'production',files:manifest,regions:JSON.parse(readFileSync(join(root,'vercel.json'),'utf8')).regions,projectSettings:{framework:null,buildCommand:null,installCommand:'',outputDirectory:null}})});
let res=await create(),out=await res.json(),uploaded=0;
if(!res.ok&&out.error?.code==='missing_files'){
 for(const sha of out.error.missing){const data=bytes[sha];
  const up=await api('/v2/files',{method:'POST',body:data,headers:{'content-type':'application/octet-stream','x-vercel-digest':sha,'content-length':String(data.length)}});
  if(!up.ok)throw new Error(`Upload fallito ${manifest.find(m=>m.sha===sha).file}: ${up.status} ${await up.text()}`);uploaded++}
 res=await create();out=await res.json();
}
if(!res.ok)throw new Error(`Deploy fallito: ${res.status} ${JSON.stringify(out.error||out)}`);
console.log(`File: ${manifest.length}, caricati ora: ${uploaded}
Deployment: ${out.id}
URL: https://${out.url}
Stato: ${out.readyState}`);
