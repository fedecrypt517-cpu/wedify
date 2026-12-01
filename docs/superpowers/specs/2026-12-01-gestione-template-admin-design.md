# Gestione template dal sito (area amministratore) — design

Data: 1 dicembre 2026. Approvato dall'utente il 2/12/2026, con l'aggiunta: i template attuali si possono anche modificare.

## Perché

Il proprietario di Wedify vuole creare template "a gusto personale" e gestire la vetrina del sito **da solo, dal sito, anche dal telefono, con effetto immediato**, senza passare dallo sviluppatore né da una ripubblicazione. Usa solo decori ed elementi già presenti nell'editor; per grafiche nuove passerà comunque dallo sviluppatore.

Oggi tutto è nel codice: i 19 template in `TEMPLATES` (`src/domain/catalog.mjs`), la lista in evidenza `FEATURED` e il Bestseller (`rosa-avorio`) in `catalog.mjs:142-143`, il template di "Guarda il video" scritto in `app.js` (`demo-document?template=…`).

## Obiettivi

1. **Salva come template:** un amministratore compone un invito nell'editor e lo salva come template pubblicabile. Indica nome, descrizione breve e collezione; livello (Base/Premium/Lusso) e miniatura si ricavano dal documento.
2. **Gestione sito** (pagina riservata). Per ogni template, sia dei 19 di codice sia dei nuovi:
   - Pubblico/Nascosto;
   - in evidenza ("featured");
   - ordine nelle Collezioni e nel carosello della home.

   Inoltre: un solo Bestseller e il template aperto da "Guarda il video".
3. **Template creati dall'admin:** si modificano (si riaprono nell'editor e si ri-salvano sullo stesso template) e si eliminano.
4. **I 19 template di codice:** si possono **modificare**, nascondere, mettere in evidenza, riordinare e duplicare. La modifica salva una versione nel database con lo stesso id, che si sovrappone all'originale del codice. "Ripristina originale" la cancella e torna alla versione di codice.
5. **Effetto immediato** per tutti i visitatori: home, Collezioni, `/crea?da=template`, prova senza account, creazione progetto.
6. **Funzionamento uguale** su PC, telefono e tablet (touch).

## Non obiettivi

- Caricare nuove grafiche o immagini dall'area admin.
- Gestione multi-amministratore con ruoli diversi e storico delle modifiche (basta `updated_by`/`updated_at`).
- Lingua inglese (progetto separato, dopo questo).
- Nominare amministratori dal sito.

## Anti-obiettivi (sarebbe un fallimento anche se "funziona")

- Un utente normale riesce a creare o modificare template o impostazioni, anche manipolando la pagina o chiamando le API a mano.
- I progetti già creati dagli sposi cambiano perché l'admin modifica o elimina il template da cui sono nati.
- La home diventa più lenta o si rompe se il database non risponde: deve ripiegare sui valori di codice.
- Diventa possibile nascondere tutti i template e lasciare il sito senza vetrina.

## Vincoli

- Stack attuale: Node 22 ESM senza dipendenze, test `node --test`, TDD (RED → GREEN), `npm run verify` verde.
- Stesso codice server in demo locale (store JSON `src/server/store.mjs`) e in produzione (Supabase, `deploy/providers.production.mjs`): entrambi gli store implementano i nuovi metodi.
- Supabase: `profiles.is_admin` e `public.is_admin()` esistono già (`supabase/migrations/20261120000001_schema.sql:13,134`). `profiles` è in sola lettura per `authenticated`, quindi nessuno può auto-promuoversi.
- Ogni modifica allo schema richiede una migrazione nuova con rollback. Applicarla allo staging richiede il via esplicito dell'utente.
- Documento del template validato con `validateConfig` come gli inviti.
- Dimensione massima del documento: quella già usata per i progetti.
- Stile visivo dello studio invariato: colori, bordi, tipografia; i test di stile vietano alcuni colori.

## Approcci considerati

| Approccio | Pro | Contro | Esito |
|---|---|---|---|
| **A. Database + area admin nel sito** | Effetto immediato, usabile dal telefono, sicurezza lato server e regole del database | Nuove tabelle, API e pagina | **Scelto**: è l'unico che soddisfa "da solo, dal sito, subito" |
| B. File JSON nel repository, ripubblicato | Nessuna tabella | Serve una ripubblicazione (cioè lo sviluppatore) | Scartato |
| C. Commit su Git dal sito | Storico gratis | Nessun repository remoto; complesso e fragile | Scartato |

## Design

