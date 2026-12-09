# Universi tematici — design (09/12/2026)

## Intento
Ogni tema deve sembrare un mondo visivo diverso, non solo un cambio di colore. Il punto di partenza è la proposta di 18 universi fatta con ChatGPT, che l'utente ha approvato **snellita**: 14 universi, temi simili accorpati, cataloghi ridotti, palette già esistenti.

La spec amplia `2026-12-09-nuovi-stili-aperture-design.md`. Le sue meccaniche (ante, tenda, sviluppo) e i suoi effetti (cielo giorno-notte, programma che si accende, polaroid, hero fotografico) restano validi. I suoi 8 template confluiscono negli universi elencati sotto.

## Decisioni dell'utente (09/12/2026)
- 14 universi al massimo, con i temi simili accorpati.
- Cataloghi di immagini e decori snelliti: c'è un kit minimo per tema (vedi sotto).
- Palette riprese da quelle già presenti nel catalogo (`CATALOG.palettes` e i `TEMPLATES`).
- Stile anche diverso dall'acquerello del motore attuale: **ammessi "realistic" e "realistic cartoon"**. È una deroga alla regola del `CLAUDE.md` «non sostituire fotorealismo con cartoon», valida solo per gli universi nuovi; il `CLAUDE.md` va aggiornato.
- Criterio di accettazione: **test in bianco e nero**. Guardando le anteprime senza colore, ogni universo si deve distinguere dagli altri.

## I 14 universi

| # | Universo | Accorpa | Palette esistente | Apertura | Ondata |
|---|---|---|---|---|---|
| 1 | Océan | Mare, Costiera, Tropical | `mare` | persiane sul mare (ante); tenda di lino in ondata 2 | 1 |
| 2 | Montagna | Winter Tale, Alpine | inverno `perla`, estate `stella-alpina` | porta dello chalet (ante) | 1 |
| 3 | Autumn Whisper | vendemmia | `terracotta` | cancello del vigneto (ante) | 1 |
| 4 | Editorial Love | Minimal, Ritratto, Noir (variante scura) | `nero-oro`; scura `velluto-notte` | busta liscia, sigillo nero | 1 |
| 5 | Enchanted Kingdom | Fiabesco | `castello-lago` | portone (esiste) | pilota da rivedere |
| 6 | Golden Summer | campagna, uliveti | `oliva` / `limoni-toscana` | persiane sugli ulivi (ante) | 2 |
| 7 | Primavera | Coquette | `fiori-di-melo` / `ciliegio` | busta con fiocco | 2 |
| 8 | Secret Garden | serre | `smeraldo` | cancello in ferro (ante) | 2 |
| 9 | Celestial Love | eclissi | `blu-notte` | busta a due ante blu (esiste) | 2 |
| 10 | Royal Palace | barocco regale | `foglie-oro` | portone monumentale (ante) | 3 |
| 11 | Atelier de Soie | pizzo, seta | `rosa-rilievo` (carta `lace`) | veli (tenda) | 3 |
| 12 | Sakura Dreams | giardini giapponesi | `giardino-peonie` | pannelli scorrevoli (ante a traslazione) | 3 |
| 13 | Love Letters | Retrò polaroid | `rilievo-avorio` | sviluppo della polaroid | 3 |
| 14 | Desert Romance | Boho | `sabbia` / `terracotta` | tenda di macramè | 3 |

## Kit minimo per universo (circa 15 immagini)
- 1 carta (texture);
- 1 apertura: 3 file `closed`, `inner` e `back`, come `openings/portone`;
- 1–2 simboli per il sigillo, in ceralacca fotorealistica secondo le regole V3, con il monogramma in testo HTML;
- 1 scena (paesaggio) più la variante serale, se si usa il cielo giorno-notte;
- 6 decori: 2 angolari, 1 orizzontale, 1 verticale, 2 sciolti (anche spostabili come decori aggiunti);
- 1 effetto atmosferico, cioè le particelle che cadono;
- 1 coppia di font scelta tra quelli già disponibili;
- 1 scena degli sposi **ferma**, in stile realistic o realistic cartoon. Si anima solo con luce, parallasse e particelle: niente figure in movimento né video.

Restano fuori: palette alternative oltre a una per universo, musiche suggerite (servono le licenze audio) e collezioni multiple per universo.

## Cosa offre già il motore
- **Palette:** 16 nel catalogo, che coprono tutti gli universi. Non servono palette nuove.
- **Buste ad ante:** `DOORS` legge `openings/<id>/{closed,inner,back}-v1.webp`. Una nuova apertura ad ante richiede gli asset e una voce nell'elenco.
- **Decori:** set floreali (`SETS`: angoli, divisore, bordo), decori aggiunti già posizionati (`decos`), forme delle immagini.
- **Particelle:** `FALL` contiene petali, foglie, oro, stelle, stella alpina, perle. Un set nuovo (per esempio la neve) richiede gli asset e una voce.
- **Paesaggi:** quelli costieri esistono già (`borgo-mare`, `faraglioni`, `tramonto-costiera`), così come quelli di lago e il castello.
- **Cielo giorno-notte** (`layout.sky`) e **dipinto continuo** (`layout.journey`, oggi solo `castello`).
- **Sigilli:** 12 colori di cera e i simboli `sun`, `star`, `olive`, `crest`, `laurel`, `rose`.

