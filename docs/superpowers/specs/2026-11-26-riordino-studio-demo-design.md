# Riordino dello studio e demo senza account — progetto

Approvato dall'utente il 26/11/2026 ("mi va bene il riordino e la demo senza account", con le sezioni in alto su PC).

## Perché
I test Playwright del 26/11 hanno mostrato uno studio dispersivo:
- due menu diversi, uno nella panoramica e uno nell'editor, con voci doppie;
- nell'editor tre zone di comandi sovrapposte: menu, componenti e schede;
- su tablet e telefono comandi tagliati e sezioni irraggiungibili.

Inoltre chi non ha un account deve poter provare l'invito personalizzato e vederlo in anteprima con filigrana.

## Obiettivi
1. **Un solo menu per tutto lo studio**: Panoramica, Collezioni, Editor, Invitati e RSVP, Piani, Impostazioni.
   - PC (≥1200 px): menu orizzontale in alto.
   - Sotto i 1200 px: menu a sinistra come oggi.
     - 920–1199 px: barra completa.
     - 690–919 px: barra stretta a icone.
     - Sotto i 690 px: pannello che si apre da sinistra con il pulsante ☰.
2. **Editor a 4 passi** con l'invito vero sempre visibile.
   - Passi:
     1. **Stile**: template, busta, carta, colori, ceralacca, monogramma, decori, paesaggio, posizioni.
     2. **Testi**: coppia e date, luogo e foto, programma, album, ringraziamenti, sezioni dell'invito.
     3. **Effetti**: animazioni allo scorrimento, musica, RSVP.
     4. **Condividi**: pubblicazione, invitati e link, marchio, gestione del progetto.
   - Disposizione su PC: barra dei passi in alto, anteprima a sinistra, pannello del passo a destra, "Indietro / Avanti" in fondo al pannello.
   - Sotto i 1000 px: anteprima sopra e pannello sotto.
   - Spariscono il menu laterale dell'editor, la lista dei componenti, la libreria elementi, le schede Stile/Contenuto/Interazione/Avanzate e la barra di stato in basso. Annulla e Ripristina passano nella barra dell'editor.
3. **Demo senza account** (`/prova`):
   - Si apre lo stesso editor senza login, partendo da un template.
   - La bozza vive solo nel browser (localStorage) e il server non conserva nulla.
   - L'anteprima porta la filigrana "Wedify · Anteprima".
   - Pubblica, Condividi, caricamento di foto/musica/logo e scaricamento portano a un invito a iscriversi.
   - Dopo l'accesso o l'iscrizione la bozza diventa un progetto dell'account: si crea dal template e si salva con la normale validazione del server (PUT). Poi viene tolta dal browser.
   - La pagina di accesso offre "Prova senza account".

## Fuori dallo scopo
- Pagamenti (fuori uso).
- Nuove opzioni di design.
- Pulizia dei campi del vecchio motore.

## Vincoli
- Zero dipendenze.
- TDD.
- `npm run verify` verde.
- Stile visivo invariato: colori, tipografia, bordi.
- La filigrana è lato client: protegge l'anteprima, non è una protezione crittografica. Il vero blocco è che pubblicazione e link richiedono l'account.
- Nuovo endpoint pubblico `GET /api/demo-document?template=<id>`:
  - restituisce `makeInvitation(id)`, senza scritture;
  - risponde 400 se il template non esiste.

## Decisioni mie
- **Sotto i 690 px menu a pannello**: una barra fissa a sinistra non entra in 390 px. È la lettura più vicina a "il menu resta a sinistra".
- **Template nel passo Stile** invece della striscia sopra l'anteprima: la striscia toglieva 175 px di altezza all'invito.
- **Rimosso il selettore "iPhone / Android"**: non aveva effetto.
