# Nuovi stili e aperture a tema — design (09/12/2026)

## Intento
I 18 template attuali parlano quasi tutti la stessa lingua: acquerello romantico, avorio e oro, busta con ceralacca. I concorrenti (vedi `docs/research/2026-12-09-competitor-stili-editor.md`) si distinguono per **concetto**: tecnica, luogo, stagione, meccanica d'apertura. L'utente vuole più scelta e più varietà per la coppia che fa da sé, il primo cliente del lancio.

Prima si costruiscono i template nuovi; poi, in un progetto separato, l'editor si divide in modalità rapida e avanzata.

## Obiettivi
- 8 template nuovi, ognuno con concetto, carta, palette, decori e apertura propri:

| Template | Concetto | Apertura | Collezione | Livello |
|---|---|---|---|---|
| Fiabesco | castello, cascate, luna; racconto dal giorno alla notte | portone ad arco tra glicine e rose | Fiabe e stagioni | premium |
| Invernale | baita tra le cime innevate, finestre accese, neve | porta della baita con ghirlanda | Fiabe e stagioni | premium |
| Mare | orizzonte, sole basso, sabbia, onde | tenda bianca sulla spiaggia | Destinazioni | premium |
| Costiera | maioliche, limoni, mare | persiane di legno sul mare | Destinazioni | premium |
| Boho | arco in terracotta, pampas, sabbia | tenda di macramè | Retrò e boho | premium |
| Retrò polaroid | anni '70; le foto della coppia escono da polaroid che si sviluppano | polaroid che si sviluppa | Retrò e boho | premium |
| Minimal moderno | tipografia, bianco, filo d'oro | busta liscia, sigillo nero con monogramma | Moderni | essential |
| Ritratto | foto della coppia a tutto schermo con i nomi sopra | busta con finestra sulla foto | Moderni | essential |

- **Aperture a tema** come nuove varianti del motore, con tre meccaniche:
  1. **ante**: portone, porta della baita, persiane. Riprende la busta `gate`: due pannelli che ruotano in `rotateY` con la luce dall'interno;
  2. **tenda**: mare e macramè. Due teli che si scostano (traslazione e piega) e lasciano passare la luce;
  3. **sviluppo**: polaroid. Il riquadro passa dal bianco latteo all'immagine, poi vola verso lo schermo come il biglietto.

  Minimal e Ritratto restano buste (`classic` con asset nuovi; Ritratto con una finestra che mostra la foto caricata).
- **Gesto invariato:** un tocco sull'elemento centrale avvia apertura e musica. Ante e tenda portano un **sigillo di ceralacca** che le tiene chiuse (a cavallo delle ante, sul nastro che lega la tenda): la cera si spezza come oggi, con monogramma e colore personalizzabili. La polaroid non ha sigillo: si tocca la foto.
- **Effetti nuovi riusabili da qualunque template:**
  - **cielo dal giorno alla notte** (`design.layout.sky = 'daynight'`): lo sfondo delle sezioni sfuma da un colore al successivo, secondo una scala definita dal template (per esempio perla, pesca, rosa, lilla, blu notte);
  - **programma che si accende:** le tappe si illuminano quando si raggiungono scorrendo. Prima va verificato quanto fa già il percorso `tl-lit`; si aggiunge solo ciò che manca;
  - **polaroid** (Retrò): fino a 6 foto della coppia compaiono come polaroid che si sviluppano mentre si scorre;
  - **hero fotografico** (Ritratto): foto caricata a tutto schermo con velatura e nomi; senza foto si mostra un'illustrazione segnaposto.
- **Kit di prompt per ChatGPT** (`docs/atelier/prompt-kit/`): per ogni concetto una tavola di stile e un prompt per ogni strato, così l'utente genera immagini coerenti tra loro.

## Non obiettivi
- Modalità rapida dell'editor e filtri di stile nella galleria: progetto successivo.
- Video: niente video di apertura né scene in loop (approccio A scartato). Un loop d'atmosfera si valuterà dopo, caso per caso (approccio C).
- Save the Date con meccaniche diverse (gratta, tabellone delle partenze).
- Sezioni pratiche nuove (menu, trasporti, alloggio, FAQ).
- Modifiche ai 18 template esistenti.

## Anti-obiettivi
- Copiare Occavia o altri: si riprendono genere e meccaniche, mai disegni, composizioni o testi.
- Stile cartoon: le illustrazioni restano pittoriche e fotorealistiche come le attuali (vincolo di `CLAUDE.md`).
- Scelte senza effetto nello studio, o miniature che non corrispondono all'invito reale.
- Inviti pesanti sul telefono: niente asset oltre la misura delle buste attuali, WebP compressi.

## Vincoli
- `CLAUDE.md`:
  - TDD, `npm run verify` sempre verde;
  - versioni pubblicate immutabili;
  - lo studio mostra solo ciò che esiste nel motore;
  - miniature composte dai file veri (`atelier-thumb.js`);
  - livello deciso dall'elemento più alto (`atelier-tiers.js`).
