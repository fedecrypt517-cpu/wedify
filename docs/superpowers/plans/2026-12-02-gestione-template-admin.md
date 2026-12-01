# Gestione template dal sito (area amministratore) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dal sito (PC, telefono, tablet), un amministratore crea, modifica, nasconde, ordina e mette in evidenza i template, sceglie il Bestseller e il template di "Guarda il video", con effetto immediato.

**Architecture:**
- **Dominio puro:** un nuovo modulo `src/domain/site-catalog.mjs` calcola il catalogo effettivo (template di codice + template e versioni modificate del database + impostazioni) e valida template e impostazioni.
- **Store:** i due store (demo JSON e Supabase) aggiungono lettura e scrittura di `site_templates` e `site_settings`.
- **API:** il server espone `/api/catalog` effettivo e le API `/api/admin/*`, controllate lato server.
- **Client:** l'app usa il catalogo effettivo e aggiunge la pagina `/admin` e "Salva/Aggiorna template" nell'editor.

**Tech Stack:** Node 22 ESM senza dipendenze, `node --test`, Supabase REST, JS e CSS vanilla.

**Spec:** `docs/superpowers/specs/2026-12-01-gestione-template-admin-design.md`

## Global Constraints

- TDD: ogni comportamento nuovo ha un test che fallisce prima; `npm run verify` verde a fine task.
- Zero dipendenze nuove.
- Il controllo admin si fa sempre sul server: 403 per chi non è admin su ogni `/api/admin/*`.
- Nessuna tabella nuova accessibile ad `anon`, nessuna funzione pubblica nuova; scritture solo con `exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin)`.
- `templateId` dei documenti resta sempre un id di codice; l'id del template admin sta in `adminTemplateId`, solo nei progetti aperti dall'admin per modificare un template.
- Un template non può contenere `/media/…`: rifiuto con il messaggio `I template possono usare solo decori ed elementi del catalogo, non file caricati`.
- Slug dei template: `^[a-z0-9-]{3,40}$`; `name` ≤ 60, `description` ≤ 160; `collection` tra quelle dei template di codice.
- **Impostazioni:**
  - `bestseller` e `homeVideo` devono esistere e non essere nascosti;
  - deve restare almeno 1 template pubblico;
  - default: Bestseller `rosa-avorio`, video `rosa-avorio`, featured = set `FEATURED` attuale.
- Se il database non risponde, il catalogo ripiega sui default di codice; la home non si rompe.
- Progetti esistenti mai toccati da modifiche o eliminazioni dei template.
- Interfaccia uguale su PC, telefono e tablet: tasti ≥ 44 px, niente trascinamento (ordine con frecce su/giù).
- Stile dello studio invariato; non usare i colori vietati da `tests/editor-style.test.mjs`.
- File con CRLF (`catalog.mjs`): preservare le terminazioni di riga.
- Migrazione allo staging e flag admin sull'account dell'utente: solo col suo via esplicito.

## Review Focus

1. **Bestseller o video sul template appena nascosto o eliminato:** la home deve mostrare il default, mai un errore o un video vuoto. Test nel Task 1 (catalogo effettivo) e nel Task 4 (DELETE).
2. **Due admin, o due schede, che salvano l'ordine con liste diverse:** vince l'ultima scrittura; gli id mancanti vanno in coda e gli id sconosciuti si ignorano senza errore. Test nel Task 1.
3. **Visitatore senza account con una bozza nata da un template poi eliminato:** `POST /api/projects` con quel `templateId` deve funzionare, perché il `templateId` è di codice. Test nel Task 4.
4. **Utente normale che chiama a mano `POST /api/projects/:id` con `adminTemplateId` nel documento:** non deve ottenere nulla di admin; "Aggiorna template" resta comunque 403. Test nel Task 4.
5. **Template salvato da un progetto con foto o musica caricate:** rifiuto chiaro, nessun salvataggio parziale. Test nel Task 1 e nel Task 4.

---

### Task 1: Catalogo effettivo e validazioni (dominio puro)

**Files:**
- Create: `src/domain/site-catalog.mjs`
- Test: `tests/site-catalog.test.mjs`

