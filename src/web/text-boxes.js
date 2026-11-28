// Testi dell'invito come caselle libere: spostamento (in % della larghezza della sezione), rotazione, dimensione, colore, carattere.
// Condiviso da invito, studio e backend: lo stile nasce solo da numeri limitati e valori in lista.
export const TEXT_BOXES=[
 ['hero-kicker','Apertura · riga sopra i nomi'],['hero-names','Apertura · nomi'],['hero-lead','Apertura · frase'],['hero-date','Apertura · data'],['hero-place','Apertura · luogo'],
 ['countdown-kicker','Countdown · riga piccola'],['countdown-title','Countdown · titolo'],
 ['location-kicker','Luogo · riga piccola'],['location-title','Luogo · nome'],['location-lead','Luogo · descrizione'],['location-address','Luogo · indirizzo'],
 ['map-kicker','Mappa · riga piccola'],['map-title','Mappa · titolo'],['map-lead','Mappa · indirizzo'],
 ['schedule-kicker','Programma · riga piccola'],['schedule-title','Programma · titolo'],
 ['album-kicker','Album · riga piccola'],['album-title','Album · titolo'],['album-lead','Album · frase'],
 ['rsvp-kicker','RSVP · riga piccola'],['rsvp-title','RSVP · titolo'],['rsvp-lead','RSVP · scadenza'],
 ['thanks-kicker','Grazie · riga piccola'],['thanks-title','Grazie · titolo'],['thanks-lead','Grazie · frase'],['thanks-sign','Grazie · firma']
];
export const TEXT_FONTS={serif:'var(--serif)',script:'var(--script)',sans:'var(--sans)',classic:'Georgia,serif'};
export const FONT_LABELS={serif:'Serif elegante',script:'Corsivo',sans:'Moderno',classic:'Classico'};
// Decori standard del template: si spostano, ridimensionano, ruotano e nascondono come i testi.
export const STD_DECOS=[['hero-ctl','Apertura · angolo in alto'],['hero-cbr','Apertura · angolo in basso'],['map-div','Mappa · divisorio'],['schedule-div','Programma · divisorio'],['thanks-ctl','Grazie · angolo in alto'],['thanks-cbr','Grazie · angolo in basso'],['thanks-bdl','Grazie · bordo sinistro'],['thanks-bdr','Grazie · bordo destro']];
// Stile di un decoro (filtro sull'immagine): lo stesso disegno in versione pastello, seppia, matita, oro o nel colore del tema.
export const DECO_LOOKS={pastel:'saturate(.5) brightness(1.1) contrast(.86)',sepia:'sepia(.8) contrast(.95)',pencil:'grayscale(1) contrast(1.45) brightness(1.05)',gold:'sepia(1) saturate(1.6) hue-rotate(-10deg) brightness(.86) contrast(1.12)',theme:'url(#deco-theme)'};
export const LOOK_LABELS={'':'Originale',pastel:'Pastello',sepia:'Seppia',pencil:'Matita',gold:'Oro',theme:'Tono del tema'};
const KEYS=new Set([...TEXT_BOXES,...STD_DECOS].map(([k])=>k));
const LIMITS={dx:[-100,100],dy:[-100,100],rot:[-180,180],scale:[.4,3],w:[10,150]};
const CUSTOM_ID=/^custom-[a-z0-9]{4,12}$/;
const num=v=>typeof v==='number'&&Number.isFinite(v);
const clamp=(v,[a,b])=>Math.round(Math.min(b,Math.max(a,v))*100)/100;
const HEX=/^#[0-9a-fA-F]{6}$/;

export function boxStyle(b){
 if(!b||typeof b!=='object')return '';
 const out=[];
 if(num(b.dx))out.push(`--dx:${clamp(b.dx,LIMITS.dx)}`);
 if(num(b.dy))out.push(`--dy:${clamp(b.dy,LIMITS.dy)}`);
 if(num(b.rot))out.push(`rotate:${clamp(b.rot,LIMITS.rot)}deg`);
 // Dimensione = solo il carattere (il testo va a capo dentro la casella), vedi --fs0 in atelier.css.
 if(num(b.scale))out.push(`--fs:${clamp(b.scale,LIMITS.scale)}`);
 if(typeof b.color==='string'&&HEX.test(b.color))out.push(`color:${b.color}`);
 if(Object.hasOwn(TEXT_FONTS,b.font))out.push(`font-family:${TEXT_FONTS[b.font]}`);
 // Centrata nel suo contenitore anche se più larga (margini negativi), a blocco o in colonna flex.
 if(num(b.w)){const w=clamp(b.w,LIMITS.w);out.push(`width:${w}cqw;margin-inline:calc(50% - ${w/2}cqw);max-width:none`)}
 if(Object.hasOwn(DECO_LOOKS,b.look))out.push(`--look:${DECO_LOOKS[b.look]}`);
 if(b.hidden===true)out.push('display:none');
 return out.join(';');
}
/** Attributi HTML della casella `key` (data-tb sempre, style solo se modificata). */
export const tbAttr=(key,b)=>{const s=boxStyle(b);return ` data-tb="${key}"${s?` style="${s}"`:''}`};

