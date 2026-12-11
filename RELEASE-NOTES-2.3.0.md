# Il colpo d’occhio 2.3.0 — Un solo posto dove allenarsi

Le sezioni «Video e percorsi», «Serie per abilità» e «Piste» non ci sono più.
Video, serie graduate e percorsi guidati entrano **dentro gli argomenti**, fra
una tappa e l’altra, al punto in cui servono.

## La home

- Restano **sei argomenti** e, sotto «Strumenti», solo **schede** e **lavagna
  libera**.
- Spariscono la sezione «Altri modi di allenarsi» e le tre card che portavano
  fuori dal percorso.

## Gli intermezzi, fra una tappa e l’altra

- Dentro ogni argomento compaiono, al posto giusto nella sequenza:
  - **un video** (lezione V1–V8 o eserciziario X1–X4) dopo la seconda tappa;
  - **una serie graduata** dopo la quinta;
  - **un percorso guidato**, dove esiste, più avanti.
- Le card sono riconoscibili: **bordo tratteggiato**, etichetta «fra le tappe»,
  nessuna stella. Non sono tappe, non chiudono l’argomento e non entrano nel
  conteggio dei progressi.
- Si aprono, si guardano o si giocano, e si torna all’argomento per continuare.

## Le piste diventano tappe

- Ogni argomento ha la sua **«Pista: …»** come tappa-strumento: apre
  direttamente la pista giusta, con il suo tutorial.
- Le piste non sono più una fila da sbloccare in ordine: sono tutte aperte, come
  le tappe.
- Totale: **79 tappe** (51 banco, 16 strumenti, 6 prove, 6 verifiche).

## Collegamenti diretti

- `#/avventura/serie/<abilità>` funziona ancora e riporta all’argomento.
- `#/avventura/serie` senza abilità porta agli argomenti.
- `#/biblioteca` reindirizza alla home.

## Collaudi

- `qa-tappe`: 79 tappe, 177 prove giocabili.
- `qa-avventura`: 6 argomenti, tappe e intermezzi nel posto giusto, nessuna
  sezione separata in home, piste tutte aperte.
- Verdi anche `qa-lavagna`, `qa-gesti`, `qa-atlante-laboratorio` (18
  combinazioni × 11 viewport) e i test puri (24/24).

## Cosa non è stato verificato

- L’ascolto umano delle voci e il giudizio estetico sugli intermezzi: le
  verifiche sono di struttura e di stato.
- L’installazione della PWA su un dispositivo reale.
