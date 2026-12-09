# Pilota Fiabesco (portone, cielo dal giorno alla notte) — piano di implementazione

> **Per chi esegue:** SOTTO-SKILL OBBLIGATORIA: superpowers:executing-plans (o subagent-driven-development). I passi usano le caselle (`- [ ]`).

**Obiettivo:** primo dei template a tema, «Il Castello sul Lago» (Fiabesco). Si apre con un portone ad arco che si spalanca a strati, ha decori e cadute propri e lo sfondo che va dal giorno alla notte.

**Architettura:** il portone è una variante della busta `gate`, che ha già due ante in `rotateY` e la luce dall'interno. Cambiano tre cose: immagini prese da `/assets/atelier/openings/portone/`, ante non specchiate (metà sinistra e metà destra della stessa foto) e un retro proprio. Il cielo è un solo gradiente su `main`, con 5 tappe che il template mette in `layout.skyStops`. Il preset del template impara a portare `layout`.

**Tecnologie:** JS a moduli ES, `node:test`, CSS; Python con PIL per i ritagli (`scripts/atelier/`).

**Spec:** `docs/superpowers/specs/2026-12-09-nuovi-stili-aperture-design.md`

## Vincoli globali
- TDD (prima il test che fallisce); `npm run verify` resta verde (531+ test).
- Versioni pubblicate immutabili; i 18 template esistenti non cambiano.
- Lo studio mostra solo ciò che esiste; miniature dai file veri (`atelier-thumb.js`); livello deciso dall'elemento più alto (`atelier-tiers.js`).
- `prefers-reduced-motion`: l'apertura salta direttamente alla rivelazione (`open(skip)` già lo fa).
- Asset con cache di 1 ora: un file rifatto prende un nome nuovo.
- Niente stile cartoon, niente persone riconoscibili né marchi; niente copie di disegni o composizioni di Occavia.
- Server locale sulla porta 4302, da chiudere dopo l'uso; non toccare la 4199. Deploy solo con `node --env-file=.env scripts/deploy-staging.mjs`, solo a fine lavori e con il permesso dell'utente.
- Non committare `deploy/providers.production.mjs`.

## Punti da sorvegliare
1. **Dati non validi:** `art.envelope='portone'` con `skyStops` mancanti o con valori che non sono colori. L'invito si apre comunque, senza cielo (nessun CSS iniettato), e `validateConfig` rifiuta i valori non validi. Test nel task 3.
2. **Testo leggibile di notte:** le ultime sezioni sul blu notte devono avere l'inchiostro chiaro, altrimenti RSVP e ringraziamenti diventano illeggibili. Test nel task 3.
3. **Cambio di template:** passando da «Il Castello sul Lago» a un template senza cielo, `layout.sky` e `skyStops` non devono restare attivi. Test nel task 5.
4. **Gate esistente:** Velluto Notte e Perle e Oro si aprono e si vedono esattamente come prima (ante specchiate, stessi file). Test nel task 2.
5. **Movimento ridotto:** il portone non anima nulla. Coperto dal ramo `reduce` di `open()`; verifica manuale nel task 6.

---

### Task 1: Kit di prompt per ChatGPT (Fiabesco)

**File:**
- Crea: `docs/atelier/prompt-kit/fiabesco.md`

**Interfacce:**
- Produce l'elenco dei file grezzi che l'utente consegna in `scripts/atelier/raw/fiabesco/` (cartella esclusa dal deploy; controlla `.gitignore` e `scripts/` del deploy):
  - `portone-chiuso.png` (verticale 1024×1536, portone ad arco chiuso a tutto schermo, simmetrico, fessura centrale verticale esattamente a metà);
  - `portone-dentro.png` (1024×1536, scena oltre il portone: viale del giardino verso il castello sul lago, luce calda);
  - `portone-retro.png` (1024×1536, retro delle ante: legno chiaro con borchie);
  - `castello-lago.png` (orizzontale 1536×1024, castello bianco su un lago con montagne e glicine, giorno);
  - `castello-notte.png` (1536×1024, stessa scena al chiaro di luna, per il countdown);
  - `padiglione.png` (1024×1024, padiglione di glicine in riva al lago, per la location);
  - `angolo.png` (1024×1024, angolo di glicine e rose, soggetto in alto a sinistra);
  - `divisorio.png` (1536×512, tralcio orizzontale di glicine);
  - `bordo.png` (512×1536, tralcio verticale);
  - `stelle.png` (1024×1024, 4 stelline e granelli dorati separati e ben distanziati);
  - `lucciola.png` (1024×1024, una lanterna o lucciola luminosa).

  Regole valide per tutti i file:
  - tutti tranne `portone-*`, `castello-*` e `padiglione` (che sono scene piene) vanno su **fondo bianco piatto #FFFFFF**;
  - nessun testo, nessuna persona riconoscibile.

