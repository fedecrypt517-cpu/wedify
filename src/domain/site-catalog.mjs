// Catalogo effettivo del sito: template di codice + template (o versioni modificate) salvati dall'admin + impostazioni.
// Modulo puro: lo usano il server (/api/catalog, /api/admin/*) e i test. Spec 2026-12-01-gestione-template-admin-design.
import {TEMPLATES,FEATURED,validateConfig} from './catalog.mjs';
import {requiredTier} from '../web/atelier-tiers.js';

export const DEFAULT_SETTINGS={bestseller:'rosa-avorio',homeVideo:'rosa-avorio',hidden:[],featured:[...FEATURED],order:[]};
export const MEDIA_ERROR='I template possono usare solo decori ed elementi del catalogo, non file caricati';
const CODE_IDS=new Set(TEMPLATES.map(t=>t.id));
const strings=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[];

export function effectiveCatalog({code=TEMPLATES,rows=[],settings={}}={}){
 const s={...DEFAULT_SETTINGS,...settings},hidden=new Set(strings(s.hidden)),featured=new Set(strings(s.featured)),byId=new Map(rows.map(r=>[r.id,r]));
 const fromRow=(r,isCode)=>({id:r.id,name:r.name,collection:r.collection,description:r.description||'',tier:requiredTier(r.document.design).tier,design:structuredClone(r.document.design),origin:isCode?'code':'db',modified:isCode});
 const fromCode=({featured:_f,bestseller:_b,...t})=>({...t,origin:'code',modified:false});
 const list=[...code.map(t=>byId.has(t.id)?fromRow(byId.get(t.id),true):fromCode(t)),...rows.filter(r=>!code.some(t=>t.id===r.id)).map(r=>fromRow(r,false))];
 // Ordine salvato prima; i template non elencati in coda nell'ordine di partenza; id sconosciuti ignorati.
 const pos=new Map(strings(s.order).map((id,i)=>[id,i])),rank=(t,i)=>pos.has(t.id)?pos.get(t.id):1e6+i;
 const sorted=list.map((t,i)=>[rank(t,i),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const visible=id=>sorted.some(t=>t.id===id&&!hidden.has(id));
 const best=visible(s.bestseller)?s.bestseller:DEFAULT_SETTINGS.bestseller,video=visible(s.homeVideo)?s.homeVideo:DEFAULT_SETTINGS.homeVideo;
 const all=sorted.map(t=>({...t,hidden:hidden.has(t.id),featured:featured.has(t.id),bestseller:t.id===best}));
 return {all,templates:all.filter(t=>!t.hidden),homeVideo:video};
}

export function validateSiteSettings(p={},{ids=[],hidden=[]}={}){
 const e=[],label={bestseller:'Bestseller',homeVideo:'video della home'};
 for(const k of ['hidden','featured','order'])if(k in p&&(!Array.isArray(p[k])||p[k].length>500||p[k].some(x=>typeof x!=='string')))e.push(`Elenco ${k} non valido`);
 const hid=new Set('hidden' in p&&Array.isArray(p.hidden)?p.hidden:hidden);
 for(const k of ['bestseller','homeVideo']){
  if(!(k in p))continue;
  if(typeof p[k]!=='string'||!ids.includes(p[k]))e.push(`Template del ${label[k]} inesistente`);
  else if(hid.has(p[k]))e.push(`Il template scelto come ${label[k]} è nascosto`);
 }
 if('hidden' in p&&ids.length&&ids.every(id=>hid.has(id)))e.push('Deve restare almeno un template pubblico');
 return e;
}

export function validateAdminTemplate({id,name,description='',collection,document}={},{collections=[]}={}){
 const e=[];
 if(typeof id!=='string'||!/^[a-z0-9-]{3,40}$/.test(id))e.push('Codice del template non valido (3-40 lettere minuscole, numeri o trattini)');
 if(typeof name!=='string'||!name.trim()||name.length>60)e.push('Il nome deve avere da 1 a 60 caratteri');
 if(typeof description!=='string'||description.length>160)e.push('La descrizione può avere al massimo 160 caratteri');
 if(!collections.includes(collection))e.push('Collezione non valida');
 if(e.length)return e;
 if(/\/media\//.test(JSON.stringify(document??null)))return [MEDIA_ERROR];
 const v=validateConfig(structuredClone(document));
 return v.valid?[]:v.errors;
}

/** Documento di partenza per un nuovo progetto da un template salvato; null se l'id non è nel database. */
export function templateDocument(id,{rows=[]}={}){
 const r=rows.find(x=>x.id===id);if(!r)return null;
 const d=structuredClone(r.document);delete d.adminTemplateId;
 if(CODE_IDS.has(id))d.templateId=id;
 return d;
}
