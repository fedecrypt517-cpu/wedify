// Domain catalog. All IDs are stable: saved invitations reference them.
export const TIERS = ['essential', 'premium', 'luxury'];
const entries = (values) => values.map(([id,label,tier='essential',extra={}])=>({id,label,tier,...extra}));
export const CATALOG = {
  envelopes: entries([
    ['classic','Classica a punta'],['arch','Arco italiano','premium'],['square','Quadrata'],
    ['pocket','Pocket fold','premium'],['gate','Doppia anta','luxury'],['tall','Verticale'],
    ['folio','Folio couture','luxury'],['deckle','Bordo artigianale','premium']]),
  papers: entries([
    ['cotton-ivory','Cotone avorio'],['amalfi','Amalfi fatta a mano','premium'],['cotton-silk','Cotone seta','premium'],
    ['linen','Lino naturale'],['vellum','Pergamena vellum','premium'],['velvet-rose','Velluto cipria','luxury'],
    ['velvet-noir','Velluto noir','luxury'],['pearl','Perla satinata','premium'],['kraft','Kraft naturale'],
    ['marble','Marmorizzata','luxury'],['cotton-blush','Cotone blush'],['cotton-ink','Cotone notte','premium']]),
  flaps: entries([
    ['v-classic','V classica'],['v-deep','V profonda'],['arch','Arco','premium'],
    ['straight','Orizzontale'],['double','Doppia anta','luxury'],['petal','Petalo','premium']]),
  waxes: entries([
    ['burgundy','Borgogna'],['champagne','Champagne'],['pearl','Perla'],['rose','Rosa antico'],
    ['sage','Salvia','premium'],['terracotta','Terracotta'],['ink','Inchiostro','premium'],['gold','Oro satinato','premium'],
    ['silver','Argento','premium'],['copper','Rame','premium'],['ivory','Avorio'],['black','Nero lacca','luxury']]),
  stamps: entries([
    ['initials','Iniziali'],['laurel','Alloro'],['rose','Rosa','premium'],['olive','Ulivo'],['sun','Sole','premium'],
    ['crest','Stemma','luxury'],['heart','Cuore'],['botanical','Botanico','premium'],['star','Stella','premium'],['custom','Monogramma couture','luxury']]),
  liners: entries([
    ['plain','Tinta unita'],['botanical','Botanico'],['gold-filigree','Filigrana oro','premium'],['watercolor','Acquerello','premium'],
    ['olive','Rami d’ulivo'],['garden','Giardino','premium'],['silk','Seta','premium'],['marble','Marmo','premium'],
    ['photographic','Fotografico','premium'],['midnight','Notte','luxury'],['lace','Pizzo','luxury'],['renaissance','Rinascimento','premium'],
    ['coastal','Costa'],['lake','Lago','premium'],['mountain','Montagna'],['floral-engraved','Incisione floreale','luxury'],
    ['geometric','Geometrico'],['cypress','Cipressi','premium'],['peonies','Peonie','premium'],['minimal','Minimal']]),
  embossings: entries([
    ['none','Nessuno'],['laurel','Alloro'],['floral','Floreale'],['monogram','Monogramma'],['fine-border','Filetto'],
    ['filigree','Filigrana','premium'],['lace','Pizzo','premium'],['olive','Ulivo'],['shell','Conchiglie'],['botanical','Botanico'],
    ['ornate','Cornice ornata','luxury'],['arch','Archi','premium'],['stars','Stelle'],['leaves','Foglie'],
    ['diamond','Diamante','premium'],['branches','Rami'],['peonies','Peonie','premium'],['scrollwork','Arabesco','luxury'],
    ['crest','Stemma','luxury'],['art-deco','Art déco','premium']]),
  openings: entries([
    ['soft','Apertura soffice'],['cinematic','Cinematica','premium'],['petals','Petali','premium'],
    ['heritage','Cerimoniale','luxury']]),
  reveals: entries([
    ['fade','Dissolvenza'],['rise','Ascensione'],['ink','Inchiostro'],['watercolor','Acquerello','premium'],
    ['parallax','Parallasse','premium'],['shimmer','Bagliore','premium'],['editorial','Editoriale','premium']]),
  // Motore Atelier: stili illustrati intercambiabili, combinabili con qualunque paesaggio e set floreale.
  themes: entries([
    ['avorio-bordeaux','Avorio e bordeaux','essential',{palette:{paper:'#f3ece0',ink:'#3a2c26',accent:'#b08d57',accentSoft:'#6e2b30',background:'#ede3d4'},wax:'burgundy',landscape:'tuscany',florals:'lemons'}],
    ['bianco-salvia','Bianco e salvia','essential',{palette:{paper:'#fafaf7',ink:'#2f3a33',accent:'#7d8c6e',accentSoft:'#4e6150',background:'#eef2ea'},wax:'sage',landscape:'lake',florals:'hydrangea'}]]),
  landscapes: entries([['tuscany','Colline toscane'],['lake','Lago e montagne']]),
  florals: entries([['lemons','Limoni e zagara'],['hydrangea','Ortensie e salice'],['roses','Rose ad acquerello'],['tulips','Tulipani'],['sunflowers','Girasoli'],
    ['peony','Peonie e rose'],['edelweiss','Stella alpina e pino'],['artdeco','Art déco oro'],['pearls','Perle e oro'],['goldleaf',"Foglie d'oro"],['grass','Spighe'],['baroque','Barocco']])
};
// Liste chiuse per posizioni ed effetti del motore Atelier (validate qui, usate da editor e runtime).
import {OPTION_TIERS} from '../web/atelier-tiers.js';
export const ATELIER = {
  tiers:OPTION_TIERS,
  engines:['atelier','classic'],
  layout:{hero:['bottom','top','none'],countdown:['above','below','none'],location:['oval','wide','none']},
  falling:['petals','leaves','gold','green','peony','edelweiss','pearls','none'],
  toggles:['traveler','grain','torn','paintReveal'],
  envelopes:['classic','gate','square','folder'],
  papers:['theme','ivory','handmade','cream-fiber','white-cotton','blush','pearl','parchment','linen','kraft','lace','navy','stars-embossed'],
  travelerArt:['set','rosebud','peonybud','rose','wildrose','edelweiss','pearlflower','goldleaf','ginkgo','jasmine','leaf','none'],
  amount:['light','normal','rich']
};
const THEME_BY_STYLE={lake:'bianco-salvia',mountain:'bianco-salvia',editorial:'bianco-salvia',minimal:'bianco-salvia'};
export function atelierDefaults(themeId){
 const th=CATALOG.themes.find(x=>x.id===themeId)||CATALOG.themes[0];
 return {engine:'atelier',theme:th.id,wax:th.wax,palette:{...th.palette},art:{landscape:th.landscape,florals:th.florals,envelope:'classic',paper:'theme'},
  layout:{hero:'bottom',countdown:'above',location:'oval'},effects:{falling:'petals',traveler:true,grain:true,torn:true,paintReveal:true,travelerArt:'set',amount:'normal'}};
}
const palette = (paper,ink,accent,accentSoft,background)=>({paper,ink,accent,accentSoft,background});
export const TEMPLATES = [
  {id:'amalfi-botanico',name:'Amalfi Botanico',collection:'Acquerello botanico',tier:'essential',description:'Cotone artigianale, fogliame dipinto e sigillo bordeaux',style:'botanical',design:{envelope:'classic',paper:'cotton-ivory',flap:'v-classic',wax:'burgundy',stamp:'laurel',liner:'watercolor',emboss:'floral',opening:'soft',reveal:'watercolor'},palette:palette('#f4eddf','#382b27','#8b5746','#d2b69a','#ede7dc')},
  {id:'editorial-film',name:'Editorial Film',collection:'Editoriale fotografico',tier:'premium',description:'Carta bianca, impaginazione fotografica e tipografia modernista',style:'editorial',design:{envelope:'tall',paper:'cotton-silk',flap:'straight',wax:'black',stamp:'initials',liner:'photographic',emboss:'fine-border',opening:'cinematic',reveal:'editorial'},palette:palette('#eeeae5','#262422','#766f6a','#cac1b4','#e7e5e2')},
  {id:'modern-classic',name:'Modern Classic',collection:'Modern classic',tier:'essential',description:'Architettura essenziale, oro caldo e micro-rilievi',style:'classic',design:{envelope:'classic',paper:'cotton-ivory',flap:'v-classic',wax:'champagne',stamp:'initials',liner:'minimal',emboss:'fine-border',opening:'soft',reveal:'rise'},palette:palette('#fff9ec','#39312b','#a38253','#d9c9ab','#f5efe4')},
  {id:'romantic-garden',name:'Romantic Garden',collection:'Romantic garden',tier:'premium',description:'Peonie, rosa antico, petali e porcellana',style:'garden',design:{envelope:'pocket',paper:'cotton-blush',flap:'petal',wax:'rose',stamp:'rose',liner:'garden',emboss:'peonies',opening:'petals',reveal:'watercolor'},palette:palette('#fcf0eb','#5a3c42','#ac7f86','#e4c2bd','#f7e7e3')},
  {id:'noir-velvet',name:'Noir Velvet',collection:'Noir & velvet',tier:'luxury',description:'Velluto nero, incisioni oro e apertura cinematica',style:'noir',design:{envelope:'gate',paper:'velvet-noir',flap:'double',wax:'gold',stamp:'crest',liner:'midnight',emboss:'scrollwork',opening:'cinematic',reveal:'shimmer'},palette:palette('#232022','#f3e8d1','#c4a276','#806346','#171516')},
  {id:'heritage-italiano',name:'Heritage Italiano',collection:'Heritage',tier:'luxury',description:'Stemma araldico, pergamena e incisioni classiche',style:'heritage',design:{envelope:'folio',paper:'vellum',flap:'straight',wax:'burgundy',stamp:'crest',liner:'renaissance',emboss:'crest',opening:'heritage',reveal:'ink'},palette:palette('#eee0c8','#493927','#986b46','#bfaa84','#e6d6bc')},
  {id:'mediterraneo',name:'Mediterraneo',collection:'Paesaggi mediterranei',tier:'essential',description:'Carta lino, acquerello marino, ulivi e agrumi',style:'coastal',design:{envelope:'square',paper:'linen',flap:'straight',wax:'terracotta',stamp:'olive',liner:'coastal',emboss:'olive',opening:'soft',reveal:'fade'},palette:palette('#f7f1df','#234b51','#bc8862','#d7c7ab','#e7f0ed')},
  {id:'lago-sereno',name:'Lago Sereno',collection:'Lakeside',tier:'premium',description:'Acque quiete, montagne e vellum satinato',style:'lake',design:{envelope:'arch',paper:'pearl',flap:'arch',wax:'sage',stamp:'botanical',liner:'lake',emboss:'arch',opening:'cinematic',reveal:'parallax'},palette:palette('#ecf1eb','#34464c','#8c9d8a','#bdcfc2','#e8eeec')},
  {id:'alpine-promise',name:'Alpine Promise',collection:'Montagna',tier:'premium',description:'Carta cotone naturale, rilievi montani e rame',style:'mountain',design:{envelope:'deckle',paper:'cotton-ink',flap:'straight',wax:'copper',stamp:'star',liner:'mountain',emboss:'branches',opening:'cinematic',reveal:'parallax'},palette:palette('#eae4d8','#2a3d40','#a77758','#d2baa0','#e5e9e5')},
  {id:'pure-gold',name:'Pure Gold',collection:'Minimal luxury',tier:'luxury',description:'Geometrie couture e finiture madreperla',style:'minimal',design:{envelope:'folio',paper:'marble',flap:'straight',wax:'gold',stamp:'custom',liner:'gold-filigree',emboss:'ornate',opening:'heritage',reveal:'shimmer'},palette:palette('#f4f0ea','#3b312d','#b28b53','#ded0bd','#f6f2ed')}
];
const allowedSections=['hero','countdown','location','map','schedule','photoAlbum','rsvp','thankYou'];
const validDate=(value,withTime=false)=>{
 if(typeof value!=='string')return false;
 const match=(withTime?/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/:/^(\d{4})-(\d{2})-(\d{2})$/).exec(value);
 if(!match)return false;
 const [year,month,day,hour='0',minute='0']=match.slice(1).map(Number);
 if(year<2000||year>2200||month<1||month>12||hour>23||minute>59)return false;
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 return day>=1&&day<=daysInMonth;
};
export const templateById=(id)=>TEMPLATES.find(t=>t.id===id);
export const findOption=(category,id)=>CATALOG[category]?.find(o=>o.id===id);
export function isSafeURL(s,{allowLocal=true}={}) {
 if(!s)return true;
 if(typeof s!=='string'||s.length>2048)return false;
 if(allowLocal && (/^\/(?:media|assets)\/[a-zA-Z0-9._-]+$/.test(s)||/^\/media\/[a-f0-9-]{36}\/[a-f0-9]{36}\.(?:png|jpg|webp|mp3|wav|ogg)$/.test(s))) return true;
 try{const u=new URL(s);return ['https:','http:'].includes(u.protocol) && !!u.hostname && !u.username && !u.password;}catch{return false}
}
export function makeInvitation(templateId='amalfi-botanico') {
 const t=templateById(templateId);if(!t)throw new Error('Template non disponibile');
 return {
   schemaVersion:1,templateId:t.id,templateVersion:1,title:`Invito ${t.name}`,
   couple:{one:'Sofia',two:'Leonardo',intro:'Insieme alle nostre famiglie, abbiamo il piacere di invitarvi al nostro matrimonio.',dateLocal:'2027-06-20T16:00',timezone:'Europe/Rome',closing:'Ci emoziona condividere questo giorno con voi.'},
   venue:{name:'Villa dei Fiori',address:'Via delle Rose 12, Firenze, Italia',description:'Una giornata speciale tra giardini, musica e tramonti.',images:[],mapsUrl:'https://maps.google.com/?q=Firenze'},
   schedule:[{time:'16:00',title:'Cerimonia',detail:'Il nostro sì'},{time:'18:00',title:'Aperitivo',detail:'Un brindisi insieme'},{time:'20:00',title:'Cena',detail:'Sapori da ricordare'},{time:'22:30',title:'Festa',detail:'Musica e balli'}],
   albumUrl:'',rsvp:{enabled:true,deadline:'2027-05-30',general:true,personal:true,maxGeneralGuests:2},
   thankYou:'Grazie di cuore per essere parte della nostra storia.',
   music:{src:'/assets/demo-original.wav',volume:0.65,startAtSeconds:0,fadeInMs:1400,loop:true},
   branding:{whiteLabel:false,brandName:'',logoUrl:'',customDomain:''},
   sections:[...allowedSections],
   design:{...t.design,palette:{...t.palette},monogram:'S · L',typography:t.style==='editorial'?'editorial':'serif',style:t.style,...atelierDefaults(THEME_BY_STYLE[t.style])}
 };
}
function atelierErrors(d){
 const e=[],inList=(v,l)=>l.includes(v);
 if(!inList(d.engine,ATELIER.engines))return['Motore invito non valido'];
 if(d.engine==='classic')return e;
 if(!findOption('themes',d.theme))e.push('Stile Atelier non valido');
 const opt=(v,l)=>v===undefined||inList(v,l);   // campi aggiunti dopo: i progetti salvati prima restano validi
 if(!d.art||!findOption('landscapes',d.art.landscape)||!findOption('florals',d.art.florals)||!opt(d.art.envelope,ATELIER.envelopes)||!opt(d.art.paper,ATELIER.papers))e.push('Illustrazioni non valide');
 if(!d.layout||Object.entries(ATELIER.layout).some(([k,l])=>!inList(d.layout[k],l)))e.push('Posizioni non valide');
 if(!d.effects||!inList(d.effects.falling,ATELIER.falling)||ATELIER.toggles.some(k=>typeof d.effects[k]!=='boolean')||!opt(d.effects.travelerArt,ATELIER.travelerArt)||!opt(d.effects.amount,ATELIER.amount))e.push('Effetti non validi');
 return e;
}
// Opzioni tolte dal catalogo: i progetti già salvati vengono convertiti invece di essere rifiutati.
const RETIRED={opening:{noir:'cinematic'},reveal:{curtain:'shimmer'}};
export function validateConfig(doc) {
 const errors=[];
 if(!doc||typeof doc!=='object')return{valid:false,errors:['Documento mancante']};
 for(const [key,map] of Object.entries(RETIRED))if(doc.design&&map[doc.design[key]])doc.design[key]=map[doc.design[key]];
 if(doc.schemaVersion!==1)errors.push('Versione documento non supportata');
 if(!templateById(doc.templateId)) errors.push('Template inesistente');
 for(const [key,cat] of [['envelope','envelopes'],['paper','papers'],['flap','flaps'],['wax','waxes'],['stamp','stamps'],['liner','liners'],['emboss','embossings'],['opening','openings'],['reveal','reveals']]){
   if(!findOption(cat,doc.design?.[key])) errors.push(`Opzione ${key} non valida`);
 }
 if(doc.design?.envelope==='arch' && !['arch','straight'].includes(doc.design?.flap)) errors.push('La busta ad arco richiede una patta ad arco oppure orizzontale');
 if(doc.design?.envelope==='gate' && doc.design?.flap!=='double')errors.push('La busta a doppia anta richiede patta doppia');
 if(doc.design?.envelope==='folio' && !['straight','double'].includes(doc.design?.flap))errors.push('Patta incompatibile con folio');
 if(doc.design&&doc.design.engine!==undefined)errors.push(...atelierErrors(doc.design));
 if(typeof doc.design?.monogram!=='string'||[...doc.design.monogram].length>16)errors.push('Monogramma non valido');
 if(typeof doc.couple?.one!=='string'||!doc.couple.one.trim()||typeof doc.couple?.two!=='string'||!doc.couple.two.trim())errors.push('Nomi richiesti');
 if(!validDate(doc.couple?.dateLocal,true))errors.push('Data matrimonio non valida');
 try{new Intl.DateTimeFormat('it-IT',{timeZone:doc.couple?.timezone}).format()}catch{errors.push('Fuso orario non valido')}
 if(!Array.isArray(doc.sections)||new Set(doc.sections).size!==doc.sections.length||doc.sections.some(s=>!allowedSections.includes(s)))errors.push('Sezioni non valide');
 if(!Array.isArray(doc.schedule)||doc.schedule.length>20)errors.push('Programma non valido');
 if(![doc.music?.src,doc.albumUrl,doc.venue?.mapsUrl,doc.branding?.logoUrl].every(x=>isSafeURL(x)))errors.push('URL esterno non valido');
 if(typeof doc.music?.volume!=='number'||doc.music.volume<0||doc.music.volume>1)errors.push('Volume fuori intervallo');
 if(!(Number.isFinite(doc.music?.startAtSeconds)&&doc.music.startAtSeconds>=0&&doc.music.startAtSeconds<=3600))errors.push('Inizio audio non valido');
 if(!(Number.isFinite(doc.music?.fadeInMs)&&doc.music.fadeInMs>=0&&doc.music.fadeInMs<=10000))errors.push('Dissolvenza audio non valida');
 if(!Array.isArray(doc.venue?.images)||doc.venue.images.length>12||doc.venue.images.some(x=>!isSafeURL(x)))errors.push('Immagini non valide');
 if(!Array.isArray(doc.schedule)||doc.schedule.some(x=>!x||typeof x!=='object'||typeof x.title!=='string'||x.title.length>120||typeof x.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)||typeof(x.detail??'')!=='string'||String(x.detail??'').length>400))errors.push('Programma malformato');
 if(!doc.rsvp||typeof doc.rsvp!=='object'||!['enabled','general','personal'].every(k=>typeof doc.rsvp[k]==='boolean')||!Number.isInteger(doc.rsvp.maxGeneralGuests)||doc.rsvp.maxGeneralGuests<1||doc.rsvp.maxGeneralGuests>30||!(doc.rsvp.deadline===''||validDate(doc.rsvp.deadline)))errors.push('Configurazione RSVP non valida');
 if(doc.design?.palette==null||!['paper','ink','accent','accentSoft','background'].every(k=>/^#[0-9a-fA-F]{6}$/.test(doc.design?.palette?.[k]??'')))errors.push('Palette colori non valida');
 if(!doc.branding||!['boolean'].includes(typeof doc.branding.whiteLabel))errors.push('Branding non valido');
 const size=JSON.stringify(doc).length;if(size>125000)errors.push('Progetto troppo grande');
 return{valid:errors.length===0,errors};
}
