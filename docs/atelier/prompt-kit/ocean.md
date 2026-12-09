# Kit di prompt ChatGPT — «Océan» (universo 1, prima ondata)

Servono **18 immagini**. Generale **tutte nella stessa chat**, in ordine, così lo stile resta coerente.
Salva i file con i nomi indicati in `velora/assets-sorgente/ocean/`, una cartella esclusa da git e dal deploy. Mandameli tutti insieme quando hai finito.

Come leggere i prompt:
- **OBBLIGATORIO** = va rispettato alla lettera, perché il motore dell'invito ci conta (formato, posizione, fondo, spazi vuoti, divieti). Se ChatGPT non lo rispetta, chiedi di rifare.
- **LIBERO** = ChatGPT può inventare: dettagli, varietà, luce, piccoli elementi. Più è vario lì, meglio è.

---

## 1. Tavola di stile (incolla per prima, da sola)

```
Stai per creare una serie di 18 immagini per un invito di matrimonio digitale di lusso, universo «Océan»: la costa mediterranea, elegante e luminosa. Le immagini verranno montate insieme in un'unica pagina: devono sembrare dello stesso artista.

REGOLE OBBLIGATORIE PER TUTTA LA SERIE
1. Stile: pittura digitale realistica, morbida e luminosa, da rivista di viaggi di lusso. Materiali credibili (pietra calcarea, intonaco bianco, legno dipinto, lino, acqua vera). NON acquerello, NON cartoon, NON anime, NON 3D lucido o plastico, NON fotografia stock con persone in posa.
2. Luce: sole basso del tardo pomeriggio, caldo e dorato, ombre morbide. Solo dove chiesto: chiaro di luna.
3. Palette (usa questi colori come dominanti):
   - avorio #F5EFE4
   - sabbia #D5BFA2
   - azzurro delicato #BDDCE5
   - acquamarina #5E8FA8
   - blu oceano #2C5A78
   - blu profondo #1F3340
   - oro champagne #C5AC78 (solo per piccoli dettagli)
   Il verde dell'ulivo è ammesso, smorzato. Niente rosso, fucsia, viola, neon.
4. Il mare è il protagonista: acqua cristallina, riflessi, orizzonte pulito.
5. VIETATO in tutte le immagini: testi, lettere, numeri, firme, filigrane, loghi, cornici; ancore, timoni, reti, salvagenti, bandiere nautiche; gabbiani, delfini, pesci; barche in primo piano; stelle marine stilizzate o cartoon; cuori.
6. Persone: nessuna, tranne nell'immagine che te lo chiederà esplicitamente.

COSA PUOI DECIDERE TU
La forma esatta di rocce, nuvole, piante e architetture; la varietà di conchiglie e fiori (gelsomino, bouganville bianca, ulivo, capperi); piccoli dettagli che rendano credibile la scena, purché nella palette.

Conferma soltanto «ok»: ti mando le immagini una alla volta.
```

## 2. Prompt, uno per immagine

Dalla seconda immagine in poi aggiungi in fondo a ogni prompt:
*«Stesso stile, palette e luce delle immagini precedenti. Rispetta le regole obbligatorie della tavola di stile.»*

### Apertura: persiane sul mare
Le immagini 1–3 formano l'apertura: il sigillo di ceralacca tiene chiuse le persiane, l'ospite lo tocca e le ante si aprono sul mare.

**1 · `persiane-chiuse.png` — verticale 1024×1536**
```
Una finestra con due persiane di legno dipinte di bianco sbiancato dal sole, CHIUSE, vista frontalmente e perfettamente simmetrica, che riempie quasi tutta l'immagine. Intorno, muro di intonaco avorio caldo.
OBBLIGATORIO: la fessura tra le due ante è una linea verticale ESATTAMENTE al centro dell'immagine, con un filo di luce dorata che filtra. Le due ante hanno la stessa larghezza. Nessuna maniglia, gancio o chiavistello al centro: lì andrà il sigillo. Nessuna prospettiva laterale.
LIBERO: tipo di stecche, piccola vegetazione ai lati (gelsomino, bouganville bianca, un vaso di terracotta in basso), consumo del legno, ombre delle foglie sul muro.
```

