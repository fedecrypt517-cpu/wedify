# Wedify Wedding Studio — Audit codice e sicurezza (20 novembre 2026)

**Ambito:** archivio V3 `velora_wedding_studio_sigilli_realistici_v3.zip`. Il codice analizzato è Node.js senza dipendenze npm di terze parti, con editor e inviti statici, storage demo JSON e contratti di provider cloud non ancora implementati. Le modifiche di questo audit producono la versione V4.

**Giudizio:** la versione locale è stata rafforzata e la suite automatica è verde; **non è attestata come sicura per l'esposizione in produzione**. Nessun audit statico può garantire l'assenza di tutti i bug. I provider esterni, i flussi di pagamento e la sicurezza multiutente cloud devono essere realizzati e testati prima del lancio.

## Problemi riprodotti e corretti

| Gravità iniziale | Area | Problema V3 | Correzione V4 / prova |
|---|---|---|---|
| Alta | Esportazione RSVP | Un invitato poteva inserire formule `=`, `+`, `-`, `@` nei valori esportati in CSV, da interpretare come formule nei fogli di calcolo. | Neutralizzazione delle celle pericolose; test `RSVP CSV cannot execute spreadsheet formulas`. |
| Media | Validazione | Date impossibili, sezioni del programma `null`, configurazioni RSVP mancanti o numeri ospiti fuori range potevano passare o produrre 500. | Controlli su date reali, orari, programma, RSVP e palette; test `malformed event and RSVP documents`. |
| Media | RSVP | Il campo `attending` diverso da booleano poteva essere trattato come rifiuto della partecipazione. | Rifiuto esplicito con errore; test `RSVP presence must be a boolean`. |
| Alta (costo/abuso) | Licenze | Il numero massimo di progetti previsto dal piano non era applicato alle API `create` e `duplicate`. | Blocco 402 in modalità produzione; test di creazione, duplicazione e richieste concorrenti. **Richiede anche vincolo transazionale nel database cloud**. |
| Media | Link | La parte casuale dello slug aveva solo 32 bit, aumentando il rischio di collisione a scala. | 96 bit casuali; test slug. I vecchi URL rimangono validi. |
| Media | Privacy link | Header Referrer potenzialmente divulgativo per link personalizzati, compresi URL con token. | `Referrer-Policy: no-referrer`, test HTTP. |
| Alta | Demo | Una configurazione manuale `HOST=0.0.0.0` poteva esporre le API demo prive di autenticazione reale. | Avvio rifiutato salvo bind locale; test avvio processo. Le condivisioni via proxy pubblico devono comunque essere disabilitate. |
| Media | Risorse esterne | La CSP di produzione autorizzava immagini/media HTTP non cifrati. | Consentito HTTPS in produzione; HTTP è ammesso soltanto in demo. |
| Media | Editor CSS | Valori colore non tipizzati potevano diventare dichiarazioni CSS extra nell'editor; `style-src` bloccava al contempo le variabili CSS inline necessarie alle texture. | Palette limitate al formato `#RRGGBB` nel dominio e nel client. La CSP permette variabili di stile inline ma mantiene `script-src 'self'`. |
| Media | Limiti richieste | Il server chiudeva la connessione sugli upload/JSON troppo grandi senza restituire 413, e la gestione JSON sovrascriveva l'errore con 400. | Risposta 413 e preservazione del codice di errore; test HTTP. |
| Bassa | Error handling | Template sconosciuti e percent-encoding URL scorretto potevano produrre 500. | Validazioni client error 400; test HTTP. |

## Verifiche eseguite

- `npm run verify`: sintassi Node e test automatici — **verificare l'output finale di consegna**.
- `npm ls --all`: nessun pacchetto npm esterno; lockfile generato.
- `npm audit --offline --json`: nessuna vulnerabilità npm censita. Il controllo offline può non comprendere advisory non presenti in cache; ripetere online in CI quando saranno introdotte dipendenze.
- Test HTTP negativi contro accesso cross-account a progetti, link, RSVP e CSV.
- QR generato dall'app per un URL HTTPS, renderizzato e decodificato con OpenCV: contenuto decodificato correttamente.
- Controllo manuale del codice API: autenticazione, autorizzazione per owner, gate pubblicazione, upload, file statici, escaping HTML e confini provider.

## Rischi non chiusi (bloccanti per vendita/deploy)

**Critici — provider assenti:**
1. `authProvider` reale e flussi login/logout: verificare JWT/sessioni lato server, cookie sicuri, CSRF, MFA admin, recupero e revoca sessioni.
2. `storeFactory` cloud (PostgreSQL/Supabase): transazioni, RLS a livello database, vincoli univoci su slug, quote atomiche, gestione tenant e organizzazioni, migrazioni, backup e ripristino.
3. `paymentProvider`: checkout server-side, webhook firmati e idempotenti, verifica stato abbonamenti, refund/chargeback, White Label per evento/account; mai basarsi sui dati del client.
4. Storage cloud: ACL per proprietario e documento pubblicato, firma file, decodifica/transcodifica, scansione antivirus, prevenzione immagini-bomba, quota per utente e pulizia degli asset.

