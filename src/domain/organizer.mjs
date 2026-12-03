// Validazione del documento del Wedding Organizer (un documento per matrimonio, salvato dal proprietario).
// Ogni campo ha un tipo: s=testo (max caratteri), n=numero >=0, d=data AAAA-MM-GG, t=ora HH:MM, b=sì/no, e=valore in elenco.
const S=n=>['s',n],N=['n'],D=['d'],T=['t'],B=['b'],E=(...v)=>['e',v];
export const ORG_ENUMS={
 taskCat:['generale','location','invitati','catering','foto','abiti','fiori','musica','bomboniere','documenti','viaggio','giorno'],
 priority:['bassa','media','alta','urgente'],taskStatus:['da-iniziare','in-corso','in-attesa','completata'],
 expenseCat:['location','catering','fotografo','video','abito-sposa','abito-sposo','fedi','fiori','musica','bomboniere','partecipazioni','trasporti','trucco','torta','viaggio','documenti','altro'],
 payKind:['acconto','intermedio','saldo'],payMethod:['','bonifico','contanti','carta','assegno','altro'],
 vendorCat:['location','catering','fotografo','video','fiorista','planner','musica','animazione','atelier','trucco','bomboniere','grafica','trasporti','torta','altro'],
 vendorStatus:['da-contattare','contattato','preventivo','trattativa','confermato','non-confermato'],
 shape:['round','rect','imperial','custom'],tableKind:['normale','sposi','testimoni','bambini','riservato'],
 dayPhase:['sposa','sposo','cerimonia','ricevimento','trasferimenti','altro'],dayStatus:['da-fare','in-corso','completata','ritardo','riprogrammare'],
 ceremony:['civile','religiosa','simbolica']
};
const id=S(40),V=ORG_ENUMS;
const SPEC={
 task:{id,title:S(160),desc:S(2000),cat:E(...V.taskCat),due:D,priority:E(...V.priority),status:E(...V.taskStatus),owner:S(80),vendorId:S(40),budget:N,notes:S(2000),createdAt:D},
 payment:{id,date:D,amount:N,kind:E(...V.payKind),method:E(...V.payMethod),note:S(200)},
 expense:{id,cat:E(...V.expenseCat),desc:S(200),vendorId:S(40),estimated:N,agreed:N,actual:N,quoteDate:D,contractDate:D,dueDate:D,method:E(...V.payMethod),notes:S(2000),payments:['a','payment',60]},
 vendor:{id,name:S(120),contact:S(120),cat:E(...V.vendorCat),phone:S(40),email:S(160),web:S(300),address:S(240),service:S(400),quote:N,agreed:N,agreementDate:D,serviceDate:D,status:E(...V.vendorStatus),notes:S(2000)},
 table:{id,name:S(60),shape:E(...V.shape),seats:N,kind:E(...V.tableKind),x:N,y:N,note:S(200)},
 dayItem:{id,phase:E(...V.dayPhase),title:S(160),desc:S(2000),start:T,end:T,place:S(160),address:S(240),owner:S(80),involved:S(300),vendorId:S(40),materials:S(600),before:S(300),notes:S(2000),status:E(...V.dayStatus)},
 person:{id,name:S(80),role:S(80),tasks:S(400)},
 scenario:{id,problem:S(200),solution:S(2000),owner:S(80),place:S(160),changes:S(600)},
 check:{id,phase:E(...V.dayPhase),text:S(160),done:B},
 transfer:{id,from:S(160),to:S(160),depart:T,arrive:T,vehicle:S(80),people:S(300),owner:S(80),notes:S(600)},
 info:{ceremonyPlace:S(160),receptionPlace:S(160),bridePrep:S(160),groomPrep:S(160),ceremonyType:E(...V.ceremony),budget:N,dayStart:T,ceremonyTime:T,receptionTime:T,dayEnd:T,coordinator:S(80),emergency:S(300)}
};
const ROOT={version:N,info:['o','info'],tasks:['a','task',400],expenses:['a','expense',200],vendors:['a','vendor',150],tables:['a','table',120],seating:['m',2000],day:['o','day'],notes:S(20000)};
SPEC.day={items:['a','dayItem',300],people:['a','person',80],scenarios:['a','scenario',40],checklists:['a','check',300],transfers:['a','transfer',40]};

function check(rule,v,path,err){
 const [k,x,max]=rule;
 if(k==='s'){if(typeof v!=='string'||v.length>x)err(path)}
 else if(k==='n'){if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)err(path)}
 else if(k==='d'){if(typeof v!=='string'||(v&&!/^\d{4}-\d{2}-\d{2}$/.test(v)))err(path)}
 else if(k==='t'){if(typeof v!=='string'||(v&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)))err(path)}
 else if(k==='b'){if(typeof v!=='boolean')err(path)}
 else if(k==='e'){if(!x.includes(v))err(path)}
 else if(k==='o')obj(SPEC[x],v,path,err);
 else if(k==='a'){if(!Array.isArray(v)||v.length>max)return err(path);v.forEach((it,i)=>obj(SPEC[x],it,`${path}[${i}]`,err))}
 else if(k==='m'){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>x)return err(path);for(const [a,b] of Object.entries(v))if(a.length>60||typeof b!=='string'||b.length>40)return err(path)}
}
// Campi assenti ammessi (valori predefiniti nell'interfaccia); campi sconosciuti rifiutati.
function obj(spec,v,path,err){
 if(!v||typeof v!=='object'||Array.isArray(v))return err(path);
 for(const [k,val] of Object.entries(v)){if(!spec[k])err(`${path}.${k}`);else if(val!==undefined)check(spec[k],val,`${path}.${k}`,err)}
}
export function validateOrganizer(data){
 const errors=[],err=p=>{if(errors.length<10)errors.push('Campo non valido: '+p)};
 try{if(JSON.stringify(data).length>120000)return {valid:false,errors:['Organizer troppo grande']}}catch{return {valid:false,errors:['Organizer non valido']}}
 obj(ROOT,data,'organizer',err);
 return {valid:!errors.length,errors};
}