**2 · `persiane-dentro.png` — verticale 1024×1536**
```
Quello che si vede oltre le persiane aperte: una terrazza di pietra calcarea affacciata sul mare al tramonto, balaustra bassa, l'orizzonte e il sole basso al centro, riflessi dorati sull'acqua.
OBBLIGATORIO: composizione centrata e simmetrica; il TERZO SUPERIORE dell'immagine è solo cielo chiaro e calmo (avorio-azzurro), senza nuvole scure, rami o oggetti: lì andranno i nomi degli sposi. Nessun bordo di finestra o persiana visibile.
LIBERO: vasi, gelsomini sulla balaustra, scogli lontani, profilo di un borgo bianco sulla costa.
```

**3 · `persiane-retro.png` — verticale 1024×1536**
```
Il lato interno di UNA sola anta di persiana in legno dipinto di bianco, ripresa frontale piatta che riempie tutta l'immagine da bordo a bordo.
OBBLIGATORIO: nessuna prospettiva, nessuno sfondo, nessun muro intorno: solo l'anta.
LIBERO: venature del legno, piccoli segni del tempo, una cerniera in ottone su un lato.
```

### Scene
**4 · `costa-giorno.png` — orizzontale 1536×1024**
```
Panorama della costa mediterranea: mare cristallino acquamarina, una caletta, scogliere chiare, un borgo bianco lontano, ulivi in primo piano ai lati, cielo luminoso del tardo pomeriggio.
OBBLIGATORIO: la METÀ CENTRALE dell'immagine resta ariosa (mare e cielo), senza elementi in primo piano: lì andrà il testo. I soggetti forti stanno ai lati e in basso.
LIBERO: forma della costa, nuvole leggere, vele bianche piccolissime e lontane all'orizzonte.
```

**5 · `costa-notte.png` — orizzontale 1536×1024**
Da fare **modificando l'immagine 4**, non generandola da zero: clicca sull'immagine 4 per aprirla in modifica (oppure ricaricala come allegato), poi incolla:
```
Modifica QUESTA immagine: non ridisegnarla. Mantieni identici inquadratura, costa, scogliere, borgo, ulivi, orizzonte e proporzioni. Cambia SOLO la luce: notte al chiaro di luna.
OBBLIGATORIO: cielo blu profondo #1F3340, luna piena bassa sopra l'orizzonte, scia argentata sul mare, finestre del borgo accese di luce calda; il centro resta arioso, senza nuovi oggetti.
LIBERO: poche stelle leggere, qualche lanterna lontana.
```

**6 · `villa-mare.png` — quadrato 1024×1024**
```
Una villa mediterranea bianca su una scogliera, con una lunga tavolata apparecchiata per un matrimonio sulla terrazza (tovaglie di lino, candele, gelsomini, bicchieri), il mare sotto, golden hour.
OBBLIGATORIO: soggetto al centro; i bordi dell'immagine sfumano gradualmente verso il bianco avorio #F5EFE4 su tutti e quattro i lati (vignettatura chiara morbida), così l'immagine si fonde con la carta.
LIBERO: architettura della villa, allestimento della tavola, vegetazione.
```

### Decori (fondo trasparente)
Per le immagini 7–12: **fondo trasparente (PNG con canale alpha)**. Se ChatGPT non riesce, va bene un **fondo bianco piatto #FFFFFF** senza ombre né grigi: lo scontorno lo faccio io.

**7 · `angolo.png` — quadrato 1024×1024**
```
Composizione d'angolo realistica: un rametto d'ulivo, gelsomino bianco, due conchiglie chiare e un filo di perle, che parte dall'ANGOLO IN ALTO A SINISTRA e si apre a ventaglio verso il centro.
OBBLIGATORIO: tutto il resto dell'immagine (metà in basso a destra) vuoto. Nessuna ombra portata sul fondo. Fondo trasparente.
LIBERO: tipo di conchiglie, quantità di fiori, curva dei rametti.
```