**Interfaces:**
- Consumes: `TEMPLATES`, `validateConfig` da `src/domain/catalog.mjs`; `requiredTier(design)` da `src/web/atelier-tiers.js`.
- Produces:
  - `DEFAULT_SETTINGS = {bestseller:'rosa-avorio', homeVideo:'rosa-avorio', hidden:[], featured:[...FEATURED], order:[]}`. Esportare `FEATURED` da `catalog.mjs`, che oggi è un `Set` locale: diventa `export const FEATURED`, e la riga 143 resta, ma applica i flag di codice come oggi.
  - `effectiveCatalog({code=TEMPLATES, rows=[], settings={}}) -> {templates, all, homeVideo}`:
    - `all`: anche i nascosti, per l'admin;
    - `templates`: i pubblici in ordine;
    - ogni voce: `{id, name, collection, tier, description, origin:'code'|'db', modified:boolean, hidden, featured, bestseller}`;
    - in più: per le voci di codice non modificate i campi di codice attuali (`palette`, `atelier`, `decos`); per le voci del database e per le versioni modificate `design` (il `document.design` salvato) e `tier` calcolato con `requiredTier(design)`.
  - `validateSiteSettings(partial, {ids, hidden}) -> string[]`.
  - `validateAdminTemplate({id, name, description, collection, document}, {codeIds, collections}) -> string[]`.
  - `templateDocument(id, {rows}) -> document|null`: documento clonato da usare per un nuovo progetto. Per una riga database con id non di codice, `templateId` = `document.templateId` della riga, cioè il codice di origine; nessun `adminTemplateId`. Per un id di codice modificato, il documento della riga con `templateId = id`. Altrimenti `null`; il chiamante usa `makeInvitation(id)`.

- [ ] **Step 1: Write the failing tests** (`tests/site-catalog.test.mjs`)
  - `default senza database = catalogo attuale`: `effectiveCatalog({})` restituisce 19 template; Bestseller solo `rosa-avorio`; `homeVideo==='rosa-avorio'`; featured = `FEATURED`.
  - `nascosti esclusi dai pubblici ma presenti in all`: con `hidden:['limoni-toscana']`, `templates` non lo contiene e `all` sì, con `hidden:true`.
  - `ordine: elencati prima, mancanti in coda in ordine di codice, sconosciuti ignorati`: con `order:['salvia-oro','xxx','rosa-avorio']` i primi due id sono `salvia-oro` e `rosa-avorio`; nessuna voce `xxx`; totale 19.
  - `versione modificata sostituisce il codice`: con `rows:[{id:'rosa-avorio', name:'Rosa Nuova', …, document:d}]` la voce ha `origin:'code'`, `modified:true`, `name:'Rosa Nuova'` e `design` = `d.design`.
  - `template nuovo dal database`: `rows:[{id:'mio-tema', …}]` aggiunge la voce con `origin:'db'`, `tier` = `requiredTier(d.design)`.
  - `bestseller o video nascosti o inesistenti tornano ai default`: settings `{bestseller:'nope', homeVideo:'limoni-toscana', hidden:['limoni-toscana']}` danno Bestseller `rosa-avorio` e `homeVideo` `rosa-avorio`.
  - `validateSiteSettings`:
    - rifiuta un id sconosciuto in `bestseller`;
    - rifiuta `homeVideo` presente in `hidden`;
    - rifiuta `hidden` uguale a tutti gli id (messaggio contenente `almeno un template`);
    - accetta `{order:['salvia-oro']}`.
  - `validateAdminTemplate`:
    - rifiuta lo slug `A b` e `name` di 61 caratteri;
    - rifiuta una `collection` non esistente;
    - rifiuta un documento con `venue.images:['/media/<uuid>/<hex>.jpg']` o `music.src` in `/media/…`, con il messaggio esatto dei Global Constraints;
    - accetta `makeInvitation('salvia-oro')` con id `mio-tema`;
    - accetta anche id = id di codice (versione modificata).
  - `templateDocument`:
    - una riga nuova dà `templateId` = codice di origine e nessun `adminTemplateId`;
    - un id di codice modificato dà `templateId` uguale a quell'id;
    - un id sconosciuto dà `null`.

- [ ] **Step 2: Run to verify RED** — `node --test tests/site-catalog.test.mjs` → FAIL (`Cannot find module …site-catalog.mjs`).

- [ ] **Step 3: Implement** `src/domain/site-catalog.mjs` e l'export di `FEATURED` in `catalog.mjs`, preservando CRLF.

- [ ] **Step 4: Verify GREEN** — `node --test tests/site-catalog.test.mjs` → PASS; `npm run verify` → tutto verde.

- [ ] **Step 5: Commit** — `feat: catalogo effettivo dei template (codice + database + impostazioni) e validazioni admin`

### Task 2: Migrazione Supabase

**Files:**
- Create: `supabase/migrations/20261202000006_site_admin.sql`
- Create: `supabase/rollback/20261202000006_site_admin.down.sql` (crea la cartella se manca)
- Modify: `tests/sql-contract.test.mjs`

