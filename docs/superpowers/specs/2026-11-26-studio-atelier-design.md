# Studio allineato al motore Atelier — progetto

Data: 26/11/2026. Ramo: `feat/infrastruttura`.

## Perché
Lo studio mostra ancora scelte e anteprime del vecchio motore e del mockup: forme di busta (arco, pocket, verticale), patte, rilievi, aperture, fodere, telefoni e 7 scene disegnate. Gli inviti nuovi però usano il motore Atelier. Così l'anteprima non è veritiera: si scelgono cose che non cambiano l'invito, e le vere scelte (busta a due ante, quadrata, cartella con nastro, carte, decori, effetti) sono nascoste in un sottopannello.

L'utente ha deciso che i vincoli ora sono le nuove grafiche, i template e le animazioni, **anche a costo di allontanarsi dal mockup approvato**. Questo documento sostituisce, per lo studio degli inviti Atelier, la regola di parità con il mockup in `docs/DESIGN_PARITY.md`, che va aggiornato.

## Obiettivi
1. **Ciò che si vede è ciò che si ottiene.** Ogni controllo dello studio, per un invito Atelier, cambia davvero l'invito, e ogni miniatura è composta dagli stessi file che l'invitato vedrà.
2. **10 template nuovi e veri.** I 10 template del vecchio catalogo erano finti ed escono (decisione dell'utente del 26/11, che supera la regola "preservare 10 template"). Al loro posto 10 template nati dalle combinazioni reali, con nomi e descrizioni che corrispondono a ciò che si vede. Il template è solo un punto di partenza: il cliente può scambiare ogni singolo elemento tra le varianti.
3. **Anteprima vera al centro.** Al posto di telefoni e scene del mockup c'è l'invito reale in esecuzione, con il pulsante per riprodurlo dalla busta.
4. **Scelte reali ordinate per come si costruisce l'invito.** Pannello a destra: Stile (busta, carta, colori e cera, decori, paesaggio, posizioni), Contenuto (testi, invariati), Interazione (cosa cade, quantità, elemento del programma, grana, fogli strappati, illustrazioni che si dipingono, musica, RSVP, countdown, mappa), Avanzate (marchio, progetto, sezioni).
5. **Piani: decide l'elemento più alto, non il template.** Ogni opzione ha un livello (essential, premium, luxury). L'invito richiede il livello più alto tra gli elementi scelti, qualunque sia il template di partenza. Si può provare tutto: l'anteprima mostra subito ogni elemento. Lo studio mostra in alto un riepilogo dal vivo, ad esempio "Questo invito richiede Premium per: cartella con nastro, carta cipria", e un bollino con il livello su ogni elemento oltre il piano. Il controllo avviene solo alla pubblicazione, con il meccanismo esistente di `canPublish`. Il cliente può passare al livello richiesto (privato: differenza per quell'evento; professionista: aggiornamento dell'abbonamento; il pagamento si attiva quando Stripe è collegato) oppure usare "Sostituisci con alternative incluse", che riporta con un tocco ogni elemento oltre il piano a un'alternativa del proprio livello. Gli account del livello giusto non vedono barriere. Non si vendono singoli elementi a parte.

## Non obiettivi
- Nuove grafiche o animazioni oltre a quelle già nell'app.
- Ridisegnare dashboard, ospiti, piani, impostazioni e accesso.
- Toccare inviti già pubblicati: restano immutabili.
- Eliminare del tutto il vecchio motore. Esce dallo studio e dalla creazione dei nuovi inviti, ma resta solo per mostrare gli inviti già pubblicati con lui, che sono immutabili.

## Da evitare (anche se tecnicamente "funziona")
- Miniature che non corrispondono all'invito: niente disegni CSS generici o immagini del mockup per gli inviti Atelier.
- Scelte visibili che non hanno effetto.
- Animazioni pesanti nelle griglie: 10 inviti animati insieme sono troppo pesanti per telefoni e PC con poca memoria.

## Strade considerate
- **A. Miniature composte dai file veri + invito reale al centro** (scelta dall'utente). È leggera e resta sempre allineata ai nuovi caricamenti. Le miniature sono ferme; le animazioni si vedono al centro.
- B. Ogni miniatura è un invito animato in piccolo. Scartata: troppo pesante.
- C. Foto automatiche dei template a ogni rilascio. Scartata: vanno rigenerate a ogni cambio di grafica e, se ci si dimentica, mentono.

## I 10 template nuovi (approvati)
| Template | Livello | Stile | Busta | Carta | Decori | Paesaggio | Cera | Cade | Elemento |
|---|---|---|---|---|---|---|---|---|---|
| Limoni di Toscana | essential | avorio-bordeaux | classica | dello stile | limoni | Toscana | bordeaux | petali | del set |
| Ortensie sul Lago | essential | bianco-salvia | quadrata | dello stile | ortensie | lago | salvia | foglie | del set |
| Rose d'Acquerello | essential | avorio-bordeaux | classica | avorio cotone | rose | Toscana | rosa | petali | bocciolo di rosa |
| Giardino di Peonie | premium | avorio-bordeaux | cartella con nastro | cipria | peonie | Toscana | rosa | peonie | bocciolo di peonia |
| Stella Alpina | premium | bianco-salvia | cartella con nastro | carta a mano | stella alpina | lago | rame | stella alpina | stella alpina |
| Barocco in Pergamena | premium | avorio-bordeaux | classica | pergamena | barocco | Toscana | bordeaux | foglie d'oro | ginkgo |
| Foglie d'Oro | premium | avorio-bordeaux | quadrata | avorio cotone | foglie d'oro | Toscana | oro | foglie d'oro | foglia d'oro |
| Spighe di Campo | premium | bianco-salvia | quadrata | bianco cotone | spighe | Toscana | nero | foglie verdi | foglia |
| Velluto Notte | luxury | avorio-bordeaux | due ante | blu notte | art déco | lago | oro | foglie d'oro | foglia d'oro |
| Perle e Oro | luxury | avorio-bordeaux | due ante | perlata | perle e oro | lago | perla | perle | fiore di perle |

Il livello del template è il livello del suo elemento più alto. Ogni template ha una palette di colori propria, coerente con carta e decori (scelta di chi costruisce). I nomi delle collezioni nella galleria sono: Acquerello botanico, Giardino, Montagna, Classico italiano, Oro e luce, Notte.

## Progetti esistenti
- **Pubblicati con il vecchio motore:** restano visibili agli invitati così come sono (versioni immutabili). Il renderer vecchio resta solo per loro.
- **In bozza con il vecchio motore, o con un template vecchio:** all'apertura nello studio vengono convertiti allo stile illustrato, mantenendo testi, date, luoghi, programma, RSVP, musica e foto. Le scelte grafiche vecchie vengono sostituite da quelle del template "Limoni di Toscana" (scelta di chi costruisce), poi tutto è modificabile.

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
- **Riepilogo del livello:** una riga sopra il pannello, sempre visibile, con il livello richiesto dall'invito e gli elementi che lo determinano; accanto, "Sostituisci con alternative incluse" quando il livello supera il piano.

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
- Aggiornare `docs/DESIGN_PARITY.md` e `CLAUDE.md`: togliere la parità con il mockup e la regola "preservare 10 template", sostituite da "lo studio riflette le scelte reali del motore Atelier".
- Rimuovere dal catalogo le opzioni del vecchio motore, che non servono più per creare o modificare inviti, lasciando ciò che serve al renderer degli inviti già pubblicati.

## Decisioni
Tutte approvate dall'utente il 26/11/2026: strada A, 10 template nuovi al posto dei vecchi, livello deciso dall'elemento più alto con sostituzione in un tocco, livelli delle opzioni come sopra.
