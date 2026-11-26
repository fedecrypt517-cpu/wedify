# Wedify — studio per inviti di matrimonio

Piattaforma web **mobile-first** per creare inviti matrimoniali animati. Editor parametrico per sposi e professionisti, busta con sigillo interattivo, musica avviata al tocco, scorrimento narrativo, QR album, link generali/personali, RSVP e gestione progetti. Modalità demo offline, senza servizi esterni obbligatori.

> **Stato reale:** il prodotto locale è una base applicativa funzionante, **non una versione SaaS pronta per utenti reali**. Autenticazione, database multiutente, pagamenti, storage pubblico, domini, verifica legale/privacy e test cross-device richiedono l'intervento di Claude Code e gli account collegati. Le animazioni usano un'illusione ibrida CSS/2.5D; non sono ancora rendering PBR/Three.js verificato. Non presentare questa base come 3D fotorealistico finale.

## Editor riallineato al mockup approvato

La nuova interfaccia dell'editor riprende il concept originale a tre anteprime mobile, con collezioni a carosello, scena animata, filmstrip, properties Stile/Contenuto/Interazione/Avanzate e controlli parametrizzati. Le grafiche del concept sono incluse come asset di scena, non come screenshot a tutto schermo. Vedi `docs/DESIGN_PARITY.md` per dettagli, riferimento esatto e limitazioni. Il rendering delle prime due fasi della busta è ancora rappresentato da immagini: il renderer 3D parametrico e lo stile specifico di ciascuna collezione restano milestone da implementare. Per il primo controllo UI aprire un progetto da `Editor inviti`.

## Avvio immediato

Requisito: Node.js 22 o successivo. Zero dipendenze npm esterne.

```bash
npm run verify
npm run dev
```

Apri `http://127.0.0.1:4173`. Le utenze dimostrative **Sposi** e **Professionisti** si selezionano dalla barra superiore. Si possono creare inviti, modificare i componenti, caricare immagini e musica, pubblicare link locali, provare RSVP, CSV e piani simulati. Non esporre questa demo in rete: non usa login reale.

Altri comandi: `npm test`, `npm run check`. Se la porta è occupata, `PORT=4174 npm run dev`.

## Infrastruttura (V5, 21 novembre 2026)

Database, autenticazione e storage sono collegati a Supabase tramite `deploy/providers.production.mjs` (migrazioni in `supabase/migrations/`); i pagamenti Stripe sono predisposti ma non collegati; l'entry per Vercel è `api/index.mjs`. Configurazione e pubblicazione: **`docs/DEPLOY.md`**. Stato dei test: **`docs/TEST_REPORT.md`**. Stato reale: `docs/IMPLEMENTATION_STATUS.md`.

## Consegna a Claude Code (V4, storico)

1. Aprire la cartella del repository, leggere `CLAUDE.md` e `docs/INTEGRATIONS.md`.
2. Eseguire `npm run verify` prima di modificare il codice.
3. Collegare autenticazione, persistenza, storage e pagamenti mediante `src/server/providers.mjs` e un modulo creato in `deploy/providers.production.mjs` (non incluso: dipende dagli account).
4. Sostituire il file store JSON con DB transazionale multi-tenant e migrazioni; mai usare `data/local-dev.json` in produzione.
5. Completare il renderer PBR/hybrid e i test su Safari iOS e Android prima del lancio.
6. Verificare checkout, webhook, permessi, licenze musicali e privacy prima di accettare clienti.

## Funzionalità presenti

- 10 collezioni con palette, copy e materiali distinti; catalogo parametrico con 8 buste, 12 carte, 6 patte, 12 ceralacche, 10 timbri, 20 liner, 20 rilievi, 5 aperture, 8 reveal.
- Editor, anteprima mobile, riordino sezioni, cronologia undo/redo, salvataggio bozza, pubblicazione snapshot.
- Busta con sigillo, effetto luminoso, apertura/estrazione, avvio audio su gesto dell'utente, pausa, loop, volume e fade.
- Countdown nel fuso Europe/Rome, location/galleria, mappe, timeline, album condiviso e QR, RSVP interattivo, ringraziamenti.
- Link generali e token personali non prevedibili, raccolta RSVP, CSV, demo B2C/B2B, paywall a livello server, White Label per evento/account, scadenze e rinnovi simulati.

## Limiti importanti

- Gli effetti attuali simulano la profondità con CSS e texture; il passaggio a geometria 3D/PBR resta una milestone creativa, non una semplice impostazione cloud.
- I prezzi non sono definitivi; la demo non incassa denaro. Tutti i piani sono solo per prova.
- I link della demo sono locali e non funzionano fuori dal computer/ambiente che la esegue.
- Il QR dell'album punta a un link che devono configurare gli sposi. Non esiste caricamento diretto verso Google Foto senza i permessi gestiti dall'album.
- Le risposte RSVP contengono dati personali; informativa GDPR, base giuridica e retention vanno convalidate prima di pubblicare.
- I domini White Label personalizzati non sono attivati dal solo campo nell'editor.

## Documentazione

`CLAUDE.md`: istruzioni operative per Claude Code.
`docs/INTEGRATIONS.md`: contratti tecnici degli adapter e checklist degli account.
`docs/ARCHITECTURE.md`: moduli, API, lifecycle e minacce.
`docs/ACCEPTANCE.md`: criteri di collaudo con evidenze richieste.
`docs/superpowers/`: specifica e piani approvati.

### Sigilli fotorealistici V3
La libreria `src/web/assets/wax/` contiene 12 skin trasparenti di ceralacca con corona d'alloro e bordi irregolari. I sigilli sono visualizzati nell'editor e nell'invito pubblico e mantengono i monogrammi e i colori configurabili. Il timbro ad alloro è l'unico motivo con artwork fotorealistico disponibile in questa correzione; le altre forme/decori necessitano ancora di ulteriori asset. Anteprima illustrativa: `docs/reference/preview-wax-v3.jpg` (non screenshot di browser). Il browser automatizzato nell'ambiente di creazione ha bloccato il loopback con `ERR_BLOCKED_BY_ADMINISTRATOR`: fare QA visuale in ambiente cloud prima di pubblicare.

## Sicurezza e collaudo V4

Il codice include test di regressione per CSV formula injection, dati malformati, quote di progetti, isolamenti per account, URL, CSP, privacy dei link e dimensioni delle richieste. Leggi **`docs/SECURITY_AUDIT_2026-11-20.md`** per evidenze, rischi non risolti e gate prima della pubblicazione. Questo archivio non è una certificazione di sicurezza e non è pronto per la produzione senza i provider reali.
