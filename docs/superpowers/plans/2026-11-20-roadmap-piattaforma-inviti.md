# Piattaforma inviti matrimoniali — Piano tecnico generale v1

> **Per chi sviluppa:** leggere la [specifica approvata](../specs/2026-11-20-piattaforma-inviti-design.md) prima di intervenire. Questa roadmap delimita i sottoprogetti; ciascuno avrà un piano eseguibile autonomo con verifiche e test. Il primo è [motore di apertura ibrido](2026-11-20-motore-apertura-ibrido.md).

**Data:** 20 novembre 2026  
**Stato:** proposta di pianificazione, non codice implementato  
**Obiettivo:** vendere inviti web interattivi iperrealistici a sposi (pagamento singolo) e professionisti (abbonamento), mantenendo un catalogo parametrico e una esperienza mobile affidabile.

## 1. Architettura proposta

- **Client e web application:** Next.js App Router + React + TypeScript. Route `studio`, area clienti e link pubblico dello stesso evento. Codice 3D e audio caricato solo dove serve; dati sensibili mai inclusi nel bundle pubblico.
- **Esperienza dell'invitato:** motore di apertura con `three` e React Three Fiber **major v9, WebGL** (major/versioni da verificare prima dell'installazione), Motion per i reveal e HTML semantico per contenuto, form e navigazione; rendering statico in fallback per WebGL assente.
- **Modello compositivo:** documento JSON tipizzato (`InvitationDocument`) contenente versione del template, configurazione busta, materiale, sigillo, traccia audio, sezioni e temi. Manifest di asset con ID stabili, licenze, formati mobile, limiti e compatibilità. Non accoppiare il layout ai dieci template con codice duplicato.
- **Backend successivo:** PostgreSQL; query tipizzate e migrazioni; autenticazione con organizzazioni/eventi e ruoli; object storage compatibile S3 + CDN per texture, immagini e musica; URL firmati dove appropriato.
- **Pagamenti successivi:** provider certificato, ad es. Stripe Checkout e webhooks verificati. Il backend controlla entitlement e pubblicazione; mai fidarsi di flag `premium` nel client.
- **Deployment:** hosting SSR/serverless compatibile con Next.js, CDN per media, staging, backup e telemetria rispettosa della privacy; scelta del fornitore da fare con test di latenza e preventivo.

I due prototipi precedenti recuperati, `invito_matrimonio_3d.html` e `invito_matrimonio_interattivo.html`, sono pagine HTML/CSS con animazioni, **non** un motore 3D WebGL e non includono la musica definita ora. Vanno mantenuti come riferimenti visivi e funzionali, senza presentarli come implementazione già pronta.

La tecnologia è una **proposta implementativa** e non una decisione commerciale già approvata. Non forzare upgrade automatici di major di rendering: documentare la matrice di compatibilità. La documentazione aggiornata di React Three Fiber distingue il percorso WebGL dal nuovo rendering WebGPU; fissare un percorso compatibile con i telefoni target finché non viene validato un upgrade.

## 2. Sottoprogetti indipendenti e ordine

| N. | Sottoprogetto | Output verificabile | Dipendenze | Stato |
|---|---|---|---|---|
| 1 | Motore visivo ibrido | Demo mobile: sigillo → rottura → luce → patta → biglietto; avvio musica, replay, fallback; 2 configurazioni | Nessuna API esterna | **Piano dettagliato pronto** |
| 2 | Modello parametrico e libreria asset | Schema versionato, manifest, compatibilità, import di texture/decori isolati, preview fedele | 1 | Da dettagliare dopo validazione qualità |
| 3 | Esperienza scroll completa | Countdown timezone-aware, location/gallery, mappa/link, timeline, Google Foto QR/link, RSVP mock, ringraziamenti | 1–2 | Da dettagliare |
| 4 | Editor self-service e professionale | Template picker, livelli guidati/pro, undo, autosave, preview, progetto pubblicabile | 2–3 | Da dettagliare |
| 5 | Identità/guest data/RSVP | Generale e personalizzato, token robusti, gruppi familiari, consensi, export, isolamento tenant | 3–4 | Da dettagliare |
| 6 | Pubblicazione e commerciale | URL evento, piani privati one-off, abbonamenti B2B, add-on White Label per evento o account, scadenze/estensioni | 4–5 | Da dettagliare |
| 7 | Catalogo di lancio e QA | 10 template personalizzabili, porting stili storici, test mobile/performance/accessibilità/sicurezza, back office | 1–6 | Da dettagliare |

I sottoprogetti possono avere rilasci di prova separati. **Non costruire l'intera piattaforma prima della verifica fotorealistica del modulo 1**. La qualità del sigillo e della patta è un gate di prodotto, non un dettaglio decorativo.

## 3. Vincoli e scelte già approvate

