# Il colpo d’occhio 1.9.0 — L’Atlante che si muove

- **Ogni pulsante risponde**: pressione gommosa e un suono breve sintetizzato sul posto (Web Audio, nessun file nuovo). La stessa grammatica vale per mappa, banco, lavagna, storia, serie, piste e «Il mio spazio».
- **Tutta l’avventura è più viva**: i riquadri entrano a cascata, i pin della mappa compaiono uno dopo l’altro, le notifiche scendono con un rimbalzo, il forziere apre con coriandoli e monete, i premi atterrano con un saltino.
- **La lavagna diventa un laboratorio (v3)**:
  - i pezzi si **ancorano** alla cornice da dieci e alla griglia del cento, prendendo il primo posto libero; trascinandoli fuori si sganciano, e sull’abaco un’unità o una decina diventa perline;
  - la **linea dei numeri è configurabile**: minimo, massimo e passo, con i preset 0–20, 0–50, 0–100 e 0–200; «Aggiungi salto» si tocca due volte sulla linea e il salto compare come arco con il suo valore (`+5`, `−4`), eliminabile dal pannello e salvato con la lavagna;
  - i vecchi segnalini diventano un salto alla riapertura, senza perdere nulla;
  - componi, scomponi, cambia denaro, duplica, annulla e bilancia hanno gesti e suoni dedicati; i totali si animano invece di cambiare di scatto.
- **Rispetto e silenzio**: con `motion: off` o `prefers-reduced-motion` non parte nessuna animazione, con `calm` tacciono anche i suoni, con `quality: low` le particelle scendono a un tetto di 8 nodi. Le particelle non coprono mai numeri, equazioni o risposte e non intercettano il puntatore.
- **Nuovi collaudi**: `qa-gesti.mjs` (pressione, tetto particelle, motion off, overflow a quattro larghezze), `avventura-gesti.test.mjs` (scala della linea, salti, posti, PRNG) e la lavagna estesa ad ancoraggio e linea configurabile.

Nessun contenuto didattico è cambiato: palette, consegne, voci, tappe, durata e audio dei video restano quelli.
