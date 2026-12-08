import { listPaths } from './paths.js';
import { objects, lines } from './path-activities.js';
import { STRATEGIES } from './avventura-strategie.js';
import { TAPS } from './avventura-tappe.js';

export const COMBOS = [
  [2, 'Doppia', 1], [3, 'Tripla', 2], [5, 'Super', 3],
  [10, 'Mega', 4], [15, 'Ultra', 5], [20, 'Leggendaria', 6],
];
export const REWARDS = { answer: 8, recovered: 4, mission: 18, star: 3, rank: 100, chest: 8 };
export const DEFAULT_SETTINGS = {
  motion: 'auto', quality: 'auto', calm: false, combo: true, particles: true, contrast: false, large: false, font: 'rounded',
  mute: false, master: 75, effects: 55, music: 25, voice: 85, soundtrack: false, haptics: false, lim: false,
  support: 'auto', difficulty: 'auto', story: true, musicTrack: 'world',
};

export const MASCOTS = [
  { id: 'milo', name: 'Milo', kind: 'Draghetto', trait: 'Curioso', color: '#47cfa7', ink: '#146d64', cost: 0 },
  { id: 'fiamma', name: 'Fiamma', kind: 'Volpe', trait: 'Intraprendente', color: '#f99b53', ink: '#a94b38', cost: 9 },
  { id: 'bit', name: 'Bit', kind: 'Robot', trait: 'Preciso', color: '#83c8eb', ink: '#4055a1', cost: 12 },
  { id: 'nova', name: 'Nova', kind: 'Astronauta', trait: 'Avventurosa', color: '#e5ccfa', ink: '#715298', cost: 15 },
  { id: 'olmo', name: 'Olmo', kind: 'Gufo', trait: 'Riflessivo', color: '#e0aa63', ink: '#775349', cost: 18 },
  { id: 'cora', name: 'Cora', kind: 'Unicorno', trait: 'Creativa', color: '#f4badc', ink: '#984b81', cost: 21 },
  { id: 'pico', name: 'Pico', kind: 'Dinosauro', trait: 'Tenace', color: '#b8d779', ink: '#547946', cost: 24 },
  { id: 'zefiro', name: 'Zefiro', kind: 'Mago', trait: 'Inventivo', color: '#b4a1f0', ink: '#5d4fac', cost: 27 },
];
export const ITEMS = [
  { id: 'bandana', name: 'Fazzoletto da esploratore', icon: 'flag', cost: 5, kind: 'accessory' },
  { id: 'corona', name: 'Corona di foglie', icon: 'leaf', cost: 10, kind: 'accessory' },
  { id: 'lampada', name: 'Lampada delle maree', icon: 'spark', cost: 6, kind: 'decor' },
  { id: 'vaso', name: 'Pianta di stelle', icon: 'leaf', cost: 8, kind: 'decor' },
  { id: 'arazzo', name: 'Arazzo della bussola', icon: 'flag', cost: 10, kind: 'decor' },
  ...STRATEGIES.map(strategy => ({ id: `strategia-${strategy.id}`, name: strategy.badge, icon: strategy.icon, kind: 'decor', strategy: true })),
  { id: 'strategia-due-vie', name: 'Due vie sul ponte', icon: 'bridge', kind: 'decor', strategy: true },
];

export const SCAFFOLDS = {
  build: ['Separa ciò che c’è già dai pezzi a disposizione.', 'Per fare 10 da 6, cerca il pezzo da 4. Ora usa lo stesso ragionamento con i tuoi dati.'],
  jump: ['Segna partenza e direzione prima di scegliere la lunghezza.', 'Da 38, un salto di 2 arriva a 40. Poi si continua da 40.'],
  freehop: ['Leggi il numero di partenza e il prossimo riferimento sulla linea.', 'Un salto da 28 a 30 ne vale 2; poi puoi partire da 30.'],
  balance: ['Tieni a mente i due pesi che delimitano la ricerca.', 'Se 30 g non bastano e 40 g sono troppi, prova tra 30 e 40 g.'],
  grid: ['Completa le file intere prima di aggiungere il gruppo che avanza.', 'Per segnare 14, usa una fila da 10 e un pezzo da 4.'],
  sort: ['Separa il valore delle decine dalle unità sciolte.', '50 è formato da cinque decine intere. 53 ha anche tre unità sciolte.'],
  circuit: ['Confronta due piattaforme vicine per trovare la regola.', 'Sulla pista 10 → 20 → 30 si aggiunge sempre la stessa decina.'],
  maze: ['Cerca il passaggio che porta esattamente al cartello successivo.', 'Per arrivare a 30 da 28 scegli +2. Poi cerca il prossimo cartello.'],
};
export const ERROR_HINTS = {
  setup: 'Riascolta i dati e confrontali con la scena iniziale che hai preparato.',
  equation: 'Confronta il cartellino con i gruppi e con l’azione della storia.',
  balance: 'Osserva i piatti e prova a modificare la composizione dei pesetti.',
  waypoint: 'Il punto di arrivo è giusto. Fai anche la tappa richiesta prima di arrivarci.',
  exchange: 'La quantità è giusta. Ora raggruppa le unità in una barra da dieci.',
  'exchange-value': 'Controlla il valore dei tagli insieme: cambiare i pezzi non deve cambiare il totale.',
  five: 'Ricontrolla le cinquine intere e poi le unità rimaste.',
  place: 'Ricontrolla il posto delle cifre: decine e unità non sono intercambiabili.',
  sign: 'Controlla il segno: stai andando avanti o indietro?',
  order: 'Controlla il posto dei numeri. Parti dal più piccolo.',
  group: 'Confronta il raggruppamento con ciò che chiede la missione.',
  result: 'Ricontrolla i dati e l’ultimo passaggio.',
};

