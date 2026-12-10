// Livelli delle scelte Atelier: l'invito richiede il livello del suo elemento più alto, qualunque sia il template.
// Modulo puro, condiviso da server (canPublish) e studio (bollini, riepilogo, sostituzione).
const RANK={essential:0,premium:1,luxury:2};
const T=(ess,pre,lux)=>Object.fromEntries([...ess.map(x=>[x,'essential']),...pre.map(x=>[x,'premium']),...lux.map(x=>[x,'luxury'])]);
export const OPTION_TIERS={
 envelope:T(['classic','square'],['folder','floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom','salvia','ocean','suite','suite-rose','bordeaux-rose','grigio-rosa','azzurro-foglie','avorio-foglie','blu-notte','portone','persiane'],['gate']),
 paper:T(['theme','plain','ivory','white-cotton','linen','kraft'],['handmade','cream-fiber','blush','pearl','parchment','lace','salvia','ocean'],['navy','stars-embossed']),
 florals:T(['lemons','hydrangea','roses','tulips','sunflowers'],['peony','edelweiss','pearls','goldleaf','grass','baroque','salvia','fiaba','ocean','suite'],['artdeco'])
};
export const TIER_LABEL={essential:'Essential',premium:'Premium',luxury:'Lusso'};
export const OPTION_LABELS={
 envelope:{classic:'Busta classica',square:'Busta quadrata',folder:'Cartella con nastro',gate:'Busta a due ante',portone:'Portone del castello',persiane:'Persiane sul mare',ocean:'Busta oceano con conchiglie',suite:'Busta salvia','suite-rose':'Busta salvia con rose e oro','bordeaux-rose':'Busta bordeaux con rose','grigio-rosa':'Busta grigio perla con rosa','azzurro-foglie':'Busta azzurra con foglie','avorio-foglie':'Busta avorio con foglie','blu-notte':'Busta blu notte con roselline',floral:'Busta con fiori dorati',embossed:'Busta in rilievo','gold-rose':'Busta oro con rosa','gold-blossom':'Busta oro con fiori di melo','gold-wisteria':'Busta oro con glicine','emb-rose':'Busta in rilievo con rosa','emb-lily':'Busta in rilievo con giglio','emb-blossom':'Busta in rilievo con fiori',salvia:'Busta salvia e oro'},
 paper:{theme:'Carta dello stile',plain:'Carta bianca liscia',ivory:'Carta avorio cotone','white-cotton':'Carta bianco cotone',linen:'Carta lino',kraft:'Carta kraft',handmade:'Carta a mano','cream-fiber':'Carta crema fibrosa',
  blush:'Carta cipria',pearl:'Carta perlata',parchment:'Carta pergamena',lace:'Carta pizzo',navy:'Carta blu notte','stars-embossed':'Carta stelle in rilievo',salvia:'Carta salvia fatta a mano',ocean:'Carta lino oceano'},
 florals:{lemons:'Limoni',hydrangea:'Ortensie',roses:'Rose',tulips:'Tulipani',sunflowers:'Girasoli',peony:'Peonie',edelweiss:'Stella alpina',pearls:'Perle e oro',
  goldleaf:"Foglie d'oro",grass:'Spighe',baroque:'Barocco',artdeco:'Art déco oro',salvia:'Salvia e oro',fiaba:'Fiaba',ocean:'Oceano',suite:'Rose bianche e salvia'}
};
const tierOf=(field,id)=>OPTION_TIERS[field][id]||'essential';

/** {tier, items}: items sono gli elementi sopra essential, dal livello più alto. */
export function requiredTier(design={}){
 const items=Object.keys(OPTION_TIERS).map(field=>({field,id:design.art?.[field],tier:tierOf(field,design.art?.[field])})).filter(x=>x.tier!=='essential')
  .sort((a,b)=>RANK[b.tier]-RANK[a.tier]);
 return{tier:items[0]?.tier||'essential',items};
}
/** Riporta ogni elemento sopra il livello all'alternativa inclusa; non modifica il design ricevuto. */
export function includedAlternatives(design,tier){
 const out=structuredClone(design),art=out.art||(out.art={}),max=RANK[tier]??0;
 const fallback={envelope:'classic',paper:'theme',florals:design.theme==='bianco-salvia'?'hydrangea':'lemons'};
 for(const f of Object.keys(OPTION_TIERS))if(RANK[tierOf(f,art[f])]>max)art[f]=fallback[f];
 return out;
}
/** Livello concesso da un piano (privato o professionista). */
export const planTier=plan=>({premium:'premium',luxury:'luxury',studio:'premium',agency:'luxury',pro10:'luxury',pro20:'luxury',pro50:'luxury'})[plan]||'essential';
export const tierRank=t=>RANK[t]??0;
