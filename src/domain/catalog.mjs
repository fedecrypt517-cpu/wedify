import {textBoxErrors,customTextErrors,decorationErrors,textStyleErrors,lookOf} from '../web/text-boxes.js';
import {isEnvelopeColor} from '../web/envelope-colors.js';
// Domain catalog. All IDs are stable: saved invitations reference them.
export const TIERS = ['essential', 'premium', 'luxury'];
const entries = (values) => values.map(([id,label,tier='essential',extra={}])=>({id,label,tier,...extra}));
export const CATALOG = {
  // Musiche di base: brani Pixabay (licenza Pixabay, uso commerciale gratuito, nessun obbligo di citazione: citiamo comunque autore e fonte).
  // Si usano solo come sottofondo dentro l'invito, mai offerti come file da scaricare (la licenza vieta la distribuzione del file così com'è).
  music: [
    {id:'invitation-wedding',label:'Invitation Wedding',author:'leberch',src:'/assets/music/invitation-wedding.mp3',source:'https://pixabay.com/music/wedding-invitation-wedding-375839/'},
    {id:'romantic-strings',label:'Romantic Strings',author:'leberch',src:'/assets/music/romantic-strings.mp3',source:'https://pixabay.com/music/modern-classical-romantic-strings-252202/'},
    {id:'romantic-piano',label:'Romantic Piano',author:'AtlasAudio',src:'/assets/music/romantic-piano.mp3',source:'https://pixabay.com/music/solo-piano-romantic-piano-631946/'},
    {id:'green-fields',label:'Green Fields',author:'leberch',src:'/assets/music/green-fields.mp3',source:'https://pixabay.com/music/wedding-green-fields-wedding-594956/'},
    {id:'romantic-music',label:'Romantic Music',author:'NastelBom',src:'/assets/music/romantic-music.mp3',source:'https://pixabay.com/music/solo-piano-romantic-romantic-music-636136/'},
    {id:'piano-background',label:'Piano Background',author:'andriih',src:'/assets/music/piano-background.mp3',source:'https://pixabay.com/music/solo-piano-piano-piano-background-590657/'},
    {id:'violin-waltz',label:'Romantic Violin Waltz',author:'Good_B_Music',src:'/assets/music/violin-waltz.mp3',source:'https://pixabay.com/music/modern-classical-romantic-violin-waltz-real-violin-497682/'},
    {id:'piano-strings-waltz',label:'Romantic Waltz',author:'JuliusH',src:'/assets/music/piano-strings-waltz.mp3',source:'https://pixabay.com/music/modern-classical-romantic-waltz-warm-grand-piano-and-strings-8285/'},
    {id:'morning-waltz',label:'Morning Waltz',author:'Roman_Sol',src:'/assets/music/morning-waltz.mp3',source:'https://pixabay.com/music/classical-string-quartet-morning-waltz-449595/'}
  ],
  // Palette pronte per la scheda Colori: cambiano solo i 5 colori dell'invito (carta, testo, accento, accento scuro, sfondo).
  palettes: [
    {id:'avorio-oro',label:'Avorio e oro',palette:{paper:'#f6f0e4',ink:'#3a3024',accent:'#b8923a',accentSoft:'#6b5a2e',background:'#efe6d2'}},
    {id:'cipria',label:'Cipria e rosa antico',palette:{paper:'#f8eeea',ink:'#4a3436',accent:'#c2a06b',accentSoft:'#9a5b5e',background:'#f3e3de'}},
    {id:'champagne',label:'Champagne',palette:{paper:'#f8f2ea',ink:'#3d3330',accent:'#b8955a',accentSoft:'#8a6f58',background:'#f1e8dd'}},
    {id:'sabbia',label:'Sabbia e tortora',palette:{paper:'#f5efe6',ink:'#3a332c',accent:'#a8957a',accentSoft:'#6e6153',background:'#ece4d8'}},
    {id:'terracotta',label:'Terracotta',palette:{paper:'#f7efe6',ink:'#3d2b22',accent:'#c07a4f',accentSoft:'#8c4a2f',background:'#f0e2d4'}},
    {id:'pesca',label:'Pesca e corallo',palette:{paper:'#fbf2ec',ink:'#45322b',accent:'#e0957a',accentSoft:'#b0614a',background:'#f6e5db'}},
    {id:'ciliegio',label:'Rosa ciliegio',palette:{paper:'#fcf4f5',ink:'#43303a',accent:'#d796a8',accentSoft:'#9c5470',background:'#f6e6ea'}},
    {id:'prugna',label:'Prugna e vinaccia',palette:{paper:'#f6f0f0',ink:'#36242b',accent:'#a8768a',accentSoft:'#5e2f45',background:'#eee2e5'}},
    {id:'lavanda',label:'Lavanda',palette:{paper:'#f6f3f8',ink:'#33303d',accent:'#9a8bb5',accentSoft:'#5f5478',background:'#ece7f1'}},
    {id:'azzurro',label:'Azzurro polvere',palette:{paper:'#f4f7fa',ink:'#2a3440',accent:'#8aa3bb',accentSoft:'#4d6680',background:'#e8eef4'}},
    {id:'mare',label:'Blu mare',palette:{paper:'#f4f7f8',ink:'#1f3340',accent:'#5e8fa8',accentSoft:'#2c5a78',background:'#e6eef1'}},
    {id:'blu-notte',label:'Blu notte e oro',palette:{paper:'#f4f1ea',ink:'#1f2a3a',accent:'#c9a96a',accentSoft:'#24395c',background:'#ece6da'}},
    {id:'oliva',label:'Verde oliva',palette:{paper:'#f6f4ec',ink:'#2f3326',accent:'#8f9562',accentSoft:'#56603a',background:'#ecebdd'}},
    {id:'smeraldo',label:'Smeraldo e oro',palette:{paper:'#f5f3ec',ink:'#1f3029',accent:'#bfa065',accentSoft:'#2e5a4a',background:'#e9ebe2'}},
    {id:'perla',label:'Grigio perla e argento',palette:{paper:'#f6f6f4',ink:'#30323a',accent:'#a3a8b0',accentSoft:'#5d6370',background:'#ececea'}},
    {id:'nero-oro',label:'Nero e oro',palette:{paper:'#f7f4ee',ink:'#1c1b19',accent:'#b8923a',accentSoft:'#2b2a27',background:'#eeeae2'}}],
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
    ['silver','Argento','premium'],['copper','Rame','premium'],['ivory','Avorio'],['black','Nero lacca','luxury'],['ocean','Blu oceano','premium']]),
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
  // Illustrazioni della location (tavoli allestiti, assets/atelier/venues); 'villa' = quella dello stile. Una foto caricata ha la precedenza.
  venueArts: entries([['villa','Villa dello stile'],['salvia-sala','Sala con tavoli salvia'],['salvia-piscina','Villa con piscina tra le palme'],['salvia-panorama','Tenuta con piscina e luci'],['imperiale-rose','Tavolo imperiale con rose'],['rotondo-ortensie','Tavolo rotondo con ortensie'],['lago-candele','Sul lago a lume di candela'],['classico-oro','Salone classico in oro'],['glicine','Sotto il glicine'],['boho-pampas','Boho con pampas'],['provenzale-lavanda','Provenzale con lavanda'],['inverno-velluto','Inverno in velluto'],['luci-uliveto','Luci tra gli ulivi'],['ortensie-azzurre','Ortensie azzurre e lanterne'],['arco-drappi','Arco con drappi e sedie'],['sposi-anelli','Sposi allo scambio degli anelli'],['sposi-candele','Sposi sotto l’arco tra le candele'],['castello-padiglione','Padiglione sul lago'],['villa-mare','Villa sul mare con tavolata'],['sposi-riva','Sposi sulla riva al tramonto'],['villa-toscana','Villa toscana tra i cipressi']]),
  // Paesaggi: i primi due dipendono dallo stile; gli altri sono panoramici su bianco, uguali con ogni stile (assets/atelier/landscapes).
  landscapes: entries([['tuscany','Colline toscane'],['lake','Lago e montagne'],['castello-lago','Castello sul lago'],['castello-notte','Castello al chiaro di luna'],['costa-giorno','Costa mediterranea'],['costa-notte','Costa al chiaro di luna'],['spiaggia','Spiaggia con onde e conchiglie'],['sposi-riva','Sposi sulla riva al tramonto'],['villa-salvia','Villa tra gli ulivi'],['piscina-salvia','Villa con piscina'],['villa-giardino','Villa con giardino'],['borgo-mare','Borgo sul mare'],['faraglioni','Faraglioni e limoni'],['tramonto-costiera','Tramonto sulla costiera'],['lago-borgo','Borgo sul lago'],['lago-alba','Isola sul lago all’alba'],['arco-drappi','Arco con drappi e sedie'],['sposi-anelli','Sposi allo scambio degli anelli'],['sposi-candele','Sposi sotto l’arco tra le candele']]),
  florals: entries([['lemons','Limoni e zagara'],['hydrangea','Ortensie e salice'],['roses','Rose ad acquerello'],['tulips','Tulipani'],['sunflowers','Girasoli'],
    ['peony','Peonie e rose'],['edelweiss','Stella alpina e pino'],['artdeco','Art déco oro'],['pearls','Perle e oro'],['goldleaf',"Foglie d'oro"],['grass','Spighe'],['baroque','Barocco'],['salvia','Salvia e oro','premium'],['fiaba','Fiaba','premium'],['ocean','Oceano','premium'],['suite','Rose bianche e salvia','premium']])
};
// Liste chiuse per posizioni ed effetti del motore Atelier (validate qui, usate da editor e runtime).
import {OPTION_TIERS} from '../web/atelier-tiers.js';
// Cielo dal giorno alla notte: 5 tappe esadecimali, dal primo schermo all'ultimo.
export const skyStopsOk=s=>Array.isArray(s)&&s.length===5&&s.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c));
export const ATELIER = {
  tiers:OPTION_TIERS,
  engines:['atelier','classic'],
  layout:{hero:['bottom','top','none'],countdown:['above','below','none'],location:['oval','wide','none']},
  falling:['petals','leaves','gold','green','peony','edelweiss','pearls','salvia','stars','ocean','none'],
  toggles:['traveler','grain','torn','paintReveal'],
  envelopes:['classic','gate','portone','persiane','square','folder','floral','embossed','gold-rose','gold-blossom','gold-wisteria','emb-rose','emb-lily','emb-blossom','salvia','ocean','suite','suite-rose','bordeaux-rose','grigio-rosa','azzurro-foglie','avorio-foglie','blu-notte'],
  papers:['theme','plain','ivory','handmade','cream-fiber','white-cotton','blush','pearl','parchment','linen','kraft','lace','navy','stars-embossed','salvia','ocean'],
  travelerArt:['set','rosebud','peonybud','rose','wildrose','edelweiss','pearlflower','goldleaf','ginkgo','jasmine','leaf','salviarose','lucciola','gelsomino','none'],
  amount:['light','normal','rich']
};
export function atelierDefaults(themeId){
 const th=CATALOG.themes.find(x=>x.id===themeId)||CATALOG.themes[0];
 return {engine:'atelier',theme:th.id,wax:th.wax,palette:{...th.palette},art:{landscape:th.landscape,florals:th.florals,envelope:'classic',paper:'theme'},
  layout:{hero:'bottom',countdown:'above',location:'oval',frame:'none'},effects:{falling:'petals',traveler:true,grain:true,torn:true,paintReveal:true,travelerArt:'set',amount:'normal'}};
}
const palette = (paper,ink,accent,accentSoft,background)=>({paper,ink,accent,accentSoft,background});
// I 10 template sono preset del motore Atelier (spec 2026-11-26-studio-atelier-design): punto di partenza, ogni elemento resta modificabile.
const tpl=(id,name,collection,tier,description,pal,theme,wax,envelope,paper,florals,landscape,falling,travelerArt,decos,layout)=>
 ({id,name,collection,tier,description,palette:palette(...pal),atelier:{theme,wax,art:{landscape,florals,envelope,paper},effects:{falling,travelerArt},...(layout&&{layout})},...(decos&&{decos})});
