// La storia di sfondo dell’Atlante. Non è un riassunto delle missioni: è il
// motivo per cui le missioni esistono. Ogni capitolo introduce un personaggio
// e una lingua matematica, e le scelte del giocatore restano nel diario.
import { MASCOTS, WORLDS } from './avventura-dati.js';
import { sessionKey, worldOpen } from './avventura-stato.js';
import { TEEN_CAST } from './avventura-dialoghi.js';

const mascot = id => MASCOTS.find(item => item.id === id) || MASCOTS[0];

export const FIABA_CAST = {
  Milo: { ...mascot('milo'), role: 'Tiene la lanterna e il diario. È il compagno che cammina con te.',
    teaches: 'A scegliere una strada e a raccontare ciò che fai.' },
  Luce: { id: 'luce', name: 'Luce', kind: 'Lucciola', trait: 'Smarrita', color: '#ffe29a', ink: '#8a642b',
    role: 'Cerca la strada di casa. La sua luce tiene insieme i sentieri.',
    teaches: 'A contare le luci a gruppi, senza perderne nessuna.' },
  Olmo: { ...mascot('olmo'), role: 'Custodisce i nidi del bosco e ascolta il vento.',
    teaches: 'Le cinquine e le disposizioni che conservano la quantità.' },
  Bit: { ...mascot('bit'), role: 'Registra carichi, righe e passaggi della città.',
    teaches: 'Le decine, le unità e i cambi.' },
  Fiamma: { ...mascot('fiamma'), role: 'Costruisce ponti e cerca sempre una sosta prima del salto.',
    teaches: 'La tappa alla decina e i percorsi che si possono correggere.' },
  Nova: { ...mascot('nova'), role: 'Ripara macchine e prova rotte nuove.',
    teaches: 'A togliere, rimettere e correggere senza perdere il totale.' },
  Cora: { ...mascot('cora'), role: 'Tiene i conti del porto e prepara cambi e ricevute.',
    teaches: 'Euro, resto e valore che non cambia quando cambia forma.' },
  Pico: { ...mascot('pico'), role: 'Custodisce la bilancia della città.',
    teaches: 'A comporre e confrontare masse, una prova alla volta.' },
  Soffio: { id: 'soffio', name: 'Soffio', kind: 'Vento', trait: 'Pentito', color: '#c6e7df', ink: '#437b80',
    role: 'Ha spostato le strade cercando Luce. Ora vuole riparare.',
    teaches: 'Che un errore si può capire e correggere.' },
  Zefiro: { ...mascot('zefiro'), role: 'Inventore dell’Atlante. Voleva portare luce ovunque.',
    teaches: 'Che una mappa può crescere senza cancellare nessuno.' },
};

