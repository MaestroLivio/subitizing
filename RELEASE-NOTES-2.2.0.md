# Il colpo d’occhio 2.2.0 — La lavagna diventa uno strumento

La lavagna libera cambia faccia: meno parole, più icone, una trama vera su cui
posare i pezzi e il posto che si accende prima di lasciare il cubetto. Niente
conteggi automatici, se non quando li chiedi.

## Comandi a icona, tutti spiegati

- Le due file di pulsanti con le parole sono diventate **icone**, raggruppate in
  pannelli: **Comandi**, **Oggetto**, **Trama**, **Cassetta**.
- Ogni icona ha la sua **descrizione al passaggio del mouse** («Duplica la
  selezione», «Allinea i pezzi alla trama del foglio», «Sposta i pesci sul piatto
  sinistro»…), e chi usa un lettore di schermo sente la stessa frase.
- Il pannello **Oggetto** compare solo quando c’è qualcosa di selezionato, e la
  fila degli strumenti del pezzo appare solo se serve a quel pezzo: niente
  pulsanti spenti che non faranno mai nulla.

## Trama del foglio: quattro disegni

- **Puntini, quadretti, righe, triangoli**, con il **colore dei segni**
  scegliibile a parte (grafite o uno dei colori della cassetta), il **colore del
  foglio** (crema, bianco, menta, cielo, sabbia) e la **grandezza** da 12 a
  44 px.
- La trama non è decorazione: è il riferimento su cui si posano i pezzi.
  L’allineamento, acceso di serie, mette il centro del pezzo al centro di una
  casella **della trama**, quella che si vede.
- Chi aveva il vecchio foglio a quadretti lo ritrova com’era: il salvataggio
  migra da solo.

## Il posto si vede prima

- Mentre trascini un cubetto sopra una cornice, la griglia del cento o l’abaco,
  la cella che lo accoglierà **si accende** (un riquadro tratteggiato) e lo
  strumento si evidenzia.
- Se la cella sotto il dito è occupata, si accende la più vicina libera: è la
  stessa che verrà usata al rilascio.

## I numeri non si regalano

- Totale e badge dei riquadri **partono spenti**: il numero è quello che il
  bambino costruisce, non una scritta pronta.
- Il pulsante `#` li accende quando servono all’adulto o alla verifica; anche le
  letture (bilancia, abaco, posti occupati) tornano a mostrare i valori.

## Pannelli flottanti

- I pannelli stanno **sotto il foglio** e si chiudono in una linguetta: su un
  telefono il foglio guadagna circa il 70% di altezza.
- La scelta resta sul dispositivo. Su schermo stretto i comandi vanno a capo in
  una griglia di sei per riga, così non serve scorrere per trovarli.

## Un foglio che si scrive

- Lo strumento `T` crea una **casella di testo** dove tocchi; si scrive nel
  pannello dell’oggetto e il carattere va da 12 a 96 px (anche con `+`/`−`).

## «Tutte maiuscole»

- Nuova impostazione in **Il mio spazio → Impostazioni**: trasforma i testi
  dell’app in maiuscole, utili a chi impara a leggere e riconosce prima le
  lettere maiuscole.
- **Quello che scrive il bambino resta com’è**, e così i campi di scrittura.

## Collaudi

- `qa-lavagna` verifica ora: comandi a icona tutti con descrizione, pannelli che
  si chiudono e si riaprono, trama/colore/sfondo/grandezza applicati al foglio,
  conteggi spenti di serie e accesi dal pulsante, casella di testo creata e
  scritta, posto che si accende durante il trascinamento e ancoraggio al
  rilascio, nessun overflow da 320 a 1366 px, «Tutte maiuscole» che non tocca
  quello che scrive il bambino.
- Verdi anche `qa-gesti`, `qa-avventura` (6 argomenti, 78 tappe), `qa-tappe`
  (177 prove) e `qa-atlante-laboratorio` (18 combinazioni mondo × difficoltà,
  11 viewport); test puri 24/24.

## Cosa non è stato verificato

- L’ascolto umano delle voci e il giudizio estetico sulle trame: le verifiche
  sono geometriche e di stato, non di gusto. Se una trama risulta troppo
  marcata, si abbassa la grandezza o si cambia colore dal pannello.
- L’installazione della PWA su un dispositivo reale.
