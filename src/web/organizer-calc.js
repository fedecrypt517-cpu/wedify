// Calcoli del Wedding Organizer (puri, senza DOM): usati dalla pagina e dai test.
const DAY=864e5;
const days=(a,b)=>Math.round((new Date(b)-new Date(a))/DAY);
const minus=(date,n)=>{const d=new Date(date);d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)};
const sum=(a,f)=>a.reduce((x,y)=>x+(Number(f(y))||0),0);

export const PHASES=[['12+','12 mesi o più prima'],['10-12','10-12 mesi prima'],['8-10','8-10 mesi prima'],['6-8','6-8 mesi prima'],['4-6','4-6 mesi prima'],['2-4','2-4 mesi prima'],['1m','Ultimo mese'],['2w','Ultime due settimane'],['giorni','Ultimi giorni'],['giorno','Giorno del matrimonio']];
export function taskPhase(due,wedding){
 if(!due||!wedding)return '12+';const d=days(due,wedding),m=d/30.44;
 return d<=0?'giorno':d<=6?'giorni':d<=14?'2w':d<=31?'1m':m<=4?'2-4':m<=6?'4-6':m<=8?'6-8':m<=10?'8-10':m<=12?'10-12':'12+';
}

// Checklist iniziale: [titolo, categoria, giorni prima, priorità].
const TASKS=[
 ['Definire budget e numero indicativo di invitati','generale',420,'alta'],['Scegliere data e tipo di cerimonia','generale',400,'alta'],['Visitare e prenotare la location','location',380,'urgente'],
 ['Prenotare chiesa o comune','location',370,'urgente'],['Scegliere testimoni','generale',360,'media'],['Prima lista degli invitati','invitati',350,'media'],
 ['Scegliere e prenotare il fotografo','foto',330,'alta'],['Scegliere il videomaker','foto',320,'media'],['Scegliere catering e degustazione','catering',300,'alta'],
 ['Cercare l’abito della sposa','abiti',290,'alta'],['Wedding planner (se serve)','generale',280,'bassa'],['Prenotare musica o DJ','musica',260,'media'],
 ['Scegliere il fiorista','fiori',240,'media'],['Prenotare il viaggio di nozze','viaggio',220,'media'],['Abito dello sposo','abiti',200,'media'],
 ['Creare e pubblicare l’invito Wedify','invitati',180,'alta'],['Lista nozze o regali','bomboniere',170,'bassa'],['Scegliere le bomboniere','bomboniere',150,'media'],
 ['Trucco e acconciatura: prova','abiti',130,'media'],['Scegliere le fedi','abiti',120,'alta'],['Documenti e pubblicazioni','documenti',110,'urgente'],
 ['Corso prematrimoniale (se religioso)','documenti',100,'media'],['Torta nuziale: degustazione','catering',90,'media'],['Trasporti per sposi e ospiti','generale',80,'media'],
 ['Allestimenti e decorazioni con il fiorista','fiori',75,'media'],['Menu definitivo e menu speciali','catering',60,'alta'],['Chiudere le conferme RSVP','invitati',45,'urgente'],
 ['Disposizione dei tavoli','invitati',30,'alta'],['Prova finale degli abiti','abiti',21,'alta'],['Programma del giorno con i fornitori','giorno',20,'alta'],
 ['Numero definitivo al catering','catering',14,'urgente'],['Saldo dei fornitori in scadenza','generale',10,'alta'],['Preparare buste e mance per i fornitori','giorno',5,'media'],
 ['Ritirare abiti e accessori','abiti',3,'alta'],['Consegnare fedi ai testimoni','giorno',1,'alta'],['Goditi la giornata','giorno',0,'media']];
