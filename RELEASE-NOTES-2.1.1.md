# Il colpo d’occhio 2.1.1 — Più spazio per lavorare

Una versione breve, tutta dedicata allo spazio. Nessun contenuto didattico
cambia: consegne, palette, tappe, video e durata restano gli stessi.

## Riduci lo schermo

- Nelle tre schermate di lavoro — **banco, pista e lavagna** — accanto a
  «Torna agli argomenti» c’è **«Riduci»**: sparisce il contorno (barra di
  avanzamento, titolo della tappa, etichette) e resta tutto lo spazio per
  lavorare. Il pulsante si chiama **«Espandi»** quando la schermata è ridotta.
- **La consegna non si tocca**: domanda, dati e struttura restano sempre
  visibili. Si nascondono solo titoli, etichette e margini. Il collaudo
  controlla che la domanda del banco non cambi e resti leggibile.
- Sul banco l’intestazione diventa **una barra sola** e i comandi scorrono in
  orizzontale invece di andare a capo.
- Sulla lavagna la **cassetta degli artefatti si chiude** — si riapre dal suo
  titolo — e la colonna sinistra sparisce: il foglio prende tutta la larghezza
  e guadagna circa il **70% di altezza** su un telefono da 390×844.
- La scelta è **del dispositivo** e viene ricordata: vale per tutte le partite
  e per la prossima apertura, senza toccare i profili.

## Collaudi

- `qa-lavagna.mjs` misura il foglio prima e dopo la riduzione, verifica che la
  cassetta si chiuda e che la scelta resti alla riapertura.
- `qa-avventura.mjs` verifica che in compatto la domanda del banco non cambi e
  resti visibile.
- Restano verdi `qa-gesti`, `qa-tappe`, `qa-atlante-laboratorio`,
  `qa-atlante-schede` e i test puri di gesti e lavagna (22/22).

## Da sapere

- La cache del service worker passa a `colpo-occhio-v46`: al primo accesso la
  nuova versione si scarica una volta sola.
