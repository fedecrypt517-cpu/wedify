# Resoconto controlli Wedify — 1 dicembre 2026

Controllo di funzionamento (ogni tasto e collegamento) su PC, smartphone e tablet, più analisi di sicurezza.
Ambienti: demo locale (pagine con account, senza password) e staging `velora-staging-pi.vercel.app` (pagine pubbliche e sicurezza).

## In breve

- **Test automatici:** 301 su 301 superati.
- **Funzionamento:** quasi tutto funziona su PC, telefono e tablet. Un difetto vero: **su smartphone, senza account, il menu si apre ma le voci non si possono toccare** (regressione introdotta col nuovo menu laterale).
- **Sicurezza:** la base è solida (nessun dato accessibile senza accesso, nessun file riservato esposto, nessuna chiave nel codice). Punti da sistemare: **lo staging è aperto a chiunque abbia l'indirizzo**, limite ai tentativi di accesso non condiviso tra istanze, protezione password compromesse spenta, codice del sito non minificato e facile da copiare.

## Problemi trovati, dal più grave

| # | Gravità | Problema | Dove | Proposta |
|---|---|---|---|---|
| 1 | **Alta** | Menu dei visitatori senza account inutilizzabile su smartphone: un velo grigio copre le voci (Collezioni, Servizi, Chi siamo, Accedi, Crea account); un tocco chiude il menu. Anche "Contatti" è disallineato. Tablet e PC funzionano. | `src/web/style.css:193`, regola `body.menu-open .menu-scrim{z-index:125}` aggiunta col nuovo menu laterale | Applicare la regola solo agli utenti con account (`.layout:not(.guest)`), sistemare il rientro di "Contatti". Piccola correzione. |
| 2 | **Media** | Lo staging è accessibile a chiunque conosca l'indirizzo: nessuna password né accesso riservato su Vercel. | Vercel, progetto `velora-staging` | Attivare Deployment Protection (password o accesso con account Vercel). Su produzione gli inviti invece devono restare pubblici. |
| 3 | **Media** | Il limite ai tentativi di accesso, registrazione e RSVP vive nella memoria di ogni istanza del server: su Vercel le istanze sono più di una e si azzerano, quindi il limite è aggirabile. Supabase applica comunque i suoi limiti sull'accesso. | `src/server/auth-routes.mjs:14` | Limite condiviso (tabella Supabase o servizio dedicato) oppure regola di rate limit nel firewall Vercel su `/api/auth/*` e sull'RSVP. È nelle priorità P0 di `CLAUDE.md`. |
| 4 | **Media** | Protezione contro le password già trapelate disattivata in Supabase. | Supabase › Auth | Attivarla dal pannello: [guida](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). |
| 5 | **Media (copia)** | Il codice del sito (app.js circa 99 KB, atelier.js circa 48 KB) viene servito non minificato e con i commenti; grafiche, template (`/api/catalog`) e documenti di esempio (`/api/demo-document`) sono scaricabili da chiunque. | Server statico, `src/server/api.mjs` | Un sito web non si può rendere del tutto non copiabile. Si può: minificare e unire i file al deploy togliendo i commenti, aggiungere termini d'uso e copyright, bloccare il riuso delle immagini da altri siti (regola firewall sul referer), lasciare la logica che conta (piani, pubblicazione, controlli) solo sul server, come già avviene. |
| 6 | Bassa | Tre funzioni del database (`public_invitation`, `public_guest`, `submit_rsvp`) si possono chiamare direttamente via Supabase senza accesso. Sono volute e controllano bene i dati (formato, limiti, massimo 3000 risposte), ma chi ottenesse la chiave pubblica di Supabase potrebbe inviare RSVP saltando il limite e il filtro anti-spam del server. La chiave non è nel sito. | Supabase, migrazione `20261120000002_public_functions.sql` | Togliere l'esecuzione al ruolo `anon` e chiamarle solo dal server. |
| 7 | Bassa | Nessun `robots.txt` e nessun "noindex": se un link d'invito finisce online, i motori di ricerca possono indicizzarlo. Vale anche per lo staging. | Server | Intestazione `X-Robots-Tag: noindex` sulle pagine `/i/…` e su tutto lo staging. |
| 8 | Bassa (grafica) | Su smartphone il tasto fisso "Musica" copre in parte il pulsante "Invia la conferma" dell'RSVP. | Invito, sezione RSVP | Spazio in fondo al modulo o tasto musica spostato mentre il modulo è visibile. |
| 9 | Bassa | Mancano due intestazioni di rinforzo (`Permissions-Policy`, `Cross-Origin-Opener-Policy`). | Server | Aggiunta di due righe. |
| 10 | Da verificare | La protezione anti-bot predefinita di Vercel ha bloccato i miei controlli dopo una raffica di richieste. Protegge da copie automatiche, ma potrebbe bloccare anche le anteprime dei link (WhatsApp, Telegram). | Vercel firewall | Provare l'anteprima di un link d'invito su WhatsApp. |
| 11 | Informazione | Il codice esiste solo su questo PC: nessun repository remoto. Nessuno può copiarlo da GitHub, ma se il PC si guasta si perde tutto tranne la versione pubblicata. | Repository locale | Repository privato o copia di backup cifrata. |