**Alti — sicurezza operativa:**
5. Rate limiting condiviso in Redis/proxy per RSVP, login, upload e API; l'attuale limite RSVP è in memoria per istanza e può colpire utenti che condividono IP. Protezione da bot e osservabilità.
6. Penetration test su ambiente staging con provider reali: IDOR, CSRF, XSS, SSRF, upload abusivi, session fixation, bypass di licenze e tenant isolation.
7. TLS/HSTS e proxy `Host`/`Origin` robusto, WAF, gestione segreti, log senza PII/token, retention RSVP GDPR, privacy policy e diritto alla cancellazione.
8. Test end-to-end veri su Chrome/Firefox/Safari iOS e Android con musica, apertura busta, privacy, RSVP, quote, foto e upload in condizioni di rete reali.
9. Content Security Policy: attualmente `style-src 'unsafe-inline'` è necessaria per le proprietà CSS dinamiche. Per ulteriore hardening, migrare in futuro a CSSOM/proprietà non interpolate con CSP restrittiva e test dei browser.

## Requisiti non soddisfatti dal solo archivio

Non sono implementati né configurati gli account/cloud provider reali. I test non dimostrano la correttezza di integrazioni non presenti. Non è stato eseguito un penetration test esterno indipendente. **Non pubblicare pubblicamente la demo né abilitarne le credenziali di prova su Internet.**

## Istruzioni Claude Code

Prima del deploy leggere `CLAUDE.md` e `docs/INTEGRATIONS.md`; fare partire i provider autentici in staging isolato, implementare i 9 punti di rischio, eseguire `npm run verify`, `npm audit` online, browser E2E, test di concorrenza su DB, scansione upload e review indipendente. Non eliminare test negativi per far passare la suite.

## Aggiornamento V5 — infrastruttura (21 novembre 2026)

