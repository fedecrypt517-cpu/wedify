# Motore di apertura ibrido — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** realizzare una demo web mobile-first fotorealistica, con busta, sigillo personalizzato, rottura luminosa, apertura ed estrazione del cartoncino, musica avviata al tocco, fallback e minimo pannello di variazione dei componenti.

**Architecture:** Next.js App Router per la pagina demo; componente React client-only con scena WebGL isolata, rendering statico alternativo, macchina a stati pura che scandisce l'apertura e un controllore audio separato. Componenti configurati tramite schema JSON tipizzato; le sezioni scroll definitive e il backend restano ai piani successivi.

**Tech Stack:** Node.js LTS, TypeScript strict, Next.js App Router/React, Three.js, React Three Fiber major 9 (WebGL), Motion, Zod, Vitest, Testing Library, Playwright, axe-core. Pin delle versioni e verifiche compatibilità al setup; nessun aggiornamento automatico alla major WebGPU non collaudata.

**Spec:** [`../specs/2026-11-20-piattaforma-inviti-design.md`](../specs/2026-11-20-piattaforma-inviti-design.md). Roadmap generale: [`2026-11-20-roadmap-piattaforma-inviti.md`](2026-11-20-roadmap-piattaforma-inviti.md).

## Global Constraints

- Invito tramite link mobile; l'elemento iniziale **è sempre la busta chiusa** con sigillo personalizzabile.
- Il **tocco sul sigillo** innesca una sola sequenza di frattura → luce → apertura patta → estrazione → invito; avvio **di una sola traccia musicale** in quello stesso evento di input; loop e comando pausa/ripresa.
- Estetica: **fotorealismo, materiali in rilievo, microombre, carta cotone/Amalfi/velluto e ceralacca fisica**; no cartoon; asset puliti senza fondali prefabbricati. Gli asset preesistenti sono riferimenti da preservare, non da sostituire a piacere.
- Fallback quando WebGL manca; modalita `prefers-reduced-motion` che non blocca il contenuto; navigazione tastiera e controllo audio accessibile.
- Nessun invio automatico e nessun backend RSVP/pagamenti in questo modulo. Nessun file musicale commerciale senza diritto di utilizzo.
- Non dichiarare il fotorealismo «raggiunto» solo perché i test logici passano: richiede art direction e approvazione visiva su dispositivi reali.

## Review Focus

1. Doppio tocco/click rapido o tap durante l'apertura: **non** deve avviare una seconda animazione/audio; test in Task 3 e Task 9.
2. Browser che rifiuta `audio.play()` (`NotAllowedError`): l'apertura deve terminare; è offerto «Attiva musica»; test in Task 6.
3. Asset materiale assente/corrotto o ID non compatibile: messaggio/fallback senza crash; test in Task 2 e Task 4.
4. WebGL disattivato, schermo stretto o `prefers-reduced-motion`: contenuto fruibile, sigillo cliccabile e scene accessibili; test in Task 7 e Task 9.
5. Testo del monogramma troppo lungo o caratteri speciali: validazione e layout mantenuti, nessun HTML iniettato; test in Task 2 e Task 8.

---

## File Structure (nuovo repository)

```
package.json                         # script dev/build/test/e2e
app/layout.tsx                       # layout minimale
app/demo/page.tsx                    # entry demo
src/invitation/domain/config.ts      # schema tipi + validazione
src/invitation/domain/catalog.ts     # compatibilità + manifest asset
src/invitation/engine/machine.ts     # transizioni pure
src/invitation/engine/timing.ts      # durate e progressi
src/invitation/components/EnvelopeExperience.tsx
src/invitation/components/EnvelopeCanvas.tsx
src/invitation/components/EnvelopeMeshes.tsx
src/invitation/components/WaxSeal.tsx
src/invitation/components/OpeningEffects.tsx
src/invitation/components/EnvelopeFallback.tsx
src/invitation/components/InvitationReveal.tsx
src/invitation/components/PreviewControls.tsx
src/invitation/audio/musicController.ts
src/invitation/lib/capabilities.ts
src/invitation/lib/assetLoader.ts
src/invitation/styles/experience.css
src/invitation/fixtures/demoInvitation.ts
public/invitation/assets/...        # materiali PBR, decals, poster e audio con diritti
public/invitation/assets/README.md  # origine/licenza/formati degli asset
src/invitation/**/*.test.ts(x)       # test unitari pertinenti
playwright/invitation.spec.ts       # smoke + accessibilità
playwright/visual.spec.ts           # screenshot baseline per revisione
```