const choice = (id, prompt, answer, choices, hint, explain, more = {}) =>
  ({ id, kind: 'choice', prompt, answer, choices, hint, explain, ...more });
const build = (key, prompt) => ({ id: key, kind: 'build', prompt: prompt || objects[key].prompt,
  spec: objects[key], hint: 'Usa un pezzo intero. Poi confronta il vassoio con la richiesta.', explain: objects[key].answer });
const jump = (key, prompt) => ({ id: key, kind: 'jump', prompt: prompt || lines[key].prompt, spec: lines[key],
  hint: 'Scegli un salto verso il traguardo. Se serve, torna a una decina intera.', explain: lines[key].answer });
const quiz = (id, index, more = {}) => {
  const [prompt, answer, explain, unit, choices] = listPaths().find(path => path.id === id).quiz[index];
  return choice(`${id}-quiz-${index}`, prompt, answer, choices, 'Cerca gruppi interi o un passaggio intermedio.', explain, { unit, ...more });
};
const order = (id, prompt, values, answer, hint) => ({
  id, kind: 'order', prompt: `${prompt} Usa solo i valori da ${answer[0]} a ${answer.at(-1)}.`,
  values: [answer.at(-1) + 1, ...values], answer, hint, explain: `Ordine: ${answer.join(' → ')}.`,
});
const match = (id, prompt, pairs) => ({ id, kind: 'match', prompt, pairs, hint: 'Scomponi ogni quantità in decine e unità.',
  explain: pairs.map(([left, right]) => `${left} = ${right}`).join(' · ') });
const grid = (id, prompt, filled, capacity, moves) => ({ id, kind: 'grid', prompt, filled, capacity, moves,
  hint: 'Completa la prima fila, poi continua con file intere.', explain: `Da ${filled} a ${capacity} mancano ${capacity - filled} posti.` });
const balance = (id, name, target, weights) => ({ id, kind: 'balance', prompt: `Trova la massa: ${name}. Scegli un peso da provare.`,
  name, target, weights, hint: 'Il piatto più pesante scende. Scegli un peso fra le ultime due prove utili.', explain: `Con ${target} g i piatti sono in equilibrio.` });
const code = question => ({ ...question, kind: 'code', id: `${question.id}-serratura` });
const circuit = (id, prompt, track, candidates, missing, hint, explain) =>
  ({ id, kind: 'circuit', prompt, track, candidates, missing, hint, explain });
const sort = (id, prompt, items, labels, bins, hint, explain) =>
  ({ id, kind: 'sort', prompt, items, labels, bins, hint, explain });
const maze = (id, prompt, start, gates, hint, explain) => ({ id, kind: 'maze', prompt, start, gates, hint, explain });
const mission = (id, title, scene, rounds, x, y, extra = {}) => ({ id, title, scene, rounds, x, y, ...extra });

