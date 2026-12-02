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

## Catalogo del sito e area amministratore (2/12/2026)

- **Catalogo effettivo** (`src/domain/site-catalog.mjs`, `effectiveCatalog`): unisce i template di codice (`TEMPLATES`), i template salvati dall'admin e le versioni modificate dei template di codice (tabella `site_templates`, stesso id = sostituzione). Applica poi le impostazioni (`site_settings`: `bestseller`, `homeVideo`, `hidden`, `featured`, `order`). `GET /api/catalog` restituisce il catalogo effettivo e `homeVideo`, con una cache di 30 s per istanza.
- **Guasti e template mancanti:** se il database non risponde, il sito usa i valori di codice senza memorizzarli e l'area admin risponde 503. Un template eliminato o sconosciuto apre quello di default.
- **Progetti:** copiano il documento al momento della creazione e non cambiano mai se il template viene modificato o eliminato. `templateId` resta sempre un id di codice. `adminTemplateId` compare solo nei progetti aperti dall'admin con "Modifica".
- **Amministratore:** `profiles.is_admin`, verificato dal server a ogni `/api/admin/*` leggendo il profilo col JWT dell'utente. Le policy RLS sulle tabelle `site_*` permettono lettura e scrittura solo agli admin; il server legge il catalogo con la service role. Migrazione `20261202000006_site_admin.sql`, rollback in `supabase/rollback/`.
- **API admin:**
  - `GET /api/admin/site`
  - `PUT /api/admin/settings`
  - `POST /api/admin/templates` (dal progetto dell'admin)
  - `PUT|DELETE /api/admin/templates/:id` (DELETE su un template di codice modificato = ripristino dell'originale)
  - `POST /api/admin/templates/:id/edit` (`{duplicate:true}` per una copia libera)
- **Interfaccia:** pagina `/admin` "Gestione sito" (voce di menu solo per gli admin) e riquadro "Template del sito" nel passo Condividi dell'editor.

## Invito proporzionale su ogni schermo (2/12/2026)

Le sezioni dell'invito Atelier (`.atelier main`) sono progettate su una pagina di 430 px e ingrandite tutte insieme con `zoom` (`columnZoom` in `src/web/atelier.js`): a tutta larghezza su telefono e tablet (fino a 820 px), in una colonna di 640 px sul PC; fuori dalla colonna lo sfondo è `design.layout.outer` (bianco di base), modificabile nello studio. Nel CSS delle sezioni non si usano `vw`/`svh` (vietati da `tests/proportional-invite.test.mjs`): le misure sono pixel di progetto (1vw = 4,3 px, 1svh = 9,32 px della pagina 430×932). Così spostamenti (`--dx/--dy` in `cqw`), dimensioni e testi restano identici in proporzione su ogni dispositivo, qualunque sia la modalità usata nell'editor. La scena della busta resta a schermo intero. Nell'editor le misure del trascinamento sono moltiplicate per lo zoom (`zoomOf` in `src/web/invite.js`).

## Countdown, comparsa e studio a sezioni (dicembre 2026)

- Countdown: `design.layout.clock` (`classic` | `tiles`) e `design.layout.clockSep` (`none` | `template` | `line` | `diamond` | `colon` | `heart` | `dot`); «template» usa il rametto del set di decori.
- Comparsa nelle sezioni (non nell'apertura): `design.effects.order` (permutazioni di decori/testi/immagini o `together`, di base `decor-text-image`) diventa i ritardi `--st-decor/--st-text/--st-img`; `design.effects.anim` (`rise` | `fade` | `zoom`); `design.effects.textAnim='typewriter'` scrive i testi lettera per lettera (saltato con riduci movimento).
- Studio su PC (≥1200 px), passo Testi: una scheda per sezione (`sectionCards` in `src/web/app.js`) sincronizzata con l'anteprima: l'anteprima invia `VELORA_SECTION`, lo studio risponde con `VELORA_SCROLL_TO`. Tablet e telefono mantengono il pannello precedente.

## Amministratori senza vincoli di piano

Gli account con `profiles.is_admin` (modificabile solo con la service role) pubblicano senza piano, con tutte le opzioni (Luxury, White Label) e la durata Luxury, e non hanno limite di progetti: nel server (`publish` e `enforceProjectQuota` in `src/server/api.mjs`) e nel database (migrazione `20261202000007_admin_no_quota.sql`). Il link pubblicato è un invito normale.

### Livelli, spostamento libero e comparsa per elemento (02/12/2026)
- Le sezioni non isolano i livelli né tagliano in verticale (`overflow-x:clip`); `main` è l'unico contesto (`isolation:isolate`). Scala: fondi sezione < strappi 1 < secondo piano 2 < contenuti 4 < decori 5 < primo piano 20. Un elemento spostato in un'altra sezione resta visibile sopra di essa.
- `dy` delle caselle fino a ±400cqw (≈ due sezioni), anche col trascinamento.
- Comparsa: ogni elemento delle sezioni (testi, decori aggiunti e del template, angoli, bordi, divisori, paesaggi, luoghi) compare quando entra nello schermo; ritardo `--ad` = turno del gruppo scelto, poi dall'alto in basso. La macchina da scrivere parte per elemento.
