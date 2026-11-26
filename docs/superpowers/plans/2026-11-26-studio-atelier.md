# Studio allineato al motore Atelier — piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lo studio mostra solo scelte e anteprime reali del motore Atelier: 10 template nuovi, miniature composte dai file veri, invito reale al centro, pannello riordinato, livello deciso dall'elemento più alto.

**Architecture:** Le regole di livello stanno in un modulo puro condiviso da server e studio (`src/web/atelier-tiers.js`). I template diventano preset Atelier nel catalogo; gli id vecchi restano come alias per bozze e dati esistenti. Una funzione di miniatura (`src/web/atelier-thumb.js`) compone strati di immagini a partire da `atelierAssets()` ed è usata da galleria, collezioni e tessere del pannello.

**Tech Stack:** Node ≥22 ESM, nessuna dipendenza, test `node --test`, HTML/CSS/JS vanilla nello studio.

**Spec:** `docs/superpowers/specs/2026-11-26-studio-atelier-design.md`

## Global Constraints
- Node ≥22, zero dipendenze npm, test `node --test`, `npm run verify` verde a fine di ogni task.
- TDD: il test fallisce prima dell'implementazione.
- Asset solo da percorsi chiusi (liste del catalogo); nessun valore del documento finisce in un URL senza essere passato da una lista.
- Progetti salvati restano validi; versioni pubblicate immutabili (il renderer vecchio `src/web/invite.js` resta per loro).
- Livelli: `essential`, `premium`, `luxury` (array `TIERS` esistente).
- Si può provare tutto; il blocco è solo alla pubblicazione (`canPublish`).
- Tessere accessibili: `<button>` con `aria-pressed` ed etichetta testuale.
- Nuovi file JS serviti dal server vanno nella lista dei file statici ammessi in `src/server/api.mjs` (cercare `'/atelier.js'`) e nello script `check` di `package.json`.
- Commit piccoli, messaggio in italiano, riga finale `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; niente push.

## Review Focus
- Bozza salvata con id di template vecchio (es. `amalfi-botanico`) o `engine:'classic'`: si apre nello studio già convertita, con testi intatti (Task 3).
- Documento con valori Atelier fuori lista o mancanti (progetti vecchi): miniature e livello usano i default senza errori (Task 1, Task 4).
- Account professionista `agency`/`studio` o licenza privata del livello giusto: nessuna barriera né bollini (Task 1, Task 7).
- "Sostituisci con alternative incluse" su un invito già entro il piano: non cambia nulla (Task 1).
- Carta blu notte nelle miniature: inchiostro chiaro leggibile sopra la texture scura (Task 4).

---

### Task 1: Livelli delle opzioni Atelier e controllo di pubblicazione

**Files:**
- Create: `src/web/atelier-tiers.js`
- Modify: `src/domain/invitations.mjs` (`canPublish`), `src/domain/catalog.mjs` (riesporta `ATELIER.tiers`), `src/server/api.mjs` (file statici), `package.json` (`check`)
- Test: `tests/atelier-tiers.test.mjs`, aggiornare `tests/invitations.test.mjs`

**Interfaces:**
- Produces:
  - `OPTION_TIERS = {envelope:{classic,square,folder,gate}, paper:{theme,ivory,…}, florals:{lemons,…}}` (valori sotto)
  - `requiredTier(design) -> {tier:'essential'|'premium'|'luxury', items:[{field:'envelope'|'paper'|'florals', id, tier}]}`: `items` contiene solo gli elementi sopra `essential`, ordinati per livello decrescente.
  - `includedAlternatives(design, tier) -> design`: nuovo oggetto; ogni elemento sopra `tier` torna all'alternativa inclusa (busta `classic`, carta `theme`, decori `lemons` se lo stile è `avorio-bordeaux`, altrimenti `hydrangea`); il resto è invariato.
  - `planTier(plan) -> tier`: `none|essential → essential`, `premium → premium`, `luxury → luxury`, `studio → premium`, `agency → luxury`.

Livelli (dallo spec):
- envelope: classic, square = essential; folder = premium; gate = luxury.
- paper: theme, ivory, white-cotton, linen, kraft = essential; handmade, cream-fiber, blush, pearl, parchment, lace = premium; navy, stars-embossed = luxury.
- florals: lemons, hydrangea, roses, tulips, sunflowers = essential; peony, edelweiss, pearls, goldleaf, grass, baroque = premium; artdeco = luxury.
- Valori mancanti o fuori lista contano come essential.

- [ ] **Step 1: Write the failing tests** in `tests/atelier-tiers.test.mjs`
  - `requiredTier({art:{envelope:'classic',paper:'theme',florals:'lemons'}}).tier === 'essential'` e `items` vuoto.
  - `requiredTier({art:{envelope:'folder',paper:'navy',florals:'lemons'}})` → tier `luxury`, `items` = `[{field:'paper',id:'navy',tier:'luxury'},{field:'envelope',id:'folder',tier:'premium'}]`.
  - `requiredTier({})` e `requiredTier({art:{envelope:'xxx'}})` → `essential`.
  - `includedAlternatives(d,'premium')` con gate + navy + peony → envelope `classic`, paper `theme`, florals `peony` invariato; `d` originale non modificato.
  - `includedAlternatives(d,'luxury')` restituisce un design profondamente uguale a `d`.
  - `planTier('agency')==='luxury'`, `planTier('studio')==='premium'`, `planTier('none')==='essential'`.
  - In `tests/invitations.test.mjs`: per un documento Atelier con cartella (premium), `canPublish(doc,{kind:'private',plan:'essential'})` → `allowed:false` con un problema che contiene `Cartella`; con plan `premium` → `allowed:true`. Un documento Atelier essential con licenza essential → `allowed:true` anche se `doc.design.envelope` (campo del vecchio motore) è premium.

- [ ] **Step 2:** `node --test tests/atelier-tiers.test.mjs tests/invitations.test.mjs` → FAIL (modulo inesistente).
- [ ] **Step 3:** Implementare `src/web/atelier-tiers.js` (puro, senza import da `src/domain`). In `canPublish`: se `doc.design?.engine==='atelier'` usare `requiredTier(doc.design)` confrontato con `planTier(entitlement.plan)` (rank su `TIERS`), messaggio `"<Etichetta>: richiede <tier>"`, e saltare sia il livello del template sia le opzioni del vecchio motore; altrimenti comportamento attuale. Le etichette vengono da una mappa `LABELS` nello stesso modulo (es. `folder:'Cartella con nastro'`, `navy:'Carta blu notte'`). Aggiungere `/atelier-tiers.js` ai file statici e allo script `check`. `ATELIER.tiers = OPTION_TIERS` nel catalogo.
- [ ] **Step 4:** `npm run verify` → tutto verde.
- [ ] **Step 5: Commit** `feat: livello deciso dall'elemento Atelier più alto`.

