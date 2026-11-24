# Brief immagini fotorealistiche — busta, apertura, sigilli, decori

Scopo: ottenere immagini che, animate dal codice, riproducano il realismo di `docs/reference/guest-experience-approved-concept.png`. Le immagini **non** sono un video: ogni pezzo viene ritagliato, ricolorato e animato al tocco dell'invitato.

Come leggere questo documento:
- **Fase 1** = il minimo per rifare esattamente il concept (busta classica avorio, sigillo bordeaux, fodera botanica, gelsomini). Con queste rifaccio il prototipo.
- **Fase 2** = tutte le altre buste, carte, fodere, rilievi, sigilli e decori del catalogo (10 template).
- I prompt sono in **inglese** perché i generatori di immagini rendono meglio; le spiegazioni sono in italiano.
- Ogni prompt va preceduto dal **Blocco stile comune** (copialo davanti, sempre identico).

---

## 1. Regole tecniche (valgono per tutte le immagini)

| Voce | Valore |
|---|---|
| Formato di consegna | PNG 8 bit sRGB, senza compressione. Io converto in WebP/AVIF per il web. |
| Sfondo | **Trasparente** se lo strumento lo consente; altrimenti **grigio uniforme #7F7F7F** senza ombre né sfumature (lo scontorno io). Mai bianco o verde: la carta avorio si confonde col bianco e il verde lascia riflessi. |
| Inquadratura | **Dall'alto a 90° esatti** (flat lay ortografico), oggetto centrato, nessuna prospettiva, nessuna inclinazione. |
| Luce | Una sola luce morbida da finestra in **alto a sinistra (ore 10)**, elevazione ~40°, 5000 K neutro-calda. **Identica in tutte le immagini**: è ciò che fa sembrare i pezzi parte della stessa scena. |
| Ombre | Solo ombre **interne** all'oggetto (pieghe, bordi della patta, rilievo della cera). **Nessuna ombra proiettata sullo sfondo**: l'ombra a terra la genero io, così segue l'animazione. |
| Testo | **Nessun testo, lettera, monogramma o logo** nelle immagini. Nomi, monogrammi e date restano testo modificabile dall'editor. |
| Coerenza tra coppie | Le immagini "busta aperta" vanno create **modificando** l'immagine "busta chiusa" della stessa busta (image-to-image / inpainting / edit), non da zero: devono avere stessa scala, stesso centro, stessa luce. |
| Varianti | Se il generatore dà 4 varianti, scegli quella con carta più dettagliata e bordi più netti; mandami anche le scartate solo se hai dubbi. |

**Blocco stile comune** (da incollare davanti a ogni prompt):

```text
Ultra-photorealistic luxury stationery product photograph. Shot perfectly top-down at exactly 90 degrees, orthographic flat lay, no perspective distortion, subject centered. Medium-format camera look, 100mm macro lens, f/11, everything tack sharp. Single large soft window light from the upper left (10 o'clock), light elevation about 40 degrees, 5000K neutral-warm daylight, gentle soft shading only inside the object (folds, edges, relief), no cast shadow on the background. Extremely detailed real paper: visible cotton fibers, tooth and subtle irregularities. True-to-life colors, high dynamic range, no vignette. No text, no letters, no monogram, no logo, no watermark, no hands, no props. Isolated on a transparent background (if transparency is not possible: perfectly flat uniform #7F7F7F grey background).
```

Palette del concept, da citare nei prompt quando serve:

| Elemento | Colore |
|---|---|
| Carta avorio (busta e biglietto) | #F2EADB |
| Sfondo scena / pagine | #F3ECE0 |
| Cera bordeaux | #7A1F26 |
| Oro caldo (lamina, filetti) | #B08D57 |
| Inchiostro testi | #3A2C26 |
| Foglie salvia | #8E9878 |
| Petali blush | #E9CFC3 |

---

## 2. Sceneggiatura dell'apertura (cosa farò con le immagini)

Busta a V, durata totale ~4,5 s, tutto parte dal tocco sul sigillo (la musica parte qui).