- [ ] **Passo 1:** scrivi la tavola di stile: acquerello pittorico fiabesco, luce dorata, palette in esadecimale (`#f7f2ec`, `#3a3150`, `#c9a96a`, `#7d6aa6`, `#efe6f0`), da evitare cartoon, contorni neri, neon e testi. Il primo blocco va copiato per primo in ogni chat; poi un prompt per file (soggetto, formato, fondo, composizione), con la frase «stesso stile dell'immagine di riferimento» da usare dopo la prima immagine.
- [ ] **Passo 2:** aggiungi una sezione «Controllo prima di consegnare»: fessura del portone centrata, nessun bordo tagliato, fondo davvero bianco, uso commerciale consentito dal proprio piano ChatGPT.
- [ ] **Passo 3:** commit (`docs: kit di prompt Fiabesco`) e **consegna il kit all'utente**. I task 2–5 possono andare avanti con i segnaposto; il task 6 aspetta i file.

### Task 2: Apertura «portone» nel motore

**File:**
- Modifica: `src/domain/catalog.mjs:94` (`ATELIER.envelopes` + `'portone'`)
- Modifica: `src/web/atelier.js:12` (`ENVELOPES`), `atelierAssets` (righe 34–42), `stageScene` (riga 163), `open()` (riga 333)
- Modifica: `src/web/atelier.css` (dopo la riga 269, blocco «due ante a schermo intero»)
- Modifica: `src/web/atelier-tiers.js:6,12` (portone in `premium`, etichetta «Portone del castello»)
- Modifica: `src/web/atelier-thumb.js:14` (miniatura `portone`)
- Crea: `src/web/assets/atelier/openings/portone/{closed,inner,back}.webp` come **segnaposto**: copie di `envelopes/gate-closed.webp`, `gate-inner.webp`, `gate-liner.webp`. Il task 6 le sostituisce con i file veri e nomi nuovi.
- Test: `tests/opening-portone.test.mjs`

**Interfacce:**
- Produce: `atelierAssets(d).doors` = `{closed,inner,back,mirror:boolean}` per `envelope ∈ {'gate','portone'}`, altrimenti `null`. Per `gate`: i file `envelopes/gate-*.webp` di oggi e `mirror:true`. Per `portone`: `/assets/atelier/openings/portone/{closed,inner,back}.webp` e `mirror:false`.
- Produce: `stageScene` disegna le ante per ogni `a.doors`; il contenitore ha classe `gate`, più `split` se `!mirror`.
- Produce: in `open()` il ramo delle ante vale per `a.doors` e non solo per `env==='gate'`.

- [ ] **Passo 1: test che fallisce**

```js
test('Portone: due ante non specchiate dai file del portone, retro proprio (09/12/2026)',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.art.envelope='portone';
 assert.ok(validateConfig(d).valid);
 const html=renderAtelier(d,{});
 assert.match(html,/<div class="gate split">/);
 assert.match(html,/<img class="inner" src="\/assets\/atelier\/openings\/portone\/inner\.webp"/);
 assert.equal((html.match(/openings\/portone\/closed\.webp/g)||[]).length,2,'stessa foto, metà diverse');
 assert.match(css,/\.atelier \.gate\.split \.panel\.r \.face>img\{right:0;transform:none\}/,'anta destra non specchiata');
 assert.match(css,/\.atelier \.gate\.split \.panel \.back\{[^}]*background:var\(--a-door-back\)/);
 assert.equal(tierOf('envelope','portone'),'premium');
 assert.match(atelierThumb(d.design),/openings\/portone\/closed\.webp/);
});
test('Gate di sempre invariato: ante specchiate e file envelopes/gate-*',()=>{
 const d=makeInvitation('velluto-notte');const html=renderAtelier(d,{});
 assert.match(html,/<div class="gate">/);assert.doesNotMatch(html,/openings\//);
 assert.match(html,/envelopes\/gate-closed\.webp/);
});
```
Usa le funzioni esportate da `atelier-tiers.js` e `atelier-thumb.js` con i loro nomi reali: leggili prima. `tierOf` e `atelierThumb` qui sopra sono indicativi.