- Invito finale = **pagina web interattiva**, non video esportato.
- Primo contatto = **busta chiusa** con sigillo personalizzato; il tocco rompe il sigillo, attiva luce e musica, apre la busta; scroll successivo con le sezioni definite nella specifica.
- Una sola traccia per invito, con riproduzione continua, loop, controllo audio. Niente autoplay alla visita: avvio nel gesto del tocco, gestione di blocco browser.
- Editor parametrico anche per sposi; catalogo e opzioni differenziati per piano, anteprima possibile prima di acquistare.
- Privati = pagamento singolo con durata inclusa ed estensioni; professionisti = abbonamento; White Label opzionale sia per evento sia per account.
- Link generale e personali coesistono; invio manuale, **nessuna** API di invio automatica.
- Album foto = link/QR verso album esterno Google; la piattaforma non promette il caricamento dei file nell'album senza le autorizzazioni del fornitore.
- Preservare gli stili preesistenti e gli asset realistici; dieci template finiti ma componibili.

## 4. Dati e interfacce da stabilizzare tra moduli

`InvitationDocument` (v1, interfaccia da formalizzare nel modulo 2):

- `id`, `schemaVersion`, `templateId`, `templateVersion`, `theme`, `envelope`, `waxSeal`, `music`, `sections[]`, `weddingDateTime`, `timezone`, `assets[]`.
- `sections[]`: `hero`, `countdown`, `location`, `map`, `schedule`, `photoAlbum`, `rsvp`, `thankYou`; ordine personalizzabile dall'editor entro vincoli di accessibilità.
- Salvataggio progetto ed **istantanea immutabile pubblicata**: aggiornare un template di catalogo non cambia inviti già live.
- `Event`: associato a proprietario/organizzazione, data matrimonio e scadenza; `InvitationToken` come identificatore opaco non indovinabile; `RSVPResponse` con evento e policy ospiti.
- `Entitlement`: diritto per **singolo evento** o **organizzazione**, tipo licenza, limiti e periodo valido; controllato esclusivamente lato server.

## 5. Rischi tecnici e mitigazioni

1. **Fotorrealismo della ceralacca:** dipende molto da asset e art direction, non soltanto dal codice. Creare almeno una texture PBR e un modello di sigillo approvati; rendere la rottura tramite mesh pre-fratturate e particelle controllate, senza fisica pesante sul telefono.
2. **Dispositivi con rendering assente/limitato:** poster e percorso HTML/CSS coerente, testo e RSVP sempre accessibili; riduzione movimento gestita.
3. **Audio su iOS/Android:** chiamata diretta a `audio.play()` nello stesso handler del tocco, senza `await` preliminari; gestire promise respinta e pulsante «Attiva musica»; test Safari reale.
4. **Tempi di caricamento:** preload minimo per la busta; lazy-load sezioni, PBR compresse, immagini responsive; metriche in staging su 4G.
5. **Privacy RSVP:** link tokenizzati, autorizzazioni evento, rate limiting e retention; link generale non deve mostrare i dati degli altri ospiti.
6. **Licenze e diritti:** font, foto, ornamenti e musica con metadata di utilizzo; upload utenti con dichiarazione di licenza, processi di rimozione.
7. **White Label:** DNS e certificati per domini verificati; attenzione al passaggio dei link e agli asset cross-origin.
8. **Pagamenti e scadenze:** idempotenza dei webhook, stati di acquisto/rinnovo, nessuna cancellazione automatica immediata dei progetti in scadenza.

## 6. Criteri di avanzamento / gate

- **Gate A — qualità sensoriale:** l'apertura è convincente rispetto ai mockup, senza ombre cartoon; tocco e audio sincronizzati; prova su almeno Safari iPhone e Chrome Android; allestire un confronto visivo prima/dopo.
- **Gate B — parametrizzazione:** cambiare forma, materiale, sigillo e decoro non rompe apertura né proporzioni; combinazioni impossibili bloccate in modo esplicito.
- **Gate C — flusso invitato:** percorrenza completa con tastiera, lettore schermo, reduced motion e WebGL off; countdown in fuso corretto; RSVP demo.
- **Gate D — servizio:** due ruoli B2C/B2B, permessi, editor, live snapshot, pagamento e pubblicazione verificati end-to-end e in ambiente di test.
- **Gate E — lancio:** dieci template visivamente distinti e personalizzabili, policy privacy/licenze, incident response e backup verificati.

## 7. Decisioni che possono attendere il listino

Prezzi, durata esatta per piano, limite eventi dell'abbonamento, quantità di collaboratori, costo dei due White Label, tariffe per custom domain, retention dei RSVP. Vanno **parametrizzati** e approvati prima della vendita, ma non bloccano il primo motore visivo.

## 8. Riferimenti tecnici da verificare nell'implementazione

- React Three Fiber WebGL Canvas/fallback: https://r3f.docs.pmnd.rs/api/canvas
- React Three Fiber API e compatibilità major: https://r3f.docs.pmnd.rs/next/migration/v10
- Audio `play()` e blocchi browser: https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play
- Motion scroll animations: https://motion.dev/docs/react-use-scroll

---

**Passo eseguibile successivo:** [Piano dettagliato modulo 1 — Motore di apertura ibrido](2026-11-20-motore-apertura-ibrido.md). Non è stata ancora scritta né eseguita implementazione.
