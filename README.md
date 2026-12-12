# Il colpo d’occhio

Materiale didattico per la scuola primaria su **subitizing, calcolo flessibile
e misura**: una palestra organizzata in **sei argomenti**, con banco, lavagna,
schede, piste, percorsi guidati, video e clip.

> ## ⚠️ Applicazione in sviluppo iniziale
>
> Questo software è in **sviluppo iniziale**. Non è un prodotto finito e può
> cambiare, rompersi o comportarsi in modo inatteso tra una versione e l’altra.
>
> **Scaricarlo e usarlo è a proprio rischio.** Viene fornito «così com’è», senza
> garanzie di funzionamento, di correttezza dei contenuti, di continuità del
> servizio o di idoneità a uno scopo particolare. Chi lo installa si assume ogni
> responsabilità per l’uso che ne fa e per i dati che decide di affidargli.
>
> I progressi dei giochi restano nel browser del dispositivo o nei dati locali
> dell’app: se cancelli i dati del sito o disinstalli l’app, quei dati si
> perdono. Non usare questa app come unico strumento per una valutazione
> scolastica e verifica sempre i contenuti prima di portarli in classe.

## Usare la web app

Apri **https://maestrolivio.github.io/subitizing/** da un browser aggiornato.

La schermata iniziale è **Argomenti**. Sei argomenti, ognuno con le sue tappe:

- **Cinquine e quantità fino a 20** — gruppi da 5 e da 10, complementi.
- **Decine e unità fino a 100** — decine intere, unità sciolte, centinaio.
- **La tappa alla decina** — completare la decina, salti sulla linea.
- **Sottrazioni e calcolo flessibile** — togliere, salti comodi, correzioni.
- **Euro, cambi e resto** — monete e banconote, resto, complementi.
- **Massa e bilancia** — confronto, composizione, massa nascosta.

Da 2.5.0, nel banco di decine e unità si usano **cubetti, barre e piastre**.
Nella lavagna sono disponibili anche nelle quantità e puoi comporre o aprire i
gruppi senza perdere il colore dei pezzi. [Novità della 2.5.2](RELEASE-NOTES-2.5.2.md).

Ogni argomento ha **12–14 tappe** (banco, strumento, prova, verifica), tutte
**sempre aperte**: l’ordine è un consiglio, non un cancello. **Video, serie
graduate e percorsi guidati non sono sezioni a parte**: si incontrano fra una
tappa e l’altra, al punto in cui servono, e riportano al percorso. **Il video si
guarda dentro la card**, senza cambiare schermata: le didascalie ci sono, il
volume segue le impostazioni e la card si allarga finché il lettore è aperto; «A
tutto schermo» apre il player con i capitoli. I progressi
sono sobri: **stelle, XP, serie e traguardi**. Non ci sono storie, personaggi,
monete, forzieri o negozi.

- **Il banco** parte sempre dalla descrizione. Il banco è vuoto: il bambino
  posa gli oggetti con un tocco o un trascinamento, può superare il bersaglio e
  correggersi, poi scrive l’equazione. Nessun completamento automatico.
- **La lavagna libera** (`#/avventura/lavagna`) è un foglio senza obiettivi:
  artefatti del banco, trama del foglio a quattro disegni (puntini, quadretti,
  righe, triangoli) con colore e grandezza, ancoraggio alla cornice da dieci,
  alla griglia del cento e all’abaco con il posto che si accende mentre
  trascini, linea dei numeri configurabile, denaro, bilancia e caselle di
  testo. I conteggi restano spenti finché non li chiedi.
- **Materiali** raccoglie i video, le clip di spiegazione e 243 allenamenti
  individuali. Ogni scheda ha una versione sul banco che conserva consegna,
  dati, campi e figura originali.
- **Allenamenti**: le 243 schede sono divise in 27 tipologie e 42 gruppi
  tipologia/difficoltà. «Nuova partita» mescola fino a cinque schede dello
  stesso gruppo, con seme salvato: ricaricare non cambia i numeri.
- **Serie e piste** si aprono dall’argomento a cui appartengono: problemi
  graduati con lo stesso banco interattivo e piste a quattro varchi.
- I **percorsi guidati** (`#/percorso/…`) funzionano subito; pagine e giochi
  restano disponibili offline dopo il primo caricamento.
- I video (lezioni V1–V8, eserciziari e clip) richiedono la rete e non vengono
  scaricati in automatico: servono per risparmiare dati.
- Su telefono puoi aggiungere il sito alla schermata Home dal menu del browser.

## App per computer e Android

Le versioni installabili si trovano nella pagina
[Releases](https://github.com/MaestroLivio/subitizing/releases):

- **Android**: APK firmato, si installa dal dispositivo.
- **macOS**: DMG per Apple Silicon, firmato ad hoc ma non verificato da Apple;
  al primo avvio può essere bloccato, si sblocca da Impostazioni di Sistema →
  Privacy e Sicurezza → «Apri comunque».
- **Windows**: installer x64 non firmato; SmartScreen può mostrare un avviso.

Anche per queste versioni vale l’avviso qui sopra: sono in sviluppo e l’uso è a
proprio rischio. I pacchetti includono le quattro lezioni, le clip e gli
allenamenti; gli eserciziari video e i tre approfondimenti restano online.

## Stato del progetto

Ci sono cose che funzionano e cose ancora da verificare:

- i video sono generati da codice, con voce sintetica italiana; la pronuncia non
  è stata verificata da un ascolto umano sistematico;
- i sottotitoli sono derivati dalla durata dei singoli passaggi sonori, quindi
  la sincronizzazione è una stima automatica;
- l’app non è stata provata su tutti i browser, i telefoni e i sistemi
  operativi;
- alcuni comandi e la lettura delle equazioni libere usano la voce del
  dispositivo;
- gli aggiornamenti dell’app desktop possono richiedere un’installazione
  manuale.

## Crediti

- Musica: brani strumentali di [Kevin MacLeod](https://incompetech.com)
  (incompetech.com), licenza Creative Commons BY 4.0, montati con dissolvenze e
  abbassati sotto la voce.
- Voci: sintesi vocale italiana con VoiceStudio.
- Musica del gioco: «Carefree», «Life of Riley» e «Monkeys Spinning Monkeys»
  di Kevin MacLeod (incompetech.com), CC BY 4.0; normalizzazione audio e loop.
- Grafica: disegnata a codice; monete e banconote sono riproduzioni ufficiali
  della Banca Centrale Europea (vedi
  [assets/euro/ATTRIBUTION.md](assets/euro/ATTRIBUTION.md)).

## Sviluppare

Il repository contiene solo i file pubblicati sul sito. La catena di
generazione (dati, clip, master video) vive nel progetto di lavoro e non è
inclusa qui. L’app desktop si costruisce dalla cartella `desktop/`: istruzioni
in [desktop/README.md](desktop/README.md).