- [ ] **Passo 2:** `node --test tests/opening-portone.test.mjs`. Atteso: FAIL (`Motore invito non valido`, oppure il match `gate split` non trovato).
- [ ] **Passo 3:** implementa con le interfacce sopra. Il retro del portone passa come variabile `--a-door-back:url(...)` sul contenitore dell'atelier, accanto a `--a-liner`. Il sigillo resta al centro, a cavallo della fessura, come nel `gate`.
- [ ] **Passo 4:** `node --test tests/opening-portone.test.mjs`. Atteso: PASS. Poi `npm run verify`. Atteso: tutto verde.
- [ ] **Passo 5:** commit `feat(atelier): apertura a portone (ante non specchiate)`.

### Task 3: Cielo dal giorno alla notte

**File:**
- Modifica: `src/domain/catalog.mjs`, validazione del layout vicino alla riga 218, dove sono validati `eclipse`, `amp` e `heights`
- Modifica: `src/web/atelier.js`, `renderAtelier` (riga 198, classi e stile del contenitore) e `section()` (riga 81)
- Modifica: `src/web/atelier.css`
- Test: `tests/sky-daynight.test.mjs`

**Interfacce:**
- Produce: `design.layout.sky ∈ {'daynight'}` (facoltativo) e `design.layout.skyStops`, un array di **esattamente 5** colori validati con `safeCssColor`.
- Produce: con entrambi validi, il contenitore ha la classe `sky-daynight` e lo stile `--sky0..--sky4`. Le **ultime due sezioni renderizzate** hanno la classe `night`, con l'inchiostro chiaro di `DARK_INK`.

- [ ] **Passo 1: test che fallisce**

```js
const STOPS=['#f7f2ec','#f3dcc8','#d9b1aa','#9d8cc0','#3f4677'];
test('Cielo: gradiente su tutto l’invito, ultime due sezioni con inchiostro chiaro',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.layout.sky='daynight';d.design.layout.skyStops=STOPS;
 assert.ok(validateConfig(d).valid);const html=renderAtelier(d,{});
 assert.match(html,/class="atelier [^"]*sky-daynight[^"]*"[^>]*style="[^"]*--sky0:#f7f2ec;--sky1:#f3dcc8;--sky2:#d9b1aa;--sky3:#9d8cc0;--sky4:#3f4677/);
 const secs=[...html.matchAll(/<section class="([^"]+)" data-section="([^"]+)"/g)];
 assert.deepEqual(secs.slice(-2).map(m=>/\bnight\b/.test(m[1])),[true,true]);
 assert.ok(secs.slice(0,-2).every(m=>!/\bnight\b/.test(m[1])));
 assert.match(css,/\.atelier\.sky-daynight main\{[^}]*background-image:linear-gradient\(var\(--sky0\),var\(--sky1\),var\(--sky2\),var\(--sky3\),var\(--sky4\)\)/);
 assert.match(css,/\.atelier \.night\{[^}]*--ink:#efe7d6/);
});
test('Cielo: valori non validi rifiutati, assenti = nessun cielo',()=>{
 const d=makeInvitation('amalfi-botanico');assert.doesNotMatch(renderAtelier(d,{}),/sky-daynight|--sky0/);
 d.design.layout.sky='daynight';d.design.layout.skyStops=['#fff','red;}x{'];assert.ok(!validateConfig(d).valid);
 assert.doesNotMatch(renderAtelier(d,{}),/sky-daynight/,'il renderer non si fida del documento');
 d.design.layout.skyStops=STOPS;d.design.layout.sky='notte';assert.ok(!validateConfig(d).valid);
});
```
Prima di scrivere le regex, controlla il nome reale della variabile dell'inchiostro (`--ink` o simile) in `atelier.css` e come `DARK_INK` viene applicato.

