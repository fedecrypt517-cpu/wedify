# Modifica al clic, forma per immagine e anteprima animata: piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ogni immagine dell'invito ha la sua forma, scelta cliccandola. La barra dello studio mostra le impostazioni dell'elemento cliccato. Le miniature dei template si animano al passaggio del mouse.

**Architecture:**
- La forma è un nuovo campo `shape` dentro `design.textBoxes[k]`, cioè il contenitore per elemento che esiste già. Lo validano `textBoxErrors` e il renderer.
- La barra (`editorToolbar` in `app.js`) aggiunge menu contestuali sullo schema del menu «Allinea» che esiste già.
- L'anteprima è solo CSS sulla miniatura di `atelier-thumb.js`. I livelli in più si caricano al primo passaggio del mouse.

**Tech Stack:** JS ES modules senza build, `node:test`, CSS.

**Spec:** `docs/superpowers/specs/2026-12-09-studio-clic-e-anteprime-design.md`

## Global Constraints

- Le versioni pubblicate restano immutabili. Un documento senza `shape` si rende esattamente come oggi.
- Nello studio compare solo ciò che ha un effetto visibile: Collage appare solo con 2 o più foto.
- Niente iframe e niente video nelle schede. I livelli dell'animazione si caricano solo al primo passaggio.
- `prefers-reduced-motion`: nessuna animazione; al passaggio si vede subito lo stato aperto.
- Mantenere lo stile visivo dello studio (colori, tipografia, bordi).
- `npm run verify` verde a ogni commit. Non committare `deploy/providers.production.mjs`.

## Review Focus

1. Documento pubblicato con `layout.location:'wide'` e senza `shape`: deve restare rettangolare panoramico. Test in Task 1.
2. `shape:'collage'` salvato e poi foto ridotte a 1: deve ricadere su Ovale, senza layout rotto. Test in Task 1.
3. Valore `shape` arbitrario o iniettato (`"oval;x"`, `"<b>"`): rifiutato dal validatore e ignorato dal renderer. Test in Task 1.
4. Barra «Forma» aperta su un testo: non deve comparire. Test in Task 2.
5. Miniatura di un template con busta a cartella (`folder`), che non ha la patta: l'animazione non deve rompere niente; resta ferma o si dissolve. Test in Task 4.

---

### Task 1: Campo `shape` per immagine (dati e invito)

**Files:**
- Modify: `src/web/text-boxes.js` (`textBoxErrors`, costante `SHAPES`)
- Modify: `src/web/atelier.js` (render di `hero-vista`, `countdown-art`, `location-art` e decori `deco-img`)
- Modify: `src/web/atelier.css`
- Test: `tests/image-shape.test.mjs`

**Interfaces:**
- Produces:
  - `export const SHAPES=['none','oval','fade','polaroid','collage']` in `text-boxes.js`;
  - `export function shapeOf(doc,key):string` in `atelier.js`, che restituisce la forma effettiva;
  - la classe `shape-<valore>` sul contenitore `.wc` o `.deco-img`.

- [ ] **Step 1: Write the failing test**

```js
test('shape validata per casella',()=>{
 assert.deepEqual(textBoxErrors({'location-art':{shape:'polaroid'}}),[]);
 for(const v of ['oval;x','<b>','',1])assert.equal(textBoxErrors({'location-art':{shape:v}}).length,1,String(v));
});
test('compatibilità: senza shape vale layout.location',()=>{
 const d=makeInvitation('rosa-avorio');
 assert.equal(shapeOf(d,'location-art'),'oval');
 d.design.layout.location='wide';assert.equal(shapeOf(d,'location-art'),'none');
 assert.equal(shapeOf(d,'countdown-art'),'fade');   // oggi il tramonto è sfumato
});
test('ogni forma arriva nel markup; valori sconosciuti ignorati',()=>{
 const d=makeInvitation('rosa-avorio');
 for(const s of ['none','oval','fade','polaroid']){d.design.textBoxes={'location-art':{shape:s}};assert.match(renderAtelier(d,{}),new RegExp(`class="wc villa[^"]*shape-${s}`))}
 d.design.textBoxes={'location-art':{shape:'oval;x'}};assert.doesNotMatch(renderAtelier(d,{}),/shape-oval;x/);
});
test('collage solo con 2+ foto, altrimenti ovale',()=>{
 const d=makeInvitation('rosa-avorio');d.design.textBoxes={'location-art':{shape:'collage'}};
 d.venue.images=['https://a.example/1.jpg'];assert.equal(shapeOf(d,'location-art'),'oval');
 d.venue.images.push('https://a.example/2.jpg','https://a.example/3.jpg');
 const html=renderAtelier(d,{});assert.match(html,/shape-collage/);assert.equal((html.match(/class="collage-ph"/g)||[]).length,3);
});
```

