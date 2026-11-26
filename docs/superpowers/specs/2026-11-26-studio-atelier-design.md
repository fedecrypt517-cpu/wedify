# Studio allineato al motore Atelier — progetto

Data: 26/11/2026. Ramo: `feat/infrastruttura`.

## Perché
Lo studio mostra ancora scelte e anteprime del vecchio motore e del mockup: forme di busta (arco, pocket, verticale), patte, rilievi, aperture, fodere, telefoni e 7 scene disegnate. Gli inviti nuovi però usano il motore Atelier. Così l'anteprima non è veritiera: si scelgono cose che non cambiano l'invito, e le vere scelte (busta a due ante, quadrata, cartella con nastro, carte, decori, effetti) sono nascoste in un sottopannello.

L'utente ha deciso che i vincoli ora sono le nuove grafiche, i template e le animazioni, **anche a costo di allontanarsi dal mockup approvato**. Questo documento sostituisce, per lo studio degli inviti Atelier, la regola di parità con il mockup in `docs/DESIGN_PARITY.md`, che va aggiornato.

## Obiettivi
1. **Ciò che si vede è ciò che si ottiene.** Ogni controllo dello studio, per un invito Atelier, cambia davvero l'invito, e ogni miniatura è composta dagli stessi file che l'invitato vedrà.
2. **10 template veri e diversi.** Restano i 10 template, con gli stessi id, nomi e collezioni (decisione già approvata). Ognuno diventa una combinazione Atelier propria: stile, busta, carta, decori, paesaggio, colore della cera, cosa cade, elemento del programma.
3. **Anteprima vera al centro.** Al posto di telefoni e scene del mockup c'è l'invito reale in esecuzione, con il pulsante per riprodurlo dalla busta.
4. **Scelte reali ordinate per come si costruisce l'invito.** Pannello a destra: Stile (busta, carta, colori e cera, decori, paesaggio, posizioni), Contenuto (testi, invariati), Interazione (cosa cade, quantità, elemento del programma, grana, fogli strappati, illustrazioni che si dipingono, musica, RSVP, countdown, mappa), Avanzate (marchio, progetto, sezioni).
5. **Piani:** i piani ampliano le opzioni senza bloccare l'editing. Ogni nuova opzione ha un livello; si può provare tutto, ma la pubblicazione richiede il piano adatto (meccanismo esistente di `canPublish` e della barriera di upgrade).

## Non obiettivi
- Nuove grafiche o animazioni oltre a quelle già nell'app.
- Ridisegnare dashboard, ospiti, piani, impostazioni e accesso.
- Toccare inviti già pubblicati: restano immutabili.
- Eliminare il vecchio motore: i progetti salvati con `engine:'classic'` continuano a funzionare.

## Da evitare (anche se tecnicamente "funziona")
- Miniature che non corrispondono all'invito: niente disegni CSS generici o immagini del mockup per gli inviti Atelier.
- Scelte visibili che non hanno effetto.
- Animazioni pesanti nelle griglie: 10 inviti animati insieme sono troppo pesanti per telefoni e PC con poca memoria.