**Interfaces:**
- Produces:
  - `public.site_templates(id text primary key check (id ~ '^[a-z0-9-]{3,40}$'), name text not null check (char_length(name) between 1 and 60), description text not null default '' check (char_length(description) <= 160), collection text not null, document jsonb not null, created_by uuid references auth.users, updated_by uuid references auth.users, created_at timestamptz default now(), updated_at timestamptz default now())`;
  - `public.site_settings(key text primary key check (key in ('bestseller','homeVideo','hidden','featured','order')), value jsonb not null, updated_by uuid, updated_at timestamptz default now())`.

- [ ] **Step 1: Failing test** in `tests/sql-contract.test.mjs`: `site tables: RLS, no anon, writes only for admins`.
  - entrambe le tabelle hanno `enable row level security`;
  - nessun `grant … to anon` su di esse;
  - esistono `grant select, insert, update, delete on public.site_templates to authenticated` e lo stesso per `site_settings`;
  - ogni policy di scrittura delle due tabelle contiene `exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin)`;
  - il file di rollback contiene `drop table if exists public.site_templates` e `drop table if exists public.site_settings`.
- [ ] **Step 2: RED** — `node --test tests/sql-contract.test.mjs` → FAIL sul nuovo test.
- [ ] **Step 3: Write migration and rollback.** Policy:
  - select per `authenticated` limitata agli admin, con la stessa condizione `exists`;
  - insert, update e delete per admin;
  - il server legge il catalogo con la service role.
- [ ] **Step 4: GREEN** — `npm run verify` → verde. Il test esistente "every public table has RLS" deve continuare a passare.
- [ ] **Step 5: Commit** — `feat: tabelle site_templates e site_settings con RLS solo admin`

### Task 3: Store (demo e produzione)

**Files:**
- Modify: `src/server/store.mjs`, `deploy/providers.production.mjs`
- Test: `tests/site-store.test.mjs`

**Interfaces:**
- Produces (stessi nomi nei due store):
  - store non scoped: `siteData() -> Promise<{rows, settings}>`. In produzione: `db.rest(..., {service:true})`; se `fail 503` o errore di rete, `{rows:[], settings:{}}`.
  - store scoped `S(actor)`:
    - `isAdmin() -> Promise<boolean>`. In produzione legge `profiles?select=is_admin&id=eq.<uid>` col JWT; in demo è `true` solo per `studio-demo`.
    - `saveSiteTemplate(row)` (upsert per id, imposta `updated_by`/`created_by`);
    - `deleteSiteTemplate(id)`;
    - `saveSiteSettings(partial)` (upsert per chiave).
  - Demo: dati in `db.site = {templates:[], settings:{}}` dello stesso file JSON; `initial()` include `site`; un file esistente senza `site` va inizializzato.

- [ ] **Step 1: Failing tests** (store demo con `createStore` su file temporaneo):
  - `isAdmin`: `studio-demo` → true, `couple-demo` → false;
  - `saveSiteTemplate`, poi `siteData()` → la riga c'è; una seconda save con lo stesso id aggiorna invece di duplicare;
  - `deleteSiteTemplate` → sparisce;
  - `saveSiteSettings({bestseller:'salvia-oro'})` e poi `{order:[…]}` → `settings` contiene entrambe;
  - un file JSON senza `site` si apre e `siteData()` restituisce vuoti.
- [ ] **Step 2: RED** — `node --test tests/site-store.test.mjs` → FAIL.
- [ ] **Step 3: Implement** in entrambi gli store. In produzione usare `rest()` scoped per le scritture e `isAdmin`, `db.rest(..., {service:true})` per `siteData`.
- [ ] **Step 4: GREEN** — `npm run verify`.
- [ ] **Step 5: Commit** — `feat: store per template e impostazioni del sito`

### Task 4: API server

**Files:**
- Modify: `src/server/api.mjs`
- Test: `tests/site-admin-api.test.mjs` (server demo su porta 0, header `x-demo-actor`)