## Lavoro sul motore
Ondata 1:
1. **Aspetto non acquerello.** Un'opzione del template (per esempio `art.look='realistic'`) spegne i trattamenti dell'acquerello: `paintReveal`, bordi strappati, grana e fusione `multiply` dei decori. Gli asset realistic devono avere la trasparenza (alpha) invece del fondo bianco. Prima va verificato quanto coprono già i toggle `paintReveal`/`torn`/`grain`.
2. **Modalità scura generalizzata.** Oggi `dark` si attiva solo con la carta `navy`; va estesa a ogni carta scura (Editorial Noir, Celestial).
3. **Hero fotografico** per Editorial: già previsto nella spec nuovi-stili, si porta in ondata 1.
4. **Nuove aperture ad ante:** persiane, porta dello chalet, cancello del vigneto. Solo asset e voce in `DOORS`, nessuna meccanica nuova.
5. **Particelle neve** in `FALL`.

Ondate successive: tenda (Océan con lino, Atelier de Soie, Desert), sviluppo polaroid (Love Letters), ante a traslazione (Sakura), `journey` generalizzato a ogni universo.

## Prima ondata in dettaglio

### Océan
- Palette `mare`; carta lino.
- Apertura: persiane bianche che si aprono sul mare. Sigillo blu con la conchiglia, a cavallo delle ante.
- Scena: `tramonto-costiera`, `borgo-mare` e `faraglioni` (esistono già) più una terrazza sul mare.
- Decori: conchiglie, rametto d'ulivo, gelsomino, corda di lino, perle, onda stilizzata.
- Effetto: riflessi di luce (particelle chiare).
- Sposi: passeggiata sulla riva.
- Da evitare: ancore, estetica nautica commerciale.

### Montagna
- Palette `perla` d'inverno, `stella-alpina` d'estate. Carta: feltro o cotone.
- Apertura: porta dello chalet con ghirlanda. Sigillo argento con un ramo d'abete.
- Scena: chalet tra le cime con le finestre accese; lago alpino d'estate.
- Decori: rami innevati, pigne, ellebori, lanterna, stella alpina (set esistente `edelweiss`), abete.
- Effetto: neve d'inverno, `edelweiss` d'estate.
- Sposi: passeggiata sotto la neve.
- Da evitare: estetica natalizia.

### Autumn Whisper
- Palette `terracotta`; carta kraft o artigianale.
- Apertura: cancello del vigneto. Sigillo rame con una foglia di vite.
- Scena: colline e vigneto al tramonto.
- Decori: foglie ramate, grappolo, dalie, spighe, bacche, candela ambrata.
- Effetto: foglie che cadono (`leaves`).
- Sposi: passeggiata tra i filari.

### Editorial Love
- Palette `nero-oro`, variante scura `velluto-notte`. Carta liscia, bianca o nera.
- Apertura: busta liscia geometrica con sigillo nero e monogramma.
- Scena: la foto degli sposi a tutto schermo (hero fotografico); senza foto, un segnaposto.
- Decori: filetti sottili, numerazione editoriale, cornici fotografiche. Niente fiori.
- Effetto: nessuno, solo dissolvenze nette.
- Tipografia protagonista.

## Vincoli
- Il gesto resta invariato: un tocco sul sigillo avvia rottura, apertura e musica.
- I template esistenti e gli inviti pubblicati non cambiano.
- Animazioni a strati nel browser, niente video. `prefers-reduced-motion` spegne particelle e movimento.
- Telefono prima di tutto: poche particelle e immagini in webp leggere.
- Le immagini si generano con il kit di prompt (`docs/atelier/prompt-kit/`): una tavola di stile per universo, poi un prompt per file.

## Rischi
- La coerenza tra le immagini generate è la parte più fragile: senza tavola di stile e immagine di riferimento i decori non stanno insieme.
- Il pilota Fiabesco non ha convinto l'utente: «non è fluido, sembrano immagini buttate lì che non si adattano alle sezioni». La causa nel codice: il dipinto `journey` scorre in proporzione alla pagina (`moveJourney`), senza sapere dove sono le sezioni. Inoltre in modalità journey carta, angoli e divisori sono nascosti e il testo galleggia sul dipinto. **Regola per tutti gli universi:** le scene si compongono per sezione, con lo spazio vuoto per il testo, e si agganciano alle sezioni. Nessuna immagine scorre indipendentemente dal contenuto.
- Il test in bianco e nero tra Montagna d'inverno e Océan, entrambe chiare e fredde, va verificato sulle prime miniature.

## Da confermare con l'utente
- L'ordine delle ondate.
- Persiane per Océan in ondata 1 (zero codice nuovo) invece della tenda.
