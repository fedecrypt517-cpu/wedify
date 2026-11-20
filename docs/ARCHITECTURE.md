# Architettura applicativa V1

## Moduli

- `src/domain/catalog.mjs`: collezioni, opzioni e compatibilità. Gli ID sono stabili perché i progetti li persistono.
- `src/domain/invitations.mjs`: diritti di pubblicazione, calcolo scadenze, token personali, sanitizzazione RSVP, esportazione CSV.
- `src/server/store.mjs`: archivio locale JSON atomico, esclusivamente demo/test, con snapshot immutabili degli inviti pubblicati.
- `src/server/api.mjs`: API HTTP, routing, CORS same-origin, limiti upload, CSP, accesso owner, RSVP pubblico, file statici, injection dei provider.
- `src/server/providers.mjs`: load fail-closed dei provider esterni in produzione.
- `src/web/index.html`, `app.js`, `style.css`: editor responsive senza build tool.
- `src/web/invite.html`, `invite.js`, `invite.css`: microsito dell'invitato con busta, sigillo, audio e sezioni scrolling.
- `src/web/shared.js`: utilità escape, QR e formattazione time zone condivise.

## Flusso di pubblicazione

`makeInvitation(templateId)` → bozza persistita → editing e validazione → verifica entitlement lato server `canPublish` → snapshot versione pubblicata → link `/i/:slug` → `GET /api/public/:slug`.

Il salvataggio successivo aggiorna **solo** la bozza. La pubblicazione è un'azione esplicita. Le estensioni aggiornano solo la data di scadenza, senza ripubblicare modifiche in bozza.

## Flusso link RSVP

`POST /api/projects/:id/guest-links` restituisce token casuale una sola volta. Nel DB è salvato soltanto SHA-256 del token. `GET /api/public/:slug?guest=<token>` verifica corrispondenza e modalità personale. `POST /api/public/:slug/rsvp` valida capienze, consensi e deadline; deduplica in base al token o identità di gruppo per link generale.

**Produzione:** la deduplica generale per nome/email non è una verifica di identità forte. Proteggere da spam con un rate limiter condiviso e considerare opt-in antispam. I token URL possono trapelare tramite cronologia e screenshot: imporre `Referrer-Policy` rigorosa e non inserirli in analytics.

## Frontend e performance

La busta utilizza oggi CSS transforms, layered elements, gradienti, texture e una transizione sequenziale. L'effetto viene attivato dal tocco sul sigillo; l'audio HTMLMediaElement prova `play()` dentro l'interazione e ripristina un comando esplicito se bloccato. Lo scrolling utilizza `IntersectionObserver`, con fallback a `prefers-reduced-motion`.

Per qualità fotorealistica finale: sostituire la scena critica con mesh Three.js, PBR (normal/roughness), ceralacca modellata, frattura controllata; lasciare in DOM accessibile i moduli e gli altri contenuti. Definire limiti di memoria, LOD, DPR, fallback e misurazioni su telefoni reali.

## Separazione dei dati

Nessun secret nel frontend. Il provider sessioni restituisce account verificato, il store verifica ownership su ogni progetto e l'endpoint pubblico consegna soltanto snapshot pubblicati. In produzione il datastore deve avere transazioni e RLS, non file locali condivisi fra processi.

## Endpoint principali

- `GET /api/status`, `GET /api/catalog`
- `GET /api/me`, `GET|POST /api/projects`
- `GET|PUT|DELETE /api/projects/:id`
- `POST /api/projects/:id/duplicate|publish`
- `GET|POST /api/projects/:id/guest-links`, `DELETE /api/projects/:id/guest-links/:linkId`
- `GET /api/projects/:id/rsvp`, `GET /api/projects/:id/rsvp.csv`
- `GET /api/public/:slug`, `POST /api/public/:slug/rsvp`
- `POST /api/uploads?kind=image|audio`
- demo only: `POST /api/demo/entitlement`, `POST /api/projects/:id/activate-demo|white-label|extend`

Non confondere gli endpoint `demo` con un checkout: in produzione sono disabilitati.
