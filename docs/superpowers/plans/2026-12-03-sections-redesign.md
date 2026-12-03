# Sezioni nello stile Editor/Link — piano

> Esecuzione inline (executing-plans). Spec: `docs/superpowers/specs/2026-12-03-sections-redesign-design.md`.

**Goal:** progetti, collezioni, organizer, piani, impostazioni e gestione sito con menu sinistro, decoro proprio e card come la pagina Link.

## Global Constraints
- Home invariata; niente controlli finti; `npm run verify` verde; commit piccoli, niente push.

## Review Focus
- Utente senza progetti (dashboard e organizer vuoti) non rompe la pagina.
- Organizer con un solo matrimonio: niente selettore.
- Gestione sito per non admin: resta il messaggio "Accesso riservato".
- Telefono (<1000 px): menu a striscia, nessuno scorrimento orizzontale della pagina.
- Ospite (home/landing) senza `content-editor`.

### Task 1: scheletro comune e decori
Files: `src/web/app.js`, `src/web/studio.css`, test `tests/sections-shell.test.mjs`.
- Test: `sectionPage(` esiste e produce `editor-shell link-shell section-shell`, `editor-rail`, `rail-flor flor-${flor}`, `section-main`; `railItem(`; `data-scroll-to` nella whitelist dei click; il CSS ha `.rail-flor.flor-studio::before` … `.flor-admin` con i 6 file; `shell()` mette `content-editor` per le sezioni dello studio solo se non ospite.
- Codice: helper, icone nuove, gestore `data-scroll-to`, CSS.

### Task 2: pagine
Files: `src/web/app.js`, `src/web/organizer.js`, `src/web/studio.css`, stesso test.
- Test: dashboard, templateGallery, plansPage, settingsPage, adminPage chiamano `sectionPage(` col proprio decoro; collezioni senza `filter-strip` e con `data-filter` nel menu; organizer con `data-org-tab` dentro `editor-rail` e senza `org-tabs`.
- Codice: markup delle pagine; organizer riceve `ico`.

### Task 3: verifica
`npm run verify`; Playwright a 1536 e 390 px su tutte le sezioni; commit; deploy; verifica online.
