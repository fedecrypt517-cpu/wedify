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
