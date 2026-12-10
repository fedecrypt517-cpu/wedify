// Testi dell'invito come caselle libere: spostamento (in % della larghezza della sezione), rotazione, dimensione, colore, carattere.
// Condiviso da invito, studio e backend: lo stile nasce solo da numeri limitati e valori in lista.
export const TEXT_BOXES=[
 ['hero-kicker','Apertura · riga sopra i nomi'],['hero-names','Apertura · nomi'],['hero-lead','Apertura · frase'],['hero-date','Apertura · data'],['hero-place','Apertura · luogo'],
 ['countdown-kicker','Countdown · riga piccola'],['countdown-title','Countdown · titolo'],
 ['location-kicker','Luogo · riga piccola'],['location-title','Luogo · nome'],['location-lead','Luogo · descrizione'],['location-address','Luogo · indirizzo'],
 ['map-kicker','Mappa · riga piccola'],['map-title','Mappa · titolo'],['map-lead','Mappa · indirizzo'],
 ['schedule-kicker','Programma · riga piccola'],['schedule-title','Programma · titolo'],
 ['album-kicker','Album · riga piccola'],['album-title','Album · titolo'],['album-lead','Album · frase'],['album-soon','Album · frase senza link'],['gifts-kicker','Regalo · riga piccola'],['dress-kicker','Dress code · riga piccola'],['dress-title','Dress code · titolo'],['gifts-title','Regalo · titolo'],['gifts-lead','Regalo · frase'],['hero-scroll','Apertura · suggerimento Scorri'],
 ['intro-title','Busta chiusa · frase'],['countdown-clock','Countdown · numeri'],['map-note','Mappa · nota'],['rsvp-tap','RSVP · tocca il sigillo'],
 ...Array.from({length:12},(_,i)=>[`step-${'abcdefghijkl'[i]}`,`Programma · tappa ${i+1}`]),
 ['rsvp-kicker','RSVP · riga piccola'],['rsvp-title','RSVP · titolo'],['rsvp-lead','RSVP · scadenza'],
 ['thanks-kicker','Grazie · riga piccola'],['thanks-title','Grazie · titolo'],['thanks-lead','Grazie · frase'],['thanks-sign','Grazie · firma']
];
export const TEXT_FONTS={serif:'var(--serif)',script:'var(--script)',sans:'var(--sans)',classic:'Georgia,serif',
 greatvibes:"'Great Vibes',cursive",pinyon:"'Pinyon Script',cursive",parisienne:"'Parisienne',cursive",allura:"'Allura',cursive",italianno:"'Italianno',cursive",alexbrush:"'Alex Brush',cursive",
 cinzel:"'Cinzel',serif",playfair:"'Playfair Display',serif",bodoni:"'Bodoni Moda',serif",marcellus:"'Marcellus',serif",doulaise:"'Monsieur La Doulaise',cursive",delafield:"'Mrs Saint Delafield',cursive"};
export const FONT_LABELS={serif:'Cormorant Garamond · serif elegante',script:'Corsivo',sans:'Moderno',classic:'Classico',
 greatvibes:'Great Vibes · calligrafico',pinyon:'Pinyon Script · calligrafico',parisienne:'Parisienne · calligrafico',allura:'Allura · calligrafico',italianno:'Italianno · calligrafico',alexbrush:'Alex Brush · calligrafico',
 cinzel:'Cinzel · capitali romane',playfair:'Playfair Display · lusso',bodoni:'Bodoni Moda · lusso',marcellus:'Marcellus · classico inciso',doulaise:'Monsieur La Doulaise · calligrafico con svolazzi',delafield:'Mrs Saint Delafield · calligrafico ornato'};
/** Carattere calligrafico (lettere legate): niente maiuscolo né spaziatura. */
export const isScriptFont=k=>/cursive|--script/.test(TEXT_FONTS[k]||'');
// Stili di scrittura: valori fissi (mai testo dell'utente) aggiunti allo stile della casella.
export const TEXT_STYLES={caps:'text-transform:uppercase;letter-spacing:.22em',smallcaps:'font-variant:small-caps;letter-spacing:.06em',spaced:'letter-spacing:.14em',
 gold:'color:#a8823a;text-shadow:0 1px 0 #f6e4b0,0 -1px 0 #5e4418,0 3px 6px #5a3e1030',silver:'color:#8a8e95;text-shadow:0 1px 0 #ffffff,0 -1px 0 #4f5258,0 3px 6px #0000002a',
 engraved:'text-shadow:0 1px 0 #ffffffb8,0 -1px 0 #00000045',glow:'text-shadow:0 0 14px #ffffffd0,0 2px 10px #00000022'};
export const TEXT_STYLE_LABELS={'':'Normale',caps:'Maiuscolo spaziato',smallcaps:'Maiuscoletto',spaced:'Spaziato',gold:'Oro in lamina',silver:'Argento',engraved:'Inciso',glow:'Luce soffusa'};
// Decori standard del template: si spostano, ridimensionano, ruotano e nascondono come i testi.
export const STD_DECOS=[['hero-vista','Apertura · paesaggio'],['hero-eclipse','Apertura · sole e luna'],['countdown-art','Countdown · tramonto'],['location-art','Luogo · illustrazione o foto'],['hero-ctl','Apertura · angolo in alto'],['hero-cbr','Apertura · angolo in basso'],['map-div','Mappa · divisorio'],['schedule-div','Programma · divisorio'],['thanks-ctl','Grazie · angolo in alto'],['thanks-cbr','Grazie · angolo in basso'],['thanks-bdl','Grazie · bordo sinistro'],['thanks-bdr','Grazie · bordo destro'],['location-bdl','Luogo · bordo sinistro'],['location-bdr','Luogo · bordo destro'],['dress-art','Dress code · illustrazione'],['dress-div','Dress code · divisorio']];
// Stile di un decoro (filtro sull'immagine): lo stesso disegno in versione pastello, seppia, matita, oro o nel colore del tema.
export const DECO_LOOKS={romantic:'saturate(.86) contrast(.9) brightness(1.06)',fineart:'saturate(1.08) contrast(1.07)',emboss:'url(#look-emboss)',etching:'url(#look-etching)',
 editorial:'saturate(.38) contrast(1.08) brightness(1.04)',boho:'sepia(.28) saturate(1.12) hue-rotate(-8deg) contrast(.97)'};