### Riconoscimento admin
- **Accesso:** l'admin entra con il normale login.
- **Controllo sul server:** per ogni richiesta `/api/admin/*` il server legge l'utente dalla sessione e verifica `is_admin`. In produzione lo fa con il JWT dell'utente e una funzione o select che rispetta RLS; in demo con `studio-demo` come admin. Se non è admin risponde 403. Non esiste un percorso solo lato client.
- **Doppia protezione:** le regole del database permettono scritture su `site_templates` e `site_settings` solo con `public.is_admin()`.
- **Interfaccia:** `/api/me` restituisce `isAdmin`; lo studio mostra la voce di menu e il tasto "Salva come template" solo agli admin, solo per comodità visiva.
- **Impostazione iniziale:** `is_admin=true` sull'account del proprietario, una tantum, fatta dallo sviluppatore col via dell'utente o dall'utente nel pannello Supabase.

### Dati (nuova migrazione)
**`site_templates`:**
- `id` text primary key: slug, deve rispettare `^[a-z0-9-]{3,40}$`. Se coincide con un id di codice, la riga è la versione modificata di quel template e lo sostituisce nel catalogo effettivo; altrimenti è un template nuovo;
- `name` text, massimo 60 caratteri;
- `description` text, massimo 160;
- `collection` text: una delle collezioni esistenti;
- `document` jsonb (documento invito completo);
- `created_by`, `updated_by` uuid;
- `created_at`, `updated_at`.

**`site_settings`:** una riga per chiave (`key` text pk, `value` jsonb, `updated_by`, `updated_at`). Chiavi:
- `bestseller`: id template;
- `homeVideo`: id template;
- `hidden`: array di id;
- `featured`: array di id;
- `order`: array di id.

**Regole del database e permessi:**
- **Lettura:** solo il server (service role o funzione pubblica di sola lettura) per comporre il catalogo. Nessun accesso diretto `anon` alle tabelle.
- **Scrittura:** `authenticated`, con policy `using/with check (public.is_admin())`.

**Rollback:** `drop table` delle due tabelle; il codice ripiega sui valori di default.

### Catalogo effettivo
Funzione server `siteCatalog()`: unisce `TEMPLATES` di codice e `site_templates`, poi applica `site_settings`.
- **Nascosti:** esclusi.
- **Ordine:** quello salvato; i template non elencati vanno in coda, in ordine di codice.
- **Flag:** `featured` e `bestseller` (uno solo).

Regole:
- **Ripiego sui default:** se il database non risponde o le impostazioni mancano, valgono i default attuali (`FEATURED`, `rosa-avorio`, video `rosa-avorio`).
- **Cache:** breve in memoria (per esempio 30 s), svuotata a ogni scrittura admin sulla stessa istanza.
- **Uso:** `GET /api/catalog` restituisce il catalogo effettivo, compreso `homeVideo`.
- **Ricerca template unificata:** `templateById` lato server diventa asincrona e copre sia il codice sia il database. La usano `/api/demo-document`, `POST /api/projects` e `/crea`.
- **Template dal database:** il documento si clona, impostando `templateId` al suo id.

### Indipendenza dei progetti
Un progetto creato da un template copia il documento al momento della creazione, come oggi. Modificare o eliminare il template non tocca i progetti esistenti.

### API admin (tutte 403 se non admin)
- `GET /api/admin/site`: tutti i template (anche nascosti) con origine (codice/database), livello calcolato e impostazioni correnti.
- `PUT /api/admin/settings` `{bestseller?, homeVideo?, hidden?, featured?, order?}`. Validazioni:
  - gli id devono esistere;
  - `bestseller` e `homeVideo` non possono essere nascosti;
  - deve restare almeno 1 template pubblico.
- `POST /api/admin/templates` `{id?, name, description, collection, projectId}`: crea dal documento di un progetto dell'admin, letto sul server, mai dal client. Rifiuta l'operazione se `validateConfig` non passa.
- `PUT /api/admin/templates/:id`: aggiorna metadati e, se presente `projectId`, il documento.
- `DELETE /api/admin/templates/:id`: per un template nuovo lo elimina e, se era Bestseller o video, quei valori tornano ai default. Per un template di codice modificato cancella solo la versione modificata ("Ripristina originale"): il template resta, nella sua versione di codice.
- Modificare un template di codice: `PUT /api/admin/templates/:id` con l'id di codice crea o aggiorna la versione modificata. Per aprirlo nell'editor si crea un progetto dell'admin da quel template e lo si salva con "Aggiorna template".
- **Mutazioni:** passano dal controllo di origine già esistente (CSRF). Hanno il rate limit degli altri endpoint autenticati.

