// Testi dell'invito come caselle libere: spostamento (in % della larghezza della sezione), rotazione, dimensione, colore, carattere.
// Condiviso da invito, studio e backend: lo stile nasce solo da numeri limitati e valori in lista.
export const TEXT_BOXES=[
 ['hero-kicker','Apertura · riga sopra i nomi'],['hero-names','Apertura · nomi'],['hero-lead','Apertura · frase'],['hero-date','Apertura · data'],['hero-place','Apertura · luogo'],
 ['countdown-kicker','Countdown · riga piccola'],['countdown-title','Countdown · titolo'],
 ['location-kicker','Luogo · riga piccola'],['location-title','Luogo · nome'],['location-lead','Luogo · descrizione'],['location-address','Luogo · indirizzo'],
 ['map-kicker','Mappa · riga piccola'],['map-title','Mappa · titolo'],['map-lead','Mappa · indirizzo'],
 ['schedule-kicker','Programma · riga piccola'],['schedule-title','Programma · titolo'],
 ['album-kicker','Album · riga piccola'],['album-title','Album · titolo'],['album-lead','Album · frase'],
 ['intro-title','Busta chiusa · frase'],['countdown-clock','Countdown · numeri'],['map-note','Mappa · nota'],['rsvp-tap','RSVP · tocca il sigillo'],
 ...Array.from({length:12},(_,i)=>[`step-${'abcdefghijkl'[i]}`,`Programma · tappa ${i+1}`]),
 ['rsvp-kicker','RSVP · riga piccola'],['rsvp-title','RSVP · titolo'],['rsvp-lead','RSVP · scadenza'],
 ['thanks-kicker','Grazie · riga piccola'],['thanks-title','Grazie · titolo'],['thanks-lead','Grazie · frase'],['thanks-sign','Grazie · firma']
];
export const TEXT_FONTS={serif:'var(--serif)',script:'var(--script)',sans:'var(--sans)',classic:'Georgia,serif',
 greatvibes:"'Great Vibes',cursive",pinyon:"'Pinyon Script',cursive",parisienne:"'Parisienne',cursive",allura:"'Allura',cursive",italianno:"'Italianno',cursive",alexbrush:"'Alex Brush',cursive",
 cinzel:"'Cinzel',serif",playfair:"'Playfair Display',serif",bodoni:"'Bodoni Moda',serif",marcellus:"'Marcellus',serif"};
export const FONT_LABELS={serif:'Serif elegante',script:'Corsivo',sans:'Moderno',classic:'Classico',
 greatvibes:'Great Vibes · calligrafico',pinyon:'Pinyon Script · calligrafico',parisienne:'Parisienne · calligrafico',allura:'Allura · calligrafico',italianno:'Italianno · calligrafico',alexbrush:'Alex Brush · calligrafico',
 cinzel:'Cinzel · capitali romane',playfair:'Playfair Display · lusso',bodoni:'Bodoni Moda · lusso',marcellus:'Marcellus · classico inciso'};
/** Carattere calligrafico (lettere legate): niente maiuscolo né spaziatura. */
export const isScriptFont=k=>/cursive|--script/.test(TEXT_FONTS[k]||'');
// Stili di scrittura: valori fissi (mai testo dell'utente) aggiunti allo stile della casella.
export const TEXT_STYLES={caps:'text-transform:uppercase;letter-spacing:.22em',smallcaps:'font-variant:small-caps;letter-spacing:.06em',spaced:'letter-spacing:.14em',
 gold:'color:#a8823a;text-shadow:0 1px 0 #f6e4b0,0 -1px 0 #5e4418,0 3px 6px #5a3e1030',silver:'color:#8a8e95;text-shadow:0 1px 0 #ffffff,0 -1px 0 #4f5258,0 3px 6px #0000002a',
 engraved:'text-shadow:0 1px 0 #ffffffb8,0 -1px 0 #00000045',glow:'text-shadow:0 0 14px #ffffffd0,0 2px 10px #00000022'};
