import {createHash,randomBytes} from 'node:crypto';
import {CATALOG,TIERS,findOption,templateById} from './catalog.mjs';
import {requiredTier,planTier,OPTION_LABELS} from '../web/atelier-tiers.js';

// Sposi: un acquisto per matrimonio (essential e premium restano solo per licenze già attive). Agenzie: pacchetti annuali.
const plans={essential:{tier:'essential',weddings:1},premium:{tier:'premium',weddings:1},luxury:{tier:'luxury',weddings:1},pro10:{tier:'luxury',weddings:10},pro20:{tier:'luxury',weddings:20},pro50:{tier:'luxury',weddings:50}};
export const PRO_PLANS=['pro10','pro20','pro50'];
export function planLimits(plan){return plans[plan]||plans.essential}
// Listino mostrato sul sito (euro, IVA inclusa); gli importi addebitati sono quelli dei prezzi Stripe con lo stesso nome.
export const PRICE_LIST={event:89,pro10:199,pro20:299,pro50:499,upgradeFee:30};
export function upgradePrice(from,to){const a=PRO_PLANS.indexOf(from),b=PRO_PLANS.indexOf(to);return a>=0&&b>a?PRICE_LIST[to]-PRICE_LIST[from]+PRICE_LIST.upgradeFee:null}
// Un matrimonio si conta alla prima pubblicazione, dentro i 12 mesi del pacchetto.
export function weddingCreditProblem(e,used,now=new Date()){
 if(!e?.active||!PRO_PLANS.includes(e.plan))return 'Piano professionale non attivo';
 if(e.currentPeriodEnd&&Date.parse(e.currentPeriodEnd)<=now.getTime())return 'Il piano professionale è scaduto: rinnovatelo per pubblicare nuovi matrimoni';
 const max=planLimits(e.plan).weddings;
 return used>=max?`Avete già pubblicato ${max} matrimoni con questo piano: passate al piano superiore per continuare`:null;
}
// Dopo il matrimonio: risposte chiuse dal giorno dopo, dati degli invitati cancellati dopo RETENTION_DAYS.
export const RETENTION_DAYS=30;
export function guestDataDeadline(dateLocal){const d=new Date(String(dateLocal).slice(0,10)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+RETENTION_DAYS);return d.toISOString().slice(0,10)}
export function rsvpOpen(dateLocal,timeZone='Europe/Rome',now=new Date()){
 let today;try{today=new Intl.DateTimeFormat('en-CA',{timeZone}).format(now)}catch{today=now.toISOString().slice(0,10)}
 return today<=String(dateLocal).slice(0,10);
}
// Nomi bloccati dopo la prima pubblicazione: ammessi refusi (2 caratteri) e ordine invertito, non un'altra coppia.
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z]/g,'');
function distance(a,b){const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return d[b.length]}
const close=(a,b)=>distance(norm(a),norm(b))<=2;
export function coupleChanged(before,after){return !((close(before.one,after.one)&&close(before.two,after.two))||(close(before.one,after.two)&&close(before.two,after.one)))}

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