Se esiste già una codebase al momento dell'esecuzione, **non sovrascrivere** i file; mappare questi nomi sui percorsi esistenti mantenendo le interfacce.

### Task 1: Repository, demo route e test runner

**Files:** Create `package.json`, `app/layout.tsx`, `app/demo/page.tsx`, `vitest.config.ts`, `playwright.config.ts`, `playwright/invitation.spec.ts`.

**Interfaces:** route pubblica `GET /demo` servita senza autenticazione; test unit `npm run test`, browser `npm run test:e2e`.

- [ ] **Step 1: Write the failing test**: test Playwright `demo loads` richiede `page.goto('/demo')` e un heading accessibile `Anteprima invito`.
- [ ] **Step 2: Run test to verify it fails**: `npm run test:e2e -- playwright/invitation.spec.ts` → FAIL (route inesistente).
- [ ] **Step 3: Implement**: inizializzare Next/TS strict, linter, Vitest e Playwright, pagina `/demo` minimale con heading e nessuna logica 3D.
- [ ] **Step 4: Run test to verify it passes**: `npm run test && npm run test:e2e && npm run build` → tutti PASS.
- [ ] **Step 5: Commit**: `git add package.json app vitest.config.ts playwright.config.ts playwright && git commit -m "chore: bootstrap invitation demo with tests"`.

### Task 2: Configurazione tipizzata, manifest e combinazioni

**Files:** Create `src/invitation/domain/config.ts`, `catalog.ts`, `fixtures/demoInvitation.ts`, `config.test.ts`, `catalog.test.ts`, `public/invitation/assets/README.md`.

**Interfaces:**
- `type EnvelopeConfig = { shapeId: string; materialId: string; flapId: string; sealId: string; monogram: string; linerId?: string; embossId?: string }`.
- `type MusicConfig = { src: string; loop: true; volume: number; startAtSeconds: number; fadeInMs: number }`.
- `type InvitationDemoConfig = { envelope: EnvelopeConfig; music: MusicConfig; coupleNames: [string, string] }`.
- `parseDemoConfig(input: unknown): InvitationDemoConfig` (Zod, errore deterministico di validazione).
- `resolveEnvelopeAssets(config: EnvelopeConfig, catalog: AssetCatalog): ResolvedEnvelopeAssets | CatalogError` (errore tipizzato, nessun throw per combinazioni incompatibili).
- Primo manifest: **almeno due materiali/varianti visibili**, un modello di busta, un modello di sigillo e un liner; gli 8/12/6 e i dieci template sono milestone successive.

- [ ] **Step 1: Write failing tests**: `parseDemoConfig` accetta fixture valida; rifiuta `volume` fuori [0,1], monogramma vuoto o oltre **8 grapheme clusters**; mantiene `&` e accenti come testo; `resolveEnvelopeAssets` rifiuta asset mancante/incompatibile senza errori non gestiti.
- [ ] **Step 2: Verify red**: `npm run test -- config.test.ts catalog.test.ts` → FAIL per funzioni mancanti.
- [ ] **Step 3: Implement** schema, catalogo con metadati `id`, `kind`, `source`, `license`, `compatibleWith`, `mobileVariant`; fixture demo `Gabriella & Zachary` come dato dimostrativo.
- [ ] **Step 4: Verify green**: `npm run test -- config.test.ts catalog.test.ts` → PASS.
- [ ] **Step 5: Commit**: `git add src/invitation/domain src/invitation/fixtures public/invitation/assets/README.md && git commit -m "feat: define invitation asset configuration"`.

### Task 3: Macchina a stati dell'apertura

**Files:** Create `src/invitation/engine/machine.ts`, `timing.ts`, `machine.test.ts`.