### Task 2: I 10 template nuovi con alias dei vecchi id

**Files:**
- Modify: `src/domain/catalog.mjs` (`TEMPLATES`, `templateById`, `makeInvitation`, rimuovere `THEME_BY_STYLE`), `src/server/api.mjs:108` e `src/server/store.mjs:58-59` (id di default)
- Test: riscrivere `tests/catalog.test.mjs` per la parte template; aggiornare i test che confrontano `templateId` o nomi dei template vecchi

**Interfaces:**
- Consumes: `requiredTier` (Task 1), `atelierDefaults` esistente.
- Produces: template `{id,name,collection,tier,description,palette,atelier:{theme,wax,art:{landscape,florals,envelope,paper},effects:{falling,travelerArt}}}`; `LEGACY_TEMPLATES` (id vecchio → nuovo); `templateById(id)` che risolve anche gli id vecchi; `makeInvitation(templateId='limoni-toscana')`.

Template (dallo spec; palette `paper,ink,accent,accentSoft,background`):

| id | name | collection | tier | theme | busta | carta | decori | paes. | cera | cade | elemento | palette |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| limoni-toscana | Limoni di Toscana | Acquerello botanico | essential | avorio-bordeaux | classic | theme | lemons | tuscany | burgundy | petals | set | #f3ece0 #3a2c26 #b08d57 #6e2b30 #ede3d4 |
| ortensie-lago | Ortensie sul Lago | Acquerello botanico | essential | bianco-salvia | square | theme | hydrangea | lake | sage | leaves | set | #fafaf7 #2f3a33 #7d8c6e #4e6150 #eef2ea |
| rose-acquerello | Rose d'Acquerello | Giardino | essential | avorio-bordeaux | classic | ivory | roses | tuscany | rose | petals | rosebud | #f8efe9 #4a3436 #c2a06b #9a5b5e #f1e4de |
| giardino-peonie | Giardino di Peonie | Giardino | premium | avorio-bordeaux | folder | blush | peony | tuscany | rose | peony | peonybud | #f8eeea #4a3436 #c2a06b #9a5b5e #f3e3de |
| stella-alpina | Stella Alpina | Montagna | premium | bianco-salvia | folder | handmade | edelweiss | lake | copper | edelweiss | edelweiss | #f5f1e8 #2f3a33 #8a7a5c #4e6150 #ece6d8 |
| barocco-pergamena | Barocco in Pergamena | Classico italiano | premium | avorio-bordeaux | classic | parchment | baroque | tuscany | burgundy | gold | ginkgo | #f2e6cc #3b2a1f #a8823e #6e2b30 #eadbb9 |
| foglie-oro | Foglie d'Oro | Oro e luce | premium | avorio-bordeaux | square | ivory | goldleaf | tuscany | gold | gold | goldleaf | #f6f0e4 #3a3024 #b8923a #6b5a2e #efe6d2 |
| spighe-campo | Spighe di Campo | Classico italiano | premium | bianco-salvia | square | white-cotton | grass | tuscany | black | green | leaf | #fbfaf6 #2b2a26 #9a8a62 #4a4636 #f0ede4 |
| velluto-notte | Velluto Notte | Notte | luxury | avorio-bordeaux | gate | navy | artdeco | lake | gold | gold | goldleaf | #1f2b38 #efe7d6 #c9a96a #e8d3a6 #26333f |
| perle-oro | Perle e Oro | Oro e luce | luxury | avorio-bordeaux | gate | pearl | pearls | lake | pearl | pearls | pearlflower | #f7f3ec #3a3329 #c2a46b #7a6a4a #efe8dc |

