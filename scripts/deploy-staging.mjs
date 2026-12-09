// Deploy di staging tramite API REST di Vercel (la CLI su questo PC è bloccata dall'antivirus).
// Uso: VERCEL_TOKEN nel .env (mai committato), poi `node --env-file=.env scripts/deploy-staging.mjs` (sito pubblico)
// oppure `... scripts/deploy-staging.mjs --progettazione`: anteprima protetta con le bozze, su un indirizzo fisso.
// Carica solo i file necessari al runtime; nessun segreto viene inviato (le variabili sono nel progetto).
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {INCLUDE,walk,protect} from './protect.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const token=process.env.VERCEL_TOKEN;
const team=process.env.VERCEL_TEAM_ID||'team_AII3KhqFzvtXUJ2NlMszDMyG';
const project=process.env.VERCEL_PROJECT||'wedify';
// Progettazione: anteprima Vercel (protetta dal login Vercel, bozze visibili), mai la produzione.
const design=process.argv.includes('--progettazione'),DESIGN_HOST='wedify-progettazione.vercel.app';
if(!token)throw new Error('VERCEL_TOKEN mancante nel .env');

const files=(await Promise.all(INCLUDE.map(x=>walk(join(root,x))))).flat();
const api0=(path)=>fetch(`https://api.vercel.com${path}?teamId=${team}`,{headers:{authorization:`Bearer ${token}`}});
// Il codice offuscato si lega ai domini pubblici del progetto (quelli registrati su Vercel), non all'APP_ORIGIN locale.
if(design)process.env.LOCK_HOSTS=DESIGN_HOST;
else{const r=await api0(`/v9/projects/${project}/domains`),d=await r.json();if(!r.ok)throw new Error(`Domini del progetto non leggibili: ${r.status}`);
 process.env.LOCK_HOSTS=(d.domains||[]).filter(x=>!x.redirect).map(x=>x.name).join(',');
 if(!process.env.LOCK_HOSTS)throw new Error('Nessun dominio pubblico: deploy fermato per non legare il codice al dominio sbagliato');
 console.log('Codice legato a:',process.env.LOCK_HOSTS)}

const api=(path,opts={})=>fetch(`https://api.vercel.com${path}${path.includes('?')?'&':'?'}teamId=${team}`,{...opts,headers:{authorization:`Bearer ${token}`,...opts.headers}});
// Prima si crea il deployment col solo elenco dei file: Vercel risponde con quelli che non ha già,
// e si caricano solo quelli (il piano free ha un tetto di 5000 caricamenti al giorno).
const manifest=[],bytes={};
for(const f of files){const rel=relative(root,f).split(sep).join("/"),data=await protect(rel,await readFile(f)),sha=createHash('sha1').update(data).digest('hex');bytes[sha]=data;manifest.push({file:rel,sha,size:data.length})}
const create=()=>api('/v13/deployments?skipAutoDetectionConfirmation=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:project,project,...(design?{}:{target:'production'}),files:manifest,regions:JSON.parse(readFileSync(join(root,'vercel.json'),'utf8')).regions,projectSettings:{framework:null,buildCommand:null,installCommand:'',outputDirectory:null}})});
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

if(design){// l'indirizzo fisso si aggancia quando il deployment è pronto
 let st=out.readyState;for(let i=0;i<60&&!['READY','ERROR','CANCELED'].includes(st);i++){await new Promise(r=>setTimeout(r,3000));st=(await (await api(`/v13/deployments/${out.id}`)).json()).readyState}
 if(st!=='READY')throw new Error('Anteprima non pronta: '+st);
 const al=await api(`/v2/deployments/${out.id}/aliases`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({alias:DESIGN_HOST})});
 if(!al.ok)throw new Error('Indirizzo di progettazione non assegnato: '+al.status+' '+await al.text());
 console.log('Progettazione: https://'+DESIGN_HOST);
}
