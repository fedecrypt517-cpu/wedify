# Installazione, configurazione e pubblicazione

## 1. Locale (demo, nessun account)

```bash
npm run verify
npm run dev        # http://127.0.0.1:4173, solo localhost
```

## 2. Locale collegato a Supabase (staging)

1. Copia `.env.example` in `.env` e compila la sezione Produzione/staging (`APP_ORIGIN=http://localhost:4173`, `HOST=127.0.0.1`).
2. `SUPABASE_SERVICE_ROLE_KEY`: Dashboard Supabase → Project Settings → API Keys → secret key (`sb_secret_...`). Mai nel repository né nel browser.
3. Supabase → Authentication → URL Configuration: Site URL = `APP_ORIGIN`; aggiungi l'URL di staging/produzione ai Redirect URLs (servono per conferma email e recupero password).
4. `npm start`.

## 3. Database

Le migrazioni sono in `supabase/migrations/` (in ordine). Sono già applicate al progetto `velora-staging` (`lfjjbxgoiqzvxjzggimq`, eu-central-1). Per un nuovo ambiente: applicarle in ordine (SQL editor, CLI Supabase o MCP), poi eseguire `supabase/tests/rls_checks.sql`: ogni riga deve avere `ok = true`.

**Rollback:** le migrazioni sono additive. Per tornare indietro su un ambiente nuovo: `drop schema private cascade;` e `drop table` delle tabelle in `public` create dalla 0001 (in ordine inverso), `drop policy media_owner_*` su `storage.objects` e cancellazione del bucket `media`. Su un ambiente con dati reali: prima un backup.

**Amministratore:** `update public.profiles set is_admin = true where id = '<uuid>';` dall'SQL editor. L'admin ha solo accesso in lettura.

## 4. Staging su Vercel

**Attivo (21/11/2026):** progetto `velora-staging`, URL `https://velora-staging-pi.vercel.app` (protetto da Vercel Authentication: solo membri del team), funzione in `fra1`. Senza `SUPABASE_SERVICE_ROLE_KEY`: login, registrazione ed editor funzionano; pubblicazione, media firmati e pagamenti rispondono 503. Ridistribuire: `node --env-file=.env scripts/deploy-staging.mjs` con `VERCEL_TOKEN` (token limitato al progetto) nel `.env`.


Prerequisito: autorizzazione esplicita del proprietario.

1. Crea il progetto Vercel collegato al repository (la CLI su questo PC è bloccata dall'antivirus: usa dashboard o connettore MCP).
2. Imposta le variabili (Environment Variables, tipo *Sensitive* per i segreti): tutte quelle della sezione Produzione di `.env.example`, con `APP_ORIGIN` = URL di staging. **Non** impostare `DEMO_MODE=true` (l'entry lo rifiuta).
3. Attiva Deployment Protection (Vercel Authentication) sullo staging.
4. `vercel.json` instrada tutto verso `api/index.mjs`, che include `src/`, `config/`, `deploy/`.
5. Smoke test: registrazione, conferma email, login, nuovo progetto, editor, upload immagine/musica, pubblicazione (402 senza licenza: atteso finché Stripe non è collegato), link generale e personale, RSVP, dashboard, CSV, logout.

## 5. Pagamenti (quando autorizzati)

1. Stripe in test mode: crea prodotti e prezzi; copia gli ID nelle variabili `STRIPE_PRICE_*`.
2. Webhook endpoint `https://<dominio>/api/billing/webhook` con eventi `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created|updated|deleted`; copia il signing secret in `STRIPE_WEBHOOK_SECRET`.
3. `STRIPE_SECRET_KEY` = chiave `sk_test_...`. Senza queste due chiavi i pagamenti restano disattivati (503).
4. Collegare i pulsanti della pagina Piani a `POST /api/billing/checkout {priceId, projectId}` (non ancora fatto nell'interfaccia).

## 6. Produzione

1. Supabase: progetto separato da staging, piano con backup/PITR adeguato; applicare migrazioni e `rls_checks.sql`.
2. Vercel: progetto o ambiente Production con variabili proprie e `APP_ORIGIN` = dominio definitivo; dominio principale configurato in Vercel (HTTPS automatico).
3. Prima del lancio: chiudere la checklist in `docs/ACCEPTANCE.md`, penetration test su staging, privacy/GDPR, licenze musicali.
4. **Pubblicare solo con l'autorizzazione finale del proprietario.**

## Monitoraggio

- Errori server: `console.error` senza token né dati RSVP → Vercel Runtime Logs.
- Database: Supabase Logs e Advisors (eseguire dopo ogni migrazione).

## Backup e ripristino (02/12/2026)

**Backup dei dati:** `node --env-file=.env scripts/backup.mjs backup`
- Salva in `backups/<data>/`, cartella esclusa da git, contiene dati personali: non condividerla.
- Contenuto: tutte le tabelle `public` (a pagine da 1000) e i file del bucket `media`.
- Usa solo lettura con la chiave server.
- Prova reale su staging il 02/12/2026: 13 tabelle e 1 file.

**Ripristino:** `node --env-file=.env scripts/backup.mjs restore backups/<data>`
- Non cancella nulla: reinserisce le righe con upsert, nell'ordine delle dipendenze, e ricarica i file.
- Lo schema si ricrea prima con `supabase/migrations`.

**Limiti noti:**
- **Utenti di Auth:** le password non sono esportabili via API. Dopo un disastro gli utenti vanno ricreati: chiedono il recupero password con la stessa email, e il nuovo id va collegato. Solo un backup del database (pg_dump o backup Supabase) conserva gli utenti.
- **Quota progetti:** il trigger `enforce_project_quota` si attiva anche in ripristino. Su un database vuoto blocca i progetti oltre la quota del piano. Per un ripristino completo:
  1. ricreare prima `entitlements` con il piano corretto;
  2. oppure ripristinare via SQL con i trigger disattivati (`session_replication_role = replica`), dall'editor SQL di Supabase.
- **Piano Free:** non ha backup automatici né PITR. Il piano Pro (25 $/mese) aggiunge backup giornalieri per 7 giorni. Va deciso prima del lancio.
- **Prova di ripristino:** non eseguita su un database reale, perché servirebbe un secondo progetto Supabase vuoto.

## Rinomina in Wedify (02/12/2026)

**Fatto su Vercel:**
- Il progetto Vercel si chiama `wedify` (prima `velora-staging`).
- Nuovo indirizzo: `https://wedify-studio.vercel.app`. `wedify.vercel.app` appartiene a un altro account.
- Lo script di deploy usa il progetto `wedify` e carica solo i file che Vercel non ha già. Il piano free ha un tetto di 5000 caricamenti al giorno: il 02/12 è stato raggiunto.

**Ancora da fare:**
- Fatto (02/12): `APP_ORIGIN` = `https://wedify-studio.vercel.app`. Il server rimanda con 308 ogni altro host al nuovo indirizzo, mantenendo percorso e query: i vecchi link degli inviti continuano a funzionare.
- Fatto (02/12): in Supabase › Authentication › URL Configuration, Site URL = `https://wedify-studio.vercel.app` (prima `http://localhost:3000`, quindi le email di recupero portavano al PC locale) e Redirect URL `https://wedify-studio.vercel.app/**`.
- Fatto (02/12): il progetto Supabase si chiama `Wedify`. Id e URL del database non sono cambiati.
