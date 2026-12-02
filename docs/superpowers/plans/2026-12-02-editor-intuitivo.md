# Editor più intuitivo — piano

**Spec:** `docs/superpowers/specs/2026-12-02-editor-intuitivo-design.md`
**Backup:** tag `editor-classico`, ramo `backup/editor-classico`.

## Vincoli
- Stessi blocchi di oggi (`boxEditor`, `sectionCards`, `editorInspector`, schede di `studioStylePane`, `studioEffectsPane`); nessun controllo tolto.
- Stile del sito: variabili e colori di `style.css`/`studio.css`, Cormorant per i titoli, Inter per i controlli.
- `state.step` resta la variabile della parte aperta; cambiano solo i valori.

## Compiti
1. **Test RED** `tests/editor-intuitivo.test.mjs`: parti e passi, modalità Guidata/Atelier salvata, "Pubblica" fuori dal percorso, pannello contestuale con `data-deselect`, sottosezioni con `data-goto-sec`, regole CSS della barra in basso sotto 1000 px.
2. **Struttura** in `src/web/app.js`:
   - `EDITOR_PARTS` (passi guidati e sotto-parti di Personalizza);
   - `editorRail(doc)` a sinistra;
   - `stepBody` per parte;
   - `studioStylePane(doc,only)` con schede filtrate;
   - `applyTextBox` che ridisegna solo il pannello;
   - gestori `data-mode`, `data-deselect`, `data-goto-sec`, `data-sheet`.
   - Valori vecchi di `state.step`: `share` → `publish`, `style` → `collection`/`details`.
3. **CSS** in `src/web/studio.css`:
   - tre colonne sopra 1000 px;
   - sotto 1000 px barra in basso e pannello che sale dal basso, più largo su tablet.
4. **Test vincolati aggiornati** mantenendone lo scopo: `studio-steps`, `studio-pc-sections`, `studio-text-boxes`, `envelope-decor-looks`, `preview-focus`, `studio-design`. Poi `npm run verify`.
5. **Verifica Playwright** a 390, 820 e 1440 px:
   - selezione di un testo;
   - cambio di parte;
   - cambio di modalità;
   - ricarica;
   - console pulita.

   Poi commit separati e deploy su staging.
