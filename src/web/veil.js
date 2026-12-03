// Nomi delle grafiche illeggibili online: ogni /assets/... (tranne le musiche, catalogo pubblico) diventa /v/<codice>
// prima che il browser lo chieda; il server lo decodifica. Si attiva solo se la pagina ha data-veil (lo mette il server online).
// È un mascheramento: rende illeggibili rete e pagina, non è una cifratura.
const K='wd·veil·26';
const b64=s=>btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const xor=s=>{let o='';for(let i=0;i<s.length;i++)o+=String.fromCharCode(s.charCodeAt(i)^K.charCodeAt(i%K.length)&127);return o};
export const veilPath=p=>'/v/'+b64(xor(p.slice(8)));
export function unveilPath(code){
 if(!/^[A-Za-z0-9_-]{4,300}$/.test(code))return null;
 try{return '/assets/'+xor(atob(code.replace(/-/g,'+').replace(/_/g,'/')))}catch{return null}
}
const RX=/\/assets\/(?!music\/)[a-z0-9_/-]+\.(?:webp|png|jpe?g|svg|woff2)/gi;
export const veilText=t=>typeof t==='string'&&t.includes('/assets/')?t.replace(RX,veilPath):t;

if(typeof document!=='undefined'&&document.documentElement.hasAttribute('data-veil')){
 // Un solo aggancio per tutto il sito: HTML inserito, sorgenti delle immagini, stili e attributi.
 const wrap=(proto,prop)=>{const d=Object.getOwnPropertyDescriptor(proto,prop);Object.defineProperty(proto,prop,{...d,set(v){d.set.call(this,veilText(v))}})};
 wrap(Element.prototype,'innerHTML');wrap(Element.prototype,'outerHTML');wrap(HTMLImageElement.prototype,'src');wrap(CSSStyleDeclaration.prototype,'cssText');
 const ia=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(p,t){return ia.call(this,p,veilText(t))};
 const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){return sa.call(this,n,veilText(v))};
 const sp=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(n,v,p){return sp.call(this,n,veilText(v),p)};
}
