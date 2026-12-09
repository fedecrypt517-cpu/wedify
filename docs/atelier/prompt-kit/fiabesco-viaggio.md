# Kit di prompt ChatGPT — «Il Castello sul Lago», il viaggio (un unico dipinto)

L'invito diventa un solo lungo dipinto che, scorrendo, va dal pomeriggio alla notte. ChatGPT non sa fare un'immagine così alta in un colpo solo. Lo si costruisce quindi a **5 tavole verticali**, ognuna generata **continuando la precedente**. Le giunture le fondo io nel codice: per questo ogni tavola deve avere i bordi alto e basso «calmi».

Usa **la stessa chat** del primo kit, così stile e palette restano quelli del portone. Salva i file in `velora/assets-sorgente/fiabesco/` come `viaggio-1.png` … `viaggio-5.png` (va bene anche .webp).

## 1. Regole da incollare una volta, prima della tavola 1

```
Ora creiamo un unico dipinto verticale molto lungo, diviso in 5 tavole verticali 1024×1536 che verranno messe una sotto l'altra.
Il dipinto racconta un viaggio nel regno del castello sul lago, dal pomeriggio alla notte: ogni tavola è un po' più tarda della precedente.
Stesso stile, palette e luce delle immagini precedenti (acquerello e gouache pittorico, niente cartoon, niente testi, niente persone).
Regole per ogni tavola:
- la fascia centrale verticale (il 60% centrale della larghezza) resta calma e ariosa: lì sopra andranno dei testi. I dettagli ricchi (fiori, alberi, architetture) stanno ai lati e sullo sfondo;
- il 15% più alto e il 15% più basso dell'immagine sono zone tranquille (cielo, foschia, acqua calma), senza oggetti tagliati dal bordo, così le tavole si fondono una nell'altra;
- il colore del bordo basso di una tavola deve essere uguale a quello del bordo alto della successiva.
Conferma soltanto «ok».
```

## 2. Le 5 tavole

Dalla tavola 2 in poi **allega la tavola precedente** e inizia il prompt con:
*«Continua questo dipinto verso il basso: la parte alta della nuova tavola riprende colori e luce della parte bassa di quella allegata.»*

| # | File | Momento | Prompt |
|---|---|---|---|
| 1 | `viaggio-1.png` | primo pomeriggio | In alto foschia chiara e luminosa color avorio. Sotto, una terrazza di pietra chiara con balaustra si affaccia sul lago; ai lati pergolati di glicine viola e bianco e rose cipria; il castello bianco piccolo e lontano sull'acqua. In basso il lago calmo che sfuma in una foschia dorata. |
| 2 | `viaggio-2.png` | tardo pomeriggio | La riva del lago: a sinistra il padiglione rotondo con cupola dorata coperto di glicine, a destra cipressi e un sentiero di ghiaia chiara; il castello più vicino sullo sfondo. Luce dorata più calda. In basso acqua calma che riflette il cielo pesca. |
| 3 | `viaggio-3.png` | tramonto | Il lago aperto al tramonto: cielo pesca e rosa, il castello sul promontorio con la cascata, riflessi dorati sull'acqua, rami di glicine che entrano dai lati. In basso l'acqua che passa al rosa-lilla. |
| 4 | `viaggio-4.png` | crepuscolo | Un sentiero in riva al lago con lanterne dorate accese ai lati, cielo lilla e blu con le prime stelle, le finestre del castello che si accendono in lontananza, rose e glicine ai lati in ombra. In basso acqua blu-lilla calma. |
| 5 | `viaggio-5.png` | notte | Il lago al chiaro di luna: cielo blu notte e prugna, luna piena, castello illuminato che si riflette nell'acqua, lucciole dorate sparse, glicine e rose in primo piano ai due angoli bassi. In basso acqua scura e calma. |

## 3. Facoltativo: profondità (fiori in primo piano)

| # | File | Prompt |
|---|---|---|
| 6 | `primo-piano.png` | Due tralci di glicine e rose cipria che scendono dai lati sinistro e destro lungo tutta l'altezza, lasciando vuoto il centro. Verticale 1024×1536. **Fondo bianco piatto #FFFFFF.** |

Scorre un po' più veloce del dipinto e dà profondità.

## 4. Controllo prima di consegnare

- Metti le 5 tavole una sotto l'altra, anche solo affiancate in una cartella. I colori ai bordi tra una tavola e l'altra devono essere simili. Se una giuntura salta troppo, chiedi a ChatGPT: «rifai la tavola N con il bordo alto dello stesso colore del bordo basso di quella allegata».
- La fascia centrale deve restare calma. Se una tavola ha un castello o un fiore grande proprio al centro, chiedi di spostarlo di lato.
