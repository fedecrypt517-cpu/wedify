# Piattaforma inviti matrimoniali interattivi — Specifica di progetto v1

**Data:** 20 novembre 2026  
**Stato:** approvata dall’utente; documento di riferimento per la realizzazione.  
**Metodo:** Superpowers — progettazione prima dell'implementazione.

## 1. Obiettivo
Creare una piattaforma web mobile-first per progettare, personalizzare, pubblicare e gestire inviti di matrimonio interattivi. L'esperienza dell'ospite deve essere cinematografica e fotorealistica: busta chiusa, sigillo in ceralacca personalizzato, tocco per romperlo, bagliore e apertura animata, invito che emerge, contenuti che si rivelano durante lo scorrimento. Non deve sembrare un cartoon né un semplice video o una landing page statica.

Due utenze nello stesso motore di editing: (1) privati in self-service, con pagamento unico per matrimonio; (2) sale ricevimenti, wedding planner e agenzie con abbonamenti e dashboard multi-cliente. L'editor è parametrico anche per i privati; i piani sbloccano librerie e capacità aggiuntive, non la sola facoltà di modificare il template.

## 2. Esperienza dell'invitato — flusso concordato
1. Accesso tramite link web, ottimizzato per smartphone. Inizialmente una busta realistica chiusa mostra un sigillo in ceralacca personalizzato. Nessuna musica parte prima dell'interazione.
2. Il tocco sul sigillo avvia **insieme** la rottura visiva del sigillo, un effetto luminoso e un'unica traccia musicale. L'apertura della patta e l'estrazione dell'invito sono animate.
3. Il biglietto mostra decorazioni e scritte con reveal progressivo; un'indicazione discreta invita a scorrere in basso.
4. Lo scroll rivela nell'ordine: countdown dinamico; location e fotografie integrate nello stile; mappa con apertura nelle app di navigazione; timeline della giornata; QR e link all'album fotografico Google condiviso; RSVP interattivo con sigillo dinamico; ringraziamenti.
5. La traccia continua su tutte le sezioni, va in loop e ha un controllo audio discreto. Volume, brano, punto iniziale e dissolvenza sono configurabili dall'editor. Se il browser blocca l'avvio, mostrare un comando esplicito senza bloccare l'invito.
6. Accessibilità: stato comprensibile senza audio, modalità riduzione animazioni, controlli da tastiera, testi leggibili, moduli utilizzabili anche senza effetti avanzati.

**Nota funzionale:** il QR dell'album rimanda a Google Foto o a un altro album condiviso configurato dai proprietari. La piattaforma non promette di trasferire o conservare autonomamente le fotografie di Google. La possibilità di aggiungere foto dipende dai permessi di condivisione dell'album esterno.

## 3. Asset e identità visiva — vincoli da preservare
- Conservare i **5 stili storici** e i prototipi esistenti come riferimenti da evolvere, senza riscriverne arbitrariamente colori o identità. Riferimenti precedenti: `invito_matrimonio_interattivo.html`, `invito_matrimonio_3d.html`.
- Lancio con **10 template finiti ma parametrizzabili**; varianti stilistiche comprendono Amalfi e acquerello botanico, editoriale fotografico, modern classic, romantic garden, noir e velvet, heritage. Ogni collezione ha propria grammatica di apertura, materiali e reveal; non basta cambiare la tinta dello sfondo.
- Libreria parametrica prevista dai requisiti precedenti: **8 forme di buste, 12 materiali di carta, 6 geometrie di patta, 12 varianti di ceralacca, 10 timbri, 20 liner, 20 rilievi, 5 animazioni di apertura e 8 animazioni reveal**. Le combinazioni vanno sottoposte a regole di compatibilità e controlli di composizione.
- Materiali prioritari: carta cotone, Amalfi/artigianale, velluto/soft-touch, varianti di cotone. Caratteristiche osservabili: spessore, fibrosità, rugosità, microombre, embossing/debossing, illuminazione credibile. Ceralacca con forma organica, riflessi, bordo irregolare, timbro in rilievo, frammentazione plausibile.
- Asset isolati e puliti, senza fondali o effetti permanenti, per essere composti nel motore; preferire sorgenti ad alta risoluzione e versioni ottimizzate per il web. I preview possono avere illuminazione scenica, gli asset di base no.

