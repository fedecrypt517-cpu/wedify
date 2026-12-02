// Backup e ripristino dei dati Wedify su Supabase, senza dipendenze.
// Uso:  node --env-file=.env scripts/backup.mjs backup            -> backups/<data>/
//       node --env-file=.env scripts/backup.mjs restore <cartella> -> reinserisce (upsert, mai cancellazioni)
// Lo schema non è nel backup: si ricrea con supabase/migrations. Gli utenti di Auth (password) non sono
// esportabili via API: vedi docs/DEPLOY.md, sezione Backup.
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';

// Ordine delle dipendenze (chiavi esterne): il ripristino segue questo ordine.
export const TABLES=['profiles','entitlements','organizations','memberships','projects','published_versions','guest_links','rsvp_responses','orders','webhook_events','audit_events','site_templates','site_settings'];
const PAGE=1000;

function client(url,key,fetch){
  const base=url.replace(/\/$/,'');
  return async(path,{method='GET',body,headers={},raw=false}={})=>{
    const res=await fetch(base+path,{method,headers:{apikey:key,...(body!==undefined&&!raw?{'content-type':'application/json'}:{}),...headers},body:raw?body:body===undefined?undefined:JSON.stringify(body)});
    if(!res.ok)throw new Error(`${method} ${path}: ${res.status}`);
    return res;
  };
}

export async function backup({url,key,fetch=globalThis.fetch,out}){
  const call=client(url,key,fetch),rows={};
  await mkdir(join(out,'tables'),{recursive:true});
  for(const t of TABLES){
    const all=[];
    for(let offset=0;;offset+=PAGE){const page=await (await call(`/rest/v1/${t}?select=*&limit=${PAGE}&offset=${offset}`)).json();all.push(...page);if(page.length<PAGE)break}
    await writeFile(join(out,'tables',t+'.json'),JSON.stringify(all));rows[t]=all.length;
  }
  // Media: una cartella per utente (id), file piatti dentro.
  const list=async prefix=>{const all=[];for(let offset=0;;offset+=PAGE){const page=await (await call('/storage/v1/object/list/media',{method:'POST',body:{prefix,limit:PAGE,offset}})).json();all.push(...page);if(page.length<PAGE)break}return all};
  let files=0;
  for(const folder of (await list('')).filter(x=>x.id===null))
    for(const f of (await list(folder.name)).filter(x=>x.id)){
      const path=`${folder.name}/${f.name}`,dest=join(out,'media',path);
      await mkdir(dirname(dest),{recursive:true});
      await writeFile(dest,Buffer.from(await (await call(`/storage/v1/object/media/${path}`)).arrayBuffer()));files++;
    }
  await writeFile(join(out,'manifest.json'),JSON.stringify({createdAt:new Date().toISOString(),rows,files},null,2));
  return {rows,files};
}

export async function restore({url,key,fetch=globalThis.fetch,from}){
  const call=client(url,key,fetch);
  for(const t of TABLES){
    const data=JSON.parse(await readFile(join(from,'tables',t+'.json'),'utf8'));
    for(let i=0;i<data.length;i+=PAGE)await call(`/rest/v1/${t}`,{method:'POST',body:data.slice(i,i+PAGE),headers:{prefer:'resolution=merge-duplicates,return=minimal'}});
  }
  const media=join(from,'media');
  for(const user of await readdir(media).catch(()=>[]))
    for(const name of await readdir(join(media,user)))
      await call(`/storage/v1/object/media/${user}/${name}`,{method:'POST',raw:true,body:await readFile(join(media,user,name)),headers:{'x-upsert':'true'}});
}

if(process.argv[1]?.endsWith('backup.mjs')){
  const [cmd,arg]=process.argv.slice(2),url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error('Servono SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nel .env');
  if(cmd==='backup'){const out=join('backups',new Date().toISOString().replace(/[:.]/g,'-'));console.log(out,await backup({url,key,out}))}
  else if(cmd==='restore'&&arg){await restore({url,key,from:arg});console.log('Ripristino completato da',arg)}
  else console.log('Uso: backup | restore <cartella>');
}