// x/y: coordinate del nodo sul disegno 1000×590, espresse in percentuale.
export const WORLDS = [
  { id: 'foresta', name: 'Foresta delle Cinquine', area: 'Quantità fino a 20', path: 'cinquine', course: 'v1',
    guide: 'Olmo', guardian: 'Accendi l’albero-lanterna', scene: 'Raccogli semi in gruppi e riaccendi il sentiero.',
    theme: ['#164641', '#297873', '#81d29b', '#f9cc7c'], notes: [55, 62, 67, 69, 74, 69, 67, 62], symbol: 'leaf',
    levels: [
      mission('semi', 'Il cesto dei semi', 'Ogni fila piena porta luce al sentiero.', [build('a1', 'Una fila ha cinque semi. Quale blocco completa la seconda fila?'), quiz('cinquine', 1, { visual: { kind: 'dots', n: 9, layout: 'frame' }, skin: 'balloon' })], 19, 73, { clip: 'v1-choc' }),
      mission('creatura', 'La tana di Olmo', 'Porta alla tana la quantità che hai visto.', [build('a2'), quiz('cinquine', 2, { visual: { kind: 'dots', n: 8, layout: 'frame' } })], 38, 51, { clip: 'v1-collana-20' }),
      mission('muschi', 'Il mosaico del bosco', 'Ricopri il telaio con tessere intere.', [grid('calco-forestale', 'Completa il mosaico: una fila da cinque è già pronta.', 5, 10, [2, 3, 5])], 46, 79, { side: true }),
      mission('lanterna', 'L’albero-lanterna', 'Ogni prova illumina un ramo. Accendili tutti.', [quiz('cinquine', 0, { visual: { kind: 'eggs', n: 10, rows: 2 } }), order('semi-in-fila', 'Ordina i cartellini dal più piccolo al più grande.', [12, 5, 15, 10], [5, 10, 12, 15], 'Cerca il numero più piccolo tra quelli rimasti.'), build('a2')], 71, 35, { boss: true }),
    ],
  },
  { id: 'piazza', name: 'Piazza delle Cento Luci', area: 'Decine e unità fino a 100', path: 'decine', course: 'v3',
    guide: 'Bit', guardian: 'Riaccendi la torre', scene: 'Rimetti in funzione una città costruita a file di dieci.',
    theme: ['#263555', '#505da1', '#a8b8fc', '#ffcf7e'], notes: [60, 64, 67, 74, 72, 67, 64, 62], symbol: 'grid',
    levels: [
      mission('barre', 'La chiave da dieci', 'Cambia dieci unità con una barra per avviare i lampioni.', [build('a3'), quiz('decine', 0, { visual: { kind: 'eggq', n: 56 } })], 18, 68, { clip: 'v3-piazza-100' }),
      mission('binari', 'Il tram delle decine', 'Costruisci la strada con salti interi.', [jump('l6'), match('numeri-targhe', 'Abbina ogni forma al suo numero.', [['3 decine e 4 unità', 34], ['4 decine e 3 unità', 43], ['5 decine', 50]])], 42, 44, { clip: 'v2-collana-50' }),
      mission('facciata', 'La facciata a cento', 'Smista le targhe e riempi i vani che restano nella facciata.', [
        sort('targhe-intere', 'Metti ogni targa nella scatola giusta.', [30, 42, 60, 67, 82], ['Decine intere', 'Con unità sciolte'],
          [0, 1, 0, 1, 1], 'Guarda l’ultima cifra. Una decina intera non ha unità sciolte.', '30 e 60 hanno zero unità sciolte.'),
        grid('facciata-76', objects.a6.prompt, 76, 100, objects.a6.source)], 52, 74, { side: true }),
      mission('torre', 'La torre spenta', 'Ogni risposta riaccende un piano della torre.', [quiz('decine', 2), quiz('decine', 3), grid('facciata-64', 'Porta 64 posti occupati a 100.', 64, 100, [4, 6, 10, 20])], 78, 31, { boss: true }),
    ],
  },
  { id: 'ponti', name: 'Valle dei Ponti', area: 'La tappa alla decina', path: 'tappa', course: 'v4', material: 'tappa',
    guide: 'Fiamma', guardian: 'Ricomponi il ponte sospeso', scene: 'Usa la prossima decina come pietra di passaggio.',
    theme: ['#352957', '#7465aa', '#d2a3e6', '#ffd09a'], notes: [57, 60, 64, 69, 72, 69, 64, 62], symbol: 'bridge',
    levels: [
      mission('arcata', 'Il primo arco', 'Sposta un blocco blu per completare l’arco.', [build('a4'), quiz('tappa', 0)], 18, 67, { clip: 'v1-tappa-10' }),
      mission('fiume', 'Il fiume delle tappe', 'Sali sulla prossima decina prima di attraversare.', [jump('l7'), quiz('tappa', 2)], 42, 48, { clip: 'v2-tappa-10' }),
      mission('codice', 'La porta dell’acqua', 'Trova la cifra mancante e scrivila sulla serratura.', [code(quiz('tappa', 1)), jump('l8')], 57, 72, { side: true }),
      mission('sospeso', 'Il ponte sospeso', 'Scegli il pezzo e l’ordine dei passaggi, poi fai attraversare la mascotte.', [build('a4'), quiz('tappa', 1, { skin: 'door' }), jump('l7')], 79, 32, { boss: true }),
    ],
  },
  { id: 'officina', name: 'Officina dei Salti', area: 'Addizioni e sottrazioni', path: 'calcolo', course: 'v4',
    guide: 'Nova', guardian: 'Ripara la macchina dei salti', scene: 'Ingranaggi e rotaie ripartono con salti e correzioni.',
    theme: ['#4c2b43', '#a85163', '#ef9d88', '#ffe29c'], notes: [55, 59, 62, 67, 65, 62, 59, 60], symbol: 'spark',
    levels: [
      mission('motore', 'Il motore dei cubi', 'Sposta i pezzi: il totale deve rimanere uguale.', [build('a5'), quiz('calcolo', 0, { skin: 'target' })], 18, 66, { clip: 'v4-compensation' }),
      mission('rotaie', 'Le rotaie di ritorno', 'Sottrai un numero comodo e torna indietro solo se serve.', [jump('l11'), quiz('calcolo', 1, { skin: 'door' })], 39, 43, { clip: 'v4-subtraction' }),
      mission('altra-via', 'La galleria dei salti', 'Ricostruisci i binari e prova i salti più comodi.', [
        circuit('binari-20', 'Completa il binario. Ogni piattaforma vale un salto di 20.', [0, 20, null, 60, null, 100],
          [30, 40, 50, 70, 80], [40, 80], 'Aggiungi 20 al cartellino prima del buco.', 'I salti sono 0 → 20 → 40 → 60 → 80 → 100.'),
        jump('l9'), quiz('calcolo', 2)], 56, 76, { side: true }),
      mission('macchina', 'La macchina dei salti', 'Ripara i tre ingranaggi e digita il codice finale.', [quiz('calcolo', 0), jump('l11'), code(quiz('calcolo', 2))], 79, 33, { boss: true }),
    ],
  },
  { id: 'mercato', name: 'Mercato delle Maree', area: 'Euro, cambi e resto', path: 'euro', course: 'x1',
    guide: 'Cora', guardian: 'Fai salpare il battello', scene: 'Componi le somme esatte per preparare il viaggio.',
    theme: ['#124e5b', '#237f98', '#6edbce', '#ffd08a'], notes: [60, 65, 69, 72, 77, 76, 69, 65], symbol: 'coin',
    levels: [
      mission('banco', 'Il banco dei biglietti', 'Cambia la banconota con un solo tipo di taglio.', [build('a9'), quiz('euro', 0)], 18, 72, { clip: 'x1-money-value' }),
      mission('resto', 'Il resto del viaggio', 'Parti dal prezzo e arriva al pagamento.', [jump('l10'), quiz('euro', 2, { skin: 'target' })], 40, 47, { clip: 'x2-money-rest' }),
      mission('ricevuta', 'La ricevuta del porto', 'Componi il conto, poi trova la strada passando dai prezzi giusti.', [build('a10'), jump('receipt'),
        maze('vicoli-mercato', 'Segui i cartelli dei vicoli. Di quanto cresce l’importo a ogni svolta?', 17,
          [{ to: 20, options: [2, 3, 5] }, { to: 30, options: [5, 10, 13] }, { to: 42, options: [2, 10, 12] }],
          'Scegli un aumento che arrivi esattamente al prossimo cartello.', 'Da 17 a 42: prima +3, poi +10, poi +12.')], 56, 75, { side: true }),
      mission('battello', 'Il battello delle maree', 'Completa il cambio, il resto e il conto per salpare.', [quiz('euro', 3), jump('l16'), quiz('euro', 4)], 78, 35, { boss: true }),
    ],
  },
  { id: 'misure', name: 'Città dei Due Piatti', area: 'Misura, pesi ed equilibrio', material: 'bilancia',
    guide: 'Pico', guardian: 'Calibra la bilancia della città', scene: 'Avvicinati alla misura usando due limiti, una prova alla volta.',
    theme: ['#344769', '#627fa8', '#9fd3e5', '#fde2a4'], notes: [53, 60, 65, 69, 72, 69, 65, 60], symbol: 'balance',
    levels: [
      mission('sacca', 'La sacca di Pico', 'Un piatto scende: osserva quale e scegli il prossimo peso.', [balance('sacca-142', 'sacca', 142, [100, 120, 139, 142, 145, 170])], 17, 69, { materialClip: 'bilancia' }),
      mission('pesetti', 'Il banco dei pesetti', 'Scomponi la massa in pesi da cento, dieci e uno.',
        [match('pesi-cifre', 'Abbina i gruppi di pesetti alla massa giusta.', [['100 g + 40 g + 2 g', '142 g'], ['70 g + 6 g', '76 g'], ['200 g + 30 g', '230 g']]),
          balance('sasso-76', 'sacco di sassi', 76, [55, 67, 72, 76, 79, 90])], 39, 47, { materialClip: 'pesetti' }),
      mission('misure-in-fila', 'Le cassette in fila', 'Dal leggero al pesante: ordina i cartellini.',
        [order('ordine-masse', 'Ordina le masse dalla più piccola alla più grande.', [132, 108, 147, 120], [108, 120, 132, 147], 'Confronta prima le centinaia, poi le decine.')], 55, 75, { side: true }),
      mission('calibra', 'La grande bilancia', 'Tre prove aiutano a calibrare lo strumento della città.',
        [balance('cassa-168', 'cassa degli attrezzi', 168, [120, 150, 162, 168, 174, 193]),
          choice('piatto-108', 'L’oggetto fa scendere il suo piatto con 108 g sull’altro. Quale frase è vera?', 'Pesa più di 108 g', ['Pesa più di 108 g', 'Pesa meno di 108 g', 'Pesa esattamente 108 g'], 'Il piatto più pesante scende.', 'Sono necessari più di 108 g per arrivare all’equilibrio.'),
          balance('kit-204', 'kit di misura', 204, [180, 195, 201, 204, 211, 240])], 80, 35, { boss: true }),
    ],
  },
];

