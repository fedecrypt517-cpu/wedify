// Offuscamento dei file inviati al browser (JS e CSS di src/web): stessa logica, nomi interni accorciati, niente spazi né commenti.
// Il repository resta leggibile; solo i byte caricati online cambiano. Uso locale per verifica: `node scripts/protect.mjs <cartella>`.
import {transform} from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';
import {veilText} from '../src/web/veil.js';
import {watermark} from './watermark.mjs';
import {readFile,writeFile,mkdir,readdir,stat} from 'node:fs/promises';
import {join,relative,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

export const INCLUDE=['api','src','config','deploy','vercel.json','package.json'];
const PROTECTED=/^src\/web\/[^/]+\.(js|css)$/;
// Motore grafico e flusso dell'invito: oltre alla minificazione, testi e nomi spostati in tabelle cifrate.
// Opzioni leggere (niente flussi appiattiti né codice morto) per non rallentare i telefoni.
export const ENGINE=/^src\/web\/(atelier|atelier-thumb|atelier-tiers|wax-assets|envelope-colors|text-boxes|invite-runtime|shared|app|organizer|organizer-calc|editor-tour|invite|veil)\.js$/;
const OBF={compact:true,sourceType:'module',target:'browser',renameGlobals:false,identifierNamesGenerator:'mangled-shuffled',
 stringArray:true,stringArrayThreshold:0.8,stringArrayRotate:true,stringArrayShuffle:true,stringArrayIndexShift:true,
 stringArrayWrappersCount:1,stringArrayWrappersType:'variable',stringArrayEncoding:[],splitStrings:false,
 controlFlowFlattening:false,deadCodeInjection:false,selfDefending:false,debugProtection:false,transformObjectKeys:false,
 numbersToExpressions:false,simplify:true,unicodeEscapeSequence:false,log:false};
// Secondo livello: il codice gira solo sui domini pubblici del sito (LOCK_HOSTS, li legge il deploy da Vercel); copiato altrove apre una pagina vuota.
// Senza LOCK_HOSTS nessun blocco: meglio un codice non legato che un sito che si apre vuoto.
// I moduli usati anche dal server (Node, senza pagina) restano offuscati ma senza blocco: lì il controllo li farebbe fallire.
export const SERVER_SHARED=/^src\/web\/(atelier-tiers|envelope-colors|organizer-calc|shared|text-boxes|veil)\.js$/;
const lockHosts=()=>String(process.env.LOCK_HOSTS||'').split(',').map(s=>s.trim()).filter(Boolean);
const lock=rel=>lockHosts().length&&!SERVER_SHARED.test(rel)?{domainLock:lockHosts(),domainLockRedirectUrl:'about:blank'}:{};

export async function protect(rel,data){
 if(/^src\/web\/assets\/.+\.(?:webp|png)$/.test(rel))return watermark(rel,data);
 const m=PROTECTED.exec(rel);if(!m)return data;
 // format esm: import/export e nomi esportati restano identici, così moduli e server continuano a trovarsi.
 const r=await transform(data.toString('utf8'),{loader:m[1],minify:true,legalComments:'none',charset:'utf8',...(m[1]==='js'?{format:'esm'}:{})});
 if(m[1]==='css')return Buffer.from(veilText(r.code),'utf8');   // sfondi e font dei fogli di stile con nome illeggibile
 return Buffer.from(ENGINE.test(rel)?JavaScriptObfuscator.obfuscate(r.code,{...OBF,...lock(rel)}).getObfuscatedCode():r.code,'utf8');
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
