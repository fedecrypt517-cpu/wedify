# Editor più intuitivo — progetto (02/12/2026)

## Perché
L'editor è molto completo, ma risulta dispersivo. Le impostazioni sono divise per **tipo**:
- Stile, con 8 schede;
- Testi;
- Effetti;
- Condividi.

Non sono invece divise per **parte dell'invito**. Ciò che si tocca sull'invito non mostra subito le proprie impostazioni.

L'utente ha approvato la bozza `docs/superpowers/spikes/editor-intuitivo/` (foto PC e telefono).

## Obiettivi
- Tre colonne su PC:
  - **sinistra:** percorso e parti dell'invito;
  - **centro:** l'invito vero;
  - **destra:** le proprietà di ciò che è selezionato.
- **Telefono:** invito a tutto schermo, passi nella barra in basso, proprietà in un pannello che sale dal basso.
- **Tablet:** come il telefono, con il pannello più largo.
- **Proprietà contestuali.** Toccando un elemento, a destra (o nel pannello) compaiono solo le sue impostazioni. Toccando lo sfondo si torna alla parte corrente.
- **Barra in alto sempre visibile** con:
  - stato del salvataggio;
  - annulla / ripeti;
  - PC / Tablet / Telefono;
  - Anteprima completa;
  - Pubblica.
- **Modalità Guidata**: un percorso in 4 passi con spunta e "Prossimo passo":
  1. Collezione;
  2. Dati del matrimonio;
  3. Personalizza;
  4. Invitati e RSVP.
- **La pubblicazione non fa parte del percorso** (decisione dell'utente, 02/12). Gli sposi modificano l'invito molte volte prima di decidere: non va messa fretta.
  - "Pubblica" resta sempre disponibile nella barra in alto, come azione libera.
  - "Prossimo passo" non spinge mai a pubblicare.
  - Dopo l'ultimo passo il percorso dice solo che l'invito si può continuare a modificare con calma.
  - Condivisione e link si gestiscono dal pannello di "Pubblica" o dalla pagina Invitati.
- **Modalità Atelier**: niente percorso. Il menu mostra tutte le parti con tutte le opzioni avanzate (disposizione, effetti, ordine di comparsa).
- La modalità scelta resta salvata nel browser.

## Stile
Vanno rispettati sempre stile, colori e grafiche del sito:
- variabili di `style.css` (`--bg`, `--surface`, `--paper`, `--line`, `--accent`, `--accent-dark`, olive `#45401a`);
- Cormorant per i titoli, Inter per i controlli;
- bordi sottili;
- i pulsanti esistenti: `primary-button`, `outline-button`, `simple-button`.

Niente nuovi colori, ombre vistose o stili generici.

## Cosa non si fa (anti-obiettivi)
- Nessuna funzione tolta: ogni controllo di oggi resta raggiungibile.
- Nessun secondo editor e nessuna logica duplicata. Si riusano i blocchi esistenti, spostandoli:
  - `boxEditor`;
  - `sectionCards`;
  - `editorInspector`;
  - le schede di `studioStylePane`;
  - `studioEffectsPane`;
  - `musicPicker`.
- L'invito, il motore Atelier, i template e il formato dei documenti non cambiano. Gli inviti già salvati e quelli pubblicati restano identici.
- Nessuna funzione nuova del revisore in questo giro:
  - preferiti;
  - ricerca nel catalogo;
  - duplicazione;
  - allineamento magnetico.

## Approcci considerati
| | Approccio | Pro | Contro |
|---|---|---|---|
| **A (scelto)** | Riorganizzare l'editor attuale: nuova disposizione con gli stessi blocchi di controlli | Niente funzioni perse, poco codice nuovo, i test restano significativi | Va rivista una parte dei test che leggono il sorgente |
| B | Secondo editor accanto al vecchio, con un interruttore | Confronto immediato | Doppio codice da mantenere; contrario alle regole del progetto |
| C | Riscrittura completa | Struttura pulita | Rischio alto di regressioni, settimane di lavoro |

## Dove finisce ogni controllo di oggi
| Oggi | Nuovo posto |
|---|---|
| Stile › Template | Passo 1 "Collezione" |
| Testi › Coppia, data e testi | Passo 2 "Dati del matrimonio": nomi, data, luogo, orari |
| Stile › Busta, Sigillo | Parte "Busta e sigillo" |
| Testi su PC: schede per sezione (Apertura … Grazie) | **Un'unica voce "Sezioni dell'invito"** (decisione dell'utente). Cliccandola si aprono le sottosezioni: Apertura, Conto alla rovescia, Luogo e mappa, Programma, Foto e album, Conferme RSVP, Ringraziamenti. La sottosezione aperta segue lo scorrimento dell'invito |
| Stile › Carta, Colori, Decori, Paesaggio, Disposizione; Effetti | Parte "Stile generale": in Guidata solo carta, colori e decori; in Atelier tutto |
| Effetti › Musica | Parte "Musica" |
| Effetti › Conferme RSVP | Passo 4 "Invitati e RSVP", più il collegamento alla pagina Invitati |
| Condividi | Pannello del pulsante "Pubblica" nella barra in alto, fuori dal percorso |
| Testo o decoro selezionato (`boxEditor`) | Colonna destra / pannello che sale dal basso |

## Backup e ritorno al precedente
- L'editor di prima è salvato nel tag `editor-classico` e nel ramo `backup/editor-classico`.
- Per tornare indietro: `git revert` dei commit del nuovo editor, oppure si recuperano singole parti dal tag.
- Il nuovo editor va in commit separati, così si può tornare indietro anche solo in parte.

## Verifica
- Test RED→GREEN su:
  - la struttura nuova (passi, parti, pannello contestuale);
  - la presenza di ogni controllo di oggi.
- `npm run verify` verde.
- Playwright a 390, 820 e 1440 px, con questi controlli:
  1. selezionare un testo e vedere solo le sue proprietà;
  2. cambiare parte;
  3. passare tra Guidata e Atelier;
  4. salvare, ricaricare e ritrovare il lavoro;
  5. nessun errore in console.
- Deploy su staging.
- Prove sul telefono vero: le fa l'utente.

## Lasciato a chi costruisce
- Icone e testi brevi delle voci, purché coerenti con lo stile dello studio (colori, Cormorant, bordi).
- Come mostrare "Prossimo passo" e "cosa manca", ricavandolo da campi davvero vuoti.