## Strade considerate
- **A. Miniature composte dai file veri + invito reale al centro** (scelta dall'utente). È leggera e resta sempre allineata ai nuovi caricamenti. Le miniature sono ferme; le animazioni si vedono al centro.
- B. Ogni miniatura è un invito animato in piccolo. Scartata: troppo pesante.
- C. Foto automatiche dei template a ogni rilascio. Scartata: vanno rigenerate a ogni cambio di grafica e, se ci si dimentica, mentono.

## Combinazioni dei 10 template (proposta)
| Template (livello) | Stile | Busta | Carta | Decori | Paesaggio | Cera | Cade | Elemento |
|---|---|---|---|---|---|---|---|---|
| Amalfi Botanico (essential) | avorio-bordeaux | classica | dello stile | limoni | Toscana | bordeaux | petali | del set |
| Editorial Film (premium) | bianco-salvia | quadrata | bianco cotone | spighe | lago | nero | nessuno | foglia |
| Modern Classic (essential) | avorio-bordeaux | quadrata | avorio cotone | foglie d'oro | Toscana | oro | foglie d'oro | foglia d'oro |
| Romantic Garden (premium) | avorio-bordeaux | cartella con nastro | cipria | peonie | Toscana | rosa | peonie | bocciolo di peonia |
| Noir Velvet (luxury) | avorio-bordeaux | due ante | blu notte | art déco | lago | oro | foglie d'oro | foglia d'oro |
| Heritage Italiano (luxury) | avorio-bordeaux | classica | pergamena | barocco | Toscana | bordeaux | foglie d'oro | ginkgo |
| Mediterraneo (essential) | avorio-bordeaux | classica | lino | limoni | Toscana | terracotta | petali | del set |
| Lago Sereno (premium) | bianco-salvia | quadrata | dello stile | ortensie | lago | salvia | foglie | del set |
| Alpine Promise (premium) | bianco-salvia | cartella con nastro | carta a mano | stella alpina | lago | rame | stella alpina | stella alpina |
| Pure Gold (luxury) | avorio-bordeaux | due ante | perlata | perle e oro | lago | perla | perle | fiore di perle |

Ogni template conserva la propria palette di colori attuale, quindi due template con lo stesso stile hanno comunque colori diversi. I template sono il punto di partenza: tutto resta modificabile.

## Livelli delle opzioni (proposta accettata salvo indicazioni diverse)
- **Busta:** classica e quadrata essential; cartella premium; due ante luxury.
- **Carta:** dello stile, avorio cotone, bianco cotone, lino e kraft essential; carta a mano, crema fibrosa, cipria, perlata, pergamena e pizzo premium; blu notte e stelle in rilievo luxury.
- **Decori:** limoni, ortensie, rose, tulipani e girasoli essential; peonie, stella alpina, perle, foglie d'oro, spighe e barocco premium; art déco luxury.
- **Effetti, elemento e quantità:** tutti essential.

## Come appare
- **Galleria dei template e collezioni dello studio.** Card con miniatura a strati, nell'ordine: fondo della carta scelta, busta chiusa del tipo scelto (classica: corpo e patta dello stile; quadrata: retro con patta; due ante: le ante; cartella: foto chiusa con il fiocco), sigillo del colore scelto (non per la cartella), decoro d'angolo del set. Sotto: nome, collezione, livello.
- **Centro dello studio.** Una cornice a forma di telefono con dentro l'anteprima reale (`/preview`), già aggiornata dal vivo. Sopra: "Riproduci dalla busta" (`?replay=1`). Un solo telefono (scelta di chi costruisce: due anteprime dello stesso invito condividerebbero lo stato "busta aperta" e raddoppierebbero il consumo di memoria).
- **Pannello a destra, scheda Stile.**
  - Busta: 4 tessere con la miniatura vera e il livello.
  - Carta: campioni con la texture vera.
  - Stile e colori: i due stili più il colore della cera, con le 12 cere fotografiche.
  - Decori: tessere con l'angolo vero.
  - Paesaggio: tessere con il paesaggio vero.
  - Posizioni: le tre scelte attuali.
  - Le opzioni oltre il piano mostrano il livello, ma si possono provare.
- **Progetti con il vecchio motore:** in alto un riquadro "Questo invito usa il motore precedente", con il pulsante per passare allo stile illustrato. Restano visibili i controlli vecchi, perché per quei progetti sono reali.

## Vincoli
- Node ≥22, niente dipendenze, test `node --test`, TDD.
- Asset solo da percorsi chiusi (liste del catalogo), come oggi.
- I progetti salvati restano validi: i campi nuovi sono facoltativi.
- La miniatura della cartella usa la foto chiusa con il fiocco come file statico nuovo (`envelopes/folder-closed.webp`).
- Accessibilità: tessere come pulsanti con `aria-pressed` ed etichetta testuale; niente informazioni affidate solo al colore.

## Lasciato a chi costruisce
- Livelli delle nuove opzioni nel catalogo (`ATELIER.tiers`), controllati da `canPublish` come le opzioni del vecchio motore (scelta di chi costruisce).
- Dimensioni e spaziature delle tessere, entro lo stile visivo dello studio (colori, tipografia e bordi attuali).
- Il punto esatto in cui il codice compone le miniature: una funzione condivisa che riceve un `design` e restituisce l'HTML a strati, usata da galleria, collezioni e tessere.
- Aggiornare i test che oggi verificano la presenza del mockup (carosello, 7 scene, immagini di riferimento) in modo che verifichino le miniature vere.
- Aggiornare `docs/DESIGN_PARITY.md` con la nuova regola.

## Decisioni da confermare (prese come proposta)
1. Le 10 combinazioni della tabella.
2. I livelli delle opzioni.