**Interfaces:**
- Consumes: Task 1 (`effectiveCatalog`, `validateSiteSettings`, `validateAdminTemplate`, `templateDocument`), Task 3 (metodi store).
- Produces:
  - **`GET /api/catalog`** → `{catalog, templates, homeVideo}`, con `templates` = pubblici effettivi. Cache in memoria di 30 s, svuotata a ogni scrittura admin.
  - **`GET /api/me`** → aggiunge `isAdmin`.
  - **`GET /api/admin/site`** → `{templates: all, settings}`.
  - **`PUT /api/admin/settings`** body parziale → 200 con le impostazioni salvate, 400 con errori di validazione.
  - **`POST /api/admin/templates`** `{id?, name, description, collection, projectId}` → 201. Se `id` manca, lo slug si ricava da `name`, con suffisso `-2`, `-3` se esiste già. Il documento si legge con `S(a).getProject(projectId)`, mai dal body. Prima di salvare si rimuove `adminTemplateId`.
  - **`PUT /api/admin/templates/:id`** `{name?, description?, collection?, projectId?}` → 200.
  - **`DELETE /api/admin/templates/:id`** → 200. Per un template database, se era `bestseller` o `homeVideo` quelle chiavi vengono rimosse.
  - **`POST /api/admin/templates/:id/edit`** → 201 `{projectId}`: crea un progetto dell'admin con `templateDocument(id) ?? makeInvitation(id)` e `adminTemplateId = id`.
  - **`/api/demo-document`** e **`POST /api/projects`** usano `templateDocument(id, {rows}) ?? makeInvitation(id)`. Per id sconosciuti restano gli errori attuali; `templateById` di codice resta per la validazione.

- [ ] **Step 1: Failing tests**:
  - ogni `/api/admin/*` con `couple-demo` → 403 (GET site, PUT settings, POST templates, PUT, DELETE, POST edit);
  - `studio-demo`, `PUT /api/admin/settings {hidden:['limoni-toscana'], bestseller:'salvia-oro'}` → `/api/catalog` non contiene `limoni-toscana` e ha un solo `bestseller`, `salvia-oro`;
  - `PUT settings {homeVideo:'limoni-toscana'}` con `limoni-toscana` nascosto → 400;
  - `POST /api/admin/templates` da un progetto di `studio-demo` → 201; il template compare in `/api/catalog` con `origin:'db'`;
  - un progetto con `venue.images` caricate → 400 con il messaggio dei Global Constraints;
  - `POST /api/projects {templateId:'<nuovo>'}` come `couple-demo` → documento con il `design` del template, `templateId` di codice, nessun `adminTemplateId`;
  - modifica template di codice: `POST /api/admin/templates/rosa-avorio/edit` → progetto con `adminTemplateId:'rosa-avorio'`; `PUT /api/admin/templates/rosa-avorio {projectId}` → catalogo con `modified:true`; `DELETE /api/admin/templates/rosa-avorio` → `modified:false`, il template c'è ancora;
  - progetti esistenti invariati: crea un progetto dal template nuovo, elimina il template e verifica che `GET /api/projects/:id` restituisca lo stesso documento;
  - bozza ospite da template eliminato: `POST /api/projects {templateId:<id di codice d'origine>}` → 201;
  - `DELETE` del template che era Bestseller → `/api/catalog` ha Bestseller `rosa-avorio`.
- [ ] **Step 2: RED** — `node --test tests/site-admin-api.test.mjs` → FAIL (404 o 403 assenti).
- [ ] **Step 3: Implement** le rotte in `api.mjs`, vicino alle altre `/api/...`: helper `requireAdmin(req)` che lancia `invalid('Riservato agli amministratori',403)`.
- [ ] **Step 4: GREEN** — `npm run verify`.
- [ ] **Step 5: Commit** — `feat: API amministratore per template e impostazioni del sito`

### Task 5: Client — catalogo effettivo ovunque

**Files:**
- Modify: `src/web/app.js` (righe circa 70-71 `templateDecos`/`templatePreview`, 328-329, 366-379 home, 386-395 `/crea` e prova, 146 `templatePicker`, 473 selezione template)
- Test: `tests/site-client.test.mjs` (verifiche sul sorgente, come gli altri test del client)

**Interfaces:**
- Consumes: `GET /api/catalog` → `{catalog, templates, homeVideo}`; voci con `design` per database e versioni modificate.
- Produces:
  - `state.homeVideo`;
  - `templatePreview(t)` → `t.design ? structuredClone(t.design) :` (calcolo attuale);
  - `templateDecos(t, boxes)` → per `t.design` usa `t.design.decorations` e i relativi `textBoxes`, mantenendo i box non `custom-` dell'utente.

- [ ] **Step 1: Failing tests** (regex sul sorgente):
  - il video della home usa `demo-document?template=${encodeURIComponent(state.homeVideo||'rosa-avorio')}` e non più `template=rosa-avorio'` fisso;
  - `templatePreview` contiene `t.design?`;
  - le tre chiamate `api('/api/catalog')` salvano `state.homeVideo=catalog.homeVideo`.