**Interfaces:**
- `type OpeningState = 'sealed' | 'cracking' | 'opening' | 'extracting' | 'ready'`.
- `type OpeningEvent = { type: 'TAP_SEAL' | 'CRACK_COMPLETE' | 'FLAP_COMPLETE' | 'LETTER_COMPLETE' | 'RESET' }`.
- `transitionOpening(state: OpeningState, event: OpeningEvent): OpeningState` (funzione pura, eventi fuori ordine ignorati).
- `getPhaseDurationMs(state: OpeningState, reducedMotion: boolean): number` (durate demo proposte: cracking 450 ms, opening 900 ms, extracting 700 ms; reducedMotion = 0).

- [ ] **Step 1: Write failing tests**: `TAP_SEAL` vale solo da `sealed`; doppio `TAP_SEAL` in `cracking` resta `cracking`; eventi fuori ordine non avanzano; `RESET` riporta a `sealed`; reduced motion produce tutte durate 0.
- [ ] **Step 2: Verify red**: `npm run test -- machine.test.ts` → FAIL.
- [ ] **Step 3: Implement** transizioni pure e temporizzazioni configurabili (mai basate sul numero di click), senza side effect audio.
- [ ] **Step 4: Verify green**: `npm run test -- machine.test.ts` → PASS.
- [ ] **Step 5: Commit**: `git add src/invitation/engine && git commit -m "feat: add deterministic envelope opening states"`.

### Task 4: Busta 3D, materiali e fallback poster

**Files:** Create `components/EnvelopeCanvas.tsx`, `components/EnvelopeMeshes.tsx`, `lib/assetLoader.ts`, `components/EnvelopeFallback.tsx`, `EnvelopeMeshes.test.tsx`; add assets in `public/invitation/assets/`.

**Interfaces:**
- `<EnvelopeCanvas config={EnvelopeConfig} phase={OpeningState} onSealActivate={() => void} />`.
- `<EnvelopeFallback config={EnvelopeConfig} phase={OpeningState} onSealActivate={() => void} />`.
- `loadMaterialAssets(resolved: ResolvedEnvelopeAssets): Promise<MaterialAssetSet>` con fallback/errore controllato.
- La patta, il fronte, il retro, la carta e il sigillo sono **strati/geometrie distinti**, non un'immagine piatta; materiali PBR: roughness/normal/color maps dove disponibili.

- [ ] **Step 1: Write failing tests**: mesh/fronte/patta/seal esistono come oggetti separati e rispettano `materialId`; asset non disponibile attiva poster e annuncio accessibile; click del sigillo invoca `onSealActivate` una volta.
- [ ] **Step 2: Verify red**: `npm run test -- EnvelopeMeshes.test.tsx` → FAIL.
- [ ] **Step 3: Implement** scena WebGL dedicata esclusivamente all'apertura, canvas device-pixel-ratio limitato, luci credibili, poster realistico accessibile; usare texture con licenze documentate; preservare proporzioni su viewport 320–430 px.
- [ ] **Step 4: Verify green**: test Vitest → PASS; baseline screenshot manuale della busta chiusa creata su browser mobile.
- [ ] **Step 5: Commit**: `git add src/invitation/components src/invitation/lib public/invitation/assets && git commit -m "feat: render photorealistic envelope scene and fallback"`.

### Task 5: Rottura sigillo, bagliore e sequenza meccanica

**Files:** Create `components/WaxSeal.tsx`, `components/OpeningEffects.tsx`, `WaxSeal.test.tsx`, `OpeningEffects.test.tsx`; modify `EnvelopeMeshes.tsx`.

**Interfaces:**
- `<WaxSeal monogram={string} phase={OpeningState} />` con mesh **pre-fratturate** (non simulazione fisica general purpose).
- `<OpeningEffects phase={OpeningState} reducedMotion={boolean} />`.
- `<EnvelopeMeshes config={EnvelopeConfig} phase={OpeningState} />` aggiorna patta e biglietto su progressione fase.

- [ ] **Step 1: Write failing tests**: fase `sealed` sigillo integro; `cracking` mostra almeno due segmenti non sovrapposti e glow; `opening` ruota la patta; `extracting` porta il biglietto in avanti; `ready` disattiva particelle temporanee.
- [ ] **Step 2: Verify red**: `npm run test -- WaxSeal.test.tsx OpeningEffects.test.tsx` → FAIL.
- [ ] **Step 3: Implement** traiettorie cinematiche deterministiche, microombre e luce controllata; non aggiungere simulazione costosa o asset cartoon.
- [ ] **Step 4: Verify green**: test → PASS; filmato di cattura e confronto visivo delle 5 fasi su mobile.
- [ ] **Step 5: Commit**: `git add src/invitation/components && git commit -m "feat: animate wax crack glow flap and letter"`.