- [ ] **Step 2: Run** `node --test tests/image-shape.test.mjs`. **Expected:** FAIL (`shapeOf` is not exported).

- [ ] **Step 3: Implement.**
  - In `textBoxErrors` aggiungi il ramo `f==='shape'?SHAPES.includes(v)`.
  - In `atelier.js`, `shapeOf(doc,key)` funziona così:
    - il valore salvato vale se è in `SHAPES`; `collage` vale solo se `venue.images` ha almeno 2 foto, altrimenti `oval`;
    - senza valore salvato: `location-art` segue `layout.location` (`wide` → `none`, altrimenti `oval`); `countdown-art` e `hero-vista` → `fade`; i decori → `none`.
  - Aggiungi `shape-${shapeOf(...)}` alle classi del contenitore.
  - Per `collage` rendi fino a 3 `<img class="collage-ph">` con le foto del luogo al posto dell'immagine singola.
  - CSS:
    - `.shape-oval` usa la maschera ellittica di oggi;
    - `.shape-fade` usa la maschera di oggi (`--a-m-wide`);
    - `.shape-none` toglie la maschera;
    - `.shape-polaroid` toglie la maschera e aggiunge `background:#fff`, `padding:10px 10px 34px`, ombra e `rotate(-2deg)`;
    - `.shape-collage` sovrappone le 3 foto con rotazioni -6°, 3° e -1°, ognuna con il bordo bianco della polaroid.
  - Non cambiare le regole di dimensione esistenti (`.villa`, `.villa.wide`, `.dusk`).

- [ ] **Step 4: Run** `node --test tests/image-shape.test.mjs`, then `npm run verify`. **Expected:** PASS, suite verde.

- [ ] **Step 5: Commit:** `feat(atelier): forma per singola immagine (shape) con compatibilità`

### Task 2: Menu «Forma» nella barra al clic

**Files:**
- Modify: `src/web/app.js` (`editorToolbar`, gestore dei clic vicino a `data-tb-align`, voce «Location» in Stile generale)
- Modify: `src/web/studio.css`
- Test: `tests/studio-shape-menu.test.mjs`

**Interfaces:**
- Consumes: `SHAPES` (Task 1), `applyTextBox(key,patch,true)`, `state.toolMenu`, `ART_KEYS`, `decoOf`.
- Produces: il bottone `data-shape-menu`; le voci `data-tb-shape="<valore>"`; la funzione `isImageBox(doc,key):boolean`.

- [ ] **Step 1: Write the failing test.** Il test legge `app.js` come testo, come fanno gli altri test dello studio.
  - `isImageBox` deve esistere e coprire `ART_KEYS` e i decori il cui `piece` corrisponde a `/^(landscapes|venues)\/|^photo$/`.
  - La barra deve rendere `data-shape-menu` solo se `isImageBox`.
  - Il gestore deve chiamare `applyTextBox(state.selectedBox,{shape:...},true)`.
  - Collage deve comparire nel menu solo se `venue.images.length>=2`.
  - La riga `listSelect('Location','design.layout.location'` non deve esserci più.

- [ ] **Step 2: Run** `node --test tests/studio-shape-menu.test.mjs`. **Expected:** FAIL.

- [ ] **Step 3: Implement.**
  - Bottone con l'icona della forma accanto al filtro. Il menu usa `tool-menu` come «Allinea».
  - Le voci sono Nessuna · Ovale · Sfumata · Polaroid · (Collage); la voce attiva viene da `shapeOf`.
  - Togli la voce «Location» dal pannello: la nuova forma la sostituisce.

- [ ] **Step 4: Run** il test e `npm run verify`. **Expected:** PASS.

- [ ] **Step 5: Commit:** `feat(studio): menu Forma per immagine nella barra`

### Task 3: Barra contestuale e scorciatoie «Tutte le impostazioni →»

**Files:**
- Modify: `src/web/app.js`, `src/web/studio.css`
- Test: `tests/studio-context-bar.test.mjs`

**Interfaces:**
- Consumes: `PANEL_STEP`, `state.step`, `state.openGroups`, `secOf(key)`.
- Produces:
  - la funzione `contextOf(doc,key):'text'|'image'|'opening'|'section'|null`;
  - il bottone `data-open-settings="<step>:<group>"`;
  - il bottone fisso `data-opening-menu` quando non è selezionato nulla.

