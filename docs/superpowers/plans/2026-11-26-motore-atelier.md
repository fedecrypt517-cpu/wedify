# Piano: motore Atelier

Riferimento: `docs/superpowers/specs/2026-11-26-motore-atelier-design.md`.

Si lavora a TDD: un test rosso, poi l'implementazione, poi `npm run verify`.

1. **Catalogo**
   - Test: `CATALOG.themes`, `landscapes`, `florals`.
   - Test: `makeInvitation` crea `engine:'atelier'` con tema, arte, layout ed effetti di default.
   - Test: `validateConfig` rifiuta valori fuori lista e accetta i documenti senza `engine` (classic).
2. **Asset**
   - Script in `scripts/atelier/`, che generano `src/web/assets/atelier/**`.
   - Test: i file attesi esistono per ogni tema, paesaggio e set di fiori.
3. **Server**
   - Test: la route `/assets/atelier/...` risponde 200 con `image/webp`.
   - Test: i path non ammessi rispondono 404.
   - Test: il CSP di `/preview` e `/i/:slug` contiene `frame-src https://www.google.com`.
   - Test: `/atelier.js` e `/invite-runtime.js` sono serviti.
4. **renderAtelier (Node)**
   - Test: i nomi passano per l'escape (XSS).
   - Test: le sezioni sono nell'ordine del documento.
   - Test: con layout `none` l'illustrazione non c'è.
   - Test: il paesaggio scelto si riflette nell'URL.
   - Test: la mappa non contiene un iframe finché l'utente non tocca.
   - Test: il sigillo RSVP e il form sono presenti.
   - Test: la musica non parte prima del tocco.
5. **Runtime**
   - `mountAtelier`: apertura della busta, caduta di petali e foglie, elemento che scende, parallasse, comparsa a pennellata, mappa al tocco, pulizia completa.
   - `invite-runtime.js`: RSVP e musica condivisi; `invite.js` delega in base a `engine`.
6. **Editor**
   - Pannello "Stile illustrato": stile, paesaggio, fiori, posizioni ed effetti; apre l'anteprima live.
   - Cambiando stile si applicano palette e cera di default.
   - L'anteprima conserva lo stato "aperto" e la posizione di scroll.
   - Test: i controlli sono presenti in `app.js`.
7. **Verifica**
   - `npm run verify`.
   - Browser mobile: busta, sezioni, cambio di stile live, "riduci movimento".
   - Commit e deploy su staging.
