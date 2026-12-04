import {createHash,randomBytes} from 'node:crypto';
import {CATALOG,TIERS,findOption,templateById} from './catalog.mjs';
import {requiredTier,planTier,OPTION_LABELS} from '../web/atelier-tiers.js';

const plans={essential:{tier:'essential',durationMonths:6,projects:1},premium:{tier:'premium',durationMonths:12,projects:1},luxury:{tier:'luxury',durationMonths:24,projects:1},studio:{tier:'premium',durationMonths:12,projects:25},agency:{tier:'luxury',durationMonths:12,projects:150}};
export function planLimits(plan){return plans[plan]||plans.essential}
export function canPublish(doc,entitlement={kind:'private',plan:'essential'}){
 const problems=[];const limit=planLimits(entitlement.plan),tierRank=t=>TIERS.indexOf(t);
 if(doc.design?.engine==='atelier'){   // decide l'elemento più alto; template e campi del vecchio motore non contano
  const allowed=tierRank(planTier(entitlement.plan));
  for(const it of requiredTier(doc.design).items)if(tierRank(it.tier)>allowed)problems.push(`${OPTION_LABELS[it.field][it.id]}: richiede ${it.tier}`);
 }else{
 const template=templateById(doc.templateId);
 if(template && tierRank(template.tier)>tierRank(limit.tier))problems.push(`Il template ${template.name} richiede il piano ${template.tier}`);
 for(const [field,cat] of [['envelope','envelopes'],['paper','papers'],['flap','flaps'],['wax','waxes'],['stamp','stamps'],['liner','liners'],['emboss','embossings'],['opening','openings'],['reveal','reveals']]){
  const option=findOption(cat,doc.design?.[field]);
  if(option&&tierRank(option.tier)>tierRank(limit.tier))problems.push(`${option.label}: richiede ${option.tier}`);
 }
 }
 if(doc.branding?.whiteLabel&&!entitlement.whiteLabelEvent&&!entitlement.whiteLabel)problems.push('White Label Plus non attivo');
 if(!entitlement.active && entitlement.active!==undefined)problems.push('Licenza non attiva');
 return{allowed:problems.length===0,problems};
}
export function expiryDate(dateLocal,timeZone,baseMonths,extraMonths){
 const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(dateLocal);
 if(!m)throw new Error('Data non valida');
 const y=Number(m[1]),mon=Number(m[2]),day=Number(m[3]);
 const last=new Date(Date.UTC(y,mon-1+baseMonths+extraMonths+1,0)).getUTCDate();
 const end=new Date(Date.UTC(y,mon-1+baseMonths+extraMonths,Math.min(day,last),12));
 const ds=end.toISOString().slice(0,10);const [ey,em,ed]=ds.split('-').map(Number);
 const probe=new Date(Date.UTC(ey,em-1,ed,12));
 let tz;
 try{tz=new Intl.DateTimeFormat('en-US',{timeZone,timeZoneName:'shortOffset'}).formatToParts(probe).find(p=>p.type==='timeZoneName')?.value||'GMT'}catch{throw new Error('Fuso orario non valido')}
 const match=/GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(tz);
 const offset=match?`${match[1]}${match[2].padStart(2,'0')}:${(match[3]||'00').padStart(2,'0')}`:'+00:00';
 return `${ds}T23:59:59${offset}`;
}
export const generateToken=()=>randomBytes(24).toString('base64url');
export const tokenHash=token=>createHash('sha256').update(token).digest('hex');
export function normalizeRSVP(body,{maxGuests=30}={}){
 const name=String(body.name??'').trim().slice(0,100);
 if(!name)throw new Error('Nome obbligatorio');
 if(body.consent!==true)throw new Error('Consenso privacy richiesto');
 if(typeof body.attending!=='boolean')throw new Error('Presenza o partecipazione non valida');
 const attending=body.attending;
 const adults=Number(body.adults??(attending?1:0));const children=Number(body.children??0);
 if(!Number.isInteger(adults)||!Number.isInteger(children)||adults<0||children<0)throw new Error('Numero partecipanti non valido');
 if(attending && adults+children<1)throw new Error('Indica almeno un partecipante');
 if(attending && adults+children>maxGuests)throw new Error(`Superato il massimo di ${maxGuests} partecipanti`);
 if(!attending&&(adults!==0||children!==0))throw new Error('Chi non partecipa non può indicare accompagnatori');
 const email=String(body.email??'').trim().slice(0,160);
 if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Email non valida');
 // Nome e cognome di ogni partecipante (il primo è chi risponde) e lato degli invitati.
 const side=String(body.side??'');if(!['','sposo','sposa','amici'].includes(side))throw new Error('Indica da parte di chi sei invitato');
 const list=(Array.isArray(body.people)?body.people.slice(0,31):[{name}]).map(x=>{const d=String(x?.dietary??'').trim().slice(0,120);return {name:String(x?.name??'').trim().slice(0,100),child:x?.child===true,...(d&&{dietary:d})}});
 if(list.length>30)throw new Error('Troppi partecipanti');
 if(attending){if(list.length!==adults+children||list.some(x=>!x.name))throw new Error('Scrivi nome e cognome di ogni partecipante');if(list.filter(x=>x.child).length!==children)throw new Error('I bambini indicati non corrispondono ai nomi')}
 const people=attending?list:[{name,child:false}];
 return {name,attending,adults,children,side,people,email,dietary:String(body.dietary??'').trim().slice(0,280),notes:String(body.notes??'').trim().slice(0,400),consent:true};
}
export function guestView(doc,guest){
 // Agli invitati solo ciò che disegna l'invito: niente dati interni del progetto (nome, template di partenza).
 const copy=structuredClone(doc);for(const k of ['favorite','title','templateId','templateVersion','adminTemplateId'])delete copy[k];
 return {...copy,greeting:guest?.label||'',maxGuests:30};
}
export function csv(rows){const head=['Nome','Email','Partecipa','Adulti','Bambini','Partecipanti','Lato','Intolleranze','Note','Aggiornamento'],SIDE={sposo:'Sposo',sposa:'Sposa',amici:'Amici'};
 const escape=v=>{const raw=String(v??'');const safe=/^[\s\uFEFF]*[=+\-@]/u.test(raw)?"'"+raw:raw;return '"'+safe.replaceAll('"','""')+'"'};
 return '\ufeff'+[head,...rows.map(r=>[r.name,r.email,r.attending?'Sì':'No',r.adults,r.children,(r.people||[]).map(x=>x.name+(x.child?' (bambino)':'')).join(', '),SIDE[r.side]||'',r.dietary,r.notes,r.updatedAt])].map(row=>row.map(escape).join(';')).join('\r\n');
}
