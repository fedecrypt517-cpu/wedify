# Istruzioni per Claude Code — Wedify

Obiettivo: completare e pubblicare il SaaS di inviti matrimoniali, preservando **le scelte approvate**. Non riscrivere arbitrariamente template, palette, testi, stile o flusso; non sostituire fotorealismo con cartoon. Verifica prima di dichiarare funzionalità pronte.

## Studio: riflette le scelte reali del motore Atelier (decisione del 26/11/2026)

Lo studio mostra solo ciò che esiste davvero nell'invito: niente scelte senza effetto, miniature composte dai file veri (`src/web/atelier-thumb.js`), invito reale al centro, livello deciso dall'elemento più alto (`src/web/atelier-tiers.js`). La parità con il mockup del 2026-11 è superata: i vincoli ora sono le nuove grafiche, i template e le animazioni (spec `docs/superpowers/specs/2026-11-26-studio-atelier-design.md`). Mantieni lo stile visivo dello studio (colori, tipografia, bordi) quando aggiungi controlli. La busta PBR parametrica è ancora da implementare.

## Decisioni già approvate (non richiedere nuovamente)

- Invito web via link; NON esportazione video obbligatoria.
- Tocco sul sigillo => rottura, luce, apertura della busta ed **unica musica** in loop per tutto l'invito. Inizialmente silenzioso.
- Template a tema (decisione del 09/12/2026, spec `docs/superpowers/specs/2026-12-09-nuovi-stili-aperture-design.md`): l'apertura può essere a tema invece della busta (portone, tenda, polaroid…), animata a strati nel browser (niente video). Il gesto resta un tocco; dove c'è, il sigillo si spezza come nella busta. I template esistenti restano con busta e sigillo.
- Scroll: invito, countdown, location e immagini, mappa, timeline, QR/album Google, RSVP con sigillo, ringraziamenti.
- Editor parametrico per sposi E professionisti; piani premium ampliano le opzioni ma non precludono l'editing.
- Prezzi (10/12/2026): sposi 89 € per matrimonio, senza scadenza; agenzie 199/299/499 € per 10/20/50 matrimoni in 12 mesi, upgrade = differenza + 30 €. Dati degli invitati cancellati 30 giorni dopo il matrimonio.
- Pagamenti sospesi (10/12/2026): registrazione solo con codice di accesso di 6 caratteri generato dall'amministratore in Gestione sito › Accessi (blocca/sblocca/revoca).
- White Label **optional**: per singolo matrimonio oppure abbonamento per account pro.
- Link condivisi manualmente: **niente invii automatici WhatsApp o email**.
- RSVP sia link generale sia link personali, anche contemporanei.
- Motore visivo ibrido con materiali realistici, profondità e performance mobile.
- I 20 template sono preset del motore Atelier (`TEMPLATES` in `src/domain/catalog.mjs`); gli 8 con buste orizzontali portano decori extra già posizionati (come decori aggiunti, quindi spostabili ed eliminabili); gli id vecchi restano come alias. Versioni pubblicate immutabili: il renderer vecchio resta solo per loro.

## Prima di lavorare

1. `npm run verify` e leggere tutti i risultati.
2. Leggere `README.md`, `docs/INTEGRATIONS.md`, `docs/ARCHITECTURE.md`, `docs/ACCEPTANCE.md` e la specifica in `docs/superpowers/specs/`.
3. Fare commit piccoli, con test che falliscono prima di ogni implementazione.
4. Non inserire segreti nel repository o nel browser. Non attivare acquisti simulati in produzione.
5. Distingui funzioni implementate/testate da mock/servizi ancora da configurare, senza dichiarazioni false.

## Priorità di completamento

P0 sicurezza: autenticazione reale con ruoli, DB multi-tenant e policy RLS, idempotenza webhook, rate limit distribuito, GDPR e backup; bloccare produzione fino a completamento.
P1 commerciale: checkout per evento, abbonamenti pro, addon White Label per evento/account, estensioni scadenze, annullamenti, fatture/portale billing, entitlements verificati nel backend.
P1 media: storage privato, URL pubblici controllati, ottimizzazione/varianti web, upload diretto sicuro, licenze audio.
P1 visivo: portare patta/sigillo a renderer Three.js/PBR dove serve, fallback 2.5D, rendere ceralacca organica e rottura non-cartoon, misurare FPS e Web Vitals su telefoni reali.
P2 prodotto: gestione team/organizzazioni e inviti per professionisti, gestione dominio SSL/DNS, report RSVP e analytics consentiti, localizzazione/accessibilità, test end-to-end e deploy.

## Ambiente e account

Gli account sono collegati all'utente tramite Claude Code, non a questo repository. Usali **solo dopo autorizzazione appropriata**. Configura credenziali come segreti della piattaforma di hosting e nel file `.env` locale escluso da git. Non stampare token nei log. Consulta `docs/INTEGRATIONS.md` per le interfacce.

## Definition of done per funzionalità

- Test RED→GREEN; `npm run verify` verde.
- Smoke test desktop e mobile, controllo `prefers-reduced-motion` e audio Safari.
- Security review su owner access, esposizione token, upload, webhooks e input.
- Documentazione aggiornata, migrazioni e rollback se cambia lo schema.
- Evidenza di ciò che è effettivamente online e di ciò che resta da collegare.

### Correzione sigilli V3, da preservare
- Gli asset fotorealistici sono in `src/web/assets/wax/` e sono condivisi da studio e invito tramite `src/web/wax-assets.js`.
- Vietato sostituirli con semplici cerchi CSS/radial-gradient; mantenere bordi irregolari, rilievo in cera, corona d'alloro e ombre realistiche.
- Il monogramma resta testo HTML accessibile e personalizzabile; cambiare colore deve aggiornare ogni sigillo visibile. Il renderer WebGL resta opt-in (`design.sealRenderMode='webgl'`) perché la mesh dimostrativa non riproduce ancora la qualità del mockup.
- La fotografia originale della busta è conservata; `envelope-blank.webp` è una base pulita per sovrapporre sigilli alternativi. Controllare eventuali artefatti di ritocco a risoluzione piena.
- Preview grafica: `docs/reference/preview-wax-v3.jpg`; non dichiararla uno screenshot dell'app.

## Gate di sicurezza (V4)

Prima di collegare gli account, leggere `docs/SECURITY_AUDIT_2026-11-20.md`. Non considerare chiusi i rischi residui per la sola presenza di 49+ test unitari. In particolare rispettare la quota progetti lato database in modo atomico, la revoca degli accessi, la verifica firma webhook e l'isolamento storage/organizzazioni. Fare test di penetrazione su staging prima del deploy. La demo DEVE restare accessibile solo in locale; non aggirare la protezione bind.