| Tempo | Cosa vede l'invitato | Immagini usate |
|---|---|---|
| attesa | Busta chiusa a tutto schermo su carta avorio; un riflesso di luce scorre lentamente sulla carta; il sigillo "respira" con un alone dorato; testo "Un invito speciale per te". | A1 chiusa, S1 sigillo, L4 riflesso |
| 0,0–0,15 s | Il dito preme: il sigillo si abbassa leggermente (su Android anche una vibrazione breve). | S1 |
| 0,15–0,8 s | Crepe dorate luminose si allargano sul sigillo, scintille e bagliore. | L1 crepe, L2 scintille, L3 bagliore |
| 0,8–1,6 s | Il sigillo si spezza in due metà che cadono sul fondo della busta con un piccolo rimbalzo, più qualche scheggia. | S1 tagliato dal codice, S2 schegge |
| 0,9–2,2 s | La patta si solleva in 3D; a metà rotazione si vede il lato interno con la fodera; luce calda esce dall'interno; la camera arretra un poco. | A1 (patta esterna), A2 (patta aperta + fodera + interno), L5 luce interna |
| 2,2–3,4 s | Il biglietto sale fuori dalla tasca con la sua ombra. | C1 biglietto |
| 3,4–4,4 s | Il biglietto viene verso lo schermo, lo riempie e diventa la prima pagina dell'invito: fiori che sbocciano ai bordi (zoom-in), testi che salgono a cascata. | C1, T1 carta pagina, F1–F4 gelsomini |

Le altre aperture (Fase 2) seguono lo stesso schema con pezzi diversi: croce (4 alette), doppia anta (2 ante + fascetta), petali (petali che cadono), sipario (drappi che si aprono), luce teatrale (occhio di bue).

---

## 3. FASE 1 — Concept esatto (21 immagini)

### A. Busta classica a V, cotone avorio

**A1 — Busta chiusa, senza sigillo** · 3000×4200 px (verticale 5:7) · `envelope/classic-v/closed.png`
```text
[STYLE BLOCK] A closed premium wedding envelope seen from the back side, portrait orientation 5:7, filling 90% of the frame. Thick heavyweight ivory cotton paper (#F2EADB), soft deckle-free clean edges with very slightly rounded corners. Classic pointed V flap closed, its tip reaching just below the center of the envelope; the two side wings and the bottom flap folded and meeting under the top flap, forming the classic diagonal seams from the corners to the center. Crisp but soft fold lines, faint natural paper waviness, tiny shading under the edge of each flap showing the paper thickness. No seal, no wax, no sticker: the flap tip is plain and clean.
```

**A2 — Stessa busta aperta e vuota** · 3000×4200 px · `envelope/classic-v/open.png` · *da creare modificando A1*
```text
[STYLE BLOCK] Edit of the previous image, identical camera, scale and lighting. The same ivory envelope with the V flap fully opened upward and lying flat above the envelope, so the total object is taller (flap now points up beyond the top edge). The inside of the flap and the inside back of the envelope are lined with a fine botanical liner: delicate sage-green olive and jasmine leaf sprigs with tiny blush buds, watercolor printed on warm cream paper (see liner L-botanical). The envelope pocket is empty: no card inside, the inner back and liner are visible through the open mouth. Real paper thickness visible on the open edge.
```

**A3 — Solo la patta, lato interno** · 3000×2400 px · `envelope/classic-v/flap-inside.png`
```text
[STYLE BLOCK] A single detached V-shaped envelope flap lying flat, inner side facing the camera, fully covered by the botanical liner (sage-green leaf sprigs and blush buds watercolor on cream paper), a thin 2 mm ivory paper border visible around the liner. Same proportions as a 5:7 envelope flap whose tip reaches 56% of the envelope height.
```
(Serve come riserva se in A2 la patta aperta non è pulita.)

### C. Biglietto

**C1 — Biglietto vuoto** · 2700×3780 px (5:7) · `card/ivory-blank.png`
```text
[STYLE BLOCK] A blank heavyweight wedding invitation card, portrait 5:7, 700gsm ivory cotton paper (#F2EADB), extremely fine natural tooth, perfectly clean surface ready for letterpress, a very thin blind-debossed rule framing the card 5 mm from the edge, subtle edge thickness visible. Completely empty: no text, no illustration.
```

**C2 — Alloro in lamina oro** · 2000×1000 px · `ornament/laurel-gold.png`
```text
[STYLE BLOCK] A small delicate laurel wreath ornament, two curved olive-laurel branches meeting at the bottom, open at the top, hot-foil stamped in warm satin gold (#B08D57) slightly debossed into ivory cotton paper, real metallic sheen and tiny foil imperfections. Only the ornament, cropped tight, isolated.
```

### S. Sigillo e cera

Il sigillo bordeaux con alloro **esiste già** (`src/web/assets/wax/seal-burgundy.webp`, 512 px). Per il realismo a tutto schermo serve in alta risoluzione.

