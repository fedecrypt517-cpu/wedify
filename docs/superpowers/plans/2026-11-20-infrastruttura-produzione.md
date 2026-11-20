# Infrastruttura di produzione VÉLORA — Piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** collegare DB, autenticazione, storage e hosting reali al codice V4 senza toccare il design, lasciando i pagamenti pronti ma non collegati (decisione utente 20/11/2026: "Per ora niente Stripe").

**Architecture:** il server Node resta l'unico punto d'accesso del browser (nessuna chiave Supabase nel frontend). `deploy/providers.production.mjs` implementa `authProvider`, `storeFactory`, `storageProvider` su Supabase via `fetch` (PostgREST, GoTrue, Storage), con il JWT dell'utente su ogni query privata così le policy RLS valgono davvero. Le operazioni pubbliche (invito pubblicato, link ospite, RSVP) passano da funzioni SQL `security definer` con controlli propri. La service role si usa solo per azioni di sistema (firma URL media dopo il controllo di autorizzazione, futuri webhook).

**Tech Stack:** Node ≥22 senza dipendenze npm, Supabase (Postgres 17, Auth, Storage) progetto `velora-staging` (`lfjjbxgoiqzvxjzggimq`, eu-central-1), Vercel (team "Fede's projects") via MCP.

**Spec:** `docs/superpowers/specs/2026-11-20-piattaforma-inviti-design.md`, `docs/INTEGRATIONS.md`, `docs/SECURITY_AUDIT_2026-11-20.md`, richiesta utente del 20/11/2026.

## Global Constraints

- Nessuna modifica a grafica, CSS, asset, layout, animazioni, testi approvati (`src/web/*.css`, `src/web/assets/**`). Le uniche modifiche UI ammesse: schermata login/registrazione e rimozione del selettore demo in produzione, riusando classi CSS esistenti; ogni altra modifica visiva va approvata.
- Zero dipendenze npm; solo API standard di Node 22.
- Nessun segreto nel repo o nel browser; `.env` escluso da git.
- La demo resta solo su localhost; in produzione gli endpoint demo restano disattivi.
- Prezzi non inventati: ID prezzo solo da variabili d'ambiente.
- Nessun invio automatico di inviti (WhatsApp/email/SMS).
- Ogni modifica funzionale: test RED→GREEN, `npm run verify` verde, commit piccolo.

## Review Focus

1. Utente A che chiama `/api/projects/<id di B>` (GET/PUT/DELETE/publish/guest-links/rsvp) → 404, anche a livello DB (RLS), non solo in Node.
2. Chiamata diretta alle funzioni SQL pubbliche con dati non validi (ospiti oltre il massimo, invito scaduto, RSVP chiuso, token revocato) → rifiutata dal DB.
3. Due richieste concorrenti di creazione progetto al limite del piano → una sola passa (vincolo nel DB).
4. Mutazioni con cookie di sessione da un'origine diversa o senza header `Origin` → 403 (CSRF).
5. File media di una bozza richiesto da anonimo → negato; file di un invito pubblicato e non scaduto → servito.

---

### Task 1: Correzioni di base e API store asincrona

**Files:** Modify `src/server/api.mjs`, `package.json`; Test `tests/server.test.mjs`, `tests/store.test.mjs`

- [ ] Il controllo percorso in `serveFile` usa `rootAbs + sep` (oggi `'/'`, fallisce su Windows: 2 test rossi). Verifica: i 2 test oggi rossi passano.
- [ ] Ogni chiamata store in `api.mjs` usa `await` (il JSON store resta sincrono dove lo è; lo store Supabase sarà asincrono). Se lo store espone `as(actor)`, l'API usa `store.as(actor)` per le operazioni private.
- [ ] `npm start` portabile: `node --env-file-if-exists=.env src/server/index.mjs` e `NODE_ENV` letto dal file.
- [ ] Test: `store.as` assente → comportamento invariato (test esistenti verdi). Commit.

### Task 2: Schema database, RLS e funzioni pubbliche

**Files:** Create `supabase/migrations/20261120000001_schema.sql`, `supabase/migrations/20261120000002_public_functions.sql`, `supabase/migrations/20261120000003_storage.sql`; Test `tests/sql-contract.test.mjs`

