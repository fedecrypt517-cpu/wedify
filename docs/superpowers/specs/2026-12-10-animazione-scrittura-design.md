# Animazione scrittura (Handwriting Animation Engine) — 10/12/2026

Stato: **prototipo da approvare** (`/scrittura`, visibile solo in locale e su progettazione). L'editor non è ancora toccato.

## Come funziona
- **Dati** (`scripts/handwriting/build.py`, una tantum): da ogni font OFL si ricava, per ogni carattere, il contorno originale e lo scheletro (assottigliamento Zhang-Suen). Lo scheletro diventa un grafo; una «penna» lo percorre partendo dal tratto d'attacco (minuscole) o dall'alto (maiuscole, cifre, segni). Prosegue nella direzione più dritta agli incroci e ripassa i brevi tratti già scritti invece di sollevarsi. Ogni tratto porta la larghezza (dalla distanza dal bordo) della maschera che rivela il contorno. Punti e accenti sono marcati come segni staccati. Output: `src/web/assets/handwriting/<stile>.json` (contorni, tratti ordinati, crenatura).
- **Motore** (`src/web/handwriting.js`, modulo indipendente, nessuna dipendenza): SVG con il contorno vero di ogni lettera dietro una maschera; i tratti della maschera si allungano (`stroke-dashoffset`) lungo il percorso della penna. Il tempo di ogni tratto segue un profilo di velocità: più lento in curva, accelerazione e frenata agli estremi, variazioni naturali da seme fisso. Punti e accenti si scrivono a fine parola. Filtro «inchiostro su carta»: bordi assorbiti e densità non uniforme, fusione `multiply` con la carta.
- **Modalità**: Handwriting (contorno rivelato, ritmo naturale), Write-on (ritmo regolare, pennino opzionale, inchiostro fresco che asciuga), SVG Stroke (traccia la linea centrale con spessore scelto: monogrammi, firme), Animated Calligraphy (più lenta, pressione data dal contrasto del font, svolazzo finale).
- **API**: `hwMount(el,opzioni)` → `{play() (Promise), replay, finish, reset, destroy, duration, missing}`; `hwMissing(font,testo)` per mostrare i caratteri non supportati; `prefers-reduced-motion` mostra il testo già scritto.

## Integrazione nell'editor (dopo l'approvazione)
- Dato: campo `hw` dentro `design.textBoxes[chiave]` (`src/web/text-boxes.js`), validato in `textBoxErrors` con valori in lista e limiti numerici, come gli altri campi. Si conserva con salvataggio e pubblicazione senza cambi di schema.
- Pannello: sezione «Animazione scrittura» nel pannello Stile del testo selezionato (`SETTINGS_OF.text` in `app.js`), con i controlli richiesti e il tasto Riproduci; avviso esplicito se il font o il testo non sono supportati.
- Invito: `atelier.js`/`invite-runtime.js` montano il motore sui testi con `hw`, dopo i font, con i trigger: apertura invito, dopo la busta, dopo l'animazione precedente (catena), in vista durante lo scorrimento (IntersectionObserver), ritardo, tocco. Posizione e misure della casella non cambiano: l'SVG occupa il riquadro del testo, che resta nel DOM per accessibilità.
- Preset per tema: font, colore e modalità proposti da ogni tema, modificabili.

## Limiti noti
- Crenatura sì, alternative contestuali (`calt`) no: in alcuni font le legature tra lettere sono quelle di base.
- Copperplate e Spencerian sono le alternative libere più vicine, non riproduzioni fedeli.
- L'ordine dei tratti è ricavato automaticamente: per qualche maiuscola complessa può differire da quello di un calligrafo.