**S1 — Sigillo bordeaux con corona d'alloro, centro vuoto** · 2048×2048 px · `wax/round-laurel/burgundy.png`
```text
[STYLE BLOCK] A single real sealing-wax seal seen from directly above, deep burgundy wax (#7A1F26) with a soft satin sheen and natural specular highlights, organic irregular hand-poured edge with gentle lobes and a slightly raised rim, about 3-4 mm thick. Pressed in the center with a round brass stamp: a fine embossed laurel wreath ring, the inner circle left smooth and empty (no letters). Tiny air bubbles and micro-texture in the wax. The seal fills 90% of the frame, isolated, no shadow on the background.
```

**S2 — Schegge di cera** · 2048×2048 px · `wax/chips-burgundy.png`
```text
[STYLE BLOCK] Six small broken fragments of burgundy sealing wax (#7A1F26) scattered with generous empty space between them, each 3-10% of the frame, sharp fractured edges showing the matte inner wax, satin outer surface. Isolated, no shadow on the background.
```

### L. Luce ed effetti (sfondo nero pieno, li fondo in modalità "schermo")

Per queste **sfondo nero puro #000000**, non trasparente.

**L1 — Crepe luminose** · 2048×2048 px · `fx/crack-glow.png`
```text
Pure black background #000000. Thin glowing golden-white crack lines radiating from the center like fractures in glass: one main jagged vertical crack crossing the whole frame top to bottom, three to four smaller branches. Bright white-hot core (#FFF6D8) fading to warm gold (#FFC768) glow, soft bloom around the lines. No other objects.
```

**L2 — Esplosione di scintille** · 2048×2048 px · `fx/sparks.png`
```text
Pure black background #000000. A delicate burst of tiny golden sparkles and glitter particles flying outward from the center, varied sizes, some motion-streaked, warm gold (#FFD58A) and white, soft bokeh, sparse at the edges. No other objects.
```

**L3 — Bagliore centrale** · 2048×2048 px · `fx/bloom.png`
```text
Pure black background #000000. A soft round warm light bloom, white-gold center (#FFF4D6) fading smoothly to black, with very subtle anamorphic streak and fine light rays. No other objects.
```

**L4 — Riflesso radente sulla carta** · 3000×1200 px · `fx/sheen.png`
```text
Pure black background #000000. A long soft diagonal band of white light, like a window reflection gliding across matte paper, very soft edges, low intensity, slightly warm. No other objects.
```

**L5 — Luce che esce dalla busta** · 3000×2000 px · `fx/inner-light.png`
```text
Pure black background #000000. Warm golden light pouring upward from a horizontal slit at the bottom center, fan of soft volumetric rays, dust particles glittering in the light, gold (#FFD58A) to white. No other objects.
```

### T. Carta delle pagine dell'invito

**T1 — Carta cotone avorio, tile continuo** · 2048×2048 px · `paper/cotton-ivory-tile.png`
```text
[STYLE BLOCK, but replace the background sentence with: full frame, no background] Seamless tileable texture of ivory handmade cotton paper (#F3ECE0), evenly lit, extremely subtle fibers and tooth, no folds, no stains, no vignette, uniform brightness edge to edge so it can tile without visible seams.
```

### F. Decori floreali del concept (gelsomino bianco)

Tutti su sfondo trasparente, stile **fotografico-acquerello realistico** come nel concept.

**F1 — Ramo d'angolo in alto a sinistra** · 3000×3000 px · `decor/jasmine/corner-tl.png`
```text
[STYLE BLOCK] A graceful branch of white star jasmine and small white five-petal blossoms with fresh sage-green leaves (#8E9878), entering from the top-left corner and arching diagonally toward the center, buds and open flowers of different sizes, petals with soft translucent shading, a few tiny blush-tinted buds (#E9CFC3). Natural, airy, elegant composition with lots of empty space on the right and bottom.
```
**F2 — Ramo d'angolo in basso a destra** · 3000×3000 px · `decor/jasmine/corner-br.png` — stesso prompt di F1 sostituendo "top-left corner" con "bottom-right corner" e "empty space on the left and top".

**F3 — Tralcio laterale verticale** · 1400×4200 px · `decor/jasmine/side-vine.png`
```text
[STYLE BLOCK] A long vertical climbing vine of white jasmine blossoms and sage-green leaves hugging the left edge of the frame from top to bottom, sparse flowers, delicate tendrils.
```
**F4 — Rametto divisorio** · 2400×800 px · `decor/jasmine/divider.png`
```text
[STYLE BLOCK] A small horizontal sprig of jasmine: one short stem with three leaves and two small white blossoms, centered, lots of empty space.
```
**F5 — Petali sciolti (8 pezzi separati)** · 2048×2048 px · `decor/jasmine/petals.png`
```text
[STYLE BLOCK] Eight single loose white jasmine petals and two tiny leaves scattered with wide empty space between them, each petal slightly curled, different orientations.
```

