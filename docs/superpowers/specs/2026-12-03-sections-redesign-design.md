# Sezioni dello studio nello stile di Editor e Link — design

Data: 3 dicembre 2026. Anteprime approvate dall'utente: `docs/superpowers/spikes/sections-mockup/` (1-progetti … 6-admin). La home non si tocca.

## Perché
Dopo Editor e Link, l'utente vuole che tutte le sezioni dello studio abbiano lo stesso aspetto: menu sinistro con decoro, titolo grande in Cormorant, card crema.

## Obiettivi
- I miei progetti, Collezioni, Organizer, Piani e licenze, Impostazioni, Gestione sito usano lo scheletro della pagina Link: menu sinistro da 208 px + area principale.
- Ogni sezione ha un decoro diverso in fondo al menu (richiesta dell'utente: "non sempre lo stesso, qualche foglia"):
  progetti → foglie di limone (`lemons/leaf-b`), collezioni → foglie d'oro (`goldleaf/corner-br`), organizer → ortensia (`hydrangea/corner-br`), piani → stella alpina (`edelweiss/corner-br`), impostazioni → erba (`grass/corner-br`), gestione sito → foglia (`hydrangea/leaf-b`). Editor e Link restano con la salvia.
- Le voci del menu fanno cose vere:
  - Progetti: Riepilogo (in cima), un'voce per invito (apre l'editor), Nuovo invito (Collezioni). Aspetto identico al mockup dell’utente del 03/12/2026: fiori, nastro, decoro del menu e rametti oro ritagliati dal mockup (`assets/atelier/studio/`); sotto ogni busta restano stato, nome, collezione, Apri editor e menu ⋯. Sotto 1450 px il nastro si nasconde.
  - Collezioni: i filtri di oggi con il numero di template. Aspetto: mockup dell’utente del 03/12/2026 (v2) — nastro con rosa in alto a destra e foglie a sinistra ritagliati dal mockup (`assets/atelier/collezioni/`), pillole, card e testi come il mockup; navbar e buste restano quelle originali.
  - Organizer: identico al mockup v2 dell’utente (03/12/2026) — niente menu sinistro; schede come linguette sottolineate; busta, fiori, nastri e rametti ritagliati dal mockup (`assets/atelier/organizer/`), con sopra il sigillo oro del catalogo (corona d’alloro, senza iniziali) al posto della spiga. Liste come nel mockup: 4 promemoria e 3 scadenze; "Pagamenti imminenti" compare solo se ce ne sono.
  - Piani, Impostazioni, Gestione sito: portano alle parti della pagina (scorrimento).
- Sotto i 1000 px il menu diventa la striscia scorrevole già usata da Link.

## Non obiettivi
- Home, invito, motore, dati: invariati. Nessuna funzione nuova o tolta.

## Approccio
Scelto: riuso delle classi della pagina Link (`editor-shell link-shell`, `editor-rail`, `rail-item`, `rail-flor`) tramite un helper `sectionPage(rail,main,flor)`; il CSS esistente delle card viene ritoccato dentro `.section-main`. Scartati: layout nuovo separato (doppio CSS da mantenere) e riscrittura delle pagine da zero (rischio di perdere azioni).

## Vincoli
TDD, `npm run verify` verde, nessun controllo finto, decoro che non copre testi, `prefers-reduced-motion`, deploy solo con lo script e verifica online.

## Scelte mie
- Il doppione "Sfoglia collezioni" dell'anteprima non entra: fa la stessa cosa di "Nuovo invito".
- Icone nuove aggiunte a `SVG_ICONS` (casa, griglia, foglia, tavolo, euro, negozio, spunta, stampa, cuore, stella, etichetta, spina, lucchetto, scatola, globo, x); l'organizer le riceve da `mountOrganizer`.
- Link (03/12/2026): aspetto come il mockup dell’utente, navbar invariata; fiori, nastri e rametto del divisore ritagliati dal mockup (`assets/atelier/link/`), solo sulla pagina Link (classe `link-page`, l’editor non cambia). Funzioni invariate.
- Piani e licenze (03/12/2026): come il mockup dell’utente — niente menu sinistro, fiori e nastro ritagliati dal mockup (`assets/atelier/piani/`), card con bordo oro (piano attivo verde oliva), banner White Label verde; navbar invariata. Vale sia per privati (3 piani + scelta del matrimonio) sia per professionisti.
- Impostazioni e Gestione sito (03/12/2026): come i mockup dell’utente — menu sinistro con fiori ritagliati dal mockup al posto dei decori del catalogo, fiori e nastri in alto (e ulivo in basso a destra per Impostazioni) ritagliati in `assets/atelier/impostazioni/` e `assets/atelier/gestione/`; card a 4 colonne con bordo oro, pulsanti attivi verde oliva; navbar invariata. Un template nascosto non è più sbiadito (come nel mockup): resta il pulsante «Nascosto».
- Normalizzazione sulla home (04/12/2026): sfondo avorio caldo #f7eee4 in tutte le sezioni (editor compreso), titoli, occhielli, sottotitoli e tasti con caratteri e colori della home (oliva #45401a, hover #565124, secondario come «Accedi»), card e ombre uniformi; decori ritagliati riportati verso la home per saturazione, calore, luce e nitidezza con `scripts/atelier/normalize_decor.py`.