Tabelle (tutte con RLS attiva):
- `profiles(id uuid pk → auth.users, account_kind 'private'|'pro', is_admin bool default false, created_at)` — creata da trigger su `auth.users`; l'utente legge/aggiorna solo la propria riga e non può cambiare `is_admin`.
- `organizations(id, name, owner_id)`, `memberships(org_id, user_id, role 'owner'|'collaborator')`.
- `projects(id uuid, owner_id, org_id null, slug unique, status, revision int, document jsonb, created_at, updated_at, expires_at, white_label_event bool, extra_months int, private_license jsonb)` — accesso: owner, membri dell'org, admin (solo lettura). `white_label_event`, `extra_months`, `private_license`, `expires_at` scrivibili solo da service role (trigger che blocca la modifica da `authenticated`).
- `published_versions(project_id pk, document jsonb, revision, published_at)` — scrittura solo tramite funzione `publish_project`.
- `guest_links(id, project_id, label, max_guests 1..30, token_hash unique, revoked_at, created_at)`.
- `rsvp_responses(id, project_id, identity, name, email, attending, adults, children, dietary, notes, consent, guest_link_id, updated_at, unique(project_id, identity))`.
- `entitlements(account_id pk, kind, plan, active, white_label, current_period_end)` — solo lettura per il proprietario, scrittura solo service role.
- `orders(id, account_id, project_id, product, provider, provider_ref unique, status, created_at)`, `webhook_events(id text pk, received_at)` per l'idempotenza.
- `audit_events(id, actor_id, action, target, at)`.

Funzioni:
- Trigger `enforce_project_quota` su insert `projects`: `pg_advisory_xact_lock(hashtext(owner_id))`, conta e confronta con il limite del piano (privato 1, studio 25, agency 150, come `planLimits`); errore `P0001 quota`.
- `publish_project(p_id, p_expires_at)` security invoker: copia la bozza in `published_versions`, aggiorna stato. `expires_at` calcolato in Node con `expiryDate`.
- `public_invitation(p_slug)` security definer, `anon`: snapshot se pubblicato e non scaduto.
- `public_guest(p_slug, p_token_hash)` security definer: link non revocato del progetto.
- `submit_rsvp(p_slug, p_token_hash, p_payload jsonb)` security definer: ricontrolla in SQL invito attivo, RSVP abilitato, deadline, modalità generale/personale, consenso, lunghezze, `adults+children ≤ max`, upsert per identità.
- Storage: bucket privato `media` (limite 12 MiB, MIME jpeg/png/webp/mpeg/wav/ogg), policy: insert/select/delete solo `owner/<auth.uid()>/...`; `media_is_public(path)` security definer: true se il path compare in uno snapshot pubblicato non scaduto.

- [ ] Test `sql-contract`: legge le migrazioni e verifica che ogni `create table public.` abbia `enable row level security` e che non esistano `grant ... to anon` su tabelle. Applicare con MCP `apply_migration`, poi `get_advisors(security)` senza errori.
- [ ] Verifica DB reale (MCP `execute_sql` impersonando `authenticated` con `set local request.jwt.claims`): utente B non vede i progetti di A; quota concorrente; `submit_rsvp` con 31 ospiti rifiutato. Commit.

### Task 3: Client Supabase e provider di produzione

**Files:** Create `deploy/supabase.mjs`, `deploy/providers.production.mjs`; Test `tests/supabase-provider.test.mjs` (con `fetch` finto)

