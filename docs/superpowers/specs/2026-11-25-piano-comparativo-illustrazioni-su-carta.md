# Piano comparativo: immagini "disegnate nella carta"

Obiettivo: nel prototipo le illustrazioni devono sembrare **dipinte o stampate sulla carta dell'invito**, non foto incollate sopra.

Ho confrontato tre cose:
- **Video 1:** reel Instagram di webgency;
- **Video 2:** registrazione da Chrome, template azzurro con ortensie;
- **il nostro prototipo:** `busta-fotorealistica.html`.

## 1. Cosa fanno i video e cosa facciamo noi

| Aspetto | Video 1 (webgency) | Video 2 (azzurro) | Nostro prototipo | Decisione |
|---|---|---|---|---|
| **Natura delle immagini** | Illustrazioni dipinte, ad acquerello o gouache: villa, cigni, arco, rose. Nessuna foto | Acquerelli (ortensie, villa, persone), ma la mappa è una vera Google Maps | **Foto vere** (colline e villa) dentro rettangoli netti: è da qui che nasce l'effetto "incollato" | Sostituire le foto con **illustrazioni dipinte**. Le foto degli sposi restano possibili, ma "stampate" sulla carta (punto 2) |
| **Bordi** | Nessun rettangolo: le immagini sfumano nella carta, con bordi strappati o a pennellata | Testate floreali scontornate, bene. Ma i pannelli di carta mostrano **giunture e fasce grigie** tra le sezioni | Rettangoli con angoli netti, foto a tutta larghezza | Maschere a **bordo d'acquerello** irregolare. Tra le sezioni bordi a **carta strappata**. Nessuna giuntura visibile |
| **Colori** | Tutto sulla stessa gamma calda della carta (crema, rosa antico, bordeaux): sembra un unico dipinto | Tutto sui toni azzurro, salvia e crema, coerente | Le foto hanno colori saturi e propri, che stonano con l'avorio | **Unificare la gamma** di ogni immagine con la palette del template |
| **Grana della carta** | La trama si vede anche *sopra* le illustrazioni, come se l'inchiostro fosse assorbito | Leggera | La carta c'è sullo sfondo, ma le foto la coprono | Illustrazioni in **moltiplica** sulla carta, più un velo di trama sopra |
| **Comparsa allo scroll** | Le illustrazioni compaiono con dissolvenza e movimento lento | Dissolvenze semplici. Il nome "GIULI& …" compare a scatti, stile macchina da scrivere | La foto si apre come un rettangolo che si allarga | **"Si dipinge da sola":** maschera ad acquerello che si espande, come colore che si spande sulla carta |
| **Testi** | Calligrafia in bordeaux per i nomi, serif per il resto | Calligrafia azzurra per i titoli, maiuscole spaziate per i nomi | Serif corsivo per tutto | Font calligrafico (licenza OFL) per nomi e titoli, con comparsa "a inchiostro" |
| **Mappa** | Mappa disegnata | Google Maps vera: rompe lo stile | Solo il pulsante | **Mappa illustrata (P3)** più il pulsante "Apri in Maps". Niente mappa vera nella pagina |
| **Elemento che scorre nel programma** | Una rosa bordeaux scende lungo la linea | Un mazzetto di ortensie sulla linea | Fiore di limone che scende con inerzia, già fatto | Tenere il nostro, che reagisce alla velocità: è già superiore |
| **Elementi nell'aria** | Foglioline dorate sparse | Nessuno | Petali e foglie mossi dallo scroll | Tenere i nostri |
| **Busta** | Carta scura con fiori in rilievo; **luce forte che esce dall'apertura** | Carta azzurra con ortensie in rilievo a secco; anello di luce sul sigillo | Busta avorio liscia, luce interna leggera | Aggiungere il **rilievo a secco** sulla busta (immagini 4.4 del brief) e una **luce interna più forte** (immagini L5) |
| **Dress code** | — | Pallini di colore e illustrazione degli invitati | Assente | Sezione dress code con palette in **macchie d'acquerello** |