**Ruling (deviazione dalla spec, da riportare all'utente):** nell'anteprima dello studio l'invito resta già aperto, quindi la busta non è cliccabile. Le impostazioni dell'apertura vanno in un bottone fisso «Apertura» della barra, visibile quando non è selezionato nulla. Il menu contiene tipo di apertura, colore della busta, colore e iniziali del sigillo, cioè i campi esistenti `design.art.envelope`, `design.art.envelopeColor`, `design.wax` e `monogram`.

- [ ] **Step 1: Write the failing test.**
  - `contextOf` restituisce `'image'` per `location-art`, `'text'` per `names` e `null` senza selezione.
  - La barra contiene `data-opening-menu` quando `state.selectedBox` è null.
  - Ogni contesto rende un `data-open-settings` diretto a uno step esistente in `EDITOR_PARTS`:
    - testo → `style:fonts`;
    - immagine → `sections:<sezione>`;
    - apertura → `envelope`;
    - sezione → `sections:sections`.

- [ ] **Step 2: Run** il test. **Expected:** FAIL.

- [ ] **Step 3: Implement.**
  - `data-open-settings` imposta `state.step` e `state.openGroups[group]=true`, poi fa `editorPage()`.
  - Il menu Apertura riusa i controlli già presenti nella scheda «Busta e sigillo»: stesso markup e stessi gestori.
  - Click su sezione: un clic nello spazio vuoto di una `section` nell'iframe manda `{type:'WEDIFY_SELECT_SECTION',section}`, solo in modalità editor.
  - La barra della sezione mostra nascondi, sposta su e sposta giù, che sono le azioni esistenti della scheda Sezioni, più `data-open-settings`.
  - Togli dal pannello solo i controlli che la barra copre per intero. Nel dubbio restano.

- [ ] **Step 4: Run** il test e `npm run verify`. **Expected:** PASS.

- [ ] **Step 5: Commit:** `feat(studio): barra contestuale e scorciatoie alle impostazioni`

### Task 4: Anteprima animata delle miniature

**Files:**
- Modify: `src/web/atelier-thumb.js`, `src/web/studio.css`, `src/web/app.js` (un solo gestore delegato di `pointerenter`/`focusin` e del tasto ▶)
- Test: `tests/atelier-thumb.test.mjs` (estendere)

**Interfaces:**
- Consumes: `atelierAssets(d)` (`a.flapIn`, `a.card`, `a.doors.inner`).
- Produces:
  - nella miniatura, livelli `<img class="at-open-*" data-src="...">` senza `src`;
  - la classe `at-play` sulla miniatura, che fa partire l'animazione;
  - il bottone `.at-play-btn` (▶), mostrato solo con `@media (hover:none)`.

- [ ] **Step 1: Write the failing test.**
  - Busta `classic`: la miniatura contiene `at-open-flap` e `at-open-card` con `data-src`, e senza `src=`.
  - `portone`: contiene `at-open-inner` con `data-src` uguale a `a.doors.inner`, e la classe `at-doors`.
  - `folder`: nessun livello `at-open-*`.
  - Il CSS contiene `.at-thumb.at-play`, `@media (hover:none)` per `.at-play-btn` e `@media (prefers-reduced-motion:reduce)`, che mostra lo stato finale senza `animation`.

- [ ] **Step 2: Run** `node --test tests/atelier-thumb.test.mjs`. **Expected:** FAIL.

- [ ] **Step 3: Implement.**
  - Al primo `pointerenter` o `focusin` su `.at-thumb`: copia `data-src` in `src`, poi aggiungi `at-play`. Al `pointerleave` toglila. Il ▶ la aggiunge per 2,4 s.
  - Busta, circa 2 s: il sigillo si incrina e scende in 0,4 s; la patta ruota con `rotateX` 0→180° in 0,8 s; il biglietto sale in 0,8 s.
  - Porte: due metà di `a.doors.closed` (`clip-path` 0–50% e 50–100%) ruotano con `rotateY` di ±100°, e dietro c'è `at-open-inner`.

- [ ] **Step 4: Run** il test e `npm run verify`. **Expected:** PASS.

- [ ] **Step 5: Commit:** `feat(studio): anteprima animata dei template al passaggio`

### Task 5: Verifica a vista

- [ ] Avvia il server sulla porta 4302 (mai la 4199). Controlla nello studio, su telefono 390×844 e desktop 1280×800:
  - le 4 forme e il Collage con 3 foto;
  - la barra di testo, immagine e sezione, e il menu Apertura;
  - il passaggio del mouse su classic, una busta orizzontale, gate, portone e folder;
  - la modalità reduced-motion.
- [ ] Chiudi server e browser e cancella le catture che hai creato tu. Aggiorna `docs/ACCEPTANCE.md` solo se elenca lo studio.