| Rischio V4 | Stato | Evidenza |
|---|---|---|
| 1. Auth reale | **Implementato**, non provato dal browser contro Supabase reale | Cookie HttpOnly/Secure/SameSite=Lax, token mai esposti al JS, CSRF tramite Origin = `APP_ORIGIN`, rate limit login/registrazione/recupero, HSTS. `tests/auth.test.mjs` |
| 2. DB multi-tenant | **Implementato e verificato sul DB reale** | RLS su 11 tabelle, privilegi per colonna (l'utente non scrive licenze, stato, scadenze), quota con advisory lock, funzioni pubbliche che rivalidano in SQL. `supabase/tests/rls_checks.sql` 19/19 |
| 3. Pagamenti | **Predisposto, non collegato** | Firma HMAC con `timingSafeEqual` e tolleranza 5 min, idempotenza su `webhook_events`, prezzi solo da env, licenze scritte solo da webhook. `tests/billing.test.mjs` |
| 4. Storage | **Implementato** (antivirus/transcodifica no) | Bucket privato, cartella per utente, MIME e dimensioni limitate dal bucket e dal server, URL firmati solo a proprietario o per invito pubblicato e attivo |
| 5. Rate limit condiviso | **Aperto (Alto)** | Limiti in memoria per istanza (`shortcut:` in `auth-routes.mjs`). Su serverless serve uno store condiviso (es. Upstash Redis) |
| 6. Pen test staging | **Aperto** | Non eseguito |
| 7. TLS/log/GDPR | Parziale | HSTS e log senza token; privacy policy, retention RSVP e cancellazione account da definire |
| 8. E2E cross-device | **Aperto** | Solo Chromium headless |

**Rischi accettati e documentati:**
- `public_invitation`, `public_guest`, `submit_rsvp` eseguibili da anon (WARN advisor): necessari per gli invitati; validano tutto in SQL. Le chiamate dirette al DB non passano dal rate limit Node: mitigato da un tetto di 3000 risposte per invito.
- La service role è usata dal server solo per: pubblicazione (dopo verifica accesso + licenza + validazione), URL firmati media (dopo verifica), scritture da webhook firmati.
- Pubblicazione: il documento viene rivalidato (`validateConfig`) perché un utente può scrivere la propria bozza direttamente sul DB con il proprio JWT.

**Nessuna vulnerabilità critica nota aperta nel codice; restano aperti i punti 5, 6 e 8 (alti) prima della vendita.**

## Aggiornamento 3 dicembre 2026 — verifica dell'audit esterno (visitatore non autenticato)

L'audit esterno guardava il sito solo da fuori. Ogni punto è stato riscontrato su codice, database di staging e Vercel.

| ID | Punto | Stato | Evidenza |
|---|---|---|---|
| W-1 | Pubblicazione: revisione riutilizzabile | **Vulnerabilità confermata, corretta** | Con il proprio JWT un utente poteva scrivere `document` e rimettere `revision` al valore già validato dal server: `publish_project` avrebbe pubblicato un documento mai controllato (opzioni premium senza piano, White Label). Finestra stretta (tra controllo e RPC) ma sfruttabile ripetendo. Correzione: trigger `projects_revision` (ogni modifica del documento o della revisione la fa avanzare di 1), migrazione `20261203000013`, rollback in `supabase/rollback/`. |
| W-2 | Progetto spostabile in un'organizzazione altrui | **Confermato (basso), corretto** | La policy di update non chiedeva l'appartenenza alla nuova `org_id` (l'insert sì). Stessa migrazione. |
| W-3 | Isolamento tra account | **Protezione presente, verificata** | `tests/tenant-isolation.test.mjs`: B riceve 403/404 e l'anonimo 401 su lettura, modifica, eliminazione, duplicazione, pubblicazione, link ospiti, RSVP, CSV, organizer, export, area admin. Sul DB: `supabase/tests/rls_checks.sql` **26/26** (aggiornato: le funzioni pubbliche ora sono solo del server). |
| W-4 | Rate limit in memoria | **Superato** | `SUPABASE_SERVICE_ROLE_KEY` presente su Vercel (production): il limite usa `rate_hit` in Postgres (righe recenti in `rate_limits`); il limite locale resta solo come ripiego. Il punto 5 della tabella V5 è chiuso. |
| W-5 | `/app.js` e `/api/catalog` 404 | **Voluto** | Scudo `wd_v` (cookie HMAC, `src/server/shield.mjs`): risponde solo alle pagine del sito. È dissuasione: un browser vero riceve comunque codice e catalogo. Il codice è inoltre offuscato e legato ai domini al deploy; i nomi delle grafiche sono mascherati (`veil.js`); le immagini hanno metadati © (`scripts/watermark.mjs`). |
| W-6 | Iframe e `X-Frame-Options` | **Già gestito** | `frame-ancestors 'self'` solo per l'anteprima dell'editor, `'none'` altrove. |
| W-7 | Funzioni commerciali decise dal server | **Verificato** | Piano letto da `entitlements` (nessun permesso di scrittura per l'utente), `canPublish` + `validateConfig` a ogni pubblicazione, filigrana solo admin (403), attivazioni/White Label/estensioni rispondono 503 senza checkout verificato, licenze scritte solo dal webhook firmato. |
| W-8 | Pagamenti (webhook, rimborsi, fuori ordine) | **Non verificabile** | Stripe non collegato per scelta. Codice presente (firma, idempotenza, ordinamento per evento); da collaudare in modalità test. |
| W-9 | Password compromesse | **Aperto (richiede piano Pro Supabase)** | Advisor Supabase: "Leaked password protection" disattivata. La funzione (controllo HaveIBeenPwned) è disponibile solo dal piano Pro; il progetto è sul piano gratuito. Impostazione: Authentication → Sign In / Providers → Email. Nel frattempo valgono lunghezza minima e rate limit sul login. |

Fuori dal perimetro di questo giro: misure prestazionali, separazione del codice per pagina, test cross-device.

### Prestazioni (3 dicembre 2026, stesse condizioni: 4G simulato 16 Mbit/s e 150 ms, CPU rallentata 4×, una misura per caso)

| Caso | Prima | Dopo | Intervento |
|---|---|---|---|
| Home, prima visita: LCP | 6,7 s | 4,5 s | `modulepreload` di tutti i moduli (niente cascata), catalogo chiesto una volta e in parallelo all'accesso |
| Home, prima visita: pagina pronta | 4,0 s | 2,2 s | idem |
| Home, ritorno dopo 65 s: dati scaricati | 275 kB | 110 kB | ETag/304: il codice già nel browser non si riscarica |
| Home, ritorno dopo 65 s: LCP | 2,55 s | 1,73 s | idem |
| Prova gratuita: LCP | 3,07 s | 3,07 s | nessun cambiamento (già servita dalla cache) |

Secondo passo: font e immagini della parte alta della home (solo visitatori su `/` e `/home`) precaricati con l'HTML (`<link rel="preload">`, percorsi mascherati come nel resto del sito). Tre prime visite consecutive: LCP 4,1 s (funzione serverless fredda), 2,7 s, 2,6 s; pagina pronta 1,1–1,5 s; nessun file scaricato due volte, nessun errore. Le altre pagine precaricano solo i font.

Nessuna modifica visibile; 469 test verdi. Costruire la home già pronta sul server è stato valutato e scartato per ora: duplicherebbe il codice della pagina tra server e browser per guadagnare pochi decimi di secondo. Ancora sopra l'obiettivo di 2,5 s la sola prima visita della home: la pagina viene disegnata dal JavaScript, quindi le immagini partono solo dopo il codice. Ogni file passa ancora dalla funzione serverless (scelta dello scudo anti-estrazione): la cache CDN di Vercel non viene usata.