export const LOOK_LABELS={'':'Originale',romantic:'Acquerello romantico',fineart:'Acquerello botanico fine-art',emboss:'Rilievo a secco',etching:'Incisione / line art',editorial:'Editoriale minimal',boho:'Boho mediterraneo'};
// Sfumature ad acquerello per qualsiasi decoro o immagine (04/12/2026): maschere già usate da paesaggi e location, o sfumature morbide.
const FADES={oval:'var(--a-m-tall)',wide:'var(--a-m-wide)',vista:'var(--a-m-vista)',soft:'radial-gradient(closest-side,#000 55%,transparent)',bottom:'linear-gradient(#000 55%,transparent)'};
export const FADE_LABELS={'':'Nessuna',oval:'Ovale ad acquerello',wide:'Panoramica ad acquerello',vista:'Paesaggio ad acquerello',soft:'Bordi morbidi',bottom:'Sfuma in basso'};
// Stili di prima (troppo finti, 29/11): i documenti salvati restano validi e usano lo stile nuovo più vicino.
const LOOK_ALIAS={pastel:'romantic',sepia:'boho',pencil:'etching',gold:'fineart',theme:'romantic'};
/** Stile valido (nuovo) per un valore salvato, '' se assente o sconosciuto. */
export const lookOf=k=>typeof k!=='string'?'':Object.hasOwn(DECO_LOOKS,k)?k:Object.hasOwn(LOOK_ALIAS,k)?LOOK_ALIAS[k]:'';
// Filtri SVG per rilievo a secco (rilievo color avorio) e incisione (linee d'inchiostro con velatura leggera).
export const LOOK_SVG='<svg class="envc-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="look-emboss" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feConvolveMatrix in="g" order="3" kernelMatrix="-2 -1 0 -1 1 1 0 1 2" preserveAlpha="true" result="e"/><feComponentTransfer in="e"><feFuncR type="linear" slope=".42" intercept=".6"/><feFuncG type="linear" slope=".42" intercept=".57"/><feFuncB type="linear" slope=".42" intercept=".52"/></feComponentTransfer></filter><filter id="look-etching" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feGaussianBlur in="g" stdDeviation="1" result="gb"/><feConvolveMatrix in="gb" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e"/><feColorMatrix in="e" type="matrix" values="0 0 0 0 .24 0 0 0 0 .19 0 0 0 0 .15 9 0 0 0 -.12" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in" result="lines"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .5 0 0 0 0 .44 0 0 0 0 .38 -.45 0 0 .45 0" result="wash"/><feMerge><feMergeNode in="wash"/><feMergeNode in="lines"/></feMerge></filter></svg>';
const KEYS=new Set([...TEXT_BOXES,...STD_DECOS].map(([k])=>k));
const LIMITS={dx:[-100,100],dy:[-400,400],rot:[-180,180],scale:[.4,3],w:[10,150],edgeT:[0,45],edgeR:[0,45],edgeB:[0,45],edgeL:[0,45]};
const CUSTOM_ID=/^custom-[a-z0-9]{4,12}$/;
const num=v=>typeof v==='number'&&Number.isFinite(v);
const clamp=(v,[a,b])=>Math.round(Math.min(b,Math.max(a,v))*100)/100;
const HEX=/^#[0-9a-fA-F]{6}$/;
export const ALIGNS=['left','center','right','justify'];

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
 if(b.underline===true)out.push('text-decoration:underline');
 if(ALIGNS.includes(b.align))out.push(`text-align:${b.align}`);
 if(Object.hasOwn(TEXT_STYLES,b.style))out.push(TEXT_STYLES[b.style]);
 // Centrata nel suo contenitore anche se più larga (margini negativi), a blocco o in colonna flex.
 if(num(b.w)){const w=clamp(b.w,LIMITS.w);out.push(`width:${w}cqw;margin-inline:calc(50% - ${w/2}cqw);max-width:none`)}
 // Livello: primo piano sopra decori e immagini, secondo piano sotto i testi (per modificare ciò che sta sotto un decoro grande).
 if(b.layer==='front')out.push('z-index:20');else if(b.layer==='back')out.push('z-index:2');
 if(lookOf(b.look))out.push(`--look:${DECO_LOOKS[lookOf(b.look)]}`);
 if(Object.hasOwn(FADES,b.fade??''))out.push(`--fade:${FADES[b.fade]}`);
 // Bordi sfumati uno per uno (% del lato), su ogni immagine: vedi [style*="--edge-"] in atelier.css.
 for(const e of 'TRBL')if(num(b['edge'+e]))out.push(`--edge-${e.toLowerCase()}:${clamp(b['edge'+e],LIMITS['edge'+e])}%`);
 if(b.hidden===true)out.push('display:none');
 return out.join(';');
}
/** Attributi HTML della casella `key` (data-tb sempre, style solo se modificata). */
// Comparsa di una singola casella ('' = quella scelta in Stile per tutti i testi).
export const TEXT_ANIMS={'':'Come in Stile per tutti i testi',same:'Come gli altri elementi',typewriter:'Macchina da scrivere',handwriting:'Scritto a mano',writeon:'Scritto a mano · penna invisibile',stroke:'Tracciato a filo',calligraphy:'Calligrafia lenta e marcata'};
export const tbAttr=(key,b)=>{const s=boxStyle(b);return ` data-tb="${key}"${b?.anim&&Object.hasOwn(TEXT_ANIMS,b.anim)?` data-anim="${b.anim}"`:''}${s?` style="${s}"`:''}`};