export const TEXT_STYLE_LABELS={'':'Normale',caps:'Maiuscolo spaziato',smallcaps:'Maiuscoletto',spaced:'Spaziato',gold:'Oro in lamina',silver:'Argento',engraved:'Inciso',glow:'Luce soffusa'};
// Decori standard del template: si spostano, ridimensionano, ruotano e nascondono come i testi.
export const STD_DECOS=[['hero-vista','Apertura · paesaggio'],['countdown-art','Countdown · tramonto'],['location-art','Luogo · illustrazione o foto'],['hero-ctl','Apertura · angolo in alto'],['hero-cbr','Apertura · angolo in basso'],['map-div','Mappa · divisorio'],['schedule-div','Programma · divisorio'],['thanks-ctl','Grazie · angolo in alto'],['thanks-cbr','Grazie · angolo in basso'],['thanks-bdl','Grazie · bordo sinistro'],['thanks-bdr','Grazie · bordo destro']];
// Stile di un decoro (filtro sull'immagine): lo stesso disegno in versione pastello, seppia, matita, oro o nel colore del tema.
export const DECO_LOOKS={romantic:'saturate(.86) contrast(.9) brightness(1.06)',fineart:'saturate(1.08) contrast(1.07)',emboss:'url(#look-emboss)',etching:'url(#look-etching)',
 editorial:'saturate(.38) contrast(1.08) brightness(1.04)',boho:'sepia(.28) saturate(1.12) hue-rotate(-8deg) contrast(.97)'};