**8 · `divisorio.png` — orizzontale 1536×1024**
```
Divisorio orizzontale sottile: un rametto d'ulivo con piccoli fiori di gelsomino e una conchiglia al centro, simmetrico, che attraversa l'immagine da sinistra a destra.
OBBLIGATORIO: occupa solo una fascia orizzontale alta circa un quarto dell'immagine, al centro; sopra e sotto vuoto. Fondo trasparente.
LIBERO: dettagli di foglie e fiori.
```

**9 · `bordo.png` — verticale 1024×1536**
```
Tralcio verticale stretto di gelsomino e ulivo che scende dall'alto al basso lungo tutta l'altezza.
OBBLIGATORIO: largo al massimo un quarto dell'immagine, centrato; ai lati vuoto. Non tagliato in alto né in basso. Fondo trasparente.
LIBERO: ritmo di foglie e fiori, qualche perla appesa.
```

**10 · `conchiglia.png` — quadrato 1024×1024**
```
Una sola conchiglia di capasanta color avorio-sabbia, realistica, con riflessi madreperlati, isolata al centro, leggermente inclinata.
OBBLIGATORIO: un solo oggetto, intero, non tagliato; nessuna ombra sul fondo; fondo trasparente.
LIBERO: tipo esatto di conchiglia, sfumature.
```

**11 · `ulivo-perle.png` — quadrato 1024×1024**
```
Un rametto d'ulivo con tre o quattro perle appese a un filo e un nastro di lino annodato, isolato al centro.
OBBLIGATORIO: un solo elemento, intero, nessuna ombra sul fondo, fondo trasparente.
LIBERO: forma del rametto e del nastro.
```

**12 · `particelle.png` — quadrato 1024×1024**
```
Quattro elementi piccoli, separati e ben distanziati, uno per quadrante: un fiore di gelsomino bianco, un petalo di gelsomino, un piccolo bagliore di luce dorata, una minuscola perla.
OBBLIGATORIO: ogni elemento sta tutto dentro il suo quadrante, senza toccarsi; nessuna ombra; fondo trasparente.
LIBERO: angolazione degli elementi.
```

### Carta, sigillo, sposi
**13 · `carta-lino.png` — quadrato 1024×1024**
```
Texture di carta di lino avorio #F5EFE4 vista dall'alto, piatta, uniforme, con trama di fibre finissima e appena percettibile.
OBBLIGATORIO: texture RIPETIBILE senza cuciture (i bordi opposti combaciano); nessuna ombra, piega, macchia, vignettatura o oggetto; luce perfettamente uniforme.
```

**14 · `sigillo-conchiglia.png` — quadrato 1024×1024**
```
Un sigillo di ceralacca blu oceano #2C5A78 visto dall'alto, fotorealistico: bordo irregolare e colato come la vera cera, rilievo e piccole bolle, leggera lucentezza. Lungo il bordo, una corona di piccole conchiglie e onde in rilievo.
OBBLIGATORIO: il CENTRO del sigillo è liscio e vuoto (un cerchio piano largo circa metà del sigillo): lì verranno scritte le iniziali degli sposi. Nessuna lettera o simbolo al centro. Sigillo centrato, intero, ombra morbida solo sotto il sigillo; fondo trasparente.
LIBERO: disegno esatto della corona di conchiglie, colature della cera.
```

**15 · `sposi-riva.png` — orizzontale 1536×1024**
```
Due sposi che camminano mano nella mano sulla riva al tramonto, visti da dietro e da lontano, piccoli nella scena: lei in abito bianco leggero con velo mosso dal vento, lui in completo chiaro. Il mare e il cielo occupano quasi tutta l'immagine.
OBBLIGATORIO: volti NON visibili (di spalle); figure piccole (alte meno di un terzo dell'immagine) e nel terzo inferiore; nessuna somiglianza con persone reali; stesso stile pittorico realistico delle altre immagini, non fotografia.
LIBERO: posa, abiti, impronte sulla sabbia, onde.
```

