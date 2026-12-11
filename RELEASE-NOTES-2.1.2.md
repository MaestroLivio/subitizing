# Il colpo d’occhio 2.1.2 — Il numero lo trovi tu

Una correzione piccola e precisa, valida per **tutti i laboratori**.

## Niente più conteggi sui riquadri

- L’intestazione di ogni riquadro dice solo il suo nome — **«Arancioni»**,
  **«Blu»**, **«Insieme»**, «Rimangono», «Resto», «Posti liberi» — e non più
  quanti pezzi contiene («Arancioni · 4»).
- Il motivo è didattico: il totale *è* la risposta. Leggerlo in cima al
  riquadro la regalava prima che il bambino costruisse la quantità con le
  cornici.
- Anche la descrizione per i lettori di schermo ora annuncia solo il nome della
  zona e l’azione («Arancioni. Sposta qui il pezzo selezionato.»), senza il
  numero: la stessa informazione per tutti.
- Il riquadro è disegnato una volta sola in `renderLab`: la modifica vale per i
  sei argomenti, per le schede dell’atlante e per gli esempi guidati.

## Collaudi

- `qa-avventura`, `qa-atlante-laboratorio` (18 combinazioni mondo × difficoltà,
  11 viewport) e `qa-atlante-schede` (243 voci, 27 tipologie) restano verdi,
  senza errori console.

## Da sapere

- La cache del service worker passa a `colpo-occhio-v47`.
