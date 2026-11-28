# Stato implementazione — aggiornato 21 novembre 2026

## Collegato e verificato
- Database Supabase PostgreSQL (progetto velora-staging): schema, RLS, quota, RSVP, media privati. Verificato con `supabase/tests/rls_checks.sql` (19/19) e con gli advisor.
- Ruoli privato/professionista/collaboratore/admin applicati a livello di database.

## Implementato ma da configurare o provare dal vivo
- Login, registrazione, recupero password e sessioni: testati con provider simulato; prova dal browser contro Supabase in attesa di `SUPABASE_SERVICE_ROLE_KEY` nel .env.
- Stripe: checkout e webhook pronti, non collegati; i pulsanti della pagina Piani non chiamano ancora il checkout.
- Staging Vercel: `api/index.mjs` e `vercel.json` pronti; deploy non ancora autorizzato.
- Collaboratori: tabelle e policy pronte; manca l'interfaccia per invitarli.

## Mancante
- Domini personalizzati White Label (DNS/SSL).
- Rate limit condiviso tra istanze; antivirus/transcodifica degli upload.
- Test su dispositivi reali iOS/Android, Safari, Firefox; penetration test.
- Backup oltre il piano free (nessun PITR).
- Renderer 3D PBR (milestone visiva, invariata).

Dettagli: `docs/TEST_REPORT.md`, `docs/DEPLOY.md`, `docs/SECURITY_AUDIT_2026-11-20.md`.

---

# Stato implementazione alla consegna — 20 novembre 2026

## Implementato nella base di codice e testato
- Catalogo 18 template (8 con buste orizzontali e decori extra) e set parametrici; validazione geometrie, URL e licenze.
- Studio demo B2C/B2B, editor, anteprima, salvataggio, progetti e pubblicazione con snapshot.
- Runtime web inviti con CSS depth/2.5D: busta, sigillo, effetto luminoso, animazioni scroll e sezioni.
- Supporto singola traccia audio loop al tocco del sigillo, volume/start/fade e fallback controlli.
- Countdown, galleria, mappa, timeline, link album + QR, RSVP e ringraziamenti.
- API RSVP, link personali con hash, link generale, CSV, scadenze, estensioni e gating in demo.
- Upload demo validati per firma; adapter storage production, provider factory con fail-closed.
- 35 test automatizzati verdi al controllo più recente, inclusi verifiche della UI e politica frame della preview.

## Presente come UI/contratto ma NON collegato a servizi esterni
- Login e identità reale per privati e organizzazioni: assente.
- Checkout, webhook, fatture, abbonamenti: solo piani dimostrativi, non incassa denaro.
- Database produzione e RLS: da implementare nel modulo provider con servizi cloud.
- Storage cloud e CDN: interfaccia `storageProvider.upload` pronta; servizi da configurare.
- DNS/SSL domini White Label: campi e entitlement presenti, provider non collegato.
- Email transazionali: non implementate (nessun invio automatico degli inviti richiesto).

## Da completare in sviluppo prodotto, NON solo collegare account
- Renderer 3D PBR/WebGL vero per sigillo e patta; oggi simulazione CSS con aspetti 2.5D.
- Asset premium finali fotorealistici isolati, commissionati o con licenze verificate.
- Sistema reale di gestione dei membri di un'agenzia, ruoli e invitati per molteplici account.
- Quote dei piani e sospensione di abbonamenti applicate a tutti gli endpoint.
- Hardening privacy, accessibilità, antivirus immagini, analisi performance e cross-browser.
- E2E screenshot visuali: non eseguiti (browser automation locale bloccata da policy).

**Nota:** non dichiarare il SaaS finito o pronto alla vendita prima di chiudere la checklist in `docs/ACCEPTANCE.md`.

## Aggiornamento UX Studio — 20 novembre 2026

Ricostruita l'interfaccia seguendo la visualizzazione approvata, con estratti reali del mockup per le prime due fasi della preview (asset statici), terza scena HTML dinamica, toolbar, collezioni, proprietà e filmstrip. Aggiunta route same-origin-only per l'iframe di anteprima. Verificati 35 test Node e interazioni via Chromium con API mock (cambio materiale, inspector, musica, overlay anteprima e viewport mobile senza overflow). I test visuali Chromium sono stati condotti su HTML iniettato con risposte API simulate perché la navigazione locale automatizzata è bloccata dall'ambiente. **Da ripetere in un browser reale sul servizio pubblicato.**
