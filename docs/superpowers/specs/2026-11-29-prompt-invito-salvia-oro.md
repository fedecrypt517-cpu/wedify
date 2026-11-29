# Prompt per un invito completo: verde salvia, bianco e oro (29/11/2026)

Un set coordinato per un nuovo template. Ogni immagine si genera da sola, con lo **stile comune** sempre in testa. I nomi file indicano dove la inserisco.

## Stile comune (incollalo all'inizio di ogni prompt)

```
Fine-art wedding stationery illustration, delicate botanical watercolor with fine gold leaf accents.
Palette strictly limited to: sage green (#9CAF88, #7D8C6E), soft eucalyptus grey-green, warm white and ivory (#FAF8F2), and real metallic gold (#B8923A) for small highlights only.
Soft transparent washes, crisp fine details, airy and luminous, elegant and calm. No pink, no purple, no blue, no bright colors.
NO text, NO letters, NO signature, NO watermark, NO frame, NO border.
```

Regola del fondo:
- **Decori, paesaggio, location** → `on a PURE WHITE background (#FFFFFF), no paper texture, no shadow, edges fading into white` (il bianco lo rendo trasparente io).
- **Busta e carta** → `on a flat neutral grey background (#7F7F7F)`, così le scontorno senza aloni.

## 1. Busta orizzontale (3 immagini, stessa busta, stessa inquadratura frontale, stessa dimensione)
Formato 3:2 (2400 × 1600 px), busta centrata che occupa l'80% della larghezza, vista perfettamente frontale, luce morbida dall'alto a sinistra.

- `salvia-body.png` — `A closed horizontal wedding envelope seen from the back, ivory cotton paper with subtle texture, the flap CLOSED and pointed, embossed sage-green eucalyptus branches and a thin gold foil border along the edges; NO wax seal.` + fondo grigio
- `salvia-flap-out.png` — `Only the triangular flap of the same envelope, pointing down, outer side: ivory cotton paper with embossed eucalyptus and thin gold foil edge, isolated.` + fondo grigio
- `salvia-flap-in.png` — `Only the triangular flap of the same envelope, open, pointing up, inner side lined with sage green paper with a delicate white eucalyptus pattern, isolated.` + fondo grigio

## 2. Carta dell'invito
- `salvia-paper.png` — `Seamless tileable texture of thick handmade cotton paper, warm white with the faintest sage tint, soft natural fibres, perfectly even lighting, no objects, no shadows, square 2048 × 2048.` (Questa senza fondo grigio: è tutta carta.)

## 3. Decori del set (su bianco)
- `salvia-corner-tl.png` — `Corner arrangement for the top-left corner of a card: eucalyptus branches, white garden roses and white ranunculus, small gold leaves, flowing diagonally from the top-left corner toward the center, square 2000 × 2000.`
- `salvia-corner-br.png` — `The same style mirrored for the bottom-right corner, flowing from the bottom-right corner toward the center, square 2000 × 2000.`
- `salvia-divider.png` — `Thin horizontal divider: a slender eucalyptus sprig with a tiny white rose at the center and fine gold line accents, 3000 × 600.`
- `salvia-border.png` — `Tall narrow vertical garland of eucalyptus leaves and small white flowers with gold berries, for the side of a card, 600 × 3000.`

## 4. Elementi singoli (cadono durante lo scorrimento e accompagnano il programma)
Un foglio 2 × 3 su bianco, ogni elemento ben separato con molto spazio bianco intorno:
- `salvia-pezzi.png` — `A 2×3 grid of six separate single elements, each centered in its own cell with generous white space: 1) a single eucalyptus leaf, 2) a small eucalyptus sprig, 3) a single white rose head, 4) a white ranunculus bud, 5) a single gold leaf, 6) a tiny sprig of white gypsophila.`

## 5. Decori extra coordinati (su bianco, quadrati 2000 × 2000)
- `salvia-arco.png` — `A wedding ceremony arch made of eucalyptus and white roses with gold accents, front view, centered.`
- `salvia-fedi.png` — `Two gold wedding rings resting on a sprig of eucalyptus with a sage silk ribbon bow.`
- `salvia-ghirlanda.png` — `An open round wreath of eucalyptus, white roses and gold leaves, empty center.`

## 6. Paesaggio panoramico (su bianco)
Usa il prompt dei paesaggi (`docs/superpowers/specs/2026-11-29-prompt-paesaggi.md`) con questo soggetto, ma con la palette salvia/bianco/oro dello stile comune:
- `paesaggio-salvia.png` — `a white stone Tuscan villa among olive trees and eucalyptus, soft sage-green hills, a gravel path lined with white roses, morning light.`

## 7. Location (su bianco, quadrata)
Usa il prompt della location (`docs/superpowers/specs/2026-11-29-prompt-location-tavoli.md`) con:
- `location-salvia.png` — `a long imperial table with ivory linen, a runner of eucalyptus and white roses, sage green napkins, gold cutlery and gold candle holders with white taper candles, white wooden chairs, under olive trees.`

## Dopo la generazione
Mandami tutte le immagini con questi nomi. Da qui creo il template "Salvia e Oro":
- busta a strati con apertura e sigillo verde salvia;
- carta, angoli, bordo e divisorio;
- petali e foglie che cadono;
- decori extra già posizionati;
- paesaggio e location.
