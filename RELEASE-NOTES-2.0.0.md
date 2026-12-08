# Il colpo d’occhio 2.0.0 — Per argomenti

Questa versione cambia il volto della PWA: non è più un’avventura narrativa, è
una **palestra scolastica organizzata per argomenti**. Nessuna storia, nessun
personaggio, nessuna moneta: solo esercizi e progressi sobri.

- **Sei argomenti al posto dei sei mondi**: Cinquine e quantità fino a 20,
  Decine e unità fino a 100, La tappa alla decina, Sottrazioni e calcolo
  flessibile, Euro cambi e resto, Massa e bilancia. Gli id interni restano gli
  stessi, quindi i progressi già salvati non si perdono.
- **Tutte le tappe sono aperte**: 78 tappe (banco, strumento, prova, verifica)
  senza lucchetti. L’ordine è un consiglio, non un cancello; restano le catene
  come percorso suggerito.
- **Il mio spazio** in tre schede: Profili, Progressi, Impostazioni. Niente più
  stanza dei trofei, diario o negozio.
- **Gamification sobria**: stelle, XP, serie e traguardi. Rimossi monete,
  forzieri, mascotte, inventario e scelte di storia.
- **Video e percorsi** restano raggiungibili da «Video e percorsi» negli
  strumenti della home o da `#/biblioteca`.
- **Rimossi** (nessun video didattico è stato toccato):
  - gli otto film manga e il teaser;
  - le voci generate dentro l’app (`avventura-voci`, `assets/voci*`,
    `data/avventura-voci*.json`) e i moduli della storia
    (`avventura-storia`, `-fiaba`, `-racconto`, `-dialoghi`, `-strategie`);
  - la modalità allenamento narrativa (`avventura-allenamento`) e i vecchi
    strumenti di produzione (`manga-*`, `atlante-voci`, audit del cast).
  - La narrazione TTS dei video V1–V8 **resta**.
- **Migrazione automatica**: `migrateProfile()` scarta i soli campi narrativi e
  conserva progressi, stelle, competenze e impostazioni; `migrateTaps()` fa lo
  stesso con le missioni.
- **Collaudi riscritti**: `qa-avventura.mjs` verifica i sei argomenti, le 78
  tappe aperte, il banco, gli strumenti, lo spazio e l’assenza di testi della
  vecchia storia; `qa-lavagna`, `qa-gesti` e `qa-atlante-laboratorio` leggono la
  nuova home.

Nessun contenuto didattico dei video è cambiato: palette, consegne, durata e
audio restano quelli verificati da `qc.mjs`. Le invarianti restano: mai il
conteggio uno-a-uno, tappa alla decina in cinque fasi, due mediazioni per
grafico, movimento deterministico.