export function textBoxErrors(boxes){
 if(boxes===undefined)return [];
 if(!boxes||typeof boxes!=='object'||Array.isArray(boxes))return ['Caselle di testo non valide'];
 for(const [k,b] of Object.entries(boxes)){
  if(!(KEYS.has(k)||CUSTOM_ID.test(k))||!b||typeof b!=='object'||Array.isArray(b))return ['Caselle di testo non valide'];
  for(const [f,v] of Object.entries(b)){
   const ok=LIMITS[f]?num(v)&&v>=LIMITS[f][0]&&v<=LIMITS[f][1]:f==='color'?typeof v==='string'&&HEX.test(v):f==='font'?v===''||Object.hasOwn(TEXT_FONTS,v):f==='hidden'?typeof v==='boolean':f==='look'?v===''||Object.hasOwn(DECO_LOOKS,v):false;
   if(!ok)return ['Caselle di testo non valide'];
  }
 }
 return [];
}
/** Nuovo valore di dimensione (scale) o rotazione (rot) dopo un passo ±delta, oppure da un valore scritto (abs, in % per la dimensione). */
export function stepBox(b,field,delta,abs){
 if(field==='scale'){const cur=Number.isFinite(abs)?abs:Math.round((b?.scale??1)*100)+delta;return clamp(cur,[40,300])/100}
 return clamp(Number.isFinite(abs)?abs:(b?.rot??0)+delta,LIMITS.rot);
}
// Testi aggiunti dall'utente: una parte dell'invito e un testo semplice (mai HTML), poi posizionati come le altre caselle.
export const CUSTOM_SECTIONS=[['hero','Apertura'],['countdown','Countdown'],['location','Luogo'],['map','Mappa'],['schedule','Programma'],['photoAlbum','Album'],['rsvp','RSVP'],['thankYou','Grazie']];
const SECTION_IDS=new Set(CUSTOM_SECTIONS.map(([s])=>s));
export const newCustomId=()=>'custom-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'abcdefghijklmnopqrstuvwxyz0123456789'[n%36]).join('');
export function customTextErrors(list){
 if(list===undefined)return [];
 const bad=['Testi aggiunti non validi'];
 if(!Array.isArray(list)||list.length>20)return bad;
 const ids=new Set();
 for(const c of list){
  if(!c||typeof c!=='object'||!CUSTOM_ID.test(c.id)||ids.has(c.id)||!SECTION_IDS.has(c.section)||typeof c.text!=='string'||c.text.length>300)return bad;
  ids.add(c.id);
 }
 return [];
}
// Decori aggiunti dall'utente: un pezzo del set scelto (anche speculare) in una parte dell'invito, poi posizionato come le caselle di testo.
export const DECO_PIECES=[['cornerTl','Angolo in alto'],['cornerBr','Angolo in basso'],['divider','Divisorio'],['border','Bordo'],['traveler','Elemento del programma'],['leaf0','Foglia 1'],['leaf1','Foglia 2'],['leaf2','Foglia 3']];
// Decori extra singoli, uguali per ogni template (file in assets/atelier/extra).
export const EXTRA_PIECES=[['xWreath','Ghirlanda ad arco','wreath'],['xSwans','Cigni','swans'],['xSwansLilies','Cigni con ninfee','swans-lilies'],['xRoses','Composizione di rose','roses'],['xArch','Arco con pergolato','arch'],['xArchFull','Arco di fiori','arch-full'],['xGarland','Festone con lucine','garland'],['xWisteria','Glicine','wisteria'],['xRings','Fedi','rings'],['xRingsBow','Fedi con fiocco','rings-bow'],['xRingsRibbon','Fedi con nastro','rings-ribbon']];
const EXTRA_FILE=Object.fromEntries(EXTRA_PIECES.map(([k,,f])=>[k,f]));
const PIECE_IDS=new Set([...DECO_PIECES,...EXTRA_PIECES].map(([k])=>k));
/** URL del pezzo nel set corrente (da atelierAssets), oppure null se il set non lo ha. */
export const decoSrc=(a,piece)=>!PIECE_IDS.has(piece)?null:EXTRA_FILE[piece]?`/assets/atelier/extra/${EXTRA_FILE[piece]}.webp`:piece.startsWith('leaf')?a.leaves?.[Number(piece.slice(4))]||null:a[piece]||null;
export function decorationErrors(list){
 if(list===undefined)return [];
 const bad=['Decori aggiunti non validi'];
 if(!Array.isArray(list)||list.length>20)return bad;
 const ids=new Set();
 for(const c of list){
  if(!c||typeof c!=='object'||!CUSTOM_ID.test(c.id)||ids.has(c.id)||!PIECE_IDS.has(c.piece)||typeof c.mirror!=='boolean'||!SECTION_IDS.has(c.section))return bad;
  ids.add(c.id);
 }
 return [];
}
