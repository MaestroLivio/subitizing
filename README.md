# Il colpo d’occhio

Materiale didattico per la scuola primaria su **subitizing, calcolo flessibile
e misura**: l’avventura «Atlante delle Lucciole», percorsi guidati, video, clip
e allenamenti interattivi.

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

- **Atlante delle Lucciole**: sei mondi, 24 missioni, guardiani e forzieri,
  una storia a capitoli, l’Arcade e la mappa delle strategie. Si gioca con
  profili locali separati, difficoltà Base/Intermedia/Avanzata/Progressiva e
  ripresa della partita.
- I percorsi guidati funzionano subito; pagine e giochi restano disponibili
  offline dopo il primo caricamento.
- **Materiali** raccoglie tre video, 18 clip di spiegazione e 243 allenamenti
  individuali. Ogni scheda ha una versione sul banco che conserva consegna,
  dati, campi e figura originali; la scheda di consultazione resta disponibile.
- **Allenamenti**: le 243 schede sono divise in 27 tipologie e 42 gruppi
  tipologia/difficoltà. «Nuova partita» mescola fino a cinque schede dello
  stesso gruppo, con seme salvato: ricaricare non cambia i numeri. I conti
  consegnati si ritrovano in «I miei progetti».
- **Laboratorio**: ogni problema parte dalla descrizione. Il banco è vuoto:
  il bambino posa gli oggetti con un tocco o un trascinamento, può superare il
  bersaglio e correggersi, poi scrive l’equazione. Nessun completamento
  automatico e nessun pulsante di preparazione.
- **Missioni extra** propone sei serie graduate da dodici problemi,
  Arcade e strategie con lo stesso banco interattivo.
  La modalità LIM alterna progetto e spiegazione del lavoro.
- La storia del vento Soffio accompagna le 24 missioni con dialoghi in prima
  persona, scelte che restano nel diario e due sentieri intermedi liberi.
- **Il libro delle lucciole**: otto capitoli illustrati — prologo, un capitolo
  per ciascuno dei sei mondi, epilogo — con i personaggi che si presentano man
  mano, scelte persistenti e ripresa della lettura. Si aprono da «La storia
  dell’Atlante» nella stanza e crescono con i mondi.
- Il banco alterna materiali e motivi diversi e permette di scomporre i gruppi
  e ricomporli; il conto scritto accetta le scritture che i pezzi possono
  davvero formare, comprese le tappe alla decina, e rifiuta i raggruppamenti
  inventati.
- Le 732 battute sono registrate in italiano con VoiceStudio e si possono
  scaricare dalle impostazioni, insieme alle figure delle 243 schede.
- La fluidità viene allenata con situazioni differenti e passaggi progressivi,
  senza gare di velocità.
- I video (lezioni, eserciziari e clip) richiedono la rete e non vengono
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
- le nuove voci sintetiche richiedono ancora un ascolto umano sistematico;
  alcuni comandi e la lettura delle equazioni libere usano la voce del dispositivo;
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