**In sintesi:** il video 1 convince perché **tutto è dipinto nella stessa gamma della carta**; il video 2 perde punti per le giunture visibili e la mappa vera. Noi abbiamo già l'apertura e i movimenti più ricchi: ci manca la **fusione tra immagine e carta**.

## 2. Come rendere un'immagine "disegnata nella carta" (tecnica)

Applico tutti i livelli a ogni immagine delle sezioni:

1. **Soggetto illustrato**, non fotografico: acquerello o gouache su carta, generato su sfondo bianco così si fonde in moltiplica.
2. **Moltiplica:** `mix-blend-mode: multiply` sulla carta. Il bianco dell'immagine diventa la carta e la trama passa attraverso il colore.
3. **Maschera ad acquerello:** una sola immagine di "pennellata" in scala di grigi (`mask-image`). Toglie il rettangolo e dà bordi sfrangiati e irregolari.
4. **Gamma unificata:** preparo le immagini con una mappa colore verso la palette del template. Così una stessa illustrazione serve a più template.
5. **Velo di carta sopra:** la trama della carta in sovrapposizione al 10–15%, così il colore sembra assorbito e non appoggiato.
6. **Comparsa "a pennellata":** la maschera si allarga con lo scroll. Inizia da una macchia e si espande con bordi organici; il contenuto non entra scorrendo.
7. **Foto vere degli sposi** (se caricate): bianco e nero caldo o duotono nella palette, poi gli stessi punti 2, 3 e 5. Diventano una "stampa" sulla carta.
8. **Bordi strappati tra le sezioni:** maschera SVG con bordo a carta fatta a mano, più un'ombra leggera. Niente fasce né giunture.

## 3. Immagini da generare con Gemini (prompt pronti in un file a parte, se approvi)

| ID | Cosa | Perché |
|---|---|---|
| P1-ill | Colline toscane all'acquerello, in vignetta che sfuma nel bianco | Sostituisce la foto del conto alla rovescia |
| P2-ill | Villa illustrata ad acquerello e inchiostro seppia, vignetta | Sostituisce la foto della location |
| P3 | Mappa illustrata | Sostituisce la Google Maps vera |
| M1–M3 | Pennellate d'acquerello in scala di grigi (macchia, striscia, alone) | Maschere per i bordi e per la comparsa "a pennellata" |
| E1 | Bordo di carta strappata (striscia orizzontale) | Separatore tra le sezioni |
| D1 | Invitati illustrati, eleganti, senza volto definito | Sezione dress code |
| L1–L5 | Luci ed effetti già nel brief | Luce più forte dalla busta |
| Rilievo 4.4 | Fiori in rilievo a secco per la busta | Ricchezza della busta, come nei video |

Tutte le immagini illustrate vanno generate **su bianco puro, senza cornice**, con lo stile:

> watercolor and gouache on cotton paper, soft edges fading to white

## 4. Ordine di lavoro proposto

1. **Subito, con quello che abbiamo:** applico i punti 2, 3, 5, 6 e 8 alle immagini attuali, comprese le foto, che diventano stampe in duotono. Vedi la differenza sul prototipo prima di generare altro.
2. Tu generi le illustrazioni del punto 3, a partire da P1-ill, P2-ill, P3 e M1–M3.
3. Le metto al posto delle foto e aggiungo dress code e calligrafia.
4. Approvato il prototipo, passo all'app vera: design doc, piano e TDD, come previsto.

## 5. Da evitare (visto nei video)

- Giunture e fasce di colore tra le sezioni (video 2).
- Mappe vere o altri elementi fotografici in uno stile illustrato (video 2).
- Testo che compare a scatti, lettera per lettera, stile macchina da scrivere (video 2): da noi resta la comparsa morbida a fuoco.
- Copiare le illustrazioni di webgency: prendiamo la tecnica, non i soggetti né lo stile specifico.
