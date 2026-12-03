// Maschera, non controllo d'accesso: chi visita il sito riceve comunque ciò che il browser deve disegnare.
// Catalogo, documenti, grafiche e codice dell'atelier rispondono solo alle pagine del sito che li usano;
// aperti a mano nella barra, da altri siti o da script che non hanno visitato il sito ricevono 404.
import {createHmac,timingSafeEqual} from 'node:crypto';
import {readCookie} from './auth-routes.mjs';

const NAME='wd_v',TTL=30*864e5;
export function createShield(key,{secure=true}={}){
 const sign=t=>createHmac('sha256',key).update('wd_v1.'+t).digest('base64url');
 const valid=req=>{
  const [t,s]=readCookie(req,NAME).split('.');if(!t||!s)return false;
  const age=Date.now()-parseInt(t,36),a=Buffer.from(sign(t)),b=Buffer.from(s);
  return age>=0&&age<TTL&&a.length===b.length&&timingSafeEqual(a,b);
 };
 return {
  // Rinnovato a ogni pagina caricata: chi usa il sito non lo vede mai scadere.
  cookie:()=>{const t=Date.now().toString(36);return `${NAME}=${t}.${sign(t)}; Path=/; Max-Age=${TTL/1000}; HttpOnly; SameSite=Lax${secure?'; Secure':''}`},
  // I browser recenti dicono da dove parte la richiesta; quelli vecchi (senza Sec-Fetch) passano con il solo cookie.
  fromSite:req=>{
   const site=req.headers['sec-fetch-site'];
   if(site!==undefined&&(site!=='same-origin'||req.headers['sec-fetch-dest']==='document'))return false;
   return valid(req);
  },
 };
}