### P. Immagini delle sezioni (demo, sostituibili dagli sposi)

**P1 — Paesaggio per il countdown** · 3000×1800 px · `scene/tuscany-hills.png`
```text
Ultra-photorealistic landscape photograph, Tuscan rolling hills at golden hour, rows of cypress trees, vineyards, a distant stone farmhouse on a hill, soft warm haze, pastel peach sky, white jasmine flowers out of focus in the bottom foreground. Calm, romantic, no people, no text. Horizontal 5:3.
```
**P2 — Villa per la location (demo)** · 3000×2000 px · `scene/villa-demo.png`
```text
Ultra-photorealistic photograph of an elegant Tuscan stone villa courtyard prepared for a wedding dinner at dusk: long tables with white linen, warm string lights, lanterns, cypress trees, olive trees, soft golden light. No people, no text, no recognizable real venue. Horizontal 3:2.
```

**P3 — Mappa illustrata (decorativa)** · 2400×1600 px · `scene/map-illustrated.png`
```text
A soft illustrated countryside map in muted pastel tones (sage, cream, pale blue river), gentle hills, winding roads, small tree clusters, no labels, no text, no real place names, no pin. Flat top-down, printed-paper texture.
```
(Il segnaposto e il nome della villa li disegno io, così restano modificabili; per la navigazione reale resta il link a Google Maps.)

**Fase 1 = 21 immagini** (A1–A3, C1–C2, S1–S2, L1–L5, T1, F1–F5, P1–P3) + i sigilli già esistenti.

---

## 4. FASE 2 — Catalogo completo

### 4.1 Forme di busta (chiusa + aperta per ciascuna)

Per ognuna: una immagine **chiusa senza sigillo** e una **aperta vuota** (creata modificando la chiusa), stesse regole di A1/A2. Carta: **cotone bianco-avorio neutro**, perché la uso come mappa di luci e pieghe e ci applico sopra colore e texture di qualsiasi carta del catalogo.

| ID catalogo | Dimensione | Prompt (dopo lo STYLE BLOCK) |
|---|---|---|
| `classic` + `v-deep` | 3000×4200 | Same as A1 but the V flap is deep, its tip reaching 75% of the envelope height. |
| `arch` + `arch` | 3000×4200 | Italian envelope with a semicircular arched top flap, the arch apex reaching 45% of the height, smooth curved fold. |
| `square` + `straight` | 3600×3600 | Square envelope with a straight horizontal top flap covering the top 30%, clean straight fold line. |
| `tall` + `straight` | 2600×4800 | Tall slim vertical envelope (DL), straight flap on the short top side covering the top 22%. |
| `pocket` + `petal` | 3000×4200 | Pocket-fold invitation folder: a front pocket covering the lower 40% with a gently curved edge, and a top flap shaped like a soft rounded petal. |
| `gate` + `double` | 3000×4200 | Gatefold envelope: two vertical doors meeting exactly in the center, each covering half of the width, a 30 mm satin paper band wrapped horizontally across the middle. Open version: both doors opened outward lying flat on the sides, band removed. |
| `folio` | 3000×4200 | Couture folio: a hard-cover style folder of thick paper, the right panel folds over the left from the right edge, overlapping 60% of the width, a thin silk ribbon tie. Open version: panel opened flat to the right. |
| `deckle` | 3000×4200 | Same as A1 but every edge is a natural torn deckle edge of handmade paper, irregular and feathered. |
| croce (`petal` a 4 alette) | 3600×3600 | Square envelope with four identical triangular flaps (top, bottom, left, right) folded so their tips meet exactly at the center. Open version: all four flaps unfolded flat outward forming a cross shape. |

= **18 immagini**.

### 4.2 Carte (tile continui 2048×2048, piena inquadratura, luce piatta)

Prompt base: `Seamless tileable texture of <materiale>, evenly lit, uniform brightness edge to edge, no folds, no stains, no vignette, tileable without visible seams.`