## Cosa funziona (verificato)

**Su PC, smartphone (390×844, touch) e tablet (768×1024, touch):**
- **Home pubblica:** collegamenti, "Crea account", miniature che scorrono (aprono il template giusto anche col dito), video.
- **Menu laterale con account:** tutte le voci e "Esci dall'account". Su tablet e PC funziona anche il menu senza account.
- **Collezioni:** filtri, "Personalizza questo invito"; per i template premium compare l'avviso corretto.
- **Editor, tutti e 4 i passi e tutte le schede di Stile:**
  - comandi di base: busta, carta, colori, sigillo, decori (aggiunta ed eliminazione), paesaggio, disposizione, testi, effetti, condivisione;
  - anteprima: "Rivedi apertura", "Pubblica", formati di anteprima;
  - musica: ascolto, "Parti da qui", prova dell'apertura, dissolvenza.
- **Invitati:** creazione link personale (senza nome compare l'avviso), "Copia", "Revoca" con conferma, esportazione CSV (scarica `rsvp-ospiti.csv`).
- **Piani e Impostazioni:** tutti i tasti; nella demo le attivazioni sono simulate e lo dichiarano.
- **Invito pubblicato:**
  - il sigillo apre la busta, il contenuto compare dopo 5–8 secondi di animazione;
  - la musica parte al tocco, il tasto la spegne e la riaccende;
  - la mappa si carica al tocco e il link a Google Maps apre una nuova scheda in modo sicuro;
  - l'RSVP viene registrato ("Confermato, grazie") e il campo anti-spam è davvero invisibile.

**Sicurezza (staging e codice):**
- **Senza accesso** tutte le API private rispondono 401: profilo, progetti, modifica, eliminazione, caricamenti, risposte RSVP, CSV, pagamenti.
- **Richieste da altri siti** (CSRF): rifiutate con 403.
- **Funzioni della demo:** l'intestazione di prova `x-demo-actor` viene ignorata e le funzioni demo sono spente.
- **File riservati non raggiungibili:** `.env`, `package.json`, codice del server, `.git`, migrazioni, documenti; anche i tentativi di risalire le cartelle (`../`) sono bloccati.
- **Cookie di sessione:** HttpOnly, Secure, SameSite=Lax; i token non arrivano al JavaScript del browser.
- **Intestazioni:** CSP restrittiva sugli script, `X-Frame-Options: DENY` (l'invito non si può incorporare in altri siti), `nosniff`, HSTS, `no-referrer`.
- **Modifica e proprietà:** ogni operazione su un progetto verifica il proprietario e il database applica le regole RLS. Supabase non segnala tabelle accessibili senza regole; le due tabelle "senza regole" (registro eventi e webhook) sono chiuse a tutti, come previsto.
- **Invito pubblico:** non espone le risposte né i dati degli altri invitati. L'indirizzo contiene 20 caratteri casuali, quindi non si indovina; i link personali sono salvati cifrati.
- **Caricamenti:** il tipo di file è controllato leggendone il contenuto, con limiti di dimensione.
- **CSV:** protetto dall'iniezione di formule.
- **Segreti:** nessuna chiave nel codice o nel sito; `.env` escluso da git e mai salvato nella cronologia.

## Note sui controlli

- **Metodo:** un controllo automatico ha aperto ogni pagina e premuto ogni tasto e collegamento visibile, ricaricando la pagina ogni volta e registrando errori JavaScript, richieste fallite e tasti senza effetto. Nelle griglie con molti elementi uguali (decori, template, palette) ho provato 1–2 elementi per tipo. Le righe "senza effetto" erano tutte la scheda già aperta o modifiche visibili solo nell'anteprima.
- **Falsi allarmi esclusi a mano:** clic "falliti" su voci del menu chiuso o coperte dal menu aperto (comportamento corretto), sigillo e miniature in movimento (funzionano con un tocco reale), avviso "modifiche non salvate" quando si lascia l'editor durante il salvataggio (voluto).
- **Solo demo locale, non staging:** "Esci" e il rinnovo della sessione rispondono 404 perché la demo non ha l'accesso vero.

## Cosa non ho potuto verificare

- **Dispositivi reali:** iPhone, Android e Safari veri; ho usato un browser di prova che simula telefono e tablet.
- **Flussi con account su staging:** servirebbe la tua password, che non uso. Li ho provati sulla demo locale, che usa lo stesso codice.
- **Accesso incrociato tra due account veri:** l'ho verificato leggendo il codice e le regole del database, non con due utenti reali.
- **Pagamenti:** non ancora attivi.
- **Carico:** prove con molti utenti contemporanei.
- **Intestazioni lette sullo staging:** la verifica anti-bot di Vercel mi ha bloccato, quindi le ho lette sul server locale. Il codice è lo stesso pubblicato (commit `15383a8`), ma in locale gira in modalità demo.
