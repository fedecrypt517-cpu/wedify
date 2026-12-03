// Offuscamento dei file inviati al browser (JS e CSS di src/web): stessa logica, nomi interni accorciati, niente spazi né commenti.
// Il repository resta leggibile; solo i byte caricati online cambiano. Uso locale per verifica: `node scripts/protect.mjs <cartella>`.
import {transform} from 'esbuild';
import {readFile,writeFile,mkdir,readdir,stat} from 'node:fs/promises';
import {join,relative,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

export const INCLUDE=['api','src','config','deploy','vercel.json','package.json'];
const PROTECTED=/^src\/web\/[^/]+\.(js|css)$/;

export async function protect(rel,data){
 const m=PROTECTED.exec(rel);if(!m)return data;
 // format esm: import/export e nomi esportati restano identici, così moduli e server continuano a trovarsi.
 const r=await transform(data.toString('utf8'),{loader:m[1],minify:true,legalComments:'none',charset:'utf8',...(m[1]==='js'?{format:'esm'}:{})});
 return Buffer.from(r.code,'utf8');
}

export async function walk(p){const s=await stat(p);if(s.isFile())return [p];return (await Promise.all((await readdir(p)).map(n=>walk(join(p,n))))).flat()}

if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const root=fileURLToPath(new URL('..',import.meta.url)),out=process.argv[2];
 if(!out)throw new Error('Indica la cartella di destinazione');
 for(const f of (await Promise.all(INCLUDE.map(x=>walk(join(root,x))))).flat()){
  const rel=relative(root,f).split(sep).join('/'),dest=join(out,rel);
  await mkdir(dirname(dest),{recursive:true});await writeFile(dest,await protect(rel,await readFile(f)));
 }
 console.log('Copia protetta in',out);
}