// Forma di una singola immagine (scelta cliccandola nello studio).
export const SHAPES=['none','oval','fade','polaroid','collage','soft'];
export function textBoxErrors(boxes){
 if(boxes===undefined)return [];
 if(!boxes||typeof boxes!=='object'||Array.isArray(boxes))return ['Caselle di testo non valide'];
 for(const [k,b] of Object.entries(boxes)){
  if(!(KEYS.has(k)||CUSTOM_ID.test(k))||!b||typeof b!=='object'||Array.isArray(b))return ['Caselle di testo non valide'];
  for(const [f,v] of Object.entries(b)){
   const ok=LIMITS[f]?num(v)&&v>=LIMITS[f][0]&&v<=LIMITS[f][1]:f==='color'?typeof v==='string'&&HEX.test(v):f==='font'?v===''||Object.hasOwn(TEXT_FONTS,v):f==='hidden'||f==='bold'||f==='italic'||f==='underline'?typeof v==='boolean':f==='align'?ALIGNS.includes(v):f==='style'?v===''||Object.hasOwn(TEXT_STYLES,v):f==='look'?v===''||lookOf(v)!=='':f==='shape'?SHAPES.includes(v):f==='fade'?v===''||Object.hasOwn(FADES,v):f==='layer'?['','front','back'].includes(v):f==='anim'?typeof v==='string'&&Object.hasOwn(TEXT_ANIMS,v):f==='text'?typeof v==='string'&&v.length<=300:false;   // text: riscrive titoli e righe predefiniti
   if(!ok)return ['Caselle di testo non valide'];
  }
 }
 return [];
}
// Stili di testo salvati nell'invito: un nome e solo campi di aspetto, con le stesse regole delle caselle.
export const STYLE_FIELDS=['font','color','bold','italic','underline','scale','align','style'];
export function textStyleErrors(list){
 if(list===undefined)return [];
 const bad=['Stili di testo non validi'];
 if(!Array.isArray(list)||list.length>20)return bad;
 const ids=new Set();
 for(const st of list){
  if(!st||typeof st!=='object'||!CUSTOM_ID.test(st.id)||ids.has(st.id)||typeof st.name!=='string'||!st.name.trim()||st.name.length>40)return bad;
  const {id,name,...rest}=st;
  if(Object.keys(rest).some(f=>!STYLE_FIELDS.includes(f))||textBoxErrors({'hero-lead':rest}).length)return bad;
  ids.add(id);
 }
 return [];
}
/** Nuovo valore di dimensione (scale) o rotazione (rot) dopo un passo ±delta, oppure da un valore scritto (abs, in % per la dimensione). */
export function stepBox(b,field,delta,abs){
 if(field==='scale'){const cur=Number.isFinite(abs)?abs:Math.round((b?.scale??1)*100)+delta;return clamp(cur,[40,300])/100}
 if(/^edge[TRBL]$/.test(field))return clamp(Number.isFinite(abs)?abs:(b?.[field]??0)+delta,LIMITS[field]);
 return clamp(Number.isFinite(abs)?abs:(b?.rot??0)+delta,LIMITS.rot);
}
// Testi aggiunti dall'utente: una parte dell'invito e un testo semplice (mai HTML), poi posizionati come le altre caselle.
export const CUSTOM_SECTIONS=[['hero','Apertura'],['countdown','Countdown'],['location','Luogo'],['map','Mappa'],['schedule','Programma'],['dressCode','Dress code'],['photoAlbum','Album'],['gifts','Regalo'],['rsvp','RSVP'],['thankYou','Grazie']];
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
export const DECO_CATEGORIES=[['corners','Angoli'],['lines','Bordi e divisori'],['flowers','Fiori'],['leaves','Foglie e rami'],['nature','Natura e frutti'],['frames','Cornici e ghirlande'],['arches','Archi'],['love','Fedi e nastri'],['symbols','Simboli e fiocchi'],['animals','Animali e farfalle'],['landscapes','Paesaggi'],['venues','Location']];
const SET_NAMES={salvia:'salvia e oro',artdeco:'art déco',baroque:'barocco',edelweiss:'stella alpina',goldleaf:'foglie d’oro',grass:'spighe',hydrangea:'ortensie',lemons:'limoni',pearls:'perle',peony:'peonie',roses:'rose',sunflowers:'girasoli',tulips:'tulipani',fiaba:'fiaba',ocean:'oceano',suite:'rose bianche e salvia'};
const P=(f,l,c)=>[f,l,c];
export const DECO_CATALOG=[
 ...Object.entries(SET_NAMES).flatMap(([s,n])=>[P(`florals/${s}/corner-tl`,`Angolo ${n} in alto`,'corners'),P(`florals/${s}/corner-br`,`Angolo ${n} in basso`,'corners')]),
 ...['artdeco','goldleaf','grass','pearls','peony','salvia','fiaba','ocean','suite'].map(s=>P(`florals/${s}/border`,`Bordo ${SET_NAMES[s]}`,'lines')),
 ...['grass','hydrangea','lemons','pearls','salvia','fiaba','ocean','suite'].map(s=>P(`florals/${s}/divider`,`Divisorio ${SET_NAMES[s]}`,'lines')),
 P('florals/hydrangea/traveler','Ortensie','flowers'),P('florals/hydrangea/leaf-a','Fiore di ortensia','flowers'),P('florals/lemons/traveler','Zagare','flowers'),P('florals/lemons/leaf-c','Zagara con foglie','flowers'),
 P('pieces/edelweiss-2','Stella alpina','flowers'),P('pieces/edelweiss-4','Stelle alpine','flowers'),P('pieces/pearls-4','Fiore con perle','flowers'),
 P('pieces/peony-0','Peonia','flowers'),P('pieces/peony-1','Rosa','flowers'),P('pieces/peony-2','Rosa inglese','flowers'),P('pieces/peony-3','Rosa canina','flowers'),
 P('pieces/peony-5','Bocciolo di peonia','flowers'),P('pieces/peony-7','Bocciolo di rosa','flowers'),P('pieces/sp4','Gelsomino','flowers'),
 P('xRoses','Composizione di rose','flowers'),P('xWisteria','Glicine','flowers'),
 P('florals/hydrangea/leaf-b','Foglia di ortensia','leaves'),P('florals/hydrangea/leaf-c','Foglia sottile','leaves'),P('florals/lemons/leaf-a','Foglia di limone','leaves'),P('florals/lemons/leaf-b','Rametto di limone','leaves'),
 P('pieces/edelweiss-0','Ramo di pino con pigna','leaves'),P('pieces/edelweiss-1','Felce','leaves'),P('pieces/edelweiss-3','Pino con pigne','leaves'),P('pieces/edelweiss-5','Ramo di pino','leaves'),
 ...[0,1,2,3,4,5].map(i=>P(`pieces/goldleaf-${i}`,`Ramo d’oro ${i+1}`,'leaves')),
 P('pieces/pearls-2','Rametto con perle','leaves'),...[0,1,2,3].map(i=>P(`pieces/stars-${i}`,`Stellina d’oro ${i+1}`,'symbols')),P('pieces/lucciola','Lanterna luminosa','symbols'),P('pieces/pearls-3','Ginkgo d’oro','leaves'),P('pieces/peony-4','Rametto di foglie','leaves'),P('pieces/peony-6','Foglie','leaves'),P('pieces/sp3','Rametto verde','leaves'),P('pieces/sp5','Foglia','leaves'),
 P('pieces/pearls-0','Corona d’alloro con perle','frames'),P('pieces/pearls-1','Cornice a rombo','frames'),P('pieces/pearls-5','Cornice quadrata','frames'),P('xWreath','Ghirlanda ad arco','frames'),P('xGarland','Festone con lucine','frames'),
 P('xArch','Arco con pergolato','arches'),P('xArchFull','Arco di fiori','arches'),
 P('xRings','Fedi','love'),P('pieces/fedi-rosa','Fedi con rosa e gypsophila','love'),P('xRingsBow','Fedi con fiocco','love'),P('xRingsRibbon','Fedi con nastro','love'),
 P('pieces/salvia-0','Foglia di eucalipto','leaves'),P('pieces/salvia-1','Rametto di eucalipto','leaves'),P('pieces/salvia-4','Foglia d’oro','leaves'),
 P('pieces/salvia-2','Rosa bianca','flowers'),P('pieces/salvia-3','Ranuncolo bianco','flowers'),P('pieces/salvia-5','Gypsophila','flowers'),
 P('xSalviaArco','Arco salvia con drappi','arches'),P('xSalviaGhirlanda','Ghirlanda salvia e oro','frames'),P('xSalviaCandele','Candele con rose bianche','flowers'),P('xSalviaColombe','Colombe con eucalipto','animals'),
 P('extra/bouquet-classico','Bouquet classico con nastro','flowers'),P('extra/bouquet-romantico','Bouquet romantico con nastro','flowers'),P('extra/mediterraneo','Composizione mediterranea con limoni','flowers'),P('extra/divisorio-art-deco','Divisorio art déco','lines'),
 // Tavole botaniche (scripts/atelier/tavole.py)
 P('pieces/bot-1-0','Ramo d’ulivo','leaves'),
 P('pieces/bot-1-1','Peonia corallo','flowers'),
 P('pieces/bot-1-2','Fiori di gelsomino','flowers'),
 P('pieces/bot-1-3','Rametto di foglie','leaves'),
 P('pieces/bot-1-4','Farfalla azzurra','animals'),
 P('pieces/bot-1-5','Rametto autunnale','leaves'),
 P('pieces/bot-1-6','Bacche rosse','nature'),
 P('pieces/bot-1-7','Boccioli di rosa','flowers'),
 P('pieces/bot-1-8','Lavanda','flowers'),
 P('pieces/bot-1-9','Margherite','flowers'),
 P('pieces/bot-1-10','Ortensia rosa','flowers'),
 P('pieces/bot-1-11','Nontiscordardimé','flowers'),
 P('pieces/bot-1-12','Rosa canina','flowers'),
 P('pieces/bot-1-13','Farfalla arancione','animals'),
 P('pieces/bot-1-14','Magnolia','flowers'),
 P('pieces/bot-1-15','Ortensia azzurra','flowers'),
 P('pieces/bot-1-16','Rametto di eucalipto','leaves'),
 P('pieces/bot-1-17','Foglie di quercia dorate','leaves'),
 P('pieces/bot-1-18','More e bacche','nature'),
 P('pieces/bot-1-19','Bucaneve','flowers'),
 P('pieces/bot-1-20','Digitale rosa','flowers'),
 P('pieces/bot-1-21','Tralcio d’edera','leaves'),
 P('pieces/bot-1-22','Rosa canina aperta','flowers'),
 P('pieces/bot-1-23','Papavero','flowers'),
 P('pieces/bot-1-24','Ramo di pesco in fiore','flowers'),
 P('pieces/bot-1-25','Funghi porcini','nature'),
 P('pieces/bot-1-26','Ramo di alloro','leaves'),
 P('pieces/bot-1-27','Fiori di melo','flowers'),
 P('pieces/bot-2-0','Rosa avorio','flowers'),
 P('pieces/bot-2-2','Fiori bianchi','flowers'),
 P('pieces/bot-2-3','Mimosa','flowers'),
 P('pieces/bot-2-5','Peonia rosa','flowers'),
 P('pieces/bot-2-8','Rosmarino','leaves'),
 P('pieces/bot-2-9','Fiori di ciliegio','flowers'),
 P('pieces/bot-2-10','Gypsophila','flowers'),
 P('pieces/bot-2-11','Rametto verde','leaves'),
 P('pieces/bot-2-12','Eucalipto tondo','leaves'),
 P('pieces/bot-2-13','Fiori di pesco','flowers'),
 P('pieces/bot-2-15','Foglia dorata','leaves'),
 P('pieces/bot-2-16','Rametto di foglie giovani','leaves'),
 P('pieces/bot-2-17','Rametto di bacche','nature'),
 P('pieces/bot-2-18','Foglia verde','leaves'),
 P('pieces/bot-2-19','Rametto sottile','leaves'),
 P('pieces/bot-2-20','Foglia rosa','leaves'),
 P('pieces/bot-2-21','Fiore di pesco','flowers'),
 P('pieces/bot-2-22','Foglia lunga','leaves'),
 P('pieces/bot-2-23','Sigillo con cuore','symbols'),
 P('pieces/bot-2-24','Stella dorata','symbols'),
 P('pieces/bot-2-25','Cuore dorato','symbols'),
 P('pieces/bot-2-26','Fiocco salvia','symbols'),
 P('pieces/bot-2-27','Fiocco di spago','symbols'),
 P('pieces/bot-2-28','Riccio puntinato d’oro','lines'),
 P('pieces/bot-2-29','Svolazzo con fiocco','lines'),
 P('pieces/bot-2-30','Divisorio con fiore d’oro','lines'),
 P('pieces/bot-2-31','Divisorio di foglie con cuore','lines'),
 P('pieces/bot-2-32','Svolazzo dorato','lines'),
 P('pieces/bot-2-33','Angolo di fiori avorio a sinistra','corners'),
 P('pieces/bot-2-34','Angolo di fiori avorio a destra','corners'),
 P('pieces/bot-2-35','Ghirlanda fiorita sottile','lines'),
 P('pieces/bot-3-0','Fiori bianchi con foglie','flowers'),
 P('pieces/bot-3-1','Mazzolino bianco','flowers'),
 P('pieces/bot-3-2','Luna tra le nuvole','symbols'),
 P('pieces/bot-3-3','Rose avorio e rosa','flowers'),
 P('pieces/bot-3-4','Farfalla celeste','animals'),
 P('pieces/bot-3-6','Fiori rosa sul ramo','flowers'),
 P('pieces/bot-3-7','Foglia sottile','leaves'),
 P('pieces/bot-3-8','Ramo di foglie tonde','leaves'),
 P('pieces/bot-3-9','Stella polare','symbols'),
 P('pieces/bot-3-10','Farfalla rosa','animals'),
 P('pieces/bot-3-11','Farfalla avorio','animals'),
 P('pieces/bot-3-12','Rametto di boccioli dorati','leaves'),
 P('pieces/bot-3-13','Tralcio d’edera sottile','leaves'),
 P('pieces/bot-3-14','Ramo di foglie larghe','leaves'),
 P('pieces/bot-3-16','Fiori di campo avorio','flowers'),
 P('pieces/bot-3-18','Peonia con rametti','flowers'),
 P('pieces/bot-3-19','Rametto di boccioli','leaves'),
 P('pieces/bot-3-20','Rametto di bacche rosa','nature'),
 P('pieces/bot-3-21','Ortensia azzurra con fiori','flowers'),
 P('pieces/bot-3-22','Ramo di alloro chiaro','leaves'),
 P('pieces/bot-3-23','Bacche di rosa canina','nature'),
 P('pieces/bot-3-24','Cuore intrecciato d’oro','lines'),
 P('pieces/bot-3-25','Composizione rosa','flowers'),
 P('pieces/bot-3-26','Tralcio con fiori dorati','lines'),
 P('pieces/bot-3-27','Tralcio di foglie','lines'),
 P('pieces/bot-3-28','Tralcio di eucalipto','lines'),
 P('pieces/bot-3-30','Rametto dorato','leaves'),
 P('pieces/bot-3-31','Rametto di fiori rosa','flowers'),
 P('pieces/bot-3-32','Linea con rombi d’oro','lines'),
 P('pieces/bot-3-33','Rametto sottile dorato','leaves'),
 P('pieces/bot-3-34','Svolazzo dorato fine','lines'),
 P('pieces/bot-3-35','Ramo curvo','leaves'),
 P('pieces/bot-3-36','Ramo di foglie chiare','leaves'),
 P('pieces/bot-3-38','Divisorio di boccioli','lines'),
 P('pieces/bot-3-39','Fregio dorato','lines'),
 P('pieces/bot-4-1','Biancospino','flowers'),
 P('pieces/bot-4-2','Fiore rosa con boccioli','flowers'),
 P('pieces/bot-4-3','Rosa canina bianca','flowers'),
 P('pieces/bot-4-4','Fiorellini viola','flowers'),
 P('pieces/bot-4-7','Boccioli di camomilla','flowers'),
 P('pieces/bot-4-8','Felce','leaves'),
 P('pieces/bot-4-12','Fiore d’ortensia','flowers'),
 P('pieces/bot-4-13','Foglia di ginkgo','leaves'),
 P('pieces/bot-4-14','Fiore di cotone','nature'),
 P('pieces/bot-4-15','Rametto di foglie appuntite','leaves'),
 P('pieces/bot-4-16','Mughetto','flowers'),
 P('pieces/bot-4-17','Rosa selvatica','flowers'),
 P('pieces/bot-4-18','Trifoglio in fiore','flowers'),
 P('pieces/bot-4-19','Margherita','flowers'),
 P('pieces/bot-4-20','Rametto di boccioli rosa','flowers'),
 P('pieces/bot-4-21','Viola del pensiero','flowers'),
 P('pieces/bot-4-22','Quadrifoglio','leaves'),
 P('pieces/bot-4-23','Foglia d’acero','nature'),
 P('pieces/bot-4-24','Fragoline di bosco','nature'),
 P('pieces/bot-4-25','Funghi rossi','nature'),
 P('pieces/bot-4-26','Funghi','nature'),
 P('pieces/bot-4-27','Bacche di rosa selvatica','nature'),
 P('pieces/bot-4-28','Ghiande con foglia','nature'),
 P('pieces/bot-4-29','Pigna','nature'),
 P('pieces/bot-4-30','Fiocco con nastro','symbols'),
 P('pieces/bot-4-32','Luna dorata','symbols'),
 P('pieces/bot-4-33','Svolazzo di foglie','lines'),
 P('pieces/bot-4-34','Ramo con riccio','lines'),
 P('pieces/bot-5-1','Fiori bianchi con eucalipto','flowers'),
 P('pieces/bot-5-5','Cuore d’oro sottile','symbols'),
 P('pieces/bot-5-6','Fiori di pesco con boccioli','flowers'),
 P('pieces/bot-5-7','Rametto di foglie ovali','leaves'),
 P('pieces/bot-5-8','Riccio dorato con foglie','lines'),
 P('pieces/bot-5-9','Rosa inglese rosa','flowers'),
 P('pieces/bot-5-10','Fiori di gelsomino bianchi','flowers'),
 P('pieces/bot-5-11','Ghiande','nature'),
 P('pieces/bot-5-14','Foglia di quercia','nature'),
 P('pieces/bot-5-15','Capsule di papavero','nature'),
 P('pieces/bot-5-17','Boccioli di rosa canina','flowers'),
 P('pieces/bot-5-18','Fiori avorio sul ramo','flowers'),
 P('pieces/bot-5-19','Ramo con riccio dorato','leaves'),
 P('pieces/bot-5-20','Rametto dorato curvo','leaves'),
 P('pieces/bot-5-21','Fiori lilla','flowers'),
 P('pieces/bot-5-22','Rosa canina pesca','flowers'),
 P('pieces/bot-5-23','Bocciolo di rosa','flowers'),
 P('pieces/bot-5-25','Riccio dorato','lines'),
 P('pieces/bot-5-26','Giglio arancione','flowers'),
 P('pieces/bot-5-28','Bacche di rosa canina mature','nature'),
 P('pieces/bot-5-29','Pervinca viola','flowers'),
 P('pieces/bot-5-31','Tralcio con bacche','lines'),
 P('pieces/bot-5-33','Rametto di foglie chiare','leaves'),
 P('pieces/bot-5-34','Foglie','leaves'),
 P('pieces/bot-5-35','Fregio dorato sottile','lines'),
 P('pieces/bot-6-0','Rosa con boccioli','flowers'),
 P('pieces/bot-6-1','Glicine','flowers'),
 P('pieces/bot-6-4','Limoni con zagara','nature'),
 P('pieces/bot-6-6','Mughetto con foglie','flowers'),
 P('pieces/bot-6-7','Fiori di ciliegio rosa','flowers'),
 P('pieces/bot-6-10','Gelsomino','flowers'),
 P('pieces/bot-6-12','Fiori di pesco aperti','flowers'),
 P('pieces/bot-6-14','Bouganville','flowers'),
 P('pieces/bot-6-15','Anemone','flowers'),
 P('pieces/bot-6-19','Farfalla blu','animals'),
 P('pieces/bot-6-20','Farfalla crema','animals'),
 P('pieces/bot-6-21','Tralcio di alloro','lines'),
 P('pieces/bot-6-22','Riccio con foglie','lines'),
 P('pieces/bot-6-24','Farfalla viola','animals'),
 P('pieces/bot-6-25','Ghirlanda di limoni','lines'),
 P('pieces/bot-6-26','Ghirlanda di rose bianche','lines'),
 P('pieces/bot-6-27','Ghirlanda di ortensie rosa','lines'),
 P('pieces/bot-6-28','Angolo di foglie e oro a sinistra','corners'),
 P('pieces/bot-6-29','Angolo di foglie e oro a destra','corners'),
 P('pieces/bot-6-30','Fregio barocco dorato','lines'),
 P('pieces/bot-6-31','Svolazzo dorato con foglie','lines'),
 P('xSwans','Cigni','animals'),P('xSwansLilies','Cigni con ninfee','animals'),
 P('landscapes/villa-salvia','Villa tra gli ulivi','landscapes'),P('landscapes/piscina-salvia','Villa con piscina','landscapes'),P('landscapes/villa-giardino','Villa con giardino','landscapes'),P('landscapes/borgo-mare','Borgo sul mare','landscapes'),P('landscapes/faraglioni','Faraglioni e limoni','landscapes'),P('landscapes/tramonto-costiera','Tramonto sulla costiera','landscapes'),P('landscapes/lago-borgo','Borgo sul lago','landscapes'),P('landscapes/lago-alba','Isola sul lago all’alba','landscapes'),
 P('ezio/chiesa','Chiesa ad acquerello','venues'),P('ezio/colline','Colline ad acquerello','landscapes'),P('ezio/cielo-luna','Luna tra le nuvole rosa','landscapes'),P('ezio/albero','Albero d’angolo','corners'),P('ezio/peonia-angolo','Peonie d’angolo','corners'),P('ezio/tralcio-rosa','Tralcio di fiori rosa','lines'),P('ezio/div-cuori','Divisore oro con cuori','lines'),P('ezio/div-linea','Linea oro','lines'),P('ezio/div-ulivo','Divisore oro con ulivo','lines'),P('ezio/div-luna-crescente','Divisore oro con luna','lines'),P('ezio/div-svolazzo','Svolazzo oro','lines'),
 P('venues/salvia-sala','Sala con tavoli salvia','venues'),P('venues/castello-padiglione','Padiglione sul lago','venues'),P('venues/villa-mare','Villa sul mare con tavolata','venues'),P('venues/villa-toscana','Villa toscana tra i cipressi','venues'),P('venues/sposi-riva','Sposi sulla riva al tramonto','venues'),P('landscapes/costa-giorno','Costa mediterranea','landscapes'),P('landscapes/costa-notte','Costa al chiaro di luna','landscapes'),P('landscapes/spiaggia','Spiaggia con onde e conchiglie','landscapes'),
 P('extra/conchiglia','Conchiglia di capasanta','nature'),P('extra/ocean-ghirlanda','Ghirlanda di conchiglie e coralli','frames'),P('extra/ocean-coralli','Coralli, conchiglie e perle','nature'),P('extra/ocean-angolo','Angolo di coralli e conchiglie','corners'),P('extra/ocean-div-capasanta','Divisorio con capasanta e coralli','lines'),P('extra/ocean-div-stella','Divisorio con stella marina e conchiglie','lines'),P('extra/ocean-div-linea','Divisorio sottile con conchiglia','lines'),P('extra/ocean-div-coralli','Divisorio di coralli e capesante','lines'),P('extra/ocean-div-ramo','Divisorio di foglie e stella marina','lines'),P('extra/ocean-angolo-perle','Angolo di coralli con perle','corners'),P('extra/ocean-fedi','Fedi tra coralli e perle','love'),P('extra/ocean-medaglione','Medaglione di coralli e conchiglie','nature'),P('pieces/prog-arco','Arco sulla spiaggia','arches'),P('pieces/prog-brindisi','Calici del brindisi','love'),P('pieces/prog-cena','Tavola apparecchiata','symbols'),P('pieces/prog-festa','Festa e balli','love'),P('pieces/ico-chiesa','Chiesa tra i cipressi','venues'),P('pieces/ico-fedi','Fedi con rametto','love'),P('pieces/ico-orologio','Orologio da taschino','symbols'),P('pieces/ico-arco','Arco con drappi e rose','arches'),P('pieces/ico-benvenuto','Cancello di benvenuto','arches'),P('pieces/ico-brindisi','Calici per il brindisi','love'),P('pieces/ico-cocktail','Cocktail con ulivo','symbols'),P('pieces/ico-cena','Piatto e posate','symbols'),P('pieces/ico-torta','Torta nuziale con rose','love'),P('pieces/ico-musica','Chitarra e note','symbols'),P('pieces/ico-ballo','Primo ballo','love'),P('pieces/ico-auto','Auto degli sposi','symbols'),P('pieces/ico-valigia','Valigia del viaggio di nozze','symbols'),P('pieces/ico-scintille','Scintille e lanterna','symbols'),P('pieces/ico-bouquet','Bouquet di rose bianche','flowers'),P('pieces/ico-sigillo','Sigillo in cera con monogramma','symbols'),P('extra/suite-dresscode','Coppia in abito da cerimonia','love'),P('extra/suite-angolo-0','Festone di ulivo','lines'),P('extra/suite-angolo-1','Angolo di rose bianche e salvia','corners'),P('extra/suite-angolo-2','Angolo di rose in basso a destra','corners'),P('extra/suite-angolo-3','Festone di ulivo sottile','lines'),P('extra/suite-angolo-4','Angolo di rose ed eucalipto','corners'),P('extra/suite-angolo-5','Angolo di rametti di ulivo','corners'),P('extra/suite-angolo-6','Angolo di rose in alto a destra','corners'),P('extra/suite-angolo-7','Mezza ghirlanda sinistra','frames'),P('extra/suite-angolo-8','Mezza ghirlanda destra','frames'),P('extra/suite-angolo-9','Angolo di rose in basso a sinistra','corners'),P('extra/suite-angolo-10','Angolo di due rametti','corners'),P('extra/suite-angolo-11','Angolo di rose ed eucalipto in basso','corners'),P('extra/suite-ramo-0','Ghirlanda di ulivo','frames'),P('extra/suite-ramo-1','Ghirlanda di rose bianche','frames'),P('extra/suite-ramo-2','Ramo di ulivo con olive','leaves'),P('extra/suite-ramo-3','Ramo di eucalipto','leaves'),P('extra/suite-ramo-4','Eucalipto ricurvo','leaves'),P('extra/suite-ramo-5','Rametto di foglie sottili','leaves'),P('extra/suite-ramo-6','Rametto con boccioli','leaves'),P('extra/suite-ramo-7','Ghirlanda aperta di rose','frames'),P('extra/suite-ramo-8','Ghirlanda aperta di foglie','frames'),P('extra/suite-ramo-9','Ramo di ulivo','leaves'),P('extra/suite-ramo-10','Rametto di ulivo','leaves'),P('extra/suite-ramo-11','Eucalipto a dollaro','leaves'),P('extra/suite-ramo-12','Ramo di foglie salvia','leaves'),P('extra/suite-ramo-13','Rametto fiorito','leaves'),P('extra/suite-ramo-14','Ghirlanda ovale di rose','frames'),P('extra/suite-ramo-15','Alloro di ulivo ed eucalipto','frames'),P('extra/suite-ramo-16','Mazzo di rose bianche','flowers'),P('extra/suite-ramo-17','Rose ed eucalipto','flowers'),P('extra/suite-ramo-18','Foglie lanceolate','leaves'),P('extra/suite-ramo-19','Bouquet di rose e salvia','flowers'),P('extra/suite-ramo-20','Rametto di eucalipto','leaves'),P('extra/suite-ramo-21','Ricciolo con foglioline','lines'),P('extra/suite-ramo-22','Boccioli bianchi','flowers'),P('extra/suite-ramo-23','Due foglie','leaves'),P('extra/suite-ramo-24','Rametto con bacche','leaves'),P('extra/suite-divisorio-0','Divisorio di ulivo con linee','lines'),P('extra/suite-divisorio-1','Divisorio di eucalipto','lines'),P('extra/suite-divisorio-2','Divisorio con rose e doppia linea','lines'),P('extra/suite-divisorio-3','Divisorio con rose e boccioli','lines'),P('extra/suite-divisorio-4','Divisorio a ricciolo con olive','lines'),P('extra/suite-divisorio-5','Divisorio di ulivo e puntini','lines'),P('extra/suite-divisorio-6','Divisorio di foglie e puntini','lines'),P('extra/suite-divisorio-7','Divisorio con nastro ed eucalipto','lines'),P('extra/suite-divisorio-8','Divisorio piccolo con linee','lines'),P('extra/suite-divisorio-9','Divisorio sottile','lines'),P('extra/ulivo-perle','Ulivo con perle e nastro','leaves'),P('extra/fedi-conchiglia','Fedi nella conchiglia','love'),
 P('pieces/ocean-0','Fiore di gelsomino','flowers'),P('pieces/ocean-1','Petalo di gelsomino','flowers'),P('pieces/ocean-2','Bagliore di luce','symbols'),P('pieces/ocean-3','Perla','symbols'),P('landscapes/castello-lago','Castello sul lago','landscapes'),P('landscapes/castello-notte','Castello al chiaro di luna','landscapes'),P('venues/salvia-piscina','Villa con piscina tra le palme','venues'),P('venues/salvia-panorama','Tenuta con piscina e luci','venues'),P('venues/imperiale-rose','Tavolo imperiale con rose','venues'),P('venues/rotondo-ortensie','Tavolo rotondo con ortensie','venues'),P('venues/lago-candele','Sul lago a lume di candela','venues'),P('venues/classico-oro','Salone classico in oro','venues'),P('venues/glicine','Sotto il glicine','venues'),P('venues/boho-pampas','Boho con pampas','venues'),P('venues/provenzale-lavanda','Provenzale con lavanda','venues'),P('venues/inverno-velluto','Inverno in velluto','venues'),P('venues/luci-uliveto','Luci tra gli ulivi','venues'),P('venues/ortensie-azzurre','Ortensie azzurre e lanterne','venues'),P('venues/arco-drappi','Arco con drappi e sedie','venues'),P('venues/sposi-anelli','Sposi allo scambio degli anelli','venues'),P('venues/sposi-candele','Sposi sotto l’arco tra le candele','venues'),
];
const CATALOG_FILE=new Set(DECO_CATALOG.map(([k])=>k).filter(k=>k.includes('/')));
const PIECE_IDS=new Set([...DECO_PIECES,...EXTRA_PIECES,...DECO_CATALOG].map(([k])=>k));
/** URL del decoro: dal catalogo, oppure (documenti già salvati) il pezzo del set corrente da atelierAssets; null se manca. */
// Foto propria dell'utente: solo file del proprio storage (locale: nome casuale; produzione: <utente>/<nome>), solo immagini.
export const PHOTO_LIMIT=12;
const PHOTO_SRC=/^\/media\/(?:[a-f0-9]{36}\.(?:png|jpg|webp)|[a-f0-9-]{36}\/[a-f0-9]{36}\.(?:png|jpg|webp))$/;
export const isPhotoSrc=s=>typeof s==='string'&&PHOTO_SRC.test(s);
export const decoSrc=(a,piece,src)=>piece==='photo'?(isPhotoSrc(src)?src:null):!PIECE_IDS.has(piece)?null:CATALOG_FILE.has(piece)?`/assets/atelier/${piece}.webp`:EXTRA_FILE[piece]?`/assets/atelier/extra/${EXTRA_FILE[piece]}.webp`:piece.startsWith('leaf')?a.leaves?.[Number(piece.slice(4))]||null:a[piece]||null;
export function decorationErrors(list){
 if(list===undefined)return [];
 const bad=['Decori aggiunti non validi'];
 if(!Array.isArray(list)||list.length>20+PHOTO_LIMIT||list.filter(c=>c?.piece==='photo').length>PHOTO_LIMIT||list.filter(c=>c?.piece!=='photo').length>20)return bad;
 const ids=new Set();
 for(const c of list){
  if(!c||typeof c!=='object'||!CUSTOM_ID.test(c.id)||ids.has(c.id)||!(PIECE_IDS.has(c.piece)||c.piece==='photo'&&isPhotoSrc(c.src))||typeof c.mirror!=='boolean'||!SECTION_IDS.has(c.section))return bad;
  ids.add(c.id);
 }
 return [];
}