- [ ] **Passo 2:** esegui il test. Atteso: FAIL.
- [ ] **Passo 3:** implementa. Il gradiente si fonde con la carta tramite `background-blend-mode:multiply` sopra l'immagine della carta già presente su `main`. Non toccare le sezioni senza cielo.
- [ ] **Passo 4:** test PASS, poi `npm run verify` verde.
- [ ] **Passo 5:** commit `feat(atelier): cielo dal giorno alla notte`.

### Task 4: Set di decori «fiaba» e caduta di stelle

**File:**
- Modifica: `src/web/atelier.js:15-21` (`SETS`, `TRAV`, `FALL`)
- Modifica: `src/domain/catalog.mjs:92,96` (`ATELIER.falling` + `'stars'`, `ATELIER.travelerArt` + `'lucciola'`)
- Modifica: le liste di scelte dello studio, se elencano set, cadute o elementi con etichette (cerca `travelerArt` e `falling` in `src/web/app.js` e `atelier-tiers.js`): etichette «Fiaba», «Polvere di stelle», «Lucciola»
- Crea: i segnaposto `src/web/assets/atelier/florals/fiaba/{corner-tl,corner-br,divider,border}.webp` (copie di `florals/pearls/*`) e `pieces/{stars-0..3,lucciola}.webp` (copie di `pieces/goldleaf-0..3` e `goldleaf-2`)
- Test: `tests/fiaba-set.test.mjs`

**Interfacce:**
- Produce: `SETS.fiaba={border:1,div:1,fall:'stars',trav:'lucciola'}`, `FALL.stars=G('stars',4)`, `TRAV.lucciola='lucciola'`.

- [ ] **Passo 1: test che fallisce.** Con `art.florals='fiaba'` e `effects.falling='stars'` il documento è valido. `atelierAssets` restituisce `cornerTl` = `/assets/atelier/florals/fiaba/corner-tl.webp`, `divider` e `border` dello stesso set, `leaves` = i 4 percorsi `pieces/stars-N.webp`, `traveler` = `pieces/lucciola.webp`. Tutti i file esistono (`existsSync`).
- [ ] **Passo 2:** esegui il test. Atteso: FAIL.
- [ ] **Passo 3:** implementa.
- [ ] **Passo 4:** test PASS, poi `npm run verify` verde.
- [ ] **Passo 5:** commit `feat(atelier): set fiaba e polvere di stelle`.

### Task 5: Template «Il Castello sul Lago»

**File:**
- Modifica: `src/domain/catalog.mjs`:
  - `tpl` accetta un `layout` facoltativo in fondo;
  - `templateDesign` (riga 197) fa merge di `layout:{...base.layout,...t.atelier.layout}`;
  - nuova voce in `TEMPLATES`;
  - registrazione di `castello-lago` in `PANO` e di `castello-padiglione` in `VENUES` (in `atelier.js:11`).
- Modifica: `src/web/app.js:89` `templatePreview`, stesso merge di `layout`.
- Modifica: `src/web/app.js:774`, cambio di template: il layout del template nuovo sostituisce `sky` e `skyStops` del vecchio (rimuovili se il nuovo non li ha).
- Crea i segnaposto: `src/web/assets/atelier/landscapes/castello-lago.webp`, `landscapes/castello-notte.webp`, `venues/castello-padiglione.webp` (copie di `landscapes/lago-borgo.webp`, `avorio-bordeaux/dusk-lake.webp`, `venues/glicine.webp`).
- Aggiorna: `CLAUDE.md`, sezione «Decisioni già approvate». Scrivi che i template a tema possono aprirsi con un'apertura a tema (portone, tenda…), con il sigillo dove c'è, e che il numero dei template passa da 18 a 19.
- Test: `tests/template-castello.test.mjs`

**Interfacce:**
- Consuma: `portone` (task 2), `layout.sky`/`skyStops` (task 3), `fiaba`/`stars`/`lucciola` (task 4).
- Produce la voce:
  `tpl('castello-lago','Il Castello sul Lago','Fiabe e stagioni','premium','Portone tra glicine e rose, castello sul lago, dal giorno al chiaro di luna',['#f7f2ec','#3a3150','#c9a96a','#7d6aa6','#efe6f0'],'avorio-bordeaux','gold','portone','pearl','fiaba','castello-lago','stars','lucciola',null,{sky:'daynight',skyStops:['#f7f2ec','#f3dcc8','#d9b1aa','#9d8cc0','#3f4677']})`
  con `art.venueArt='castello-padiglione'` e `art.duskArt='castello-notte'`. Aggiungi `castello-notte` a `PANO`, così `dusk()` lo trova.