// Decoro extra già posizionato nel template: pezzo, sezione, posizione/dimensione (come le caselle), speculare.
const dc=(piece,section,box,mirror=false)=>({piece,section,box,mirror});
export const TEMPLATES = [
  tpl('limoni-toscana','Limoni di Toscana','Acquerello botanico','essential','Colline toscane, limoni e zagara, sigillo bordeaux',['#f3ece0','#3a2c26','#b08d57','#6e2b30','#ede3d4'],'avorio-bordeaux','burgundy','classic','theme','lemons','tuscany','petals','set'),
  tpl('ortensie-lago','Ortensie sul Lago','Acquerello botanico','essential','Lago e montagne, ortensie e salvia, busta quadrata',['#fafaf7','#2f3a33','#7d8c6e','#4e6150','#eef2ea'],'bianco-salvia','sage','square','theme','hydrangea','lake','leaves','set'),
  tpl('rose-acquerello','Rose d\'Acquerello','Giardino','essential','Rose dipinte su cotone avorio, petali che cadono',['#f8efe9','#4a3436','#c2a06b','#9a5b5e','#f1e4de'],'avorio-bordeaux','rose','classic','ivory','roses','tuscany','petals','rosebud'),
  tpl('giardino-peonie','Giardino di Peonie','Giardino','premium','Cartella con nastro di raso, carta cipria e peonie',['#f8eeea','#4a3436','#c2a06b','#9a5b5e','#f3e3de'],'avorio-bordeaux','rose','folder','blush','peony','tuscany','peony','peonybud'),
  tpl('stella-alpina','Stella Alpina','Montagna','premium','Cartella con nastro, carta a mano, stella alpina e pino',['#f5f1e8','#2f3a33','#8a7a5c','#4e6150','#ece6d8'],'bianco-salvia','copper','folder','handmade','edelweiss','lake','edelweiss','edelweiss'),
  tpl('barocco-pergamena','Barocco in Pergamena','Classico italiano','premium','Pergamena, cornici barocche e sigillo bordeaux',['#f2e6cc','#3b2a1f','#a8823e','#6e2b30','#eadbb9'],'avorio-bordeaux','burgundy','classic','parchment','baroque','tuscany','gold','ginkgo'),
  tpl('foglie-oro','Foglie d\'Oro','Oro e luce','premium','Busta quadrata, foglie d\'oro e cera dorata',['#f6f0e4','#3a3024','#b8923a','#6b5a2e','#efe6d2'],'avorio-bordeaux','gold','square','ivory','goldleaf','tuscany','gold','goldleaf'),
  tpl('spighe-campo','Spighe di Campo','Classico italiano','premium','Bianco cotone, spighe a china e cera nera',['#fbfaf6','#2b2a26','#9a8a62','#4a4636','#f0ede4'],'bianco-salvia','black','square','white-cotton','grass','tuscany','green','leaf'),
  tpl('velluto-notte','Velluto Notte','Notte','luxury','Busta a due ante, carta blu notte, art déco e polvere d\'oro',['#f4f1ea','#1f2a3a','#c9a96a','#24395c','#ece6da'],'avorio-bordeaux','gold','gate','navy','artdeco','lake','gold','goldleaf'),
  tpl('perle-oro','Perle e Oro','Oro e luce','luxury','Busta a due ante, carta perlata, perle e filigrana d\'oro',['#f7f3ec','#3a3329','#c2a46b','#7a6a4a','#efe8dc'],'avorio-bordeaux','pearl','gate','pearl','pearls','lake','pearls','pearlflower'),
  // Buste orizzontali con decori extra già composti
  tpl('salvia-oro','Salvia e Oro','Buste d\'autore','premium','Eucalipto, rose bianche e oro: busta in rilievo, colombe, arco e candele',['#faf8f2','#2f3a33','#b8923a','#7d8c6e','#eef1e8'],'bianco-salvia','sage','salvia','salvia','salvia','villa-salvia','salvia','salviarose',
   [dc('xSalviaColombe','rsvp',{dx:0,dy:-40,scale:.75}),dc('xSalviaArco','location',{dx:0,dy:-6,scale:1.5,layer:'back'}),dc('xSalviaGhirlanda','countdown',{dx:0,dy:-8,scale:1.4}),dc('xSalviaCandele','thankYou',{dx:0,dy:58,scale:1.1})]),
  tpl('rosa-avorio','Rosa Avorio','Buste d\'autore','premium','Busta con rosa dorata, rose d\'acquerello e fedi con fiocco',['#f8f2ea','#3d3330','#b8955a','#8a6f58','#f1e8dd'],'avorio-bordeaux','champagne','gold-rose','ivory','roses','tuscany','petals','rose',
   [dc('xRoses','rsvp',{dx:-35,dy:-55,scale:1,rot:90}),dc('xRingsBow','thankYou',{dx:0,dy:-42,scale:.8})]),
  tpl('fiori-di-melo','Fiori di Melo','Buste d\'autore','premium','Fiori di melo in oro, ortensie bianche e festone in fiore',['#fbf8f2','#33392f','#a99366','#6f7d63','#f0efe6'],'bianco-salvia','sage','gold-blossom','white-cotton','hydrangea','lake','petals','jasmine',
   [dc('xGarland','countdown',{dx:0,dy:6,scale:1.9}),dc('xRings','rsvp',{dx:0,dy:-39,scale:.8})]),
  tpl('glicine-oro','Glicine d\'Oro','Buste d\'autore','premium','Glicine bianco che scende ai lati, foglie d\'oro e cera dorata',['#f7f1e6','#3a3226','#b8923a','#7b7356','#efe6d4'],'avorio-bordeaux','gold','gold-wisteria','cream-fiber','goldleaf','tuscany','gold','goldleaf',
   [dc('xWisteria','location',{dx:-52,dy:-55,scale:.5}),dc('xWisteria','location',{dx:52,dy:-55,scale:.5},true),dc('xRingsRibbon','thankYou',{dx:0,dy:-16,scale:.9})]),
  tpl('giardino-dorato','Giardino Dorato','Buste d\'autore','premium','Peonie avorio e oro, arco con pergolato e rose',['#f9f1ec','#43352f','#bf9a62','#9a6b5e','#f3e6df'],'avorio-bordeaux','rose','floral','blush','peony','tuscany','peony','peonybud',
   [dc('xArch','location',{dx:0,dy:8,scale:1.6}),dc('xRoses','rsvp',{dx:35,dy:-55,scale:1,rot:-90},true)]),
  tpl('rilievo-avorio','Rilievo Avorio','Rilievo','premium','Busta a rilievo, cornici barocche, arco di fiori e fedi',['#f5efe4','#3b3128','#a88b5e','#6f5e48','#ece4d6'],'avorio-bordeaux','ivory','embossed','linen','baroque','tuscany','petals','wildrose',
   [dc('xArchFull','location',{dx:0,dy:8,scale:1.5}),dc('xRings','rsvp',{dx:0,dy:-39,scale:.8})]),
  tpl('rosa-rilievo','Rosa in Rilievo','Rilievo','premium','Rosa a rilievo, carta pizzo, ghirlanda di rose e fedi',['#faf5ef','#3f3431','#b39a73','#8d6c62','#f2eae2'],'avorio-bordeaux','pearl','emb-rose','lace','roses','tuscany','petals','rosebud',
   [dc('xWreath','countdown',{dx:0,dy:5,scale:1.9}),dc('xRings','thankYou',{dx:0,dy:-36,scale:.8})]),
  tpl('cigni-gigli','Cigni e Gigli','Rilievo','premium','Giglio a rilievo, lago, cigni e ninfee',['#f7f5f0','#2e3638','#a3916b','#5e7276','#edeeea'],'bianco-salvia','silver','emb-lily','pearl','hydrangea','lake','pearls','pearlflower',
   [dc('xSwansLilies','location',{dx:0,dy:82,scale:1.2}),dc('xSwans','thankYou',{dx:0,dy:-16,scale:1.2})]),
  tpl('fiori-rilievo','Fiori in Rilievo','Rilievo','premium','Fiori di carta in rilievo, perle e ghirlanda d\'avorio',['#f8f4ee','#38352f','#ad9a74','#77735f','#efebe3'],'bianco-salvia','ivory','emb-blossom','handmade','pearls','lake','pearls','pearlflower',
   [dc('xWreath','countdown',{dx:0,dy:5,scale:1.9}),dc('xRingsRibbon','thankYou',{dx:0,dy:-16,scale:.9})]),
  // Template a tema (spec 2026-12-09-nuovi-stili-aperture): apertura a portone, cielo dal giorno alla notte.
  tpl('castello-lago','Il Castello sul Lago','Fiabe e stagioni','premium','Portone tra glicine e rose, castello sul lago, dal giorno al chiaro di luna',['#ffffff','#3a3150','#c9a96a','#7d6aa6','#efe6f0'],'avorio-bordeaux','gold','portone','plain','fiaba','castello-lago','stars','lucciola',null,
   {journey:'castello'}),
  // Universi tematici (spec 2026-12-09-universi-tematici): Océan, persiane sul mare e bordo di schiuma tra le sezioni.
  tpl('ocean','Océan','Universi tematici','premium','Persiane bianche sul mare, conchiglie, ulivo e gelsomino, dal tramonto al chiaro di luna',['#f4f7f8','#1f3340','#5e8fa8','#2c5a78','#e6eef1'],'avorio-bordeaux','ocean','persiane','ocean','ocean','costa-giorno','ocean','gelsomino',
   [dc('extra/conchiglia','countdown',{dx:34,dy:-46,scale:.42}),dc('landscapes/costa-giorno','photoAlbum',{dx:0,dy:-100,scale:2.6,layer:'back',shape:'fade'}),dc('landscapes/costa-notte','rsvp',{dx:0,dy:-100,scale:2.6,layer:'back',shape:'fade'}),dc('extra/fedi-conchiglia','thankYou',{dx:0,dy:-30,scale:.7})]),
  tpl('suite-salvia','Suite Salvia','Universi tematici','premium','Cartoncini su lino, rose bianche e salvia, programma a icone e dress code',['#fbf9f3','#3b4636','#a8894e','#7d8c6e','#dfe3d6'],'bianco-salvia','gold','suite','linen','suite','tuscany','salvia','salviarose',
   [dc('pieces/ico-sigillo','thankYou',{dx:0,dy:-36,scale:.5})],{cards:true,timeline:'icons',clock:'frame'})
];
// Template con le buste nuove e i decori già composti: per primi nelle collezioni; Rosa Avorio è il Bestseller.
// Bozze: visibili solo in progettazione (locale e anteprime Vercel); per pubblicarne una toglierla da qui.
export const DRAFTS=new Set(['castello-lago','ocean','suite-salvia']);
export const FEATURED=new Set(['salvia-oro','rosa-avorio','fiori-di-melo','glicine-oro','giardino-dorato','rilievo-avorio','rosa-rilievo','cigni-gigli','fiori-rilievo']);
for(const t of TEMPLATES){if(FEATURED.has(t.id))t.featured=true;if(t.id==='rosa-avorio')t.bestseller=true}
// Salvia e Oro: illustrazione della location coordinata.
TEMPLATES.find(t=>t.id==='salvia-oro').atelier.art.venueArt='salvia-sala';
Object.assign(TEMPLATES.find(t=>t.id==='castello-lago').atelier.art,{venueArt:'castello-padiglione',duskArt:'castello-notte'});
Object.assign(TEMPLATES.find(t=>t.id==='ocean').atelier.art,{venueArt:'villa-mare',duskArt:'sposi-riva',paperTone:'single'});
Object.assign(TEMPLATES.find(t=>t.id==='suite-salvia').atelier.art,{venueArt:'villa-toscana',paperTone:'single'});
// Id dei template del vecchio catalogo: portano al template nuovo più vicino (bozze e dati esistenti restano validi).
export const LEGACY_TEMPLATES={'amalfi-botanico':'limoni-toscana',mediterraneo:'limoni-toscana','editorial-film':'spighe-campo','modern-classic':'foglie-oro','romantic-garden':'giardino-peonie',
 'noir-velvet':'velluto-notte','heritage-italiano':'barocco-pergamena','lago-sereno':'ortensie-lago','alpine-promise':'stella-alpina','pure-gold':'perle-oro'};