## 4. Approcci tecnici valutati

### A. Tutto 3D in tempo reale
Massima libertà geometrica, ma complessità elevata, costo di contenuti e rischio di prestazioni insufficienti sui telefoni. **Non scelto**.

### B. Solo animazioni bidimensionali / 2.5D
Semplice e leggero, ma con rischio di rottura dell'illusione tridimensionale nei sigilli, rilievi e apertura. **Non scelto**.

### C. Motore ibrido, scelto
Combinazione di **geometria 3D reale per elementi decisivi** (patta, profondità busta, carta e sigillo/rottura), **materiali PBR e texture fotorealistiche**, asset renderizzati ad alta qualità per ornamenti, e **animazioni web leggere** per reveal, scroll e sezioni informative. Non equivale a ridurre lo stile visivo a elementi piatti: l'estetica finale deve restare fotorealistica e tridimensionale.

Motore proposto: rendering realtime 3D circoscritto all'apertura; compositor per livelli e transizioni; UI e moduli HTML accessibili; caricamento progressivo e fallback coerenti visivamente quando WebGL non funziona. La tecnologia puntuale (es. Three.js o alternativa, framework frontend, database, hosting) è una scelta di implementazione da valutare nel piano con prototipi e misure, non un requisito già approvato.

## 5. Editor parametrico
Stesso core di progetto e di rendering per due interfacce:
- **Self-service:** scelta del template, controlli guidati su busta, patta, materiali, ceralacca, timbro, liner, embossing, decorazioni, palette, testi, fotografie, musica e sezioni; preview del link mobile, salvataggio bozze, pubblicazione.
- **Professionale:** funzionalità precedenti più gestione livelli, composizione fine, varianti riutilizzabili, gestione più matrimoni, collaborazione con sposi, libreria asset e regolazione delle animazioni.
- **Entitlement per acquisto:** gli elementi premium possono essere provati in anteprima; la pubblicazione deve verificare il piano e indicare con trasparenza gli eventuali upgrade necessari. Il progetto non va modificato o degradato silenziosamente.
- **Dati strutturati:** template + parametri + asset + contenuti + azioni + varianti + stato di pubblicazione. Una modifica a un template di catalogo non deve alterare retroattivamente gli inviti già pubblicati.
- **Anteprima:** riproduzione dell'esperienza dal tocco del sigillo allo scroll con musica; la qualità del preview e della pagina pubblica deve essere sostanzialmente equivalente.

## 6. RSVP e distribuzione
- **Modalità generale:** un link condivisibile, l'ospite inserisce nome e dettagli per confermare.
- **Modalità personalizzata:** link separato con token non indovinabile per persona, coppia o famiglia; saluto e partecipanti associati al token.
- Entrambe le modalità possono coesistere nello stesso evento.
- Gestione proposta: presenza, numero accompagnatori autorizzati, bambini, note alimentari, scadenza risposta, aggiornamenti, duplicati e dashboard aggregata; esportazione dei dati solo a utenti autorizzati.
- **Nessun invio automatico** via WhatsApp, email o SMS. La dashboard genera, copia ed eventualmente esporta link/QR da inviare manualmente.
- Misure richieste: minimizzazione dei dati personali, controlli accessi, protezione contro abuso/spam, politiche di conservazione e cancellazione, informativa privacy e gestione conforme al quadro normativo applicabile.

## 7. Commerciale
### Privati (pagamento unico)
Tre fasce proposte: Essential, Premium, Luxury, con differenze di catalogo, effetti, materiali e funzionalità. Nessun rinnovo automatico. Periodo online incluso misurato dalla **data del matrimonio**, con estensioni a pagamento di durata definita. Le cifre e le durate **non sono ancora approvate** (ipotesi discusse: 6/12/24 mesi rispettivamente e proroghe da 6/12 mesi).

### Professionisti (abbonamento)
Piani mensili/annuali per eventi attivi, utenti, componenti disponibili, collaborazione e gestione clienti. I limiti esatti sono da definire nel listino.

