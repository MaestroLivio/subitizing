# Il colpo d’occhio 2.1.4 — Il tutorial porta alla prova

Tre ritocchi chiesti insieme: il tutorial che prosegue da solo, un pulsante più
asciutto e una descrizione su ogni comando.

## Il tutorial finisce e parte l’esercizio

- Finiti i passi, l’ultima frase è «Il progetto e il calcolo raccontano la
  stessa cosa. **La prova comincia tra poco.**»
- Dopo **3,8 secondi** il banco si apre da solo: non serve più toccare «Salta
  il tutorial».
- Il pulsante «Ora prova tu» resta, per chi vuole partire subito senza
  aspettare.
- La pagina `#/avventura/tutorial/<id>` non è legata a una tappa e non ha un
  esercizio dopo: lì **non** si avanza da soli.

## «Scomponi» senza la scritta

- Il pulsante mostra solo la freccia **↔**. La parola «Scomponi» resta nella
  descrizione, quindi chi passa il mouse la ritrova.

## Una descrizione su ogni pulsante

- Passando il mouse su un comando compare una descrizione: usa quella esplicita
  (`title` o `aria-label`) oppure, se manca, l’etichetta visibile.
- Vale per tutti i pulsanti e per le caselle di riquadro, i pezzi del
  magazzino (con singolare e plurale corretti: «Prendi 1 elemento arancione»,
  «Prendi 2 elementi arancioni»), la tastiera matematica, la cassetta e i pezzi
  della lavagna.
- La descrizione viene riapplicata a ogni ridisegno della pagina, così non si
  perde quando i pezzi cambiano.

## Collaudi

- `qa-avventura` ora verifica da sola la fine del tutorial («comincia tra
  poco»), la presenza di «Ora prova tu» e l’apertura automatica del banco.
- `qa-lavagna`, `qa-gesti` e `qa-atlante-laboratorio` (18 combinazioni mondo ×
  difficoltà, 11 viewport) verdi; test puri 22/22.
- Prova in browser: fine tutorial → banco raggiunto senza clic; «↔» ha
  descrizione; zone, magazzino, tastiera e lavagna hanno tutte un `title`.

## Da sapere

- La cache del service worker passa a `colpo-occhio-v49`.