- [ ] **Passo 1: test che fallisce**

```js
test('Il Castello sul Lago: preset completo e valido',()=>{
 const d=makeInvitation('castello-lago');assert.ok(validateConfig(d).valid);
 assert.equal(d.design.art.envelope,'portone');assert.equal(d.design.layout.sky,'daynight');
 assert.equal(d.design.art.florals,'fiaba');assert.equal(d.design.effects.falling,'stars');
 const html=renderAtelier(d,{});
 assert.match(html,/landscapes\/castello-lago\.webp/);assert.match(html,/venues\/castello-padiglione\.webp/);assert.match(html,/landscapes\/castello-notte\.webp/);
 assert.equal(templateById('castello-lago').collection,'Fiabe e stagioni');
});
test('Template esistenti: nessun layout nuovo',()=>{
 for(const id of ['limoni-toscana','velluto-notte','rosa-avorio'])assert.equal(makeInvitation(id).design.layout.sky,undefined);
});
```
Aggiungi un test per il cambio di template. Simula la logica di `app.js:774` estraendola in una funzione pura esportata, se oggi non è testabile, oppure verifica la funzione di merge: passando da `castello-lago` a `limoni-toscana`, `layout.sky` deve sparire.

- [ ] **Passo 2:** esegui il test. Atteso: FAIL.
- [ ] **Passo 3:** implementa e aggiorna `CLAUDE.md`. Controlla i test che contano i template (`grep -rn "18\|TEMPLATES.length" tests`) e aggiornali a 19.
- [ ] **Passo 4:** test PASS, poi `npm run verify` verde.
- [ ] **Passo 5:** commit `feat(catalogo): template Il Castello sul Lago`.

### Task 6: Asset veri, ritagli e prova a vista

Parte quando l'utente consegna i file del task 1.

**File:**
- Crea: `scripts/atelier/fiaba.py`, sul modello di `scripts/atelier/eclisse.py`. Legge da `scripts/atelier/raw/fiabesco/` e scrive WebP con queste regole:
  - `portone-chiuso` → `openings/portone/closed-v1.webp` (572×1024, RGB);
  - `portone-dentro` → `inner-v1` (572×1024);
  - `portone-retro` → `back-v1` (468×688);
  - `castello-lago` → `landscapes/castello-lago.webp` (1600×800, RGBA, sfumatura ai bordi come `borgo-mare`);
  - `castello-notte` → `landscapes/castello-notte.webp` (1000×700);
  - `padiglione` → `venues/castello-padiglione.webp` (1100×1100, RGBA);
  - `angolo` → `florals/fiaba/corner-tl` (900×900, RGBA, bianco reso trasparente) e `corner-br` (ruotato di 180°);
  - `divisorio` → `divider` (900×300);
  - `bordo` → `border` (124×858);
  - `stelle` → `pieces/stars-0..3` (ritaglio dei 4 soggetti);
  - `lucciola` → `pieces/lucciola.webp`.
- Modifica: i percorsi in `atelier.js` per usare i nomi `-v1` del portone (cache). Aggiorna il test del task 2.
- Elimina: soltanto i segnaposto creati nei task 2, 4 e 5, uno per uno per nome. Mai cartelle intere.

- [ ] **Passo 1:** esegui `python scripts/atelier/fiaba.py`. Atteso: 17 file scritti, dimensioni come sopra (stampale).
- [ ] **Passo 2:** `npm run verify` verde.
- [ ] **Passo 3:** prova a vista sul server locale (porta 4302), telefono 390×844 e desktop:
  - il portone si apre a metà esatta;
  - il sigillo sta sulla fessura;
  - il cielo arriva al blu notte con testo chiaro su RSVP e ringraziamenti;
  - le stelle cadono;
  - con `prefers-reduced-motion` non ci sono animazioni.
  Chiudi server e browser.
- [ ] **Passo 4:** commit `feat(atelier): illustrazioni del Castello sul Lago`. Chiedi all'utente il permesso per il deploy su staging; ricorda che il deploy include le modifiche non committate di `deploy/providers.production.mjs`.