export const FIABA = [
  {
    id: 'prologo', kicker: 'Prologo', title: 'La notte in cui l’Atlante si spense', place: 'foresta',
    art: 'prologo', summary: 'Milo trova una lucciola smarrita e una mappa spenta. Comincia qui il viaggio.',
    beats: [
      { speaker: 'Milo', text: 'Mi chiamo Milo. Ogni notte esco con la mia lanterna a cercare le lucciole, perché la loro luce tiene insieme i sentieri dell’Atlante.' },
      { speaker: 'Milo', text: 'Stanotte, però, l’Atlante è buio. Le strade che conoscevo sono diventate righe sottili, e una luce dopo l’altra si è spenta.' },
      { speaker: 'Luce', text: 'Mi chiamo Luce. Abitavo in fondo alla mappa, dove il fiume diventa cielo. Il vento mi ha portata qui e non trovo più la strada di casa.', introduces: 'Luce' },
      { speaker: 'Milo', text: 'Non sei sola. Ogni mondo dell’Atlante custodisce una parte del sentiero. Dobbiamo solo riaccenderle, una per una.' },
      { speaker: 'Milo', text: 'Tu sarai il mio compagno di viaggio. Non serve correre e non serve indovinare: qui si costruisce, si prova e si cambia idea.' },
      { speaker: 'Luce', text: 'Ho paura di non saper fare i conti. Nel mio prato contavo le luci a gruppi, ma non sempre tornavano.' },
      { speaker: 'Milo', text: 'Allora cominceremo da lì. I gruppi non sono un trucco: sono il modo in cui si tiene insieme ciò che conta.' },
    ],
    choice: {
      prompt: 'Che cosa portiamo con noi?',
      options: [
        { id: 'piuma', speaker: 'Olmo', label: 'La piuma luminosa di Olmo',
          reply: 'La piuma indica il vento. Seguiremo il suo profumo fino al bosco.', note: 'La piuma entrerà nel diario.' },
        { id: 'ascolto', speaker: 'Luce', label: 'L’ascolto del vento',
          reply: 'Se ascoltiamo, forse sentiremo da dove viene. Il vento non mente sempre.', note: 'L’ascolto entrerà nel diario.' },
      ],
    },
    explain: [
      'L’Atlante è una mappa di luce. Ogni mondo è un capitolo e ogni missione riaccende un pezzo di sentiero.',
      'Nel laboratorio trovi un banco, un magazzino e un registro. Puoi scomporre i gruppi, ricomporli e scrivere il conto che racconta la tua azione.',
      'La storia ricorda le tue scelte. I personaggi compaiono quando li incontri, non tutti insieme.',
    ],
    math: 'In questo capitolo: la domanda che tiene insieme tutto il viaggio. Che cosa significa contare senza perdere nessuno?',
    next: 'foresta',
  },
  {
    id: 'foresta', kicker: 'Capitolo 1', title: 'Il nido che non trovava la strada', place: 'foresta',
    art: 'foresta', world: 'foresta', summary: 'Olmo custodisce i nidi. Le cinquine possono ridare luce al primo sentiero.',
    beats: [
      { speaker: 'Milo', text: 'Il bosco è più silenzioso del solito. Le foglie brillano solo dove cadono le lucciole.' },
      { speaker: 'Olmo', text: 'Sono Olmo. Custodisco i nidi e ascolto il vento. Il vento ha sparso i collegamenti, ma non ha portato via le uova.', introduces: 'Olmo' },
      { speaker: 'Olmo', text: 'Se disponiamo le uova in righe da cinque, il nido ritrova il suo tepore. Le righe piene sono come piccole costellazioni.' },
      { speaker: 'Luce', text: 'Nel mio prato le luci si contavano a gruppi di cinque. Cinque, dieci, quindici... poi il vento cambiava tutto.' },
      { speaker: 'Milo', text: 'Allora proviamo. Prendiamo le uova, separiamole e ricomponiamole. Ogni gruppo intero è una luce accesa.' },
      { speaker: 'Olmo', text: 'Non importa se il primo tentativo non funziona. Un nido si prepara anche cambiando posto alle uova.' },
    ],
    choice: {
      prompt: 'Come prepariamo il primo nido?',
      options: [
        { id: 'file', speaker: 'Olmo', label: 'Mettiamo le uova in righe da cinque',
          reply: 'Le righe piene scaldano meglio. Cinque uova per volta, poi le unità che restano.', note: 'Le righe da cinque entrano nel diario.' },
        { id: 'calore', speaker: 'Luce', label: 'Cerchiamo il punto più caldo del muschio',
          reply: 'Il muschio tiepido ricorda casa. Ma le uova vanno comunque contate a gruppi, altrimenti si perdono.', note: 'Il muschio tiepido entra nel diario.' },
      ],
    },
    explain: [
      'Una quantità si può disporre in righe da cinque senza contarla a uno a uno: se le righe sono piene, sai subito quante uova ci sono.',
      'Scomporre un gruppo non lo fa sparire: la stessa quantità può essere una riga intera oppure cinque unità sciolte.',
      'Nel laboratorio ricomponi le unità in cinquine e poi in decine, e scrivi il conto che racconta il passaggio.',
    ],
    math: 'In questo capitolo: cinquine, composizione e scomposizione fino a 20; la stessa quantità in disposizioni diverse.',
    clue: 'Una piuma luminosa vola verso la città. Sopra c’è disegnata una torre.',
    next: 'piazza',
  },
  {
    id: 'piazza', kicker: 'Capitolo 2', title: 'La città che contava a righe', place: 'piazza',
    art: 'piazza', world: 'piazza', summary: 'Bit ha i cristalli giusti ma i carichi sono mescolati. Le decine riaccendono i lampioni.',
    beats: [
      { speaker: 'Milo', text: 'La Piazza è fatta di righe di dieci. Ogni lampione è una riga, ogni finestra un’unità.' },
      { speaker: 'Bit', text: 'Sono Bit. Controllo i passaggi e registro i carichi. Il vento ha mescolato i gruppi, ma non ha portato via nulla.', introduces: 'Bit' },
      { speaker: 'Bit', text: 'Se una riga è piena, diventa una decina. Se resta qualche pezzo, resta un’unità. Il valore non cambia quando cambia il posto.' },
      { speaker: 'Luce', text: 'Sul finestrino del tram c’è una lucciola disegnata nella polvere. Mi somiglia.' },
      { speaker: 'Milo', text: 'Forse qualcuno ci sta cercando. Prima però aiutiamo Bit a ricostruire i carichi.' },
      { speaker: 'Bit', text: 'Possiamo fare più strade: cambiare una barra, completare una riga, spostare un gruppo. Scegli quella che capisci meglio.' },
    ],
    choice: {
      prompt: 'Da dove cominciamo?',
      options: [
        { id: 'carichi', speaker: 'Bit', label: 'Ricostruiamo i carichi del tram',
          reply: 'Le righe piene valgono dieci. Le unità sciolte restano fuori, ma contano.', note: 'I carichi del tram entrano nel diario.' },
        { id: 'lampioni', speaker: 'Bit', label: 'Accendiamo prima i lampioni',
          reply: 'Un lampione per ogni decina. Se avanza luce, la teniamo per la torre.', note: 'I lampioni accesi entrano nel diario.' },
      ],
    },
    explain: [
      'Dieci unità diventano una decina, e una decina vale dieci anche quando la cambi in banconote o in barre.',
      'Il valore di un carico non dipende dalla forma: dipende da quanti pezzi da uno, da dieci, da cento contiene.',
      'Nel laboratorio prova più strade: cambiare una barra, completare una riga, spostare un gruppo. Il totale resta lo stesso.',
    ],
    math: 'In questo capitolo: decine e unità, cambi, composizione di numeri fino a 100.',
    clue: 'Sul finestrino appare una luce oltre il fiume. La strada porta alla Valle dei Ponti.',
    next: 'ponti',
  },
  {
    id: 'ponti', kicker: 'Capitolo 3', title: 'La tappa che regge il ponte', place: 'ponti',
    art: 'ponti', world: 'ponti', summary: 'Fiamma vuole saltare, ma il fiume chiede una sosta. La decina è la pietra di mezzo.',
    beats: [
      { speaker: 'Milo', text: 'La Valle dei Ponti è un susseguirsi di arcate. Sotto, il fiume porta via le impronte.' },
      { speaker: 'Fiamma', text: 'Sono Fiamma. Salterei subito dall’altra parte, ma un ponte senza tappe è solo un salto nel buio.', introduces: 'Fiamma' },
      { speaker: 'Fiamma', text: 'La prossima decina è la nostra pietra di sosta. Da lì possiamo scegliere il salto successivo.' },
      { speaker: 'Luce', text: 'Il vento ha spostato un’asse e ha coperto un nido. Forse non voleva distruggere: forse cercava un riparo.' },
      { speaker: 'Milo', text: 'Passiamo per la decina, poi controlliamo il nido. Anche un percorso può correggere un’idea.' },
      { speaker: 'Fiamma', text: 'Se sbagli salto, torni alla pietra. Non si perde nulla: si cambia strada.' },
    ],
    choice: {
      prompt: 'Come attraversiamo il primo arco?',
      options: [
        { id: 'zattera', speaker: 'Fiamma', label: 'Prepariamo la zattera',
          reply: 'Prima la sosta, poi la corrente. La zattera regge solo se i gruppi sono interi.', note: 'La corda della zattera entra nel diario.' },
        { id: 'porta', speaker: 'Milo', label: 'Cerchiamo la porta sotto l’acqua',
          reply: 'La porta è asciutta. Per raggiungerla dobbiamo contare i passi fino alla decina.', note: 'La lanterna del passaggio entra nel diario.' },
      ],
    },
    explain: [
      'Per sommare conviene passare da un numero comodo: la decina è una pietra di sosta, non un salto nel buio.',
      'Da 8 a 10 mancano 2: prendi 2 dall’altro numero e il resto lo aggiungi dopo. Il totale non cambia.',
      'Se il salto non funziona, torni alla sosta e provi un’altra strada. Un ponte si corregge, non si butta.',
    ],
    math: 'In questo capitolo: la tappa alla decina, salti e correzioni; sommare passando per un numero comodo.',
    clue: 'Dietro la porta c’è un progetto bagnato. La firma è di Zefiro, l’inventore dell’Atlante.',
    next: 'officina',
  },
  {
    id: 'officina', kicker: 'Capitolo 4', title: 'La macchina che girava al contrario', place: 'officina',
    art: 'officina', world: 'officina', summary: 'Nova ripara il motore. I pezzi ci sono tutti: bisogna togliere e rimettere senza perdere il totale.',
    beats: [
      { speaker: 'Milo', text: 'L’Officina ronza al contrario. Le rotaie portano i carrelli lontano dal deposito.' },
      { speaker: 'Nova', text: 'Sono Nova. Riparo macchine e controllo i carichi. I componenti sono integri, ma qualcuno li ha spostati.', introduces: 'Nova' },
      { speaker: 'Nova', text: 'Per rimettere tutto a posto posso togliere, correggere e rimettere. Il totale resta lo stesso, il progetto cambia.' },
      { speaker: 'Bit', text: 'Io avevo preparato una sola strada. Tu ne hai immaginata un’altra. Possiamo confrontarle, non sceglierne una per forza.' },
      { speaker: 'Luce', text: 'Sul disegno c’è il nome di Zefiro. La macchina doveva illuminare i sentieri lontani.' },
      { speaker: 'Milo', text: 'Allora non stiamo solo riparando un motore. Stiamo capendo che cosa voleva fare.' },
    ],
    choice: {
      prompt: 'Che cosa ripariamo per primo?',
      options: [
        { id: 'motore', speaker: 'Nova', label: 'Il motore dei componenti',
          reply: 'Togliamo i pezzi usati, poi controlliamo quanti restano. Il motore non si arrabbia se cambiamo idea.', note: 'La chiave dello scambio entra nel diario.' },
        { id: 'progetto', speaker: 'Bit', label: 'Il progetto di Zefiro',
          reply: 'Il disegno mostra due strade. Possiamo provarle entrambe e tenere quella che capiamo.', note: 'Il taccuino di Nova entra nel diario.' },
      ],
    },
    explain: [
      'Togliere non vuol dire buttare: i pezzi usati restano contati, e il totale del progetto continua a tornare.',
      'Un’uguaglianza è vera quando i due lati valgono lo stesso numero, anche se sono scritti in modo diverso.',
      'Nel laboratorio puoi smontare un gruppo, correggerne una parte e rimetterla a posto senza perdere il valore.',
    ],
    math: 'In questo capitolo: addizioni e sottrazioni, correzioni, uguaglianze; togliere senza perdere il valore.',
    clue: 'Un passaggio segreto porta al porto. Soffio non è un ladro: è qualcuno che cercava una strada.',
    next: 'mercato',
  },
  {
    id: 'mercato', kicker: 'Capitolo 5', title: 'Il resto che apre il porto', place: 'mercato',
    art: 'mercato', world: 'mercato', summary: 'Cora prepara cambi e ricevute. Il denaro racconta la stessa storia del carico.',
    beats: [
      { speaker: 'Milo', text: 'Il Mercato delle Maree è pieno di voci. Ogni banco cambia qualcosa: monete, pacchi, biglietti.' },
      { speaker: 'Cora', text: 'Sono Cora. Tengo i conti del porto e preparo i cambi. Un cambio giusto conserva il valore, anche se cambia forma.', introduces: 'Cora' },
      { speaker: 'Cora', text: 'Pagamento, prezzo e resto sono tre parti della stessa storia. Se una manca, il battello non parte.' },
      { speaker: 'Luce', text: 'Il vento mi ha parlato del molo. Dice che i fari non puntano verso casa mia.' },
      { speaker: 'Milo', text: 'Allora cambieremo la mappa, non la tua casa. Prima aiutiamo Cora a chiudere i conti.' },
      { speaker: 'Cora', text: 'Prendi il portamonete. Puoi pagare, togliere il prezzo e scrivere ciò che resta.' },
    ],
    choice: {
      prompt: 'Dove ci serve il tuo aiuto?',
      options: [
        { id: 'banco', speaker: 'Cora', label: 'Al banco dei cambi',
          reply: 'Cambiare una banconota non cambia il suo valore. Controlliamo i tagli, non la fretta.', note: 'Il portamonete del molo entra nel diario.' },
        { id: 'ricevuta', speaker: 'Cora', label: 'Alla ricevuta del porto',
          reply: 'Una ricevuta è una storia scritta: paga, prezzo, resto. Chi la legge deve poter rifare il conto.', note: 'Il timbro del porto entra nel diario.' },
      ],
    },
    explain: [
      'Pagare, prezzo e resto sono tre parti della stessa storia: se ne conosci due, puoi trovare la terza.',
      'Cambiare una banconota con monete e banconote più piccole conserva il valore: cambia la forma, non la quantità.',
      'Nel laboratorio il portamonete funziona come il carico: scegli i tagli, togli il prezzo e scrivi che cosa resta.',
    ],
    math: 'In questo capitolo: euro, cambi, resto, sottrazioni con i soldi; il valore resta anche quando cambia la forma.',
    clue: 'Sul molo appare una città con due piatti enormi. Pico aspetta la lanterna.',
    next: 'misure',
  },
  {
    id: 'misure', kicker: 'Capitolo 6', title: 'Il peso della luce', place: 'misure',
    art: 'misure', world: 'misure', summary: 'Pico deve far viaggiare la lanterna. La bilancia insegna a comporre e confrontare.',
    beats: [
      { speaker: 'Milo', text: 'La Città dei Due Piatti è costruita intorno a una bilancia grande come una piazza.' },
      { speaker: 'Pico', text: 'Sono Pico. Custodisco le misure. Una bilancia non indovina: confronta, una prova alla volta.', introduces: 'Pico' },
      { speaker: 'Pico', text: 'Possiamo comporre la massa con pesetti da cento, dieci e uno. Oppure confrontarla con un carico che conosciamo.' },
      { speaker: 'Soffio', text: 'Sono Soffio. Non volevo spegnere l’Atlante. Cercavo una strada per Luce e ho smosso tutto senza saperlo.', introduces: 'Soffio' },
      { speaker: 'Luce', text: 'Sei tu il vento? Non ho più paura. Anche tu ti sei perso, come me.' },
      { speaker: 'Pico', text: 'La lanterna può salire sul montacarichi. Prima però dobbiamo conoscere il suo peso.' },
      { speaker: 'Milo', text: 'Nessuno deve essere veloce. Dobbiamo solo capire come far viaggiare la luce.' },
    ],
    choice: {
      prompt: 'Come prepariamo il carico?',
      options: [
        { id: 'pesetti', speaker: 'Pico', label: 'Componiamo il peso con i pesetti',
          reply: 'Cento, dieci, uno. Ogni pesetto aggiunge una parte, il totale resta scritto.', note: 'Il pesetto di riferimento entra nel diario.' },
        { id: 'confronto', speaker: 'Pico', label: 'Confrontiamo due carichi vicini',
          reply: 'Se uno scende e l’altro sale, abbiamo un limite. Poi proviamo il valore che sta in mezzo.', note: 'Il progetto del montacarichi entra nel diario.' },
      ],
    },
    explain: [
      'Una bilancia non indovina: confronta. Se un piatto scende, sai da che parte sta il peso maggiore.',
      'Una massa si compone con pesetti da cento, da dieci e da uno, e ogni pesetto aggiunge una parte al totale scritto.',
      'Misurare è un ragionamento: si prova, si controlla, si aggiusta. Il numero che trovi deve poter essere spiegato.',
    ],
    math: 'In questo capitolo: massa, composizione e confronto, bilancia a due piatti; misurare è un ragionamento, non un numero magico.',
    clue: 'La lanterna è pronta. Manca solo l’ultimo collegamento, quello che nessuno aveva osato costruire.',
    next: 'epilogo',
  },
  {
    id: 'epilogo', kicker: 'Epilogo', title: 'La luce che torna a casa', place: 'misure', final: true,
    art: 'epilogo', world: 'misure', summary: 'Zefiro racconta perché aveva allargato l’Atlante. La squadra costruisce un sentiero che comprende la casa di Luce.',
    beats: [
      { speaker: 'Milo', text: 'Sulla cima dell’ultima torre c’è Zefiro. Ha le mani piene di progetti e gli occhi stanchi.' },
      { speaker: 'Zefiro', text: 'Sono Zefiro. Volevo allargare l’Atlante per portare luce a tutti. Ho costruito una macchina che spostava i sentieri, ma non ho ascoltato Soffio.', introduces: 'Zefiro' },
      { speaker: 'Soffio', text: 'Io volevo solo trovare Luce. Ho spostato le strade senza capire le conseguenze.' },
      { speaker: 'Luce', text: 'La mia casa è ancora là. Non serve cancellare quello che avete fatto: possiamo aggiungere una strada.' },
      { speaker: 'Olmo', text: 'Un nido non si chiude per paura del vento. Si costruisce più solido.' },
      { speaker: 'Bit', text: 'Le righe possono diventare più lunghe. Dobbiamo solo controllare che ogni pezzo abbia il suo posto.' },
      { speaker: 'Fiamma', text: 'E se il ponte non basta, aggiungiamo una tappa. Non dobbiamo saltare nel buio.' },
      { speaker: 'Nova', text: 'La macchina può girare nel verso giusto. Basta correggere, non buttare via.' },
      { speaker: 'Cora', text: 'Il porto può partire con un biglietto in più. La luce di Luce è un passeggero, non un errore.' },
      { speaker: 'Pico', text: 'La bilancia è calibrata. La lanterna può salire e illuminare il nuovo sentiero.' },
      { speaker: 'Milo', text: 'L’Atlante non è finito. Adesso sappiamo che può crescere senza perdere nessuno.' },
    ],
    choice: {
      prompt: 'Che cosa scriviamo nel diario?',
      options: [
        { id: 'crescere', speaker: 'Luce', label: 'Che l’Atlante può crescere',
          reply: 'Crescere non significa cancellare. Significa fare posto.', note: 'La pagina della crescita entra nel diario.' },
        { id: 'ascoltare', speaker: 'Soffio', label: 'Che bisogna ascoltare il vento',
          reply: 'Ascoltare non significa fermarsi. Significa capire prima di spostare.', note: 'La pagina dell’ascolto entra nel diario.' },
      ],
    },
    explain: [
      'Ogni mondo ha aggiunto un modo di scrivere la stessa quantità: gruppi, righe, tappe, correzioni, soldi, misure.',
      'Un’idea nuova non cancella le precedenti: si aggiunge alla mappa e le sta accanto.',
      'Rileggi il diario: le tue scelte raccontano quale strada hai percorso, e nessuna era l’unica possibile.',
    ],
    math: 'In questo capitolo: tutto ciò che hai imparato torna insieme. La matematica è il linguaggio con cui la squadra costruisce il nuovo sentiero.',
    clue: 'La mappa ora ha una strada in più. Le lucciole possono tornare a casa.',
    next: null,
  },
];