### Decori di scena (fondo trasparente, come per le immagini 7–12)
**16 · `calici-limoni.png` — quadrato 1024×1024** (sezione RSVP)
```
Due calici di cristallo con vino bianco frizzante, vicini come in un brindisi, appoggiati su un piccolo vassoio di lino avorio, con un rametto di limone con due limoni e foglie accanto. Vista frontale leggermente dall'alto.
OBBLIGATORIO: un'unica composizione compatta al centro, intera, non tagliata; ombra morbida solo sotto il vassoio; fondo trasparente. Nessun'altra stoviglia, nessun testo sui bicchieri.
LIBERO: forma dei calici, riflessi, posizione del limone.
```

**17 · `fedi-conchiglia.png` — quadrato 1024×1024** (sezione Grazie)
```
Due fedi nuziali d'oro champagne appoggiate dentro una grande conchiglia di capasanta aperta color avorio-sabbia, con qualche granello di sabbia e un piccolo fiore di gelsomino. Vista dall'alto, leggermente inclinata.
OBBLIGATORIO: un'unica composizione al centro, intera; le due fedi ben visibili e distinte; ombra morbida solo sotto la conchiglia; fondo trasparente. Nessuna incisione o scritta sulle fedi.
LIBERO: posizione delle fedi, dettagli della conchiglia.
```

**18 · `bordo-schiuma.png` — orizzontale 1536×1024** (passaggio tra una sezione e l'altra)
```
Il bordo di un'onda che si stende sulla sabbia, visto esattamente dall'alto: una fascia di schiuma bianca morbida e trasparente, con il velo d'acqua acquamarina chiaro sotto, che attraversa tutta l'immagine da sinistra a destra.
OBBLIGATORIO: la schiuma sta nella METÀ INFERIORE dell'immagine; la metà superiore è completamente trasparente (vuota). La fascia è ripetibile in orizzontale: il bordo sinistro e quello destro combaciano. Niente sabbia asciutta, impronte, conchiglie o oggetti. Fondo trasparente.
LIBERO: ondulazione del bordo della schiuma, bollicine, trasparenze.
```

---

## 3. Controllo prima di consegnare
- **1 persiane chiuse:** la fessura è proprio a metà e le ante sono uguali? Se no: «sposta la fessura esattamente al centro, ante della stessa larghezza».
- **2 e 4–5:** la zona vuota per il testo (terzo alto nella 2, centro nelle 4–5) è davvero calma?
- **5:** è la stessa scena della 4? Se no: «rifalla identica alla 4, cambia solo la luce in notte».
- **7–12, 14 e 16–18:** il fondo è trasparente oppure bianco puro, senza ombre e senza grigi?
- **18 schiuma:** la metà superiore è davvero vuota? Il bordo sinistro e quello destro si somigliano abbastanza da potersi ripetere?
- **14 sigillo:** il centro è liscio e senza lettere?
- **In tutte:** nessun testo, firma, ancora, gabbiano o cuore nascosto; nessun soggetto tagliato ai bordi (tranne le scene piene 2, 4, 5, 15).
- Verifica nei termini del tuo piano ChatGPT che l'uso commerciale delle immagini sia consentito.

## 4. Cosa faccio io quando arrivano
Controllo, ritaglio e scontorno; converto in webp leggero; collego al motore: apertura `persiane`, set di decori `ocean`, decori di scena (calici sull'RSVP, fedi sui Grazie), bordo di schiuma tra le sezioni al posto della carta strappata (piccola modifica al motore), particelle, carta, sigillo, scene. Per ognuno aggiungo i test e ti mando il prima e dopo su telefono e computer.
