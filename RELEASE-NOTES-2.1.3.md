# Il colpo d’occhio 2.1.3 — Neanche nella selezione

Completa la correzione della 2.1.2: niente numeri automatici nel banco, in
nessun punto.

## La riga della selezione

Quando si sceglie più di un pezzo per riunirlo in una cinquina o in una decina,
la riga di stato diceva «Caselle selezionate: 3. Totale: 12.». Ora dice solo:

> **Scegli i pezzi da riunire.** Annulla selezione

- Spariscono sia il numero delle caselle sia il totale: erano un conteggio
  pronto, esattamente come l’etichetta del riquadro.
- Il pulsante «Annulla selezione» resta, e con lui il compito: selezionare,
  poi «Riunisci la selezione».
- Vale per tutti i laboratori (il banco è disegnato una volta sola) e per le
  schede dell’atlante.

## Collaudi

- `qa-avventura` e `qa-atlante-laboratorio` (18 combinazioni mondo × difficoltà,
  11 viewport) verdi, nessun errore console.
- Prova in browser: entrando in modalità riunione la riga è «Scegli i pezzi da
  riunire. Annulla selezione», senza cifre.

## Da sapere

- La cache del service worker passa a `colpo-occhio-v48`.