**Interfaces:**
- `makeProviders(env)` → `{authProvider, storeFactory, storageProvider, paymentProvider:null, domainProvider:null}`; richiede `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_ORIGIN` o lancia errore.
- `authProvider.verifyRequest(req)` → `{id, token}` dal cookie `velora_at` (verifica `GET /auth/v1/user`), altrimenti 401.
- `storeFactory()` → oggetto con la stessa API di `createStore` più `as({id, token})`; ogni metodo privato usa `Authorization: Bearer <token utente>`.
- `storageProvider.upload({kind, ext, content, owner, token})` → `{url:'/media/<owner>/<random>.<ext>'}` (URL interno; l'API lo accetta in produzione oltre a `https://`).

- [ ] Test con fetch finto: header Bearer dell'utente su query private, mai la service role; errore PostgREST di quota → status 402; 0 righe → 404. Commit.

### Task 4: Endpoint di autenticazione e sessione

**Files:** Modify `src/server/api.mjs` (route `/api/auth/*`), Create `src/server/auth-routes.mjs`; Test `tests/auth.test.mjs`

- `POST /api/auth/signup {email,password,accountKind}`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/recover {email}`, `POST /api/auth/refresh` (cookie `velora_rt`), `POST /api/auth/password {password}` (dopo link di recupero).
- Cookie `velora_at` / `velora_rt`: `HttpOnly; Secure; SameSite=Lax; Path=/`; `Secure` omesso solo in test locale.
- CSRF: in produzione le mutazioni con cookie richiedono header `Origin` uguale ad `APP_ORIGIN`.
- Rate limit login/recover/signup: 10/15 min per IP+email (in memoria; `shortcut:` documentato, Redis/Upstash quando ci saranno più istanze).
- [ ] Test: login riuscito imposta cookie HttpOnly; mutazione senza Origin → 403; 11° tentativo → 429; logout cancella i cookie. Commit.

### Task 5: Frontend — login e sessione reale

**Files:** Modify `src/web/app.js`, `src/web/index.html`; Test `tests/studio-design.test.mjs`

- [ ] In produzione (`/api/status` → `demo:false`) `api()` non invia `x-demo-actor`, usa `credentials:'same-origin'`; su 401 tenta `/api/auth/refresh` una volta, poi mostra la schermata di accesso.
- [ ] Schermata accesso/registrazione/recupero password costruita con le classi CSS già presenti (nessun nuovo stile); selettore demo Sposi/Professionisti nascosto in produzione; pulsanti "simula acquisto" nascosti in produzione e sostituiti da avviso "pagamenti non ancora attivi".
- [ ] Test: in modalità produzione l'HTML generato non contiene il selettore demo. Commit. **Chiedere approvazione utente per l'aspetto della schermata di accesso prima del deploy.**

### Task 6: Media privati

**Files:** Modify `src/server/api.mjs` (route `/media/`); Test `tests/media-access.test.mjs`

- [ ] `GET /media/<owner>/<file>`: se l'utente è il proprietario oppure `media_is_public(path)` → 302 verso URL firmato (60 min) creato con service role; altrimenti 404.
- [ ] Test: anonimo su media di bozza → 404; su media pubblicato → 302; proprietario → 302. Commit.

### Task 7: Pagamenti predisposti (non collegati)

**Files:** Create `src/server/billing.mjs`, `config/plans.mjs`; Test `tests/billing.test.mjs`

- [ ] `verifyStripeSignature(rawBody, header, secret, tolerance=300)` con `crypto.timingSafeEqual`; `handleEvent(event, db)` idempotente su `webhook_events`; mappa `checkout.session.completed` → licenza progetto / white label / estensione / abbonamento in base a `metadata.product` e agli ID prezzo da env.
- [ ] Route `POST /api/billing/webhook` attiva solo se `STRIPE_WEBHOOK_SECRET` è impostato; altrimenti 503.
- [ ] Test con eventi firmati localmente: firma errata → 400; evento ripetuto → applicato una volta; prezzo sconosciuto → ignorato e registrato. Commit. Collegamento a Stripe reale: rimandato (decisione utente).

### Task 8: Deploy di staging su Vercel

**Files:** Create `api/index.mjs`, `vercel.json`; Modify `README.md`

- [ ] `api/index.mjs` esporta il listener della richiesta di `createServer`; `vercel.json` riscrive tutto su `/api/index` e include `src/**`.
- [ ] Variabili d'ambiente come segreti Vercel (MCP `create_project_env`), progetto con Deployment Protection attiva.
- [ ] **Deploy solo dopo autorizzazione esplicita dell'utente.** Smoke test via browser: registrazione, creazione progetto, editor, pubblicazione, apertura invito, RSVP, dashboard.

### Task 9: Collaudo, sicurezza e documentazione finale

**Files:** Create `docs/TEST_REPORT.md`, `docs/DEPLOY.md`; Modify `docs/SECURITY_AUDIT_2026-11-20.md`, `docs/IMPLEMENTATION_STATUS.md`, `.env.example`

- [ ] `npm run verify`, advisor Supabase sicurezza e performance, test IDOR con due account reali su staging, header di sicurezza.
- [ ] Rapporto test con ciò che è stato eseguito e ciò che non lo è (Safari iOS/Android reali, Stripe, domini White Label).
- [ ] Procedura di produzione e rollback; elenco variabili d'ambiente senza valori. Commit.

## Fuori da questo piano (dichiarati come mancanti)

Collegamento Stripe reale; domini personalizzati White Label (DNS/SSL); renderer 3D PBR; test su dispositivi reali iOS/Android; backup automatici oltre al piano free Supabase (il free non include PITR: va deciso un piano a pagamento o dump programmati).
