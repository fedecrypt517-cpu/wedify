# Home pubblica e testi come caselle libere — design breve (27/11/2026)

## Perché
Chi arriva su Wedify deve vedere subito i template e provarli; l'account serve solo per pubblicare, condividere o scaricare. Gli sposi vogliono impaginare i testi come in un programma di grafica.

## Approcci considerati
- **A (scelto dall'utente):** ogni testo parte dal suo posto e si sposta in proporzione alla larghezza della sezione; rotazione, dimensione, colore e carattere per casella. L'invito resta adattabile.
- B: sezioni come fogli a misura di telefono, resa identica al pixel ma colonna stretta su computer e impaginazione da rifare. Scartato.

## Home
- `/` senza sessione: home pubblica con le miniature vere dei 10 template (`atelierThumb`); un clic apre `/prova?template=<id>`.
- `/accedi`: pagina di accesso/registrazione. I pulsanti "Accedi" dell'ospite portano lì; dopo l'accesso si torna a `/`.
- Con sessione `/` resta la panoramica dei progetti. Le altre pagine senza sessione mostrano l'accesso come oggi.

## Caselle di testo
- Dato: `design.textBoxes = { <chiave>: {dx, dy, rot, scale, color, font} }`, facoltativo. Chiavi fisse in `TEXT_BOXES` (`src/web/text-boxes.js`), con trattino (es. `hero-names`).
- `dx`,`dy`: spostamento in % della larghezza della sezione (−100…100); `rot` −180…180 gradi; `scale` 0.4…3; `color` `#rrggbb`; `font` tra `serif`, `script`, `sans`, `classic`.
- Validazione nel backend (`validateConfig`) e stile costruito solo da numeri limitati e valori in lista: nessuna stringa libera nello `style`.
- Resa: attributo `data-tb` e proprietà CSS `translate`/`rotate`/`scale` con unità `cqw` (sezioni `container-type:inline-size`).
- Editor: nell'anteprima un tocco seleziona la casella; si trascina per spostarla e con la maniglia la si ruota. Il passo "Testi" mostra la casella selezionata con carattere, dimensione, colore, rotazione e **"Rimetti al suo posto"** (solo quella casella), più l'elenco dei testi modificati con il proprio ripristino.
- "Indietro" e "Avanti" (annulla/ripeti) visibili nella barra dell'editor, disattivati quando non c'è nulla da annullare o ripetere.

## Fuori ambito
Nuovi testi aggiunti dall'utente, caratteri scaricati da servizi esterni, rendering vecchio delle versioni pubblicate (immutabili).
