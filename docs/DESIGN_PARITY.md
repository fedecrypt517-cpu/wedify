# Aggiornamento 26/11/2026 — lo studio segue le scelte reali

Decisione dell'utente: per ottenere effetti e grafiche richiesti, i vincoli sono le nuove grafiche, i template e le animazioni del motore Atelier, anche a costo di allontanarsi dal mockup qui sotto. Lo studio ora:
- mostra solo scelte che cambiano davvero l'invito (busta, carta, stile e cera, decori, paesaggio, posizioni, effetti);
- usa miniature composte dagli stessi file dell'invito, non immagini del mockup;
- ha al centro l'invito reale, al posto di telefoni e scene disegnate;
- indica il livello richiesto dall'elemento più alto, con "Sostituisci con alternative incluse".
Restano validi palette, tipografia e struttura generale (barra superiore, barra sinistra, collezioni, pannello a destra). Il resto del documento descrive il mockup storico ed è superato dove contraddice questo aggiornamento.

---

# Design lock — fedeltà obbligatoria al mockup approvato

**Riferimenti prioritari:**

- `docs/reference/studio-approved-concept.png` — interfaccia desktop approvata dall'utente; layout, materiali, estetica, proporzioni, tre scene mobili, collezioni e inspector.
- `docs/reference/guest-experience-approved-concept.png` — sequenza grafica dell'invitato, dalla busta al ringraziamento.
- `docs/reference/studio-implemented-preview.png` — cattura di Chromium della UI nel repository.

## Regole non negoziabili

1. Non cambiare la direzione artistica: avorio caldo, oro champagne, carta cotone/Amalfi, texture visibili, luci morbide, tipografia editoriale, sigillo realistico. Evitare qualsiasi visualizzazione cartoon, flat o generica.
2. UI studio: **barra superiore** con logo, selettore Self-Service/Professionale e comandi; **barra laterale sinistra** con progetto e sezioni; **collezioni** in carosello orizzontale; **centro** con tre frame mobili (busta, apertura, invito); **filmstrip** sotto; **inspector destro** con Stile/Contenuto/Interazione/Avanzate.
3. L'editor deve restare parametrico; i controlli non sono decorativi. Le modifiche a monogramma, carta, colore del sigillo, testi e template devono aggiornare dati e anteprima.
4. Lo studio deve adattarsi a viewport desktop e mobile senza overflow orizzontale accidentale.
5. Non sostituire arbitrariamente gli asset. Gli originali approvati sono qui e le miniature `src/web/assets/mockup/` vengono ricavate dai medesimi mockup.
6. Il runtime invito dell'ospite deve seguire la sequenza già approvata (tocco del sigillo => rottura/luce/apertura/musica; testo, countdown, location, mappe, timeline, album QR, RSVP, grazie).

## Stato reale del redesign

- Layout dell'editor ricostruito in `src/web/app.js` e `src/web/studio.css`, **non** tramite un'immagine di screenshot a tutta pagina.
- Le miniature dei template, i primi due frame del palco e le miniature filmstrip utilizzano ritagli del concept approvato (`src/web/assets/mockup/*.webp`) per mantenere elevata fedeltà estetica.
- L'ultima scena telefonica è HTML dinamico e mostra nomi, data, location e countdown ricavati dal documento.
- I controlli di selezione materiali, colori, template, modalità inspector e musica sono collegati allo stato del documento esistente. Il pulsante Anteprima apre il runtime animato in iframe sul medesimo dominio; per questo la route `/preview` permette solo frame same-origin.

## Da completare — non dichiarare già realizzato

- L'immagine della busta e dell'apertura nelle prime due scene è ancora un **asset statico**; serve il renderer 3D parametrico e un'illuminazione PBR reale che reagiscano a tutte le forme, patte, decorazioni e texture.
- Le 10 collezioni devono avere elementi e animazioni distinti. Al momento il palco desktop usa il riferimento botanico anche quando il template selezionato cambia; il renderer definitivo deve cambiare *geometria e decorazioni*, non soltanto tintura o testo. Non considerare questa milestone completa finché non è validata.
- Occorrono test visivi automatici su browser reali (Chromium, Safari iOS, Android), screenshot di baseline e valutazione di UX, accessibilità e performance.
- Gli asset di anteprima non devono essere riutilizzati come se fossero componenti sorgente 3D modificabili. Vanno sostituiti nel runtime finale con asset isolati/livelli appropriati.

## Accettazione

Confronto affiancato con `studio-approved-concept.png`, a risoluzione 1672×941, per approvare layout, griglia, stile, uso del vuoto, quantità e proporzioni dei controlli. Il criterio è riconoscibilità immediata della **stessa identità grafica**: differenze nei nomi degli sposi o nei valori del conto alla rovescia sono previste, perché dinamiche. Le funzioni del sistema devono essere testate a prescindere dal confronto visivo.

## Correzione sigilli V3 — 2026-11-20

- Riferimento visuale vincolante: `docs/reference/studio-approved-concept.png`, sigilli naturali dorati con bordo irregolare, rilievo e corona d'alloro. Il precedente cerchio CSS con bordo uniforme non è considerato conforme.
- Nuovo catalogo `src/web/assets/wax/seal-*.webp`: 12 colori, texture fotorealistica, trasparenza e ombre. Master generativo: `docs/reference/wax-source-sheet.png`.
- Il componente composito mantiene testo del monogramma HTML modificabile e controllo colori, mentre la corona/forma sono nell'immagine. Le altre geometrie dei timbri NON sono ancora parametriche; richiederanno ulteriori asset o il renderer 3D definitivo.
- In studio vengono usati gli stessi asset per la busta, il pannello ceralacca, la preview RSVP e le miniature; nell'invito pubblico per il sigillo che si rompe e per RSVP.
- Per eliminare il vecchio sigillo incorporato nell'immagine fotografica, l'anteprima di studio usa `envelope-blank.webp`; il file originale non è modificato.
- Il composito `docs/reference/preview-wax-v3.jpg` è una preview illustrativa e NON una cattura di browser: non è una validazione pixel-perfect.
- Confrontare nuovamente il browser reale su desktop/iOS/Android e verificare monogrammi lunghi, zoom, effetto frattura, contrasto su cera scura, stato RSVP.

## Motore invito Atelier — 2026-11-26

- Nuovi inviti: `design.engine='atelier'`, runtime in `src/web/atelier.js` + `atelier.css`, asset in `src/web/assets/atelier/` (generati con `scripts/atelier/build_assets.py` da `assets-sorgente/`, fuori da git). Riferimento visivo approvato: `docs/superpowers/spikes/busta-fotorealistica.html` e `busta-bianco-salvia.html`.
- Gli inviti salvati senza `engine` restano sul motore classico; nessuna versione pubblicata cambia.
- Editor: pannello «Stile illustrato» (stile, paesaggio, fiori, posizioni, effetti) con anteprima live che resta aperta tra le modifiche.
- Da completare: altre forme di busta e busta a schermo intero, nuove sezioni, font OFL self-hosted (oggi pila di font di sistema), immagini luce L1–L5 al posto delle scintille procedurali, prove su telefoni reali.