export const LOOK_LABELS={'':'Originale',romantic:'Acquerello romantico',fineart:'Acquerello botanico fine-art',emboss:'Rilievo a secco',etching:'Incisione / line art',editorial:'Editoriale minimal',boho:'Boho mediterraneo'};
// Stili di prima (troppo finti, 29/11): i documenti salvati restano validi e usano lo stile nuovo più vicino.
const LOOK_ALIAS={pastel:'romantic',sepia:'boho',pencil:'etching',gold:'fineart',theme:'romantic'};
/** Stile valido (nuovo) per un valore salvato, '' se assente o sconosciuto. */
export const lookOf=k=>typeof k!=='string'?'':Object.hasOwn(DECO_LOOKS,k)?k:Object.hasOwn(LOOK_ALIAS,k)?LOOK_ALIAS[k]:'';
// Filtri SVG per rilievo a secco (rilievo color avorio) e incisione (linee d'inchiostro con velatura leggera).
export const LOOK_SVG='<svg class="envc-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="look-emboss" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feConvolveMatrix in="g" order="3" kernelMatrix="-2 -1 0 -1 1 1 0 1 2" preserveAlpha="true" result="e"/><feComponentTransfer in="e"><feFuncR type="linear" slope=".42" intercept=".6"/><feFuncG type="linear" slope=".42" intercept=".57"/><feFuncB type="linear" slope=".42" intercept=".52"/></feComponentTransfer></filter><filter id="look-etching" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feGaussianBlur in="g" stdDeviation="1" result="gb"/><feConvolveMatrix in="gb" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e"/><feColorMatrix in="e" type="matrix" values="0 0 0 0 .24 0 0 0 0 .19 0 0 0 0 .15 9 0 0 0 -.12" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in" result="lines"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .5 0 0 0 0 .44 0 0 0 0 .38 -.45 0 0 .45 0" result="wash"/><feMerge><feMergeNode in="wash"/><feMergeNode in="lines"/></feMerge></filter></svg>';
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
 if(b.bold===true)out.push('font-weight:700');
 if(b.italic===true)out.push('font-style:italic');
 if(Object.hasOwn(TEXT_STYLES,b.style))out.push(TEXT_STYLES[b.style]);
 // Centrata nel suo contenitore anche se più larga (margini negativi), a blocco o in colonna flex.
 if(num(b.w)){const w=clamp(b.w,LIMITS.w);out.push(`width:${w}cqw;margin-inline:calc(50% - ${w/2}cqw);max-width:none`)}
 // Livello: primo piano sopra decori e immagini, secondo piano sotto i testi (per modificare ciò che sta sotto un decoro grande).
 if(b.layer==='front')out.push('z-index:20');else if(b.layer==='back')out.push('z-index:0');
 if(lookOf(b.look))out.push(`--look:${DECO_LOOKS[lookOf(b.look)]}`);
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
   const ok=LIMITS[f]?num(v)&&v>=LIMITS[f][0]&&v<=LIMITS[f][1]:f==='color'?typeof v==='string'&&HEX.test(v):f==='font'?v===''||Object.hasOwn(TEXT_FONTS,v):f==='hidden'||f==='bold'||f==='italic'?typeof v==='boolean':f==='style'?v===''||Object.hasOwn(TEXT_STYLES,v):f==='look'?v===''||lookOf(v)!=='':f==='layer'?['','front','back'].includes(v):false;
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
export const EXTRA_PIECES=[['xWreath','Ghirlanda ad arco','wreath'],['xSwans','Cigni','swans'],['xSwansLilies','Cigni con ninfee','swans-lilies'],['xRoses','Composizione di rose','roses'],['xArch','Arco con pergolato','arch'],['xArchFull','Arco di fiori','arch-full'],['xGarland','Festone con lucine','garland'],['xWisteria','Glicine','wisteria'],['xRings','Fedi','rings'],['xRingsBow','Fedi con fiocco','rings-bow'],['xRingsRibbon','Fedi con nastro','rings-ribbon'],['xSalviaArco','Arco salvia con drappi','salvia-arco'],['xSalviaGhirlanda','Ghirlanda salvia e oro','salvia-ghirlanda'],['xSalviaColombe','Colombe con eucalipto','salvia-colombe'],['xSalviaCandele','Candele con rose bianche','salvia-candele']];
const EXTRA_FILE=Object.fromEntries(EXTRA_PIECES.map(([k,,f])=>[k,f]));
// Catalogo unico dei decori, per categoria: ogni immagine di ogni set e gli extra, uguali con qualsiasi template.
// Id = percorso del file in assets/atelier (senza .webp) oppure l'id dell'extra. [id, etichetta, categoria]
export const DECO_CATEGORIES=[['corners','Angoli'],['lines','Bordi e divisori'],['flowers','Fiori'],['leaves','Foglie e rami'],['frames','Cornici e ghirlande'],['arches','Archi'],['love','Fedi e nastri'],['animals','Animali']];
const SET_NAMES={salvia:'salvia e oro',artdeco:'art déco',baroque:'barocco',edelweiss:'stella alpina',goldleaf:'foglie d’oro',grass:'spighe',hydrangea:'ortensie',lemons:'limoni',pearls:'perle',peony:'peonie',roses:'rose',sunflowers:'girasoli',tulips:'tulipani'};
const P=(f,l,c)=>[f,l,c];
export const DECO_CATALOG=[
 ...Object.entries(SET_NAMES).flatMap(([s,n])=>[P(`florals/${s}/corner-tl`,`Angolo ${n} in alto`,'corners'),P(`florals/${s}/corner-br`,`Angolo ${n} in basso`,'corners')]),
 ...['artdeco','goldleaf','grass','pearls','peony','salvia'].map(s=>P(`florals/${s}/border`,`Bordo ${SET_NAMES[s]}`,'lines')),
 ...['grass','hydrangea','lemons','pearls','salvia'].map(s=>P(`florals/${s}/divider`,`Divisorio ${SET_NAMES[s]}`,'lines')),
 P('florals/hydrangea/traveler','Ortensie','flowers'),P('florals/hydrangea/leaf-a','Fiore di ortensia','flowers'),P('florals/lemons/traveler','Zagare','flowers'),P('florals/lemons/leaf-c','Zagara con foglie','flowers'),
 P('pieces/edelweiss-2','Stella alpina','flowers'),P('pieces/edelweiss-4','Stelle alpine','flowers'),P('pieces/pearls-4','Fiore con perle','flowers'),
 P('pieces/peony-0','Peonia','flowers'),P('pieces/peony-1','Rosa','flowers'),P('pieces/peony-2','Rosa inglese','flowers'),P('pieces/peony-3','Rosa canina','flowers'),
 P('pieces/peony-5','Bocciolo di peonia','flowers'),P('pieces/peony-7','Bocciolo di rosa','flowers'),P('pieces/sp4','Gelsomino','flowers'),
 P('xRoses','Composizione di rose','flowers'),P('xWisteria','Glicine','flowers'),
 P('florals/hydrangea/leaf-b','Foglia di ortensia','leaves'),P('florals/hydrangea/leaf-c','Foglia sottile','leaves'),P('florals/lemons/leaf-a','Foglia di limone','leaves'),P('florals/lemons/leaf-b','Rametto di limone','leaves'),
 P('pieces/edelweiss-0','Ramo di pino con pigna','leaves'),P('pieces/edelweiss-1','Felce','leaves'),P('pieces/edelweiss-3','Pino con pigne','leaves'),P('pieces/edelweiss-5','Ramo di pino','leaves'),
 ...[0,1,2,3,4,5].map(i=>P(`pieces/goldleaf-${i}`,`Ramo d’oro ${i+1}`,'leaves')),
 P('pieces/pearls-2','Rametto con perle','leaves'),P('pieces/pearls-3','Ginkgo d’oro','leaves'),P('pieces/peony-4','Rametto di foglie','leaves'),P('pieces/peony-6','Foglie','leaves'),P('pieces/sp3','Rametto verde','leaves'),P('pieces/sp5','Foglia','leaves'),
 P('pieces/pearls-0','Corona d’alloro con perle','frames'),P('pieces/pearls-1','Cornice a rombo','frames'),P('pieces/pearls-5','Cornice quadrata','frames'),P('xWreath','Ghirlanda ad arco','frames'),P('xGarland','Festone con lucine','frames'),
 P('xArch','Arco con pergolato','arches'),P('xArchFull','Arco di fiori','arches'),
 P('xRings','Fedi','love'),P('xRingsBow','Fedi con fiocco','love'),P('xRingsRibbon','Fedi con nastro','love'),
 P('pieces/salvia-0','Foglia di eucalipto','leaves'),P('pieces/salvia-1','Rametto di eucalipto','leaves'),P('pieces/salvia-4','Foglia d’oro','leaves'),
 P('pieces/salvia-2','Rosa bianca','flowers'),P('pieces/salvia-3','Ranuncolo bianco','flowers'),P('pieces/salvia-5','Gypsophila','flowers'),
 P('xSalviaArco','Arco salvia con drappi','arches'),P('xSalviaGhirlanda','Ghirlanda salvia e oro','frames'),P('xSalviaCandele','Candele con rose bianche','flowers'),P('xSalviaColombe','Colombe con eucalipto','animals'),
 P('xSwans','Cigni','animals'),P('xSwansLilies','Cigni con ninfee','animals'),
];
const CATALOG_FILE=new Set(DECO_CATALOG.map(([k])=>k).filter(k=>k.includes('/')));
const PIECE_IDS=new Set([...DECO_PIECES,...EXTRA_PIECES,...DECO_CATALOG].map(([k])=>k));
/** URL del decoro: dal catalogo, oppure (documenti già salvati) il pezzo del set corrente da atelierAssets; null se manca. */
export const decoSrc=(a,piece)=>!PIECE_IDS.has(piece)?null:CATALOG_FILE.has(piece)?`/assets/atelier/${piece}.webp`:EXTRA_FILE[piece]?`/assets/atelier/extra/${EXTRA_FILE[piece]}.webp`:piece.startsWith('leaf')?a.leaves?.[Number(piece.slice(4))]||null:a[piece]||null;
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