| ID | `<materiale>` |
|---|---|
| `cotton-ivory` | ivory handmade cotton paper #F2EADB, fine fibers |
| `amalfi` | Amalfi handmade paper, cream, visible long fibers and tiny inclusions |
| `cotton-silk` | bright white cotton-silk paper with a very faint silky sheen |
| `linen` | natural linen-embossed paper, fine crosshatch weave, warm sand |
| `vellum` | translucent parchment vellum, warm cream, faint cloudy fibers |
| `velvet-rose` | dusty rose velvet-flocked paper, soft pile with directional sheen |
| `velvet-noir` | black velvet-flocked paper, soft pile with subtle directional sheen |
| `pearl` | pearlescent shimmer paper, ivory with soft iridescent pink-gold glints |
| `kraft` | natural brown kraft paper, visible fibers and specks |
| `marble` | white Italian marbled paper with soft grey and gold veins |
| `cotton-blush` | blush pink cotton paper #F5E4DC, fine fibers |
| `cotton-ink` | deep midnight navy cotton paper #23303A, fine fibers |

= **12 immagini**.

### 4.3 Fodere (tile continui 2048×2048, grafica stampata su carta)

Prompt base: `Seamless tileable envelope liner pattern printed on warm cream paper, <disegno>, elegant, evenly lit, no text, tileable without visible seams.`

| ID | `<disegno>` |
|---|---|
| `plain` | solid soft sage-grey paper, no pattern |
| `botanical` | delicate sage-green olive and jasmine sprigs with tiny blush buds, watercolor |
| `gold-filigree` | fine gold foil filigree arabesques on ivory |
| `watercolor` | soft abstract watercolor washes in blush, peach and sage |
| `olive` | olive branches with small dark olives, watercolor |
| `garden` | lush garden roses, peonies and leaves in blush and sage, watercolor |
| `silk` | champagne silk-like paper with soft sheen, no pattern |
| `marble` | white and grey marble with gold veins |
| `photographic` | black and white grainy film photo of Italian countryside, soft contrast |
| `midnight` | deep navy night sky with tiny gold stars |
| `lace` | ivory lace pattern, fine floral lace motif |
| `renaissance` | Renaissance damask pattern in muted terracotta and gold |
| `coastal` | Mediterranean lemons, olive leaves and blue majolica tiles, watercolor |
| `lake` | calm lake with distant blue mountains, watercolor |
| `mountain` | alpine peaks and pine forests, soft ink and watercolor |
| `floral-engraved` | antique engraved botanical flowers, fine black ink linework |
| `geometric` | thin gold art-deco geometric lines on ivory |
| `cypress` | rows of Tuscan cypress trees, watercolor |
| `peonies` | large blush peonies, watercolor |
| `minimal` | solid warm ivory with a single fine gold rule border |

= **20 immagini**.

### 4.4 Rilievi a secco (embossing) · 2048×2048, sfondo grigio #7F7F7F

Prompt base: `[STYLE BLOCK] A blind-embossed <motivo> pressed into bright white cotton paper, no ink, relief visible only through light and shadow from the upper-left light, centered, the paper filling the whole frame.` (Uso solo il rilievo, la carta la sostituisco.)

Motivi: `laurel` corona d'alloro · `floral` cornice floreale · `monogram` cornice ovale vuota per monogramma · `fine-border` filetto sottile · `filigree` filigrana · `lace` pizzo · `olive` rami d'ulivo · `shell` conchiglie · `botanical` foglie botaniche · `ornate` cornice ornata barocca · `arch` archi · `stars` stelle · `leaves` foglie sparse · `diamond` rombi · `branches` rami · `peonies` peonie · `scrollwork` arabesco · `crest` stemma araldico vuoto · `art-deco` cornice art déco.

= **19 immagini** (`none` non serve).

### 4.5 Sigilli: forme e stemmi

I colori **non** vanno generati uno per uno: ogni sigillo si genera **in cera grigio neutro opaco** e lo ricoloro io nei 12 colori del catalogo (oro, argento e perla con mappa metallica). Prompt base:

```text
[STYLE BLOCK] A single real sealing-wax seal seen from directly above, made of neutral mid-grey wax (#8A8A8A) with a soft satin sheen and natural specular highlights, <forma>, pressed with a brass stamp showing <stemma>. Tiny air bubbles and micro-texture. The seal fills 90% of the frame, isolated, no shadow on the background.
```

`<forma>` (5):
- `round` organic irregular hand-poured round edge with gentle lobes, 3-4 mm thick
- `drip` larger generous seal with an overflowing irregular drip edge on one side
- `small` small neat round seal, slightly thinner
- `ribbon` round seal sitting on two crossed strands of natural twine/silk ribbon passing underneath it
- `heart` heart-shaped wax pour