const DAY_ITEMS=[
 ['sposa','Arrivo parrucchiere e make-up artist','08:30','09:00'],['sposa','Acconciatura e trucco','09:00','11:00'],['sposa','Vestizione e accessori','11:00','11:45'],['sposa','Fotografie dei dettagli e con la famiglia','11:45','12:15'],['sposa','Partenza verso la cerimonia','12:30','12:45'],
 ['sposo','Vestizione e accessori','10:30','11:15'],['sposo','Fotografie e incontro con i testimoni','11:15','11:45'],['sposo','Partenza verso la cerimonia','12:00','12:15'],
 ['cerimonia','Arrivo e accoglienza degli invitati','12:15','12:45'],['cerimonia','Ingresso dello sposo','12:50','12:55'],['cerimonia','Ingresso della sposa','13:00','13:05'],['cerimonia','Letture, promesse e scambio delle fedi','13:05','13:45'],['cerimonia','Firme e uscita degli sposi','13:45','14:00'],['cerimonia','Fotografie ufficiali','14:00','14:30'],
 ['trasferimenti','Trasferimento alla location','14:30','15:00'],
 ['ricevimento','Aperitivo di benvenuto','15:00','16:30'],['ricevimento','Ingresso degli sposi','16:30','16:45'],['ricevimento','Pranzo o cena','16:45','19:00'],['ricevimento','Discorsi e brindisi','19:00','19:20'],['ricevimento','Taglio della torta','19:30','19:45'],['ricevimento','Primo ballo','20:00','20:10'],['ricevimento','Festa','20:10','23:30']];
const CHECKS=[['sposa','Abiti pronti'],['sposa','Bouquet consegnato'],['sposa','Documenti disponibili'],['sposo','Fedi disponibili'],['sposo','Accessori verificati'],['cerimonia','Allestimento completato'],['cerimonia','Musiche verificate'],['cerimonia','Testimoni presenti'],['ricevimento','Tavoli e segnaposto pronti'],['ricevimento','Menu speciali verificati'],['ricevimento','Torta consegnata'],['ricevimento','Musica verificata']];

export function emptyOrganizer(wedding,today=new Date().toISOString().slice(0,10)){
 const w=wedding||new Date(Date.now()+365*DAY).toISOString().slice(0,10);
 // Con meno di 14 mesi davanti, le scadenze si comprimono nel tempo rimasto invece di risultare già scadute.
 const left=Math.max(0,days(today,w)),k=left<430?left/430:1;
 return {version:1,
  info:{ceremonyPlace:'',receptionPlace:'',bridePrep:'',groomPrep:'',ceremonyType:'religiosa',budget:0,dayStart:'08:30',ceremonyTime:'13:00',receptionTime:'15:00',dayEnd:'23:30',coordinator:'',emergency:''},
  tasks:TASKS.map(([title,cat,before,priority],i)=>({id:'t'+(i+1),title,desc:'',cat,due:minus(w,Math.round(before*k)),priority,status:'da-iniziare',owner:'',vendorId:'',budget:0,notes:'',createdAt:''})),
  expenses:[],vendors:[],
  tables:[{id:'tb1',name:'Tavolo degli sposi',shape:'imperial',seats:8,kind:'sposi',x:50,y:12,note:''}],seating:{},
  day:{items:DAY_ITEMS.map(([phase,title,start,end],i)=>({id:'d'+(i+1),phase,title,desc:'',start,end,place:'',address:'',owner:'',involved:'',vendorId:'',materials:'',before:'',notes:'',status:'da-fare'})),
   people:[],scenarios:[{id:'s1',problem:'Pioggia o maltempo',solution:'',owner:'',place:'',changes:''},{id:'s2',problem:'Ritardo di un fornitore',solution:'',owner:'',place:'',changes:''}],
   checklists:CHECKS.map(([phase,text],i)=>({id:'c'+(i+1),phase,text,done:false})),transfers:[]},
  notes:''};
}

// Spese: il totale (effettivo > concordato > preventivo) è distinto da quanto pagato.
export function expenseStatus(e,today){
 const total=Number(e.actual)||Number(e.agreed)||Number(e.estimated)||0,pays=e.payments||[],paid=sum(pays,p=>p.amount),due=Math.max(0,total-paid);
 const status=total>0&&paid>=total?'pagato':e.dueDate&&e.dueDate<today?'ritardo':!paid?'da-pagare':pays.every(p=>p.kind==='acconto')?'acconto':'parziale';
 return {total,paid,due,status};
}
export function moneySummary(org,today){
 const ex=org.expenses||[],st=ex.map(e=>expenseStatus(e,today)),pays=ex.flatMap(e=>e.payments||[]),budget=Number(org.info?.budget)||0,committed=sum(st,s=>s.total);
 const byKind=k=>sum(pays.filter(p=>p.kind===k),p=>p.amount);
 return {budget,estimated:sum(ex,e=>e.estimated),agreed:sum(ex,e=>e.agreed),actual:sum(ex,e=>e.actual),committed,paid:sum(st,s=>s.paid),due:sum(st,s=>s.due),
  deposits:byKind('acconto'),intermediate:byKind('intermedio'),balances:byKind('saldo'),left:budget-committed,deviation:committed-budget};
}