- **La decisione approvata «tocco sul sigillo, rottura, apertura della busta» si estende:** per i template nuovi l'apertura può essere a tema, con il sigillo dove c'è. Va aggiornato `CLAUDE.md`.
- `prefers-reduced-motion`: ogni apertura salta direttamente alla rivelazione, come fa oggi `open(skip)`.
- Asset con cache di 1 ora: ogni versione nuova di un file prende un nome nuovo.
- Le illustrazioni le genera l'utente con ChatGPT. Prima di pubblicare va controllato l'uso commerciale nei termini OpenAI.
- Niente persone reali né marchi nelle immagini.

## Approcci considerati
- **A. Video pre-renderizzati** (come Occavia «Regno incantato»): immagine di ChatGPT animata con Veo o simili. Scartato: strumento in più a pagamento, colori e monogramma impressi nel video, peso maggiore, coerenza difficile; con Gemini Plus circa 10 video al mese.
- **B. Animazione a strati nel browser (scelto dall'utente):** ChatGPT genera i pezzi separati, li ritagliamo con `scripts/atelier/` e li anima il motore. Stesso flusso di oggi, leggero, personalizzabile, risponde al tocco.
- **C. Ibrido:** B più loop video d'atmosfera. Rimandato.

## Come si costruisce
- **Catalogo** (`src/domain/catalog.mjs`):
  - 8 voci nuove in `TEMPLATES` con le loro collezioni;
  - `ATELIER.envelopes` accetta le nuove aperture: `portone`, `baita`, `persiane`, `tenda-mare`, `macrame`, `polaroid`, `minimal`, `finestra`;
  - `layout.sky` accetta `daynight`;
  - validazione aggiornata.
- **Asset** (`atelierAssets`): ogni apertura ha il suo set in `/assets/atelier/openings/<id>/`, con nomi fissi per meccanica:
  - ante: `scene`, `left`, `right`, `light`;
  - tenda: `scene`, `left`, `right`, `tie`;
  - sviluppo: `frame`, `photo-mask`.
- **Motore** (`stageScene`, `open()` in `src/web/atelier.js`): tre rami per meccanica. Le ante riusano il codice del `gate` con immagini e tempi presi dal set. Per tutte restano uguali luce, scintille, musica e passaggio alla prima pagina.
- **Illustrazioni delle sezioni:** per ogni concetto carta, biglietto, vista dell'apertura (`vista`), tramonto del countdown (`dusk`), location (`venueArt`), set di decori (angoli, divisorio, bordo, elemento che scende, cosa cade).
  - Riusare dove calzano: `boho-pampas`, `inverno-velluto`, `borgo-mare`, `faraglioni`, `tramonto-costiera`; limoni e mare per Costiera.
  - Cadute nuove: neve (Invernale), polvere di stelle (Fiabesco), sabbia o niente (Mare), foglie secche (Boho), coriandoli tondi (Retrò).
- **Studio:** le nuove aperture compaiono tra le buste con la loro miniatura vera. I template nuovi compaiono nella galleria nelle collezioni nuove.
- **Kit di prompt:** per ogni concetto un file con:
  - tavola di stile (palette in esadecimale, tratto, luce, cose da evitare);
  - un prompt per ogni strato: formato verticale 1024×1536 o quadrato 1024×1024, soggetto isolato su fondo bianco piatto (o verde piatto se il soggetto è chiaro), nessun testo, nessuna persona riconoscibile;
  - l'elenco dei file da consegnare con i nomi attesi.
- **Ordine di lavoro:**
  1. **Fiabesco** come pilota: valida kit di prompt, meccanica delle ante, cielo dal giorno alla notte, programma che si accende;
  2. Minimal e Ritratto (economici);
  3. Invernale, Costiera, Mare, Boho;
  4. Retrò polaroid.

  Ogni template si chiude con i test, lo smoke test su desktop e telefono, la verifica del movimento ridotto e il deploy su staging.

## Scelte fatte da Claude (da confermare)
- Livelli: Minimal e Ritratto essential, gli altri premium.
- Sigillo a cavallo delle ante e sul nastro della tenda; polaroid senza sigillo.
- Le foto di Ritratto e delle polaroid arrivano dal caricamento immagini che l'editor ha già (le immagini dell'utente usate nelle sezioni). Nessun flusso di caricamento nuovo; dove salvarle nel documento lo decide il builder.
- Nomi delle collezioni: Moderni, Fiabe e stagioni, Destinazioni, Retrò e boho.

## Lasciato al builder
Tempi e curve delle animazioni, ritagli e misure degli strati, nomi interni CSS, forma esatta della scala di colori del cielo, struttura dei test: secondo le convenzioni del codice.