const allowedSections=['hero','countdown','location','map','schedule','dressCode','photoAlbum','gifts','rsvp','thankYou'];
// Dress code: facoltativo, mostrato nell'invito solo se c'è un testo.
const dressErrors=g=>g===undefined?[]:!g||typeof g!=='object'||Array.isArray(g)||[['code',80],['note',300]].some(([k,n])=>g[k]!==undefined&&(typeof g[k]!=='string'||g[k].length>n))?['Dress code non valido']:[];
// Regalo: IBAN facoltativo, mostrato nell'invito solo se supera il controllo (lato invito).
const giftsErrors=g=>g===undefined?[]:!g||typeof g!=='object'||Array.isArray(g)||[['holder',80],['bank',80],['note',300],['iban',42]].some(([k,n])=>g[k]!==undefined&&(typeof g[k]!=='string'||g[k].length>n))||!/^[A-Za-z0-9 ]*$/.test(g.iban??'')?['Dati per il regalo non validi']:[];
const validDate=(value,withTime=false)=>{
 if(typeof value!=='string')return false;
 const match=(withTime?/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/:/^(\d{4})-(\d{2})-(\d{2})$/).exec(value);
 if(!match)return false;
 const [year,month,day,hour='0',minute='0']=match.slice(1).map(Number);
 if(year<2000||year>2200||month<1||month>12||hour>23||minute>59)return false;
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 return day>=1&&day<=daysInMonth;
};
export const templateById=(id)=>TEMPLATES.find(t=>t.id===(LEGACY_TEMPLATES[id]||id));
export const findOption=(category,id)=>CATALOG[category]?.find(o=>o.id===id);
export function isSafeURL(s,{allowLocal=true}={}) {
 if(!s)return true;
 if(typeof s!=='string'||s.length>2048)return false;
 if(allowLocal && (/^\/(?:media|assets)\/[a-zA-Z0-9._-]+$/.test(s)||/^\/assets\/music\/[a-z0-9-]+\.mp3$/.test(s)||/^\/media\/[a-f0-9-]{36}\/[a-f0-9]{36}\.(?:png|jpg|webp|mp3|wav|ogg)$/.test(s))) return true;
 try{const u=new URL(s);return ['https:','http:'].includes(u.protocol) && !!u.hostname && !u.username && !u.password;}catch{return false}
}
export function makeInvitation(templateId='limoni-toscana') {
 const t=templateById(templateId);if(!t)throw new Error('Template non disponibile');
 return {
   schemaVersion:1,templateId:t.id,templateVersion:1,title:`Invito ${t.name}`,
   couple:{one:'Sofia',two:'Leonardo',intro:'Insieme alle nostre famiglie, abbiamo il piacere di invitarvi al nostro matrimonio',dateLocal:'2027-06-20T16:00',timezone:'Europe/Rome',closing:'Ci emoziona condividere questo giorno con voi'},
   venue:{name:'Villa dei Fiori',address:'Via delle Rose 12, Firenze, Italia',description:'Una giornata speciale tra giardini, musica e tramonti',images:[],mapsUrl:'https://maps.google.com/?q=Firenze'},
   schedule:[{time:'16:00',title:'Cerimonia',detail:'Il nostro sì'},{time:'18:00',title:'Aperitivo',detail:'Un brindisi insieme'},{time:'20:00',title:'Cena',detail:'Sapori da ricordare'},{time:'22:30',title:'Festa',detail:'Musica e balli'}],
   albumUrl:'',rsvp:{enabled:true,deadline:'2027-05-30',general:true,personal:true,maxGeneralGuests:2},
   thankYou:'Grazie di cuore per essere parte della nostra storia',
   music:{src:'/assets/music/invitation-wedding.mp3',volume:0.65,startAtSeconds:0,fadeInMs:1400,loop:true},
   branding:{whiteLabel:false,brandName:'',logoUrl:'',customDomain:''},
   sections:[...allowedSections],
   design:templateDesign(t)
 };
}
// Invito "da zero": base sobria (carta avorio, niente paesaggi né effetti) da cui l'utente sceglie ogni componente.
export function blankInvitation(){
 const d=makeInvitation('limoni-toscana');
 Object.assign(d.design.art,{paper:'ivory'});d.design.layout={hero:'none',countdown:'none',location:'none',frame:'none'};
 Object.assign(d.design.effects,{falling:'none',traveler:false,travelerArt:'none'});d.title='Il mio invito';
 return d;
}
// Design di un template: campi del vecchio motore con valori base validi (servono solo a validazione e renderer
// dei pubblicati), poi il preset Atelier del template.
function templateDesign(t){
 const base=atelierDefaults(t.atelier.theme);
 return{envelope:'classic',paper:'cotton-ivory',flap:'v-classic',stamp:'laurel',liner:'watercolor',emboss:'floral',opening:'soft',reveal:'watercolor',
  monogram:'S · L',typography:'serif',style:'botanical',...base,wax:t.atelier.wax,palette:{...t.palette},
  art:{...base.art,...t.atelier.art},effects:{...base.effects,...t.atelier.effects},layout:{...base.layout,...t.atelier.layout},...(t.decos&&decoPreset(t.decos))};
}
// Decori del template come decori aggiunti: copie nuove a ogni invito, quindi spostabili ed eliminabili.
function decoPreset(list){
 const id=i=>`custom-tpl${i}`;
 return{decorations:list.map((c,i)=>({id:id(i),piece:c.piece,mirror:c.mirror,section:c.section})),textBoxes:Object.fromEntries(list.map((c,i)=>[id(i),{...c.box}]))};
}
/** Bozze vecchie → Atelier. Contenuti intatti; grafica di "Limoni di Toscana" se il motore era il vecchio, scelte Atelier conservate altrimenti. */
export function convertToAtelier(doc){
 const t=templateById(doc?.templateId),atelier=doc?.design?.engine==='atelier';
 if(!t||(atelier&&doc.templateId===t.id))return{doc,changed:false};
 if(atelier)return{doc:{...doc,templateId:t.id},changed:true};
 const base=templateById('limoni-toscana');   // spec: grafica Essential, così la conversione non chiede un piano più alto
 return{doc:{...doc,templateId:base.id,design:{...templateDesign(base),monogram:doc.design?.monogram??'S · L'}},changed:true};
}
function atelierErrors(d){
 const e=[],inList=(v,l)=>l.includes(v);
 if(!inList(d.engine,ATELIER.engines))return['Motore invito non valido'];
 if(d.engine==='classic')return e;
 if(!findOption('themes',d.theme))e.push('Stile Atelier non valido');
 const opt=(v,l)=>v===undefined||inList(v,l);   // campi aggiunti dopo: i progetti salvati prima restano validi
 if(!d.art||!findOption('landscapes',d.art.landscape)||!findOption('florals',d.art.florals)||!opt(d.art.envelope,ATELIER.envelopes)||!opt(d.art.paper,ATELIER.papers)||(d.art.envelopeColor!==undefined&&!isEnvelopeColor(d.art.envelopeColor))||(d.art.landscapeLook!==undefined&&d.art.landscapeLook!==''&&!lookOf(d.art.landscapeLook))||(d.art.venueArt!==undefined&&!findOption('venueArts',d.art.venueArt))||(d.art.duskArt!==undefined&&!findOption('landscapes',d.art.duskArt))||(d.art.paperTone!==undefined&&!['double','single'].includes(d.art.paperTone)))e.push('Illustrazioni non valide');
 if(!d.layout||Object.entries(ATELIER.layout).some(([k,l])=>!inList(d.layout[k],l))||(d.layout.frame!==undefined&&!['gold','none'].includes(d.layout.frame))||(d.layout.eclipse!==undefined&&typeof d.layout.eclipse!=='boolean')||(d.layout.cards!==undefined&&typeof d.layout.cards!=='boolean')||!opt(d.layout.amp,['&','e'])||(d.layout.heights!==undefined&&(!d.layout.heights||typeof d.layout.heights!=='object'||Array.isArray(d.layout.heights)||Object.entries(d.layout.heights).some(([k,v])=>!allowedSections.includes(k)||typeof v!=='number'||!(v>=.3&&v<=1.5))))||!opt(d.layout.clock,['classic','tiles','pearls','frame','tags'])||!opt(d.layout.clockSep,['none','template','line','diamond','colon','heart','dot'])||(d.layout.outer!==undefined&&!/^#[0-9a-f]{6}$/i.test(d.layout.outer))||!opt(d.layout.sky,['daynight'])||!opt(d.layout.journey,['castello'])||(d.layout.skyStops!==undefined&&(d.layout.sky===undefined||!skyStopsOk(d.layout.skyStops)))||(d.layout.timeline!==undefined&&!['left','right','path','oblique','illustrated','icons'].includes(d.layout.timeline)))e.push('Posizioni non valide');
 if(!d.effects||!inList(d.effects.falling,ATELIER.falling)||ATELIER.toggles.some(k=>typeof d.effects[k]!=='boolean')||!opt(d.effects.travelerArt,ATELIER.travelerArt)||!opt(d.effects.amount,ATELIER.amount)||!opt(d.effects.order,['decor-text-image','decor-image-text','text-decor-image','text-image-decor','image-decor-text','image-text-decor','together'])||!opt(d.effects.anim,['rise','fade','zoom'])||!opt(d.effects.textAnim,['same','typewriter','handwriting','writeon','stroke','calligraphy']))e.push('Effetti non validi');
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
 if(doc.design?.rsvpWax!==undefined&&!findOption('waxes',doc.design.rsvpWax))errors.push('Opzione rsvpWax non valida');
 if(doc.design?.envelope==='arch' && !['arch','straight'].includes(doc.design?.flap)) errors.push('La busta ad arco richiede una patta ad arco oppure orizzontale');
 if(doc.design?.envelope==='gate' && doc.design?.flap!=='double')errors.push('La busta a doppia anta richiede patta doppia');
 if(doc.design?.envelope==='folio' && !['straight','double'].includes(doc.design?.flap))errors.push('Patta incompatibile con folio');
 if(doc.design&&doc.design.engine!==undefined)errors.push(...atelierErrors(doc.design));
 errors.push(...textBoxErrors(doc.design?.textBoxes),...customTextErrors(doc.design?.customTexts),...decorationErrors(doc.design?.decorations),...textStyleErrors(doc.design?.textStyles));
 if(doc.title!==undefined&&(typeof doc.title!=='string'||!doc.title.trim()||doc.title.length>120))errors.push('Titolo del progetto non valido');
 if(doc.favorite!==undefined&&typeof doc.favorite!=='boolean')errors.push('Preferito non valido');
 if(typeof doc.design?.monogram!=='string'||[...doc.design.monogram].length>16)errors.push('Monogramma non valido');
 if(typeof doc.couple?.one!=='string'||!doc.couple.one.trim()||typeof doc.couple?.two!=='string'||!doc.couple.two.trim())errors.push('Nomi richiesti');
 if(!validDate(doc.couple?.dateLocal,true))errors.push('Data matrimonio non valida');
 try{new Intl.DateTimeFormat('it-IT',{timeZone:doc.couple?.timezone}).format()}catch{errors.push('Fuso orario non valido')}
 if(!Array.isArray(doc.sections)||new Set(doc.sections).size!==doc.sections.length||doc.sections.some(s=>!allowedSections.includes(s)))errors.push('Sezioni non valide');
 if(!Array.isArray(doc.schedule)||doc.schedule.length>20)errors.push('Programma non valido');
 errors.push(...giftsErrors(doc.gifts),...dressErrors(doc.dressCode));
 if(![doc.music?.src,doc.albumUrl,doc.venue?.mapsUrl,doc.branding?.logoUrl].every(x=>isSafeURL(x)))errors.push('URL esterno non valido');
 if(typeof doc.music?.volume!=='number'||doc.music.volume<0||doc.music.volume>1)errors.push('Volume fuori intervallo');
 if(!(Number.isFinite(doc.music?.startAtSeconds)&&doc.music.startAtSeconds>=0&&doc.music.startAtSeconds<=3600))errors.push('Inizio audio non valido');
 if(!(Number.isFinite(doc.music?.fadeInMs)&&doc.music.fadeInMs>=0&&doc.music.fadeInMs<=10000))errors.push('Dissolvenza audio non valida');
 if(!Array.isArray(doc.venue?.images)||doc.venue.images.length>12||doc.venue.images.some(x=>!isSafeURL(x)))errors.push('Immagini non valide');
 if(!Array.isArray(doc.schedule)||doc.schedule.some(x=>!x||typeof x!=='object'||typeof x.title!=='string'||x.title.length>120||typeof x.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)||typeof(x.detail??'')!=='string'||String(x.detail??'').length>400))errors.push('Programma malformato');
 if(!doc.rsvp||typeof doc.rsvp!=='object'||!['enabled','general','personal'].every(k=>typeof doc.rsvp[k]==='boolean')||!Number.isInteger(doc.rsvp.maxGeneralGuests)||doc.rsvp.maxGeneralGuests<1||doc.rsvp.maxGeneralGuests>30||!(doc.rsvp.deadline===''||validDate(doc.rsvp.deadline)))errors.push('Configurazione RSVP non valida');
 if(doc.design?.palette==null||!['paper','ink','accent','accentSoft','background'].every(k=>/^#[0-9a-fA-F]{6}$/.test(doc.design?.palette?.[k]??'')))errors.push('Palette colori non valida');
 if(!doc.branding||!['boolean'].includes(typeof doc.branding.whiteLabel)||!['undefined','boolean'].includes(typeof doc.branding.watermark))errors.push('Branding non valido');
 const size=JSON.stringify(doc).length;if(size>125000)errors.push('Progetto troppo grande');
 return{valid:errors.length===0,errors};
}
