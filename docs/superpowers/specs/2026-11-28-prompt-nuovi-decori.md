# Prompt per nuovi decori extra (ampliamento catalogo)

Decori già presenti: ghirlanda ad arco, cigni, cigni con ninfee, rose, arco con pergolato, arco di fiori, festone con lucine, glicine, fedi, fedi con fiocco, fedi con nastro. I soggetti sotto sono tutti diversi da quelli.

## Come usarli

- Genera **una immagine per prompt**, incollando sempre il blocco "Stile comune" seguito dal soggetto.
- Formato: PNG, lato lungo **2000 px**. Mandameli con il nome indicato (finiranno in `src/web/assets/atelier/extra/<nome>.webp`).
- Sfondo: **trasparente**. Se il generatore non lo sa fare, usa uno sfondo **grigio pieno #7F7F7F**, mai bianco o nero: lo scontorno io. Con sfondo bianco gli elementi chiari (cigni, rose avorio) si perdono.
- Scarta le immagini con testo, firme, cornici, ombre portate sul fondo o elementi tagliati dal bordo.

## Stile comune (da incollare prima di ogni soggetto)

```
Fine-art botanical watercolor illustration for a luxury wedding invitation, painted with delicate layered washes and soft realistic shading, high detail, natural light from the upper left. Palette of ivory, cream, champagne and sage green with subtle warm gold accents. Isolated single element, fully inside the frame with generous empty margin on every side, no cropping. Transparent background (if not possible: perfectly flat uniform #7F7F7F grey background with no gradient, no texture, no shadow). No text, no letters, no frame, no border, no watermark, no signature, no cast shadow on the background, not cartoon, not flat vector, not 3D render.
```

## Soggetti

| # | Nome file | Forma | Soggetto (da aggiungere dopo lo stile comune) |
|---|---|---|---|
| 1 | `doves` | orizzontale 2000×1200 | `Two white doves facing each other in flight, wings open, holding a thin ivory silk ribbon between their beaks that forms a gentle curve.` |
| 2 | `toast` | verticale 1400×2000 | `Two crystal champagne flutes clinking in a toast, pale golden champagne with fine bubbles, a small sprig of white flowers and eucalyptus tied at the stems with a cream ribbon.` |
| 3 | `cake` | verticale 1400×2000 | `Elegant three-tier ivory wedding cake with smooth fondant, cascading white roses and sage eucalyptus leaves down one side, on a simple cake stand.` |
| 4 | `bouquet` | verticale 1400×2000 | `Hand-tied bridal bouquet of white peonies, ranunculus, sweet peas and olive leaves, stems wrapped in ivory satin ribbon with long flowing ribbon tails.` |
| 5 | `lanterns` | orizzontale 2000×1300 | `Three antique brass lanterns of different heights with lit white candles inside, warm soft glow, a few white petals and ivy leaves at their base.` |
| 6 | `butterflies` | orizzontale 2000×1200 | `A light scattered group of seven delicate butterflies in ivory, pale champagne and soft sage tones, different sizes and angles, as if flying upward in a loose diagonal line.` |
| 7 | `heart-wreath` | quadrata 2000×2000 | `Heart-shaped wreath made of small white flowers, baby's breath and sage eucalyptus leaves, open and airy, empty center.` |
| 8 | `olive-ribbon` | orizzontale 2000×900 | `Long horizontal olive branch with silvery green leaves and a few dark olives, tied in the middle with a cream silk bow whose tails float softly.` |
| 9 | `lavender` | verticale 1200×2000 | `Bundle of Provence lavender stems tied with natural twine and a small ivory bow, a few loose lavender sprigs beside it.` |
| 10 | `vineyard` | orizzontale 2000×1100 | `Tuscan grapevine branch with green and pale gold grape clusters, vine leaves turning soft amber, curling tendrils.` |
| 11 | `seashells` | orizzontale 2000×1000 | `Small coastal arrangement of ivory seashells, a pale starfish, a few pearls and dried sea grass, Mediterranean wedding style.` |
| 12 | `bells` | verticale 1300×2000 | `Pair of small polished gold wedding bells hanging from an ivory satin bow, with a tiny sprig of white flowers and leaves at the knot.` |
| 13 | `gold-frame-leaves` | ovale verticale 1500×2000 | `Open oval frame drawn by thin gold-leaf branches with small leaves, slightly asymmetric, empty center, very light and elegant.` |
| 14 | `pampas` | verticale 1300×2000 | `Bunch of soft ivory and champagne pampas grass plumes with dried bunny tail grass and a few pale dried flowers, boho chic wedding style.` |
| 15 | `love-letters` | orizzontale 2000×1300 | `A small stack of old cream envelopes tied with a thin silk ribbon, a pressed white flower and a gold wax seal on top (blank seal, no letters).` |
| 16 | `petal-path` | orizzontale 2000×700 | `A soft horizontal trail of scattered white and blush rose petals, thinning out toward both ends, seen slightly from above.` |

## Note per l'integrazione (per me)

- Ognuno va aggiunto a `EXTRA_PIECES` in `src/web/text-boxes.js` con un nome italiano: colombe, brindisi, torta nuziale, bouquet, lanterne, farfalle, cuore di fiori, ulivo con fiocco, lavanda, vite, conchiglie, campane, cornice di foglie d'oro, pampas, lettere d'amore, scia di petali.
- Prima di inserirli vanno controllati i bordi dello scontorno a piena risoluzione e il peso del file (webp, obiettivo sotto 300 KB).