### Task 6: Musica avviata dal tocco, loop e fallback browser

**Files:** Create `audio/musicController.ts`, `audio/musicController.test.ts`, `components/MusicToggle.tsx`, `MusicToggle.test.tsx`.

**Interfaces:**
- `createMusicController(audio: HTMLAudioElement, config: MusicConfig): { startFromGesture(): Promise<'playing' | 'blocked' | 'error'>; pause(): void; resumeFromGesture(): Promise<'playing' | 'blocked' | 'error'>; dispose(): void }`.
- `<MusicToggle status={'idle'|'playing'|'paused'|'blocked'|'error'} onToggle={() => void} />`.
- Audio con `loop=true`, `volume` clampato, `startAtSeconds` applicato dopo metadata, dissolvenza da input valido; **`audio.play()` chiamato sincronicamente dentro l'handler di tocco, prima di qualsiasi `await`**.

- [ ] **Step 1: Write failing tests**: `startFromGesture` richiama `play()` una volta; se `play()` rifiuta con `NotAllowedError` torna `blocked` senza interrompere la scena; toggle pausa/riprendi funzionante; `dispose` rimuove listener; nessuna riproduzione prima del tocco.
- [ ] **Step 2: Verify red**: `npm run test -- musicController.test.ts MusicToggle.test.tsx` → FAIL.
- [ ] **Step 3: Implement** controller isolato, `onClick/onPointerUp` combinati senza doppia attivazione, etichette accessibili «Disattiva musica», «Attiva musica» e gestione fallimento.
- [ ] **Step 4: Verify green**: test → PASS; prova **su iPhone Safari reale** e Chrome Android, con consenso/volume del sistema verificati.
- [ ] **Step 5: Commit**: `git add src/invitation/audio src/invitation/components && git commit -m "feat: start invitation music on seal gesture"`.

### Task 7: Esperienza, reveal e compatibilità accessibile

**Files:** Create `components/EnvelopeExperience.tsx`, `components/InvitationReveal.tsx`, `lib/capabilities.ts`, `styles/experience.css`, `EnvelopeExperience.test.tsx`, `InvitationReveal.test.tsx`; modify `app/demo/page.tsx`.

**Interfaces:**
- `<EnvelopeExperience config={InvitationDemoConfig} renderer={'auto'|'webgl'|'fallback'} />`.
- `<InvitationReveal coupleNames={[string,string]} visible={boolean} reducedMotion={boolean} />`.
- `getExperienceCapabilities(): { webgl: boolean; reducedMotion: boolean }` con protezione SSR.

- [ ] **Step 1: Write failing tests**: lo stato iniziale è la busta chiusa; il sigillo è un `<button>` da tastiera; al termine appare l'invito e la dicitura «Scorri per continuare»; `reducedMotion` salta animazioni ma conserva tutte le informazioni; senza WebGL il fallback consente l'apertura e il contenuto.
- [ ] **Step 2: Verify red**: `npm run test -- EnvelopeExperience.test.tsx InvitationReveal.test.tsx` → FAIL.
- [ ] **Step 3: Implement** composizione della macchina a stati, fase visiva, musica e poster; animazioni con Motion/trasformazioni leggere; nessuna funzione RSVP reale nel prototipo.
- [ ] **Step 4: Verify green**: test → PASS; `npm run build` → PASS.
- [ ] **Step 5: Commit**: `git add app/demo src/invitation && git commit -m "feat: compose accessible interactive invitation opening"`.

### Task 8: Mini-laboratorio parametrico per la revisione

**Files:** Create `components/PreviewControls.tsx`, `PreviewControls.test.tsx`, modify `fixtures/demoInvitation.ts`, `app/demo/page.tsx`.

**Interfaces:** `<PreviewControls config={InvitationDemoConfig} onChange={(next: InvitationDemoConfig) => void} />`.