`<stemma>` (10, centro **vuoto** dove serve il monogramma): `initials` un anello liscio con centro vuoto · `laurel` corona d'alloro con centro vuoto · `rose` una rosa in rilievo · `olive` ramo d'ulivo · `sun` sole a raggi · `crest` stemma araldico con scudo vuoto · `heart` cuore · `botanical` rametti botanici a cerchio con centro vuoto · `star` stella a otto punte · `custom` cornice couture ornata con centro vuoto.

Combinazioni minime: **10 stemmi in forma `round`** + **4 forme alternative con stemma `laurel`** = **14 immagini**. Le altre combinazioni solo se le vuoi davvero.

### 4.6 Aperture speciali

| Asset | Dimensione | Prompt (dopo lo STYLE BLOCK, sfondo trasparente) |
|---|---|---|
| `fx/petals-blush.png` | 2048×2048 | Twelve loose blush and ivory rose petals scattered with wide space between them, different curls and orientations. |
| `fx/curtain-left.png` | 1500×4200 | A heavy deep burgundy velvet theater curtain drape, left half, rich vertical folds, gold tassel tieback, soft directional light. Front view, not top-down. |
| `fx/curtain-right.png` | 1500×4200 | Mirror of the left curtain drape. |
| `fx/spotlight.png` | 2048×2048 | Pure black background. A soft round theatrical spotlight pool of warm white light with gentle falloff and faint dust in the beam. |
| `fx/gold-dust.png` | 2048×2048 | Pure black background. Fine floating gold dust particles, sparse, bokeh. |

= **5 immagini**.

### 4.7 Set di decori per i 10 template

Per ogni template: **angolo alto-sinistra 3000×3000**, **angolo basso-destra 3000×3000**, **tralcio laterale 1400×4200**, **rametto divisorio 2400×800**, **elementi sciolti 2048×2048**, **paesaggio sezione 3000×1800**. Stesse regole di F1–F5 e P1, cambiando soggetto:

| Template | Soggetto decori | Paesaggio |
|---|---|---|
| Amalfi Botanico | watercolor olive leaves, lemons and white blossoms | Amalfi coast cliffs and lemon groves at golden hour |
| Editorial Film | none floral: thin black ink rules and a single dried grass stem | black and white film photo of an Italian piazza |
| Modern Classic | minimal gold foil leaf sprigs | soft golden light on a classic Italian garden |
| Romantic Garden | blush peonies, garden roses, sage leaves | romantic rose garden with pergola |
| Noir Velvet | gold art-deco ornaments and gold leaf branches on transparent | night terrace with warm lights, deep blue sky |
| Heritage Italiano | engraved Renaissance acanthus scrolls in sepia ink | Renaissance villa with formal gardens |
| Mediterraneo | olive branches, lemons, majolica blue accents | Mediterranean sea and white village |
| Lago Sereno | willow branches, white hydrangeas | calm lake with mountains at dawn |
| Alpine Promise | pine branches, edelweiss, small ferns | alpine meadow and peaks at sunset |
| Pure Gold | thin gold geometric lines and pearl accents | abstract marble and gold close-up |

Il gelsomino della Fase 1 copre il concept; questi sono **10 × 6 = 60 immagini**.

---

## 5. Riepilogo quantità

| Gruppo | Immagini |
|---|---|
| Fase 1 (concept esatto) | 21 |
| 4.1 Forme busta | 18 |
| 4.2 Carte | 12 |
| 4.3 Fodere | 20 |
| 4.4 Rilievi | 19 |
| 4.5 Sigilli | 14 |
| 4.6 Aperture speciali | 5 |
| 4.7 Decori template | 60 |
| **Totale** | **169** |

## 6. Consegna

- Metti i file in `velora/assets-sorgente/` (cartella che escludo da git), rispettando i nomi di file indicati.
- Prima consegna: **solo la Fase 1**. Con quella rifaccio il prototipo e verifichi se il realismo è quello del concept prima di generare le altre 148 della Fase 2.
- Licenza: usa uno strumento che ti dia diritti d'uso commerciale sulle immagini generate (VÉLORA le rivende dentro un SaaS). Non usare foto di terzi né immagini degli inviti concorrenti.
- Font: non sono immagini. Il concept usa un serif italico ad alto contrasto; propongo **Cormorant Garamond** (licenza OFL, ospitato in locale), è una mia scelta e la confermiamo insieme.
