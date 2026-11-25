# Motore invito "Atelier": stili, posizioni ed effetti modificabili in tempo reale

## Perché
Il prototipo approvato dall'utente (`docs/superpowers/spikes/busta-fotorealistica.html` e `busta-bianco-salvia.html`) deve diventare il runtime dell'invito nell'app.

Sposi e agenzie, dall'editor, devono poter cambiare in tempo reale:
- **stile:** palette, carta, decori;
- **illustrazioni:** paesaggio e fiori;
- **posizione delle illustrazioni in ogni sezione;**
- **effetti.**

## Obiettivi
- Nuovo motore `atelier`, con le stesse caratteristiche del prototipo:
  - busta fotorealistica a strati, con sigillo che si spezza e patta in 3D;
  - biglietto che vola e diventa la prima pagina;
  - illustrazioni ad acquerello fuse nella carta, che compaiono "a pennellata";
  - fogli con bordi strappati;
  - petali e foglie che cadono guidati dallo scroll;
  - elemento che scende lungo il programma;
  - RSVP a sigillo che pulsa.
- **Mappa come nei video:**
  - villa dipinta;
  - cartina vera in una cornice di carta, caricata solo al tocco (GDPR);
  - pulsante "Apri in Maps".
- **Due stili iniziali, intercambiabili:**
  - `avorio-bordeaux`: Toscana e limoni;
  - `bianco-salvia`: lago e ortensie.
- **Libertà di combinazione:** paesaggio, fiori, posizioni ed effetti si scelgono indipendentemente dallo stile.
- **Anteprima live:** ogni modifica nell'editor aggiorna subito l'anteprima. Dopo la prima apertura della busta, l'anteprima non torna alla busta a ogni modifica.

## Fuori da questa iterazione
- Nuove forme di busta e busta a schermo intero.
- Nuove sezioni (dress code, storia, regali).
- Generazione automatica di acquerelli dalle foto caricate: per ora le foto degli sposi ricevono il trattamento "stampa su carta" via CSS.

## Vincoli
- Le versioni pubblicate sono immutabili. I documenti senza `design.engine` restano sul motore attuale (`classic`), quindi nessun invito esistente cambia aspetto.
- Gli asset dei sigilli approvati (`src/web/assets/wax/`) sono riusati con `waxSealAsset`: cambiando colore si aggiornano tutti i sigilli.
- Il monogramma resta testo HTML.
- Il layout dello Studio resta quello approvato (`docs/DESIGN_PARITY.md`). Il nuovo pannello si apre dall'inspector e l'anteprima live viene mostrata nel frame già esistente.
- **Font:** il CSP consente solo font locali. Uso una pila di font di sistema (calligrafico ed editoriale); i font OFL self-hosted richiedono di scaricare i file, con autorizzazione.
- **CSP:** si aggiunge `frame-src https://www.google.com` solo per le pagine invito e anteprima, necessario per la cartina.
- Nessuna dipendenza npm nuova. "Riduci movimento" va rispettato.

## Approccio scelto
Modulo separato `src/web/atelier.js` con:
- `renderAtelier(doc, ctx)`: HTML puro, testabile in Node;
- `mountAtelier(...)`: animazioni.

`mountInvitation` sceglie il motore in base a `design.engine`. La logica condivisa (RSVP, musica, conto alla rovescia) passa in `src/web/invite-runtime.js` ed è usata da entrambi i motori.

### Alternative considerate
- **Riscrivere il motore attuale:** romperebbe gli inviti pubblicati.
- **Iframe del prototipo:** non è parametrico né sicuro.

## Modello dati (`design`)
```
engine:  'atelier' | 'classic'
theme:   'avorio-bordeaux' | 'bianco-salvia'        → carta, busta, palette di default
art:     { landscape: 'tuscany'|'lake', florals: 'lemons'|'hydrangea' }
layout:  { hero: 'bottom'|'top'|'none', countdown: 'above'|'below'|'none',
           location: 'oval'|'wide'|'none' }
effects: { falling: 'petals'|'leaves'|'none', traveler: bool, grain: bool,
           torn: bool, paintReveal: bool }
```
- Le tinte delle illustrazioni seguono lo stile: ogni paesaggio è preparato in entrambe le palette.
- I valori sono validati con liste chiuse in `validateConfig`.

## Asset
- `src/web/assets/atelier/<stile>/…`, `…/florals/<set>/…` e `…/common/…` (maschere e bordi), in webp/png.
- Gli script di preparazione stanno in `scripts/atelier/` (Python/Pillow, solo per la produzione degli asset). I sorgenti sono in `assets-sorgente/`, fuori da git.
- Il server serve solo i percorsi `^/assets/atelier/[a-z0-9-]+/(?:[a-z0-9-]+/)?[a-z0-9-]+\.(webp|png)$`.

## Lasciato al builder
Dettagli di timing e easing: si riprendono dal prototipo approvato.
