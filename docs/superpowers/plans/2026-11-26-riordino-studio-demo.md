# Riordino studio e demo senza account — piano

**Spec:** `docs/superpowers/specs/2026-11-26-riordino-studio-demo-design.md`

**Esecuzione:** inline, test prima del codice, revisione finale con un subagente.

## Vincoli globali
- Zero dipendenze.
- Test con `node --test`.
- `npm run verify` deve restare verde.
- I test sul codice dello studio leggono `app.js` come testo, come quelli esistenti (`tests/atelier-editor.test.mjs`).

## Punti da controllare in revisione
1. Bozza ospite con dati manomessi in localStorage: l'import deve passare dalla validazione PUT del server e un errore non deve bloccare lo studio.
2. Accesso con una bozza ospite: il progetto viene creato una volta sola, la bozza tolta solo dopo il PUT riuscito.
3. Ospite che preme Pubblica, Condividi o carica un file: nessuna chiamata API autenticata, solo l'invito a iscriversi.
4. Passi dell'editor su 390 px: niente comandi tagliati.
5. Menu ☰ su telefono: si chiude scegliendo una voce e si usa da tastiera (pulsante con aria-expanded).

## Task 1 — Shell unica con menu in alto su PC
- **Test** `tests/studio-shell.test.mjs`:
  - `app.js` non contiene `studio-sidebar`, `studio-components` né `Libreria elementi`;
  - c'è un solo `function shell(`;
  - la shell ha `class="topnav"` e il pulsante `data-menu-toggle` con `aria-expanded`;
  - `style.css` ha `@media(min-width:1200px)` che nasconde `.sidebar`.
- **Codice**:
  - `shell()` rende per ogni pagina, editor compreso, il layout `.layout` con `.sidebar` (stesse voci di `navItem`) e la `.topbar` con `.topnav`, che usa le stesse voci;
  - classe `body.menu-open` per il pannello sotto i 690 px.
- **CSS** in `style.css`:
  - ≥1200 px: `.sidebar` nascosta e `.topnav` visibile;
  - <1200 px: `.topnav` nascosta;
  - <690 px: `.sidebar` diventa un pannello fisso a sinistra, visibile con `body.menu-open`, e sostituisce la barra in basso.

## Task 2 — Editor a 4 passi
- **Test** `tests/studio-steps.test.mjs`:
  - `app.js` definisce `EDITOR_STEPS` con id `style`, `texts`, `effects`, `share`;
  - non ci sono `data-inspector-mode`, `studioAccordion` né `studio-bottom-status`;
  - restano `data-step` e `data-step-next`;
  - restano tutti i campi elencati in `tests/atelier-editor.test.mjs` più `couple.one`, `venue.name`, `music.src`, `rsvp.enabled`, `branding.whiteLabel`, `albumUrl`, `thankYou`.
- **Codice**:
  - `editorPage()` rende la barra dell'editor: progetto, passi, Annulla/Ripristina, stato del salvataggio, ↻ e Pubblica;
  - poi `.editor-body`, che contiene l'anteprima (dispositivi e iframe) e `.step-panel` con il contenuto del passo e la navigazione;
  - i contenuti riusano `studioStylePane`, `studioEffectsPane` e `editorInspector` (casi esistenti), raggruppati in `<details>`;
  - `data-panel` resta solo come scorciatoia che porta al passo giusto;
  - `stepFor(panel)` dà la corrispondenza.
- **CSS** in `studio.css`:
  - si tolgono le regole di `.studio-sidebar`, `.studio-layout`, `.studio-topbar`, `.studio-components` e `.studio-properties-tabs`;
  - si aggiungono `.editor-bar`, `.editor-steps`, `.editor-body` e `.step-panel`, con il punto di rottura a 1000 px.

## Task 3 — Endpoint `GET /api/demo-document`
- **Test** in `tests/atelier-server.test.mjs` o in un file nuovo:
  - con template valido risponde 200, senza cookie, con `document.templateId` uguale al template;
  - con template sconosciuto risponde 400;
  - non crea progetti: `listProjects` resta invariato.
- **Codice**: in `api.mjs`, accanto a `/api/catalog`.

## Task 4 — Modalità ospite nello studio
- **Test** `tests/studio-guest.test.mjs`:
  - `PATH.demo==='/prova'`;
  - la chiave `wedify_guest_draft` compare in `app.js`;
  - `importGuestDraft` fa POST `/api/projects` e poi PUT, e rimuove la chiave solo dopo;
  - `guestGate(` protegge publish, upload, guestsProject e newTemplate;
  - l'auth page contiene `data-nav="/prova"`.
- **Codice**:
  - `route()`: se la pagina è `demo`, carica il catalogo (pubblico), crea il documento da `/api/demo-document` oppure lo legge da localStorage, imposta `state.guest=true`, `state.current={id:'guest',document,status:'draft'}` e apre `editorPage()`, senza `loadBase`;
  - in modalità ospite `saveCurrent` scrive in localStorage;
  - in `loadBase` riuscito, se esiste la bozza, la importa e apre l'editor;
  - la shell ospite mostra "Accedi" e "Crea account" al posto del menu;
  - un errore di auth su `/prova` non porta al login.

## Task 5 — Filigrana nell'anteprima
- **Test**:
  - `invite.js` legge `e.data.watermark` e aggiunge `.preview-watermark`;
  - `app.js` invia `watermark:state.guest`;
  - `invite.css` (o `atelier.css`) ha `.preview-watermark` con `pointer-events:none`.

## Task 6 — Difetti dei test del 26/11
- **Scheda progetto della panoramica**:
  - nome, stato e "Apri editor" visibili;
  - l'etichetta mostra il nome del template, non la collezione vecchia;
  - test sul markup di `dashboard()`.
- **Fondo della barra laterale**: arriva a tutta altezza (CSS, verificato in Playwright).

## Task 7 — Verifica
- Playwright a 1440, 820 e 390 px su panoramica, collezioni, editor (4 passi), invitati, impostazioni e `/prova`, con un controllo:
  - console senza errori;
  - niente comandi tagliati (controllo `scrollWidth` dei contenitori);
  - nessuna immagine rotta.
- Chiudere browser e server.