// Le tappe del piano. `levels` resta per le rotte storiche e i forzieri, ma la
// mappa e le missioni nuove usano `taps`.
for (const world of WORLDS) world.taps = TAPS[world.id] || [];

export function getWorld(id) { return WORLDS.find(world => world.id === id); }

const milestones = [
  ['Sentieri', 'steps', 'flag', [1, 3, 6, 12, 20]],
  ['Costellazioni', 'stars', 'star', [1, 5, 12, 24, 50]],
  ['Precisione', 'perfect', 'target', [1, 3, 5, 9, 15]],
  ['Serie', 'record', 'spark', [2, 3, 5, 10, 20]],
  ['Miglioramento', 'improved', 'bridge', [1, 2, 4, 8, 12]],
  ['Ripasso', 'reviews', 'grid', [1, 2, 3, 6, 10]],
  ['Enigmi', 'bosses', 'balance', [1, 2, 3, 4, 6]],
  ['Collezione', 'items', 'chest', [1, 2, 4, 6, 9]],
  ['Mondi', 'worlds', 'leaf', [1, 2, 3, 5, 6]],
  ['Perseveranza', 'recovered', 'heart', [1, 2, 4, 8, 15]],
];
export const ACHIEVEMENTS = milestones.flatMap(([label, metric, icon, values]) =>
  values.map((value, i) => ({ id: `${metric}-${i + 1}`, label, metric, value, icon, tier: i + 1 })));