### Interfaccia
**Editor**, passo Condividi, solo per l'admin: blocco "Salva come template" con nome, descrizione e collezione. Il tasto "Salva" crea il template. Se il progetto è già legato a un template admin (campo `adminTemplateId` nel progetto o nel documento), compare anche "Aggiorna template".

**Pagina "Gestione sito"** (`/admin`), voce di menu visibile solo all'admin:
- in alto, due selettori: **Bestseller** e **Template del video** ("Guarda il video");
- sotto, l'elenco dei template come card con miniatura `atelierThumb`, nome, collezione, livello e origine. Su ogni card:
  - interruttore Pubblico;
  - interruttore In evidenza;
  - frecce su/giù per l'ordine (niente trascinamento: deve funzionare bene col dito);
  - per i template del database: Apri nell'editor, Elimina (con conferma);
  - per quelli di codice: Apri nell'editor (modifica), Duplica come nuovo e, se modificati, "Ripristina originale" con conferma; un'etichetta "Modificato" li distingue.
- Ogni modifica si salva subito e mostra un toast.
- Su telefono le card stanno in una colonna, con tasti di almeno 44 px.

**Home e Collezioni:** usano il catalogo effettivo. Il video della home apre `homeVideo` invece del valore fisso.

## Scelte dello sviluppatore dopo la revisione (da confermare leggendo)

1. **Identità del template nei progetti.** `templateId` resta sempre un id dei template di codice: quello da cui il template admin è stato composto (il `templateId` del progetto sorgente), oppure, per una versione modificata, l'id stesso del template di codice. L'id del template admin si salva a parte, nel campo `adminTemplateId` del documento. Così `validateConfig` resta sincrona e non dipende dal database. Eliminare un template admin non invalida nessun progetto (anti-obiettivo sui progetti esistenti). La correzione al testo sopra ("impostando `templateId` al suo id") va letta in questo modo.
2. **Foto e musica caricate dall'admin.** Un template non può contenere file caricati (`/media/…`, privati): il salvataggio viene rifiutato con un messaggio chiaro. Sono ammessi solo elementi del catalogo (`/assets/…`) e testi. Coerente con "solo decori ed elementi già presenti" ed evita di esporre file privati. Nomi e testi d'esempio del documento restano come testo di partenza, come nei template attuali.
3. **Selettore "Template di partenza" nell'editor.** Usa il catalogo effettivo: mostra anche i template admin, non quelli nascosti. Scegliere un template admin applica la grafica e i decori (`design`, decorazioni, layout), come già succede per i template di codice. Testi, nomi e date dell'utente restano invariati.
4. **Template nascosti.** "Nascosto" significa solo "non elencato". Restano utilizzabili per id: vecchi link, bozze ospite in corso, `/api/demo-document`, quindi nasconderne uno non rompe nulla. Un template eliminato invece non esiste più: chi lo chiede riceve il template di default.
5. **Controllo admin in produzione.** `is_admin()` è stato spostato nello schema `private` e non è esposto (`20261120000004_hardening.sql`). Il server verifica l'admin leggendo con il JWT dell'utente la propria riga di `profiles` (lettura già consentita dalle regole), senza nuove funzioni pubbliche. Le policy di scrittura delle nuove tabelle usano `exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin)`. Il test `sql-contract` esistente resta valido; se ne aggiunge uno per le nuove tabelle (nessun grant ad `anon`).

## Lasciato al costruttore
- Struttura interna dello store e nomi dei metodi, purché simmetrici tra demo e produzione.
- Scelta tra service role e funzione pubblica per la lettura nel catalogo, purché nessuna tabella sia esposta ad `anon`.
- Durata esatta della cache.
- Testi dei toast.
- Generazione dello slug dal nome quando `id` non è fornito.

## Verifica (definizione di fatto)
- **Test RED → GREEN:**
  - un non admin riceve 403 su ogni `/api/admin/*`;
  - validazioni delle impostazioni;
  - catalogo effettivo (nascosti, ordine, Bestseller unico, ripiego sui default);
  - progetti esistenti invariati dopo modifica o eliminazione del template;
  - nessuna tabella esposta ad `anon` (controllo sulla migrazione).
- **Prova nel browser** su PC, telefono e tablet:
  - creazione template dall'editor;
  - pubblico/nascosto;
  - cambio Bestseller e video con effetto immediato sulla home.
- **Migrazione applicata allo staging** solo col via dell'utente; gli advisor di sicurezza Supabase non segnalano nulla di nuovo.
