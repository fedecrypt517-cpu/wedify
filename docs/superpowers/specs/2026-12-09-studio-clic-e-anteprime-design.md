# Studio: modifica al clic, effetto per immagine, anteprima animata dei template

Data: 09/12/2026 · Stato: da approvare · Approvato dall'utente in chat: punti 1, 2 e A.

## Perché

L'utente trova lente da raggiungere le impostazioni del pannello laterale: 6 schede con gruppi a fisarmonica. Vuole inoltre decidere l'aspetto di ogni immagine separatamente. Oggi esiste una sola scelta globale, «Location: Ovale / Panoramica / Senza». Nella galleria i template mostrano solo la busta chiusa, quindi non si capisce come si aprono.

## Obiettivi

1. **Effetto per immagine.** Si sceglie cliccando l'immagine nell'invito. Gli effetti sono: Nessuno · Ovale · Sfumata · Polaroid · Collage.
2. **Clicca la cosa per modificarla.** La barra che compare al clic mostra le impostazioni dell'elemento cliccato. Il pannello laterale resta per i dati e per le scelte globali.
3. **Anteprima animata.** Al passaggio del mouse sulla scheda di un template la miniatura si anima. Sul telefono parte con un tasto ▶.

## Non obiettivi

- Nuove grafiche o nuovi template.
- Rifare il pannello laterale: si toglie solo ciò che passa nella barra.
- Video registrati o un invito vero dentro le schede (approcci B e C, scartati).
- Il Castello sul Lago: è fermo finché l'utente non dice cosa non lo convince.

## Da evitare (sarebbe un fallimento anche se funziona)

- Cambiare l'aspetto degli inviti già pubblicati: le versioni pubblicate sono immutabili.
- Animazioni che rallentano la galleria sul telefono o con 4 GB di RAM: niente iframe e niente video.
- Opzioni nella barra che non hanno effetto visibile. Vale la regola dello studio: solo ciò che esiste davvero.

## Approcci considerati

| | Anteprima animata | Scelto |
|---|---|---|
| A | La miniatura esistente (`atelier-thumb.js`) si anima con CSS usando gli stessi file: la patta si alza e il sigillo si spezza, oppure il portone si apre | **sì**: leggera, senza nuovi file, sempre allineata ai template |
| B | Video brevi registrati per template | no: pesanti, da rifare a ogni modifica |
| C | Invito vero in miniatura nella scheda | no: con 20 schede rallenta telefono e PC |

Per le impostazioni si è scelta la modifica al clic invece di riorganizzare le schede, perché porta l'utente dritto all'opzione senza cercarla.

## Progetto

### 1. Effetto per immagine

- **Dato:** `design.textBoxes[<chiave>].shape` ∈ `none | oval | fade | polaroid | collage`. È per singola immagine e usa il contenitore per elemento che già esiste. Il catalogo lo valida e rifiuta i valori sconosciuti, anche nel renderer.
- **Immagini coinvolte:**
  - le immagini di sezione, cioè `countdown-art`, `location-art` e la vista dell'apertura dove esiste;
  - le immagini aggiunte dagli sposi (`deco-free` con foto).
  - I decori floreali ritagliati non sono coinvolti: hanno già la loro forma.
- **Effetti:**
  - Ovale: maschera ellittica sfumata, l'attuale «ovale».
  - Sfumata: bordi che svaniscono nella carta.
  - Polaroid: cornice bianca con il bordo basso più alto, ombra e leggera rotazione.
  - Nessuno: rettangolo pulito.
  - Collage: solo se l'immagine ha 2 o più foto, cioè le foto del luogo caricate dagli sposi. Mostra 2–3 foto sovrapposte e ruotate. Con una sola foto l'opzione non compare.
- **Compatibilità:** se `shape` manca vale la regola di oggi (`layout.location`: oval → Ovale, wide → Nessuno). I documenti vecchi e le versioni pubblicate restano identici. La voce «Location» del pannello sparisce. I template ottengono il default dalla stessa regola, senza riscriverli.
- **Interfaccia:** cliccando un'immagine, la barra mostra un tasto «Forma» con un menu di 4–5 miniature. Oggi c'è già il menu «Allinea» per i testi: si segue lo stesso schema.

### 2. Clicca la cosa per modificarla

La barra al clic diventa contestuale:

| Elemento cliccato | Nella barra |
|---|---|
| Testo | font, dimensione, colore, allineamento (in parte esiste già) |
| Immagine | forma, filtro (look, esiste già), sostituisci, nascondi |
| Busta, sigillo o portone (apertura) | colore della busta, colore e iniziali del sigillo, tipo di apertura |
| Sezione, nello spazio vuoto | nascondi, sposta su o giù, sfondo dove esiste |

Ogni barra termina con «Tutte le impostazioni →», che apre la scheda e il gruppo giusti nel pannello: si riusa la mappa `PANEL_STEP` che esiste già. Il pannello laterale tiene Collezione, Dati matrimonio, Musica, Sezioni e Pubblica. Le voci di Stile generale e di Busta e sigillo che ora stanno nella barra si tolgono dal pannello solo se la barra le copre tutte.

### 3. Anteprima animata dei template

- Sulle schede dei template (galleria, collezioni, tessere dello studio), al passaggio del mouse o al focus da tastiera parte un'animazione CSS di circa 2 secondi:
  - **busta:** il sigillo si incrina e cade, la patta ruota in alto e il biglietto esce;
  - **portone e cancello:** le due metà dell'immagine chiusa ruotano e dietro si vede l'interno.
- I livelli in più (patta aperta, biglietto, interno del portone) si caricano solo al primo passaggio, così la galleria resta leggera.
- Sul telefono un piccolo tasto ▶ sulla scheda fa partire l'animazione una volta.
- Con `prefers-reduced-motion` non c'è animazione: al passaggio compare direttamente l'immagine aperta.

## Lasciato al costruttore

- I nomi delle classi CSS e i tempi esatti delle animazioni.
- Il disegno delle icone del menu «Forma».
- Come mostrare la barra «Sezione» senza confonderla con quella dei testi.

## Verifica

- Test RED→GREEN per: validazione di `shape`, regola di compatibilità, render di ogni forma, Collage nascosto con una sola foto, presenza delle classi di animazione e del caso reduced-motion.
- Prova a vista su telefono e desktop, con `npm run verify` verde.
