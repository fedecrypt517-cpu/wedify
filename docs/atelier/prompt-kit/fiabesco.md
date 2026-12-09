# Kit di prompt ChatGPT — «Il Castello sul Lago» (Fiabesco)

Servono 11 immagini. Generale **tutte nella stessa chat**, così lo stile resta coerente.

Salva i file con i nomi indicati in `velora/assets-sorgente/fiabesco/`. La cartella è esclusa da git e dal deploy.

## 1. Tavola di stile (incolla per prima, da sola)

```
Stai per creare una serie di illustrazioni per un invito di matrimonio digitale di lusso, tema «fiaba sul lago».
Stile unico per tutta la serie:
- illustrazione pittorica ad acquerello e gouache, raffinata, da libro illustrato d'autore; NON cartoon, NON anime, NON 3D lucido;
- luce dorata del tardo pomeriggio, atmosfera sognante ma realistica, materiali credibili (pietra, legno, fiori veri);
- palette: avorio #f7f2ec, prugna profondo #3a3150, oro antico #c9a96a, glicine #7d6aa6, lilla chiaro #efe6f0, con verdi salvia per il fogliame;
- fiori ricorrenti: glicine viola e bianco, rose rosa cipria;
- niente testi, lettere, numeri, firme, filigrane, cornici;
- niente persone, niente animali fantastici, niente marchi.
Conferma soltanto «ok»: ti mando le immagini una alla volta.
```

## 2. Prompt, uno per immagine

Dalla seconda immagine in poi aggiungi in fondo: *«Stesso stile, palette e luce delle immagini precedenti.»*

| # | File | Formato | Prompt |
|---|---|---|---|
| 1 | `portone-chiuso.png` | verticale 1024×1536 | Portone ad arco in legno chiaro invecchiato, a due ante **chiuse**, visto frontalmente e perfettamente simmetrico, che riempie quasi tutta l'immagine. La fessura tra le ante è una linea verticale **esattamente al centro** dell'immagine, con un filo di luce calda che filtra. Arco in pietra color miele, glicine che ricade dall'alto e rose ai lati, sentiero di ghiaia ai piedi. Nessuna maniglia al centro (lì andrà il sigillo). |
| 2 | `portone-dentro.png` | verticale 1024×1536 | Ciò che si vede oltre il portone aperto: un viale di giardino fiorito che porta a un castello bianco con torri sottili affacciato su un lago, montagne velate sullo sfondo, archi di glicine sopra il viale, luce dorata al centro. Composizione centrata, punto di fuga al centro. |
| 3 | `portone-retro.png` | verticale 1024×1536 | Il lato interno di un'anta di portone in legno chiaro, ripresa frontale piatta che riempie tutta l'immagine: assi verticali, borchie in ferro brunito, qualche fiore di glicine appoggiato. Nessuna prospettiva, nessuno sfondo. |
| 4 | `castello-lago.png` | orizzontale 1536×1024 | Panorama: castello bianco con torri sottili su un promontorio di un lago calmo, montagne azzurre velate, cascata che scende dalle rocce, glicine e rose in primo piano ai lati, cielo pastello di giorno. Il centro dell'immagine resta arioso, senza elementi in primo piano. |
| 5 | `castello-notte.png` | orizzontale 1536×1024 | La **stessa** scena dell'immagine 4 al chiaro di luna: cielo blu notte e prugna, luna piena, finestre del castello accese di luce calda, riflessi sul lago, lucciole. |
| 6 | `padiglione.png` | quadrato 1024×1024 | Padiglione rotondo in pietra bianca con cupola dorata, ricoperto di glicine, in riva al lago, al tramonto. Soggetto al centro, bordi che sfumano verso il bianco. |
| 7 | `angolo.png` | quadrato 1024×1024 | Composizione d'angolo di glicine e rose cipria con foglie salvia, che parte dall'**angolo in alto a sinistra** e si apre verso il centro, lasciando vuoto il resto. **Fondo bianco piatto #FFFFFF**, nessuna ombra sul fondo. |
| 8 | `divisorio.png` | orizzontale 1536×512 | Tralcio orizzontale sottile di glicine con piccole rose al centro, simmetrico, che attraversa l'immagine da sinistra a destra. **Fondo bianco piatto #FFFFFF.** |
| 9 | `bordo.png` | verticale 512×1536 | Tralcio verticale di glicine che scende dall'alto al basso lungo tutta l'altezza, stretto. **Fondo bianco piatto #FFFFFF.** |
| 10 | `stelle.png` | quadrato 1024×1024 | Quattro piccoli elementi dorati separati e ben distanziati tra loro (due stelline a quattro punte, una a cinque punte, un granello di polvere d'oro luminoso), ciascuno isolato in un quadrante. **Fondo bianco piatto #FFFFFF.** |
| 11 | `lucciola.png` | quadrato 1024×1024 | Una piccola lanterna di ferro dorato con luce calda all'interno e due fiori di glicine appesi, isolata al centro. **Fondo bianco piatto #FFFFFF.** |

## 3. Controllo prima di consegnare
- Portone (1): la fessura è proprio a metà? Se no, chiedi «sposta la fessura esattamente al centro».
- Nessun testo, numero o firma nascosti.
- I fondi delle immagini 7–11 sono davvero bianchi uniformi, senza grigi né texture.
- Nessun soggetto tagliato ai bordi (tranne le scene piene 1–5).
- Verifica nei termini del tuo piano ChatGPT che l'uso commerciale delle immagini sia consentito.