Alias: amalfi-botanico→limoni-toscana, mediterraneo→limoni-toscana, editorial-film→spighe-campo, modern-classic→foglie-oro, romantic-garden→giardino-peonie, noir-velvet→velluto-notte, heritage-italiano→barocco-pergamena, lago-sereno→ortensie-lago, alpine-promise→stella-alpina, pure-gold→perle-oro.

`makeInvitation` mantiene i campi del vecchio motore nel `design` con valori essential validi (`envelope:'classic', paper:'cotton-ivory', flap:'v-classic', stamp:'laurel', liner:'watercolor', emboss:'floral', opening:'soft', reveal:'watercolor'`, `wax` = cera del template), così `validateConfig` e il renderer vecchio restano coerenti. Poi applica `atelierDefaults(theme)` e sovrascrive `wax`, `palette`, `art`, `effects.falling`, `effects.travelerArt` dal template; `templateId` è sempre l'id nuovo.

- [ ] **Step 1: Write the failing tests**
  - `TEMPLATES.map(t=>t.id)` uguale alle 10 id nell'ordine della tabella.
  - Per ogni template: `validateConfig(makeInvitation(id)).valid===true`; `t.tier === requiredTier(makeInvitation(id).design).tier`; `renderAtelier(makeInvitation(id))` contiene `env-<busta>`.
  - `templateById('amalfi-botanico').id==='limoni-toscana'`; `makeInvitation('noir-velvet').templateId==='velluto-notte'`; `makeInvitation().templateId==='limoni-toscana'`.
  - Un documento salvato con `templateId:'pure-gold'` passa `validateConfig` (nessun "Template inesistente").
