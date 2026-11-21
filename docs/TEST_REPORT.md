# Rapporto test — 21 novembre 2026

Ramo `feat/infrastruttura`. Regola: è "superato" solo ciò che è stato eseguito davvero.

## Eseguiti e superati

| Area | Come | Esito |
|---|---|---|
| Suite automatica | `npm run verify` (sintassi + `node --test`) | 89/89 |
| Unit/API dominio | catalogo, gating, scadenze DST, token, RSVP, CSV injection, QR | verde (test V4 esistenti) |
| Store asincrono per utente | `tests/async-store.test.mjs` | verde |
| Contratto SQL | `tests/sql-contract.test.mjs`: RLS su ogni tabella, niente grant ad anon, funzioni definer con `search_path` e senza EXECUTE a PUBLIC, quota con lock | verde |
| **DB reale Supabase (velora-staging)** | `supabase/tests/rls_checks.sql` via MCP, in transazione con ROLLBACK | 19/19 ok: isolamento A/B (lettura, modifica, cancellazione, link), quota 1 progetto privato, utente non può attivarsi White Label né pubblicare, anon non legge tabelle, RSVP generale/personale, oltre il massimo, token sconosciuto, consenso, RSVP ripetuto aggiornato, invito scaduto invisibile |
| Advisor Supabase | security + performance | nessun ERROR; WARN residuo voluto (funzioni pubbliche invito eseguibili da anon, vedi SECURITY_AUDIT) |
| Provider Supabase | `tests/supabase-provider.test.mjs` (fetch simulato) | JWT utente su query private, service role solo per publish/licenze, mappatura errori 402/404 |
| Autenticazione | `tests/auth.test.mjs` | cookie HttpOnly/Secure/SameSite, nessun token nel body, 429 all'11° tentativo, CSRF per Origin, refresh/logout/recover/sessione da link email |
| Media privati | `tests/media-access.test.mjs` | bozza: 404 per anonimi e altri account, 302 firmato al proprietario; pubblicato: 302; path malevoli: 404 |
| Pagamenti (sandbox locale) | `tests/billing.test.mjs` con firme HMAC generate localmente | firma valida/alterata/scaduta/segreto errato, idempotenza, prezzi sconosciuti ignorati, estensioni, White Label, abbonamenti, retry dopo errore, route webhook 503/400/200 |
| Entry Vercel | `tests/vercel-entry.test.mjs` | produzione, HSTS, CSRF, pagine statiche |
| Smoke browser demo | Playwright headless (Chromium) su `npm run dev` | dashboard, piani (simulazione solo in demo), editor con 3 fasi: nessun errore console |
| Smoke browser produzione | Playwright, server in produzione con provider fittizio non autenticato | schermata di accesso mostrata; 390 px senza scroll orizzontale. Screenshot: `docs/reference/login-desktop.png`, `login-mobile.png` |

| Staging Vercel (Chrome) | `https://velora-staging-pi.vercel.app` | `/api/status` produzione con auth e storage; schermata di accesso; login con credenziali inesistenti → 401 reale da Supabase (CSRF accetta l'origine); nessun cookie leggibile da JS |

## NON eseguiti (non dichiararli superati)

- Login/registrazione/upload/pubblicazione **contro Supabase reale dal browser**: manca la secret key nel `.env` locale.
- Pagamenti con **Stripe reale** (anche test mode): non collegato per decisione dell'utente.
- Su staging: registrazione con conferma email, editor, upload, pubblicazione (serve la secret key), RSVP end-to-end.
- **Safari desktop, Firefox, iOS Safari, Android Chrome** su dispositivi reali: non eseguiti.
- Animazioni, audio al tocco del sigillo e `prefers-reduced-motion` su dispositivi reali.
- Prestazioni / Core Web Vitals, test di carico, penetration test esterno.
- Domini personalizzati White Label (DNS/SSL): non implementati.
- Backup/ripristino: non provati (piano free senza PITR).