- [ ] **Step 1: Write failing tests**: cambiare tra due `materialId` e colori/seal compatibili modifica la busta senza ricaricare la pagina; monogramma con `&` resta testo; configurazione incompatibile mostra messaggio e non altera l'ultima configurazione valida; replay torna a busta chiusa e si può riaprire.
- [ ] **Step 2: Verify red**: `npm run test -- PreviewControls.test.tsx` → FAIL.
- [ ] **Step 3: Implement** pannello di prova, non editor commerciale, con controlli minimi e stato locale; reset della sequenza quando cambia asset strutturale; nessun salvataggio server.
- [ ] **Step 4: Verify green**: test → PASS.
- [ ] **Step 5: Commit**: `git add src/invitation/components app/demo && git commit -m "feat: add prototype material and seal configurator"`.

### Task 9: Integrazione, test browser, prestazioni e review visiva

**Files:** Modify `playwright/invitation.spec.ts`; create `playwright/visual.spec.ts`, `docs/qa/mobile-matrix.md`, `docs/qa/visual-review.md`.

**Interfaces:** comando `npm run test:e2e` registra i flussi critici su browser Chromium; report manuale con screenshot e filmati per Safari iOS e Chrome Android; per mobilità, test reale oltre all'emulatore.

- [ ] **Step 1: Write failing e2e tests**: apertura da tap, doppio tap, riproduzione loop mock, promessa `play()` rifiutata, fallback WebGL, viewport 320px, testo accenti/& lungo, `reducedMotion`, keyboard-only e test axe su controlli principali.
- [ ] **Step 2: Verify red**: `npm run test:e2e` → FAIL almeno per i casi non ancora coperti.
- [ ] **Step 3: Implement** correzioni minime per test, strumenti di misurazione startup e payload, poster/media responsive; misurare senza promettere budget in assenza di device reali.
- [ ] **Step 4: Verify green**: `npm run test && npm run test:e2e && npm run build` → PASS. Eseguire QA visivo mobile: materiali, rilievi, proporzioni, rottura, luce e assenza di look cartoon; **review umana obbligatoria**.
- [ ] **Step 5: Commit**: `git add playwright docs/qa src app public && git commit -m "test: verify mobile invitation opening and fallbacks"`.

## Quality Gate e Definition of Done del modulo 1

- Demo locale visitabile tramite `/demo`, nessun servizio esterno indispensabile per aprirla.
- Tocco del sigillo genera una sola apertura; musica attivata dal gesto dove consentito; l'invito resta utilizzabile quando audio non parte.
- Almeno **due configurazioni realmente diverse** (non solo colore dello sfondo), con un test di compatibilità dei materiali.
- Geometria della patta e della ceralacca distinte; texture di origine e licenza documentate; asset isolati e ottimizzati.
- Fallback leggibile e interattivo senza WebGL, rispetto di `prefers-reduced-motion`, test tastiera.
- Screenshot e video su iPhone Safari e Android Chrome esaminati dal proprietario del progetto. **Nessun gate di qualità automaticamente superato** dai soli unit test.
- Niente branding definitivo, backend, shopping, tenanted RSVP o 10 template dichiarati completi in questo modulo.

## Auto-verifica rispetto alla specifica

- Apertura, effetto luminoso, ceralacca, una traccia audio: Tasks 3–7.
- Editor parametrico condiviso: contratto dati Task 2 e laboratorio Task 8; editor finale esplicitamente demandato al modulo 4.
- Accessibilità/performance: Tasks 4, 6, 7, 9.
- Le sezioni countdown/mappa/RSVP, gestione professional/White Label/scadenze, dieci template e monetizzazione sono nei sottoprogetti 3–7 della roadmap: **non sono promesse del modulo 1**.
- Review Focus coperto nei Tasks 2–4 e 6–9.

## Execution Handoff

**Stato attuale:** piano scritto, nessun task implementato, nessun test eseguito. Dopo approvazione del piano, eseguire i task nell'ordine con Superpowers `executing-plans`, TDD e verifica prima di dichiarare il lavoro completato. Se viene fornito un repository esistente, leggere la struttura, creare una worktree isolata e adattare i percorsi prima di scrivere codice.
