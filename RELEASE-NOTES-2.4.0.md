# Il colpo d’occhio 2.4.0 — Il video si guarda dove lo trovi

Niente più salto di schermata: il video incontrato fra una tappa e l’altra si
apre **dentro la card**, e il percorso resta lì.

## Il lettore incorporato

- «Guarda qui» apre il video nella card, **senza lasciare l’argomento**.
- La card si allarga a tutta riga finché il lettore è aperto; **mettere in pausa
  non la rimpicciolisce**.
- Ci sono le **didascalie** (italiano) e il volume/muto seguono le impostazioni.
- Parte al tocco: nessun autoplay indesiderato, e **un video per volta**.
- Uscendo dall’argomento il video si ferma.

## «A tutto schermo»

- Il collegamento secondario apre il player con i **capitoli** e i passaggi
  (`#/corso/v1`, `#/eserciziario/x1`, `#/materiali/video/bilancia`), per chi
  vuole seguire il video dall’inizio o rivedere un modulo.

## Collaudi

- `qa-avventura` verifica anche il lettore: video presente dopo il tocco,
  sorgente `media/*.mp4`, una traccia di didascalie, card a riga intera anche in
  pausa, video fermo alla chiusura.
- Verdi anche `qa-tappe` (79 tappe, 177 prove) e i test puri (24/24).

## Cosa non è stato verificato

- La resa del lettore su un telefono reale e su Safari/iOS: provato in Chrome
  desktop alle dimensioni telefono.