export const MODES = [
  ['allenamento', 'Allenamento', 'Scegli liberamente un argomento e apri una prova.', '#/avventura/allenamento', 'target'],
  ['arcade', 'Arcade', 'Sei piste da attraversare con mosse matematiche, senza cronometro.', '#/avventura/arcade', 'spark'],
  ['esplora', 'Esplorazione', 'Torna alle tappe già raggiunte.', '#/avventura/mappa', 'flag'],
  ['ripasso', 'Ripasso', 'Riprendi una strategia che ti è servita.', '#/avventura/sfida/ripasso', 'grid'],
  ['record', 'Sfida personale', 'Prova a migliorare il tuo record, senza cronometro.', '#/avventura/sfida/record', 'star'],
  ['maratona', 'Maratona', 'Una spedizione attraverso i mondi. Puoi interromperla e riprenderla.', '#/avventura/sfida/maratona', 'leaf'],
  ['crea', 'Laboratorio creativo', 'Costruisci quantità o prova la bilancia, senza risposte giuste.', '#/avventura/crea', 'balance'],
  ['lavagna', 'Lavagna libera', 'Gli artefatti del banco su un foglio interattivo: trascina, duplica, ruota e conta.', '#/avventura/lavagna', 'grid'],
  ['relax', 'Relax', 'Suoni ed effetti ridotti, senza combo.', '#/avventura/sfida/relax', 'heart'],
  ['lim', 'LIM', 'Comandi grandi e cambio giocatore fra una tappa e l’altra.', '#/avventura/lim', 'bridge'],
];