export const FIABA_BY_ID = Object.fromEntries(FIABA.map(chapter => [chapter.id, chapter]));
export function fiabaChapter(id) { return FIABA_BY_ID[id] || FIABA[0]; }
export function fiabaForWorld(worldId) { return FIABA.find(chapter => chapter.world === worldId) || FIABA[0]; }
export function fiabaIndexOf(id) { return Math.max(0, FIABA.findIndex(chapter => chapter.id === (FIABA_BY_ID[id] ? id : 'prologo'))); }

export function ensureFiaba(profile) {
  if (!profile.fiaba) profile.fiaba = { seen: [], choices: {}, met: [], cursor: {} };
  profile.fiaba.seen ||= [];
  profile.fiaba.choices ||= {};
  profile.fiaba.met ||= [];
  profile.fiaba.cursor ||= {};
  // `autoStarted` impedisce il loop dell'avvio automatico; `skipped` ricorda
  // un capitolo saltato, che non deve riproporsi da solo.
  profile.fiaba.autoStarted ||= {};
  profile.fiaba.skipped ||= {};
  return profile.fiaba;
}
export function fiabaMet(profile) {
  const fiaba = ensureFiaba(profile);
  if (fiaba.met.length < 10) {
    for (const id of fiaba.seen) for (const beat of fiabaChapter(id).beats) {
      const name = beat.introduces;
      if (name && FIABA_CAST[name] && !fiaba.met.includes(name)) fiaba.met.push(name);
    }
  }
  return [...new Set(['Milo', ...fiaba.met])].filter(name => FIABA_CAST[name]);
}
export function fiabaMeet(profile, name) {
  const fiaba = ensureFiaba(profile);
  if (FIABA_CAST[name] && !fiaba.met.includes(name)) fiaba.met.push(name);
  return fiaba.met;
}
export function fiabaChoose(profile, chapterId, optionId) {
  const chapter = fiabaChapter(chapterId);
  const option = chapter.choice?.options.find(item => item.id === optionId);
  const fiaba = ensureFiaba(profile);
  if (!option) return null;
  fiaba.choices[chapter.id] = option.id;
  (profile.storyInventory ||= {})[`fiaba-${chapter.id}`] = option.note;
  return option;
}
export function markFiabaSeen(profile, id) {
  const fiaba = ensureFiaba(profile);
  if (!fiaba.seen.includes(id)) fiaba.seen.push(id);
  fiabaMet(profile);
  fiaba.current = id;
  return fiaba;
}
export function fiabaUnlocked(profile, chapter) {
  if (!chapter) return false;
  if (chapter.id === 'prologo') return true;
  if (chapter.final) {
    const world = WORLDS.find(item => item.id === 'misure');
    const boss = (world?.taps || world?.levels || []).find(level => level.kind === 'boss' || level.boss);
    return Boolean(boss && profile.steps?.[sessionKey(world, boss)]);
  }
  const world = WORLDS.find(item => item.id === chapter.world);
  return Boolean(world && worldOpen(profile, world));
}
export function fiabaNextChapter(id) {
  const chapter = fiabaChapter(id);
  return chapter.next ? fiabaChapter(chapter.next) : null;
}
// Il capitolo da proporre, se c'è: non visto e non saltato. È la stessa
// regola usata dalla mappa per l'avvio automatico e per l'invito.
export function fiabaPrompt(profile) {
  const chapter = firstFiabaChapter(profile);
  const fiaba = ensureFiaba(profile);
  if (fiaba.seen.includes(chapter.id) || fiaba.skipped[chapter.id]) return null;
  return chapter;
}

export function firstFiabaChapter(profile) {
  const firstUnseen = FIABA.find(chapter => fiabaUnlocked(profile, chapter) && !ensureFiaba(profile).seen.includes(chapter.id));
  return firstUnseen || fiabaChapter(ensureFiaba(profile).current || 'prologo');
}
export function fiabaVoiceLines() {
  const lines = [];
  for (const chapter of FIABA) {
    chapter.beats.forEach((beat, index) => {
      lines.push({ id: `fiaba-${chapter.id}-${index}`, speaker: beat.speaker, text: beat.text,
        voice: TEEN_CAST[beat.speaker] || TEEN_CAST.Milo });
    });
    for (const option of chapter.choice.options) {
      lines.push({ id: `fiaba-choice-${chapter.id}-${option.id}`, speaker: 'Milo', text: option.label, voice: TEEN_CAST.Milo });
      lines.push({ id: `fiaba-reply-${chapter.id}-${option.id}`, speaker: option.speaker, text: option.reply, voice: TEEN_CAST[option.speaker] || TEEN_CAST.Milo });
    }
  }
  return lines;
}
