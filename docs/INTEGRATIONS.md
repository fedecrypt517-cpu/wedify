# Adapter esterni — contratto di integrazione

Il codice non richiede account per la modalità demo. In produzione `NODE_ENV=production`, `DEMO_MODE=false` e `PROVIDER_MODULE=./deploy/providers.production.mjs` sono obbligatori. `src/server/providers.mjs` carica il modulo, che **deve esportare**:

```js
export async function makeProviders(env) {
  return {
    authProvider: { async verifyRequest(req) { /* verifica sessione JWT server side; ritorna {id:string} o lancia 401 */ } },
    storageProvider: { async upload({kind,ext,content,owner}) { /* ritorna {url:'https://...'} */ } },
    storeFactory: async () => { /* ritorna un oggetto con la stessa API di createStore */ },
    paymentProvider: null, // implementare checkout e webhook secondo provider scelto
    domainProvider: null, // verifica DNS/SSL e ownership White Label
  };
}
```

`createServer` riceve questi adapter tramite iniezione. Il file `deploy/providers.production.mjs` va implementato collegando gli account dell'utente; **nessun provider esterno è fittiziamente integrato**. La demo non usa il modulo e funziona senza chiavi.

## Database

Usare preferibilmente Supabase/PostgreSQL con tabelle per `accounts`, `organizations`, `memberships`, `projects`, `published_versions`, `guest_links` (solo hash token), `rsvp_responses`, `entitlements`, `subscriptions`, `orders`, `media_assets`, `domains`, `audit_events`. Ogni richiesta privata deve essere filtrata per owner/org e verificata a livello DB (RLS). `storeFactory` deve fornire i metodi usati in `src/server/api.mjs`; consultare `src/server/store.mjs` come specifica operativa dell'API. Migrazioni, indici, backup e concorrenza transazionale sono necessari. Lo storage JSON è **solo sviluppo locale** e non è sicuro in produzione multiistanza.

## Auth

La verifica del token/sessione avviene **sul server**, non fidarsi dell'header demo. Il provider deve restituire `id` stabile; autorizzare organizzazioni e ruoli lato server. Il client attuale è una demo: adattarlo alla sessione reale, login/logout e cambio organizzazione dopo il collegamento. Usare cookie `HttpOnly`, `Secure`, `SameSite` e protezione CSRF per mutazioni via cookie.

## Storage

`upload({kind,ext,content,owner})` riceve byte già controllati per signature (JPG/PNG/WEBP o MP3/WAV/OGG), limite 8 MiB per immagini e 12 MiB per audio. Salvare in bucket con key casuale, ACL appropriata, antivirus/media processing per contenuti non fidati, varianti responsive, compressione e cleanup. Restituire URL **HTTPS**. I contenuti pubblici vanno serviti con autorizzazione coerente alla pubblicazione. Le immagini delle venue e la traccia musicale possono avere licenze e dati personali: raccogliere garanzie appropriate.

## Pagamenti

Scegliere Stripe o equivalente. Il backend deve creare checkout/portal, verificare firma di ogni webhook e applicare idempotenza via event ID memorizzato in DB. **Mai** lasciare che l'utente attivi una licenza con una richiesta client. Modelli da supportare:

- `private_event`: acquisto una tantum `essential | premium | luxury` legato al singolo `projectId`.
- `organization_subscription`: `studio | agency`, ciclo `month | year`, stato `active | trialing | past_due | canceled` con grace policy esplicita.
- `white_label_event`: add-on singolo progetto.
- `white_label_account`: add-on ricorrente associato all'account pro.
- `extension`: durata `6 | 12` mesi. Conservare audit evento e stato licenza.

Prezzi e product ID non sono fissati nella specifica; definire nel catalogo Stripe prima del lancio. `canPublish()` in `src/domain/invitations.mjs` è il guard di dominio, ma il servizio provider deve rifiutare anche upgrade/billing falsificati. Testare rinnovi, sospensioni, chargeback, annullamenti e webhook ripetuti.

## Domini White Label

Verifica ownership DNS (TXT o challenge), certificato TLS emesso e rinnovato da hosting, mapping canonico del dominio all'organization, rimozione brand solo per licenza verificata. Il campo dominio nell'editor **non** configura DNS automaticamente.

## Servizi opzionali

- Email: non invia inviti; eventuali email transazionali per account, sicurezza e scadenze da configurare con consenso.
- Google Foto: solo link + QR verso album configurato dagli sposi; niente accesso privato alle foto necessario.
- Mappe: URL Google Maps/Maps. Embed con API solo se indispensabile.
- Analytics: evitare tracking invasivo e cookie non necessari, definire retention.

## Checklist per Claude Code

1. Verificare account e dominio autorizzati; non fare publish senza consenso.
2. Preparare `.env` e i segreti nel deployment, senza committarli.
3. Implementare e testare `deploy/providers.production.mjs` e DB.
4. Implementare login web e checkout; testare webhook firmati e isolamento utenti.
5. Integrare storage, test upload e CDN.
6. Verificare moduli RSVP e pubblicazione da due browser e account diversi.
7. Test responsive e performance iPhone Safari/Android Chrome; fallback e accessibilità.
8. Deploy staging, scansione sicurezza, backup/restore, solo poi produzione.
