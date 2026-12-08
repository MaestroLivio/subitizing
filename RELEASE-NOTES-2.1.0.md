# Il colpo d’occhio 2.1.0 — La lavagna che si usa con le mani

Questa versione rende la lavagna libera uno strumento di lavoro vero e riduce
le impostazioni a ciò che serve davvero. Nessun contenuto didattico cambia:
palette, consegne, tappe, video e durata restano gli stessi.

## Impostazioni più semplici

- **La grafica è sempre alta**: la scelta della qualità sparisce dal menu.
- **Musica di sottofondo accesa** per impostazione predefinita e **vibrazione
  discreta accesa**; le due voci restano spegnibili, ma una volta sola: i
  profili salvati con la vecchia avventura vengono convertiti al primo avvio.
- **Dimensione del testo con un cursore** (85–150%) al posto del vecchio
  «Testo più grande»: si vede subito, non serve ricaricare.
- Rimossa la scelta della «colonna sonora allegra»: c’è un solo carattere
  musicale, coerente con l’app.
- Il carattere del testo, i comandi grandi, il contrasto, le animazioni e i
  volumi restano dove erano.

## La lavagna (v4)

- **Nella cassetta restano due quantità**: cubetto e gettone. Il resto delle
  quantità vive nel banco e nelle schede, dove ha un compito.
- **I pezzi entrano nelle celle**: lasciato dentro una cornice da dieci o una
  griglia del cento, il pezzo si aggancia al posto sotto il dito; se è
  occupato, va al più vicino libero. Da lì si sposta di cella in cella.
- **Selezione multipla**: «Più pezzi» aggiunge o toglie al tocco, il riquadro
  trascinato sul foglio vuoto prende tutto ciò che contiene, «Tutti» seleziona
  l’intero foglio. Le azioni valgono per il gruppo.
- **Duplicazione con le regole giuste**: fuori dagli strumenti duplica libero;
  dentro una cornice riempie le celle libere e, quando finiscono, apre una
  nuova cornice con il resto (8 duplicati in una cornice da 10 → 10 + 6).
- **Abaco a più aste**: ogni asta ha il suo valore posizionale e il suo colore
  (per esempio viola le decine, blu le unità), si aggiungono e si tolgono aste
  fino a sei, e le perline si spostano al tocco.
- **Linea dei numeri spostabile**: il pulsante «Sposta linea» compare quando la
  linea è selezionata; solo allora il trascinamento la muove invece di creare
  salti. Il pannello spiega la regola: **primo tocco = partenza, secondo tocco
  = arrivo**, oppure si scrivono «Da» e «Passi» scegliendo `+ avanti` / `−
  indietro`. Le frecce portano l’etichetta `+N` / `−N`.
- **Penna, gomma, riga e punto** su un livello separato, cancellabili insieme;
  il foglio passa da puntinato a **quadretti**. Tratti e quadretti si salvano
  con i pezzi.
- **Barra dei comandi compatta**: su telefono due corsie che scorrono, così i
  pulsanti non mangiano metà schermo prima del foglio.


## Collaudi

- `avventura-lavagna.test.mjs` copre le aste nuove (nascita, migrazione dai
  vecchi `beads`, aggiunta senza duplicati, valore) e la cassetta ridotta.
- `qa-lavagna.mjs` prova aggiunta, totale, trascinamento, tastiera, annulla,
  persistenza, abaco a più aste con colore, salto scritto, linea spostabile,
  duplicazione con overflow (10 + 6), penna/gomma e foglio a quadretti.
- Restano verdi `qa-avventura`, `qa-tappe`, `qa-gesti`,
  `qa-atlante-laboratorio`, `qa-atlante-schede` e i test puri dei gesti.

## Da sapere

- I salvataggi della lavagna precedente si aprono senza perdite: i vecchi
  `beads` dell’abaco diventano aste e i vecchi `markers` diventano un salto.
- La cache del service worker passa a `colpo-occhio-v45`: al primo accesso la
  nuova versione si scarica una volta sola.