- [ ] **Step 2: RED**.
- [ ] **Step 3: Implement.** L'ordine delle Collezioni arriva già dal server: rimuovere il riordino lato client solo se contraddice l'ordine; `byBest` resta per mettere Bestseller e in evidenza davanti.
- [ ] **Step 4: GREEN** — `npm run verify`.
- [ ] **Step 5: Commit** — `feat: home, collezioni ed editor usano il catalogo effettivo`

### Task 6: Client — pagina "Gestione sito" ed editor

**Files:**
- Modify: `src/web/app.js` (`PATH`, `NAV_ITEMS`, `SIDE_ICONS`, router, passo Condividi), `src/web/style.css` o `src/web/studio.css`; in `src/server/api.mjs` aggiungere `/admin` alla lista delle pagine che servono `index.html`
- Test: `tests/site-admin-ui.test.mjs`

**Interfaces:**
- Consumes: Task 4 (API admin), `state.me.isAdmin`.
- Produces:
  - `PATH.admin = '/admin'`, voce di menu `['admin','Gestione sito']` solo se `state.me?.isAdmin`;
  - pagina `adminPage()`;
  - nel passo Condividi, se `isAdmin`: blocco `data-admin-save`. "Salva come template" usa nome, descrizione e collezione; "Aggiorna template" compare se `doc.adminTemplateId`.

- [ ] **Step 1: Failing tests** (sorgente e server):
  - `GET /admin` → 200 HTML;
  - la voce di menu è condizionata a `isAdmin`;
  - la pagina contiene i selettori `data-admin-setting="bestseller"` e `data-admin-setting="homeVideo"`;
  - ogni card ha `data-admin-toggle="hidden"`, `data-admin-toggle="featured"`, `data-admin-move="up"` e `"down"`; `data-admin-edit`; `data-admin-delete` solo per le voci database; `data-admin-restore` solo per quelle di codice modificate; `data-admin-duplicate`;
  - il CSS dei comandi admin ha `min-height:44px`.
- [ ] **Step 2: RED**.
- [ ] **Step 3: Implement.**
  - **Card:** miniatura con `atelierThumb(templatePreview(t))`, come in Collezioni; ogni azione chiama l'API, poi ricarica `/api/admin/site` e mostra un toast.
  - **Elimina e Ripristina:** chiedono conferma con `confirm`.
  - **Duplica:** apre `POST /api/admin/templates/:id/edit` e nell'editor si salva con "Salva come template" e un nome nuovo.
  - **Apri nell'editor:** `POST …/edit`, poi naviga a `/editor?id=<projectId>`.
  - **Telefono:** card in colonna unica sotto 690 px.
- [ ] **Step 4: GREEN** — `npm run verify`.
- [ ] **Step 5: Commit** — `feat: pagina Gestione sito e Salva/Aggiorna template nell'editor`

### Task 7: Verifica, staging, account admin

- [ ] **Step 1:** demo locale (`studio-demo` = admin), browser di prova su PC (1400×900), telefono (390×844, touch) e tablet (768×1024, touch):
  - creare un template dall'editor;
  - nasconderlo e mostrarlo;
  - spostarlo su e giù;
  - impostarlo come Bestseller e come video, poi verificare home e Collezioni da ospite;
  - modificare `rosa-avorio` e ripristinarlo;
  - eliminare il template creato.

  Atteso: nessun errore JavaScript, nessuna richiesta 4xx/5xx inattesa, comandi toccabili.
- [ ] **Step 2:** con `couple-demo`: nessuna voce "Gestione sito"; `/admin` mostra un messaggio di accesso negato; le API danno 403.
- [ ] **Step 3:** **chiedere il via all'utente** per applicare la migrazione allo staging e impostare `is_admin=true` sul suo account. Poi controllare gli advisor di sicurezza Supabase: niente di nuovo oltre a quanto già noto.
- [ ] **Step 3b:** verificare che sullo staging sia impostata `SUPABASE_SERVICE_ROLE_KEY`, controllando solo il nome della variabile, mai il valore. Senza, il catalogo ripiega sui default e le modifiche admin non si vedono ai visitatori: va segnalato all'utente. Nota: con più istanze serverless una modifica può impiegare fino a 30 s (la cache) per comparire su tutte.
- [ ] **Step 4:** pubblicazione con `node --env-file=.env scripts/deploy-staging.mjs`; verificare che `/api/catalog` su staging risponda con `homeVideo`.
- [ ] **Step 5:** aggiornare `docs/ARCHITECTURE.md` (sezione catalogo e area admin) e fare il commit.