- [ ] **Step 2:** `node --test tests/catalog.test.mjs` → FAIL.
- [ ] **Step 3:** Implementare come da Interfaces; default `'limoni-toscana'` anche in `api.mjs` e `store.mjs`. Aggiornare i test esistenti che confrontano nomi o id dei template vecchi (cercare `amalfi-botanico`, `noir-velvet` in `tests/`): l'id passato a `makeInvitation` può restare vecchio grazie all'alias; vanno cambiate solo le asserzioni sul valore.
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: 10 template Atelier veri al posto di quelli vecchi`.

### Task 3: Conversione delle bozze vecchie all'apertura

**Files:**
- Modify: `src/domain/catalog.mjs` (nuova `convertToAtelier`), `src/web/app.js` (apertura del progetto nell'editor: cercare dove viene impostato `state.current`)
- Test: `tests/atelier-convert.test.mjs`

**Interfaces:**
- Consumes: `templateById`, `makeInvitation` (Task 2).
- Produces: `convertToAtelier(doc) -> {doc, changed:boolean}`. Se `doc.design?.engine==='atelier'` e l'id del template è già nuovo, restituisce `{doc, changed:false}` (stesso oggetto). Altrimenti restituisce un nuovo documento con `templateId` risolto, `design` = design di `makeInvitation(nuovoId)` + `monogram` del documento, e tutto il resto (couple, venue, schedule, rsvp, music, albumUrl, thankYou, sections, branding, title) copiato dal documento originale; `changed:true`.

- [ ] **Step 1: Write the failing tests**
  - Documento con `engine:'classic'`, `templateId:'noir-velvet'`, coppia "Anna & Luca" e un programma personalizzato → `changed:true`, `templateId:'velluto-notte'`, `design.engine:'atelier'`, `design.art.envelope:'gate'`, nomi e programma invariati, `validateConfig(...).valid===true`.
  - Documento Atelier con id nuovo → `changed:false` e stesso oggetto (`===`).
  - Documento Atelier con id vecchio `lago-sereno` → `changed:true`, `templateId:'ortensie-lago'`, `design.art` del documento conservato (non sovrascritto: se è già Atelier, cambia solo l'id).
- [ ] **Step 2:** `node --test tests/atelier-convert.test.mjs` → FAIL.
- [ ] **Step 3:** Implementare `convertToAtelier` nel dominio. Lo studio non importa `src/domain`, quindi esporre la conversione dal server (in `GET /api/projects/:id`, applicare `convertToAtelier` alla bozza restituita, senza salvarla) e, se `changed`, lo studio chiama `markModified()` così l'autosalvataggio salva la bozza convertita. I documenti pubblicati non passano da qui.
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: bozze vecchie convertite allo stile illustrato all'apertura`.

### Task 4: Miniature composte dai file veri

**Files:**
- Create: `src/web/atelier-thumb.js`, `scripts/atelier/folder_closed.py`, `src/web/assets/atelier/envelopes/folder-closed.webp`
- Modify: `src/web/studio.css`, `src/server/api.mjs` (file statici), `package.json` (`check`)
- Test: `tests/atelier-thumb.test.mjs`

**Interfaces:**
- Consumes: `atelierAssets(design)` da `src/web/atelier.js`.
- Produces: `atelierThumb(design, {label=''}={}) -> string` (HTML), radice `<div class="at-thumb env-<busta>[ dark]" style="--t-paper:url(...)">`, strati in ordine: carta (sfondo), busta chiusa, sigillo (assente per `folder`), decoro d'angolo (`.at-corner`), etichetta opzionale `<span class="at-label">`.