// Persone confermate dall'RSVP: una per nome, raggruppate per risposta (famiglia).
export function people(rsvps){
 return rsvps.filter(r=>r.attending).flatMap(r=>(r.people?.length?r.people:[{name:r.name}]).map((p,i)=>({key:`${r.id}:${i}`,name:p.name,child:!!p.child,family:r.id,side:r.side||'',dietary:p.dietary??(r.people?.some(x=>'dietary' in x)?'':r.dietary||'')})));
}
// Esigenze alimentari contate per voce ("Celiachia, lattosio" vale due voci), senza distinguere maiuscole.
export function dietaryCount(list){
 const m=new Map();for(const p of list)for(const v of String(p.dietary||'').split(/[,;/]/)){const t=v.trim();if(!t)continue;const k=t.toLowerCase(),e=m.get(k);if(e)e[1]++;else m.set(k,[t[0].toUpperCase()+t.slice(1).toLowerCase(),1])}
 return [...m.values()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'it'));
}
export function seatingIssues(org,rsvps){
 const tables=org.tables||[],ids=new Set(tables.map(t=>t.id)),seat=org.seating||{},list=people(rsvps);
 const count=Object.fromEntries(tables.map(t=>[t.id,list.filter(p=>seat[p.key]===t.id).length]));
 const fam={};for(const p of list)if(ids.has(seat[p.key]))(fam[p.family]??=new Set()).add(seat[p.key]);
 return {count,unseated:list.filter(p=>!ids.has(seat[p.key])),over:tables.filter(t=>count[t.id]>t.seats),free:tables.filter(t=>count[t.id]<t.seats),
  split:Object.entries(fam).filter(([,s])=>s.size>1).map(([id])=>({id})),special:list.filter(p=>p.dietary&&ids.has(seat[p.key]))};
}

// "Da non dimenticare": attività urgenti, conferme mancanti, pagamenti in scadenza, dati incompleti.
export function reminders(org,rsvps,links,today){
 const out=[],add=(level,text,tab)=>out.push({level,text,tab});
 const pending=links.filter(l=>!rsvps.some(r=>r.linkId===l.id));
 if(pending.length)add('media',pending.length<=3?`${pending.map(l=>l.label).join(', ')}: non hanno ancora risposto`:`${pending.length} link personali non hanno ancora risposto`,'guests');
 const s=seatingIssues(org,rsvps);
 if(s.unseated.length)add('media',`${s.unseated.length} invitati confermati senza tavolo`,'tables');
 for(const t of s.over)add('alta',`${t.name}: più invitati che posti`,'tables');
 for(const t of (org.tasks||[]))if(t.status!=='completata'&&t.due&&days(today,t.due)<=14)add(days(today,t.due)<0?'alta':'media',`${t.title} · ${days(today,t.due)<0?'scaduta':'entro il '+new Date(t.due).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}`,'tasks');
 for(const e of (org.expenses||[])){const st=expenseStatus(e,today);if(st.status==='ritardo')add('alta',`Pagamento in ritardo: ${e.desc||e.cat}`,'budget');else if(st.due>0&&e.dueDate&&days(today,e.dueDate)<=30)add('media',`Saldo ${e.desc||e.cat} entro il ${new Date(e.dueDate).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}`,'budget')}
 const i=org.info||{};if(!i.ceremonyPlace||!i.receptionPlace)add('media','Mancano luogo della cerimonia o del ricevimento','overview');if(!i.budget)add('media','Imposta il budget complessivo','budget');
 return out.sort((a,b)=>(a.level==='alta'?0:1)-(b.level==='alta'?0:1));
}