### White Label Plus (add-on opzionale)
Due modalità **entrambe richieste**: (a) una tantum per singolo matrimonio; (b) supplemento mensile/annuale per intero account professionale. Rimozione brand piattaforma, brand dell'agenzia e possibilità di dominio personalizzato. Il dominio va convalidato e configurato con adeguata gestione HTTPS; gli eventuali costi non devono essere nascosti.

## 8. Architettura logica proposta
- **Catalogo asset/template:** asset versionati, classificazione materiali/stili/compatibilità, metadata dei diritti d'uso.
- **Progetti/editor:** salvataggio parametrico, duplicazione, versioni pubblicate, gestione elementi sbloccati per piano.
- **Runtime invitato:** solo asset necessari, apertura animata, audio e scroll; RSVP separato dalla UI grafica.
- **Servizi applicativi:** autenticazione editor, permessi matrimoniali, invitati e link tokenizzati, RSVP, abbonamenti/pagamenti, durata e scadenza, immagini e musica.
- **Back office:** moderazione asset, amministrazione clienti, prezzi e catalogo, supporto.
- **Infrastruttura:** CDN per asset, ottimizzazione texture/immagini, prefetch della prima scena, logging tecnico rispettoso della privacy, backup e ripristino.

## 9. Qualità e criteri di accettazione
1. Una busta apre e chiude coerentemente nei dispositivi mobile principali; sigillo, rilievo, patta, carta e luce appaiono fisicamente credibili, senza look cartoon.
2. Il tocco avvia una sola apertura e tenta la partenza della musica, senza sovrapposizioni, doppie RSVP o transizioni bloccate.
3. Tutte le sezioni compaiono nello scroll; countdown e data rispettano il fuso scelto per il matrimonio.
4. Un invitato può compilare RSVP dai link generale o personale; i dati sono isolati per evento e visibili soltanto a chi ne ha diritto.
5. Acquisti e abbonamenti abilitano esattamente i componenti previsti e la durata; scadenze ed estensioni non cancellano immediatamente contenuti non esportati.
6. La pagina resta fruibile con rete lenta, riduzione movimenti o mancata disponibilità WebGL/audio.
7. Tutti i 10 template finali rispettano la propria identità visiva e mantengono componenti sostituibili senza ricomporre da zero ogni animazione.

## 10. Fasi di sviluppo consigliate (non ancora piano esecutivo)
1. **Spike visuale:** dimostrazione dell'apertura di una busta e frattura del sigillo in 3D, comparata su smartphone reale; non sostituisce il prodotto finale.
2. **Motore parametrico:** schema dei componenti, materiali e compatibilità; editor e anteprima.
3. **Esperienza completa:** sezioni e animazioni di scroll, musica, Google Foto e RSVP.
4. **Pubblicazione e piattaforma:** link, pagamenti, dashboard B2C/B2B, White Label e durata.
5. **Lancio e hardening:** 10 template, test visivi/performance, sicurezza, accessibilità e onboarding.

## 11. Limiti espliciti della prima versione
- L'output primario è **un link web interattivo**, non l'esportazione video.
- Nessun invio automatico di inviti.
- Nessuna promessa di upload foto direttamente sulla piattaforma: integrazione iniziale via link/QR ad album esterno.
- Nessun rendering 3D permanente per ogni sezione; il 3D effettivo è concentrato dove conferisce valore visivo, senza sacrificare l'aspetto iperrealistico del risultato.

## 12. Decisioni ancora da fissare
- Listino e quote dei piani, durata definitiva delle pubblicazioni e delle estensioni.
- Dettagli gestionali RSVP (deadline, categorie ospiti, modifica e download) e regole di accesso dei collaboratori.
- Hosting, stack tecnologico, browser target, budget di infrastruttura e licenze per brani musicali/font/grafiche.
- Comportamento in scadenza e politica di retention/esportazione dei dati.

**Richiesta di approvazione:** confermare questa specifica come base per il successivo piano tecnico. Le decisioni aperte possono essere parametrizzate nel back office e definite prima della messa in vendita, senza bloccare la progettazione del motore visivo.