Busta chiusa per tipo: `classic` = `body` + `flapOut` del tema sovrapposti (patta in alto, 56,7% dell'altezza); `square` = `square-back` + `square-pocket` + `square-flap-out` (patta 51,4%); `gate` = `gate-closed`; `folder` = `envelopes/folder-closed.webp`.

`scripts/atelier/folder_closed.py <cartella assets-sorgente>`: legge `envelope/ribbon-folder/closed.webp`, ritaglia sul canale alfa e salva il file a 600 px di lato lungo, qualità 82.

- [ ] **Step 1: Write the failing tests**
  - Per `classic|square|gate|folder`: l'HTML contiene i file attesi della tabella sopra; `folder` non contiene `/assets/wax/`; gli altri sì.
  - `atelierThumb({art:{paper:'navy'}})` contiene la classe `dark` e `papers/navy.webp`.
  - `atelierThumb({})` non lancia eccezioni e usa i default.
  - `existsSync('src/web/assets/atelier/envelopes/folder-closed.webp')`.
- [ ] **Step 2:** `node --test tests/atelier-thumb.test.mjs` → FAIL.
- [ ] **Step 3:** Implementare; eseguire lo script per creare il file; CSS `.at-thumb` (rapporto 4:5, carta in `background`, busta centrata all'80% della larghezza, sigillo al 22% nella punta, decoro nell'angolo in alto a sinistra al 45% con `mix-blend-mode:multiply` solo per i decori dipinti, cioè lemons, hydrangea, roses, tulips e sunflowers; su `.dark` l'etichetta è chiara).
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: miniature degli inviti composte dai file veri`.

### Task 5: Galleria dei template e collezioni dello studio

**Files:**
- Modify: `src/web/app.js` (`templateGallery`, `studioCollections`, rimuovere `miniEnvelope` se non più usata), `src/web/studio.css`
- Test: riscrivere `tests/studio-design.test.mjs` (via i test sul mockup)

**Interfaces:**
- Consumes: `atelierThumb` (Task 4); i template arrivano già da `/api/catalog` (`state.templates`) con il campo `atelier`.
- Produces: card di galleria con `atelierThumb({...t.atelier, palette:t.palette})`, nome, collezione, bollino del livello; filtri per collezione (le 6 collezioni nuove); `studioCollections` mostra i 10 template, l'attivo evidenziato.

- [ ] **Step 1: Write the failing tests** (lettura del sorgente, come i test attuali)
  - `app.js` importa `atelierThumb` e lo usa in `templateGallery` e `studioCollections`.
  - `app.js` non contiene più `miniEnvelope(`, `collection-botanical.webp` né la lista fissa `['amalfi-botanico','editorial-film',…]`.
- [ ] **Step 2:** `node --test tests/studio-design.test.mjs` → FAIL.
- [ ] **Step 3:** Implementare. Le immagini in `src/web/assets/mockup/` non più referenziate da `app.js` restano su disco (non vanno cancellate in questo task).
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: galleria e collezioni con le miniature vere`.

### Task 6: Invito reale al centro dello studio

**Files:**
- Modify: `src/web/app.js` (`studioPhoneContent`, `studioFilmstrip`, `STUDIO_SCENES`, il layout centrale in `editorPage`), `src/web/studio.css`
- Test: `tests/studio-design.test.mjs`

**Interfaces:**
- Consumes: iframe `/preview` esistente (`#invite-preview`, `sendPreview()`), replay `/preview?replay=1`.
- Produces: centro = una cornice a forma di telefono `.studio-live-phone` con l'iframe `#invite-preview` sempre visibile (non solo in `previewMode`) e il pulsante `data-live-preview` con testo "Riproduci dalla busta".

- [ ] **Step 1: Write the failing tests**
  - `app.js` contiene `studio-live-phone` e `Riproduci dalla busta`; non contiene `studio-filmstrip`, `STUDIO_SCENES`, `studio-phone--closed`.
- [ ] **Step 2:** FAIL atteso.
- [ ] **Step 3:** Implementare. Su schermi stretti, dove oggi esiste `previewMode`, il comportamento resta: il telefono è la vista principale.
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: al centro dello studio l'invito reale`.

### Task 7: Pannello riordinato sulle scelte reali, bollini e riepilogo del livello

**Files:**
- Modify: `src/web/app.js` (`studioInspector`, `editorInspector`, `editorTabs`, `atelierPanel`, `handleAction`), `src/web/studio.css`
- Test: `tests/studio-design.test.mjs`, `tests/atelier-editor.test.mjs`

**Interfaces:**
- Consumes: `atelierThumb` (Task 4), `requiredTier`, `includedAlternatives`, `planTier`, `OPTION_TIERS` (Task 1).
- Produces:
  - Scheda **Stile** (`data-inspector-mode="style"`):
    - Busta: 4 tessere `studioTile` con `atelierThumb`;
    - Carta: 13 campioni con la texture vera, `papers/<id>.webp` oppure `paper.webp` del tema per `theme`;
    - Stile e colori: 2 stili e 12 cere con l'immagine `waxSealAsset`;
    - Decori: 12 tessere con `florals/<id>/corner-tl.webp`;
    - Paesaggio: 2 tessere con `vista-<id>.webp` del tema;
    - Posizioni: le 3 select attuali.

    Ogni tessera sopra il piano mostra `<i class="tier-badge">Premium</i>` o `Lusso`.
  - Scheda **Contenuto**: invariata.
  - Scheda **Interazione**: cosa cade, quantità, elemento lungo il programma, quale elemento, grana, fogli strappati, illustrazioni che si dipingono, più gli accordion esistenti di musica, RSVP, countdown, mappa e programma.
  - Scheda **Avanzate**: marchio, gestione, sezioni (senza "Materiali e patte").
  - Riepilogo `.tier-summary` sopra il pannello: "Questo invito richiede <Livello> per: <etichette>", visibile solo se il livello supera il piano, con il pulsante `data-replace-included` "Sostituisci con alternative incluse".
  - Piano del progetto: professionista → `state.me.entitlement.plan`; privato → licenza del progetto (stessa sorgente di `plansPage`); passato da `planTier`.
  - Rimossi dallo studio: le schede `envelope`, `seal`, `style` del vecchio motore e il pulsante `data-enable-atelier`.

- [ ] **Step 1: Write the failing tests**
  - `app.js` contiene `tier-summary`, `data-replace-included`, `tier-badge`, `atelierThumb(` nella scheda Stile, i percorsi `design.art.envelope`, `design.art.paper`, `design.art.florals`, `design.art.landscape`, `design.wax`, `design.theme`, `design.effects.falling`, `design.effects.amount`, `design.effects.travelerArt`.
  - `app.js` non contiene `studio-emboss-options`, `studio-envelope-options`, `data-enable-atelier`, `['arch','Arco'`.
- [ ] **Step 2:** FAIL atteso.
- [ ] **Step 3:** Implementare. `data-replace-included`: `state.undo.push(structuredClone(doc))`, applica `includedAlternatives(doc.design, piano)`, `markModified()`, ridisegna. Scegliere un'opzione oltre il piano è consentito: cambia solo il riepilogo.
- [ ] **Step 4:** `npm run verify` → verde.
- [ ] **Step 5: Commit** `feat: pannello dello studio sulle scelte reali con livello dal vivo`.

### Task 8: Documenti di progetto, prova reale e deploy

**Files:**
- Modify: `CLAUDE.md`, `docs/DESIGN_PARITY.md`

- [ ] **Step 1:** In `CLAUDE.md` sostituire "Preservare 10 template e parametri catalogo…" con "I 10 template sono preset del motore Atelier (spec 2026-11-26-studio-atelier-design); versioni pubblicate immutabili". Sostituire il blocco "Mockup grafico approvato — fonte vincolante" con "Lo studio riflette le scelte reali del motore Atelier: niente scelte senza effetto, miniature composte dai file veri". Aggiornare `docs/DESIGN_PARITY.md` allo stesso modo, con una sezione datata 26/11/2026.
- [ ] **Step 2:** Avviare la demo locale (`NODE_ENV=development DEMO_MODE=true HOST=127.0.0.1 PORT=4174 node src/server/index.mjs`). In un browser 390×844 e 1440×900 verificare:
  - galleria con 10 miniature diverse;
  - creazione di un invito da "Velluto Notte";
  - centro con l'invito reale;
  - cambio di busta e carta dal pannello visibile subito al centro;
  - bollini e riepilogo con un piano essential (`/api/demo/entitlement`);
  - "Sostituisci con alternative incluse";
  - una bozza vecchia convertita.

  Nessun errore in console. Chiudere browser e server.
- [ ] **Step 3:** `npm run verify` → verde. Commit `docs: lo studio riflette le scelte reali del motore Atelier`.
- [ ] **Step 4:** Deploy su staging: `node --env-file=.env scripts/deploy-staging.mjs`, attendere READY.
