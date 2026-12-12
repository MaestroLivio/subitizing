// Dati dell'applicazione scolastica.
//
// Sei argomenti, ognuno con le sue tappe (`taps`, costruite in
// `avventura-tappe.js`) e con i materiali che le accompagnano. Gli id interni
// (foresta, piazza, …) restano quelli storici perché conservano i progressi già
// salvati sul dispositivo; i testi visibili sono invece nomi scolastici.
import { listPaths } from './paths.js';
import { objects, lines } from './path-activities.js';
import { TAPS } from './avventura-tappe.js';

export const COMBOS = [
  [2, 'Doppia', 1], [3, 'Tripla', 2], [5, 'Super', 3],
  [10, 'Mega', 4], [15, 'Ultra', 5], [20, 'Leggendaria', 6],
];
export const REWARDS = { answer: 8, recovered: 4, mission: 18, star: 3, rank: 100 };

export const DEFAULT_SETTINGS = {
  motion: 'auto', quality: 'high', calm: false, combo: true, particles: true, contrast: false,
  large: false, textScale: 100, font: 'rounded', caps: false, mute: false, soundtrack: true, musicTrack: 'world',
  master: 75, effects: 55, music: 25, voice: 100,
  haptics: true, lim: false, support: 'auto', difficulty: 'auto',
};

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
  setup: 'Rileggi i dati e confrontali con la scena iniziale che hai preparato.',
  equation: 'Confronta il cartellino con i gruppi e con l’azione della domanda.',
  balance: 'Osserva i piatti e prova a modificare la composizione dei pesetti.',
  waypoint: 'Il punto di arrivo è giusto. Fai anche la tappa richiesta prima di arrivarci.',
  exchange: 'La quantità è giusta. Ora raggruppa le unità in una barra da dieci.',
  'exchange-value': 'Controlla il valore dei tagli insieme: cambiare i pezzi non deve cambiare il totale.',
  five: 'Ricontrolla le cinquine intere e poi le unità rimaste.',
  place: 'Ricontrolla il posto delle cifre: decine e unità non sono intercambiabili.',
  sign: 'Controlla il segno: stai andando avanti o indietro?',
  order: 'Controlla il posto dei numeri. Parti dal più piccolo.',
  group: 'Confronta il raggruppamento con ciò che chiede la consegna.',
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
const mission = (id, title, scene, rounds, extra = {}) => ({ id, title, scene, rounds, ...extra });

// `levels` resta per le rotte storiche; le tappe effettive sono in `taps`.
export const WORLDS = [
  { id: 'foresta', name: 'Cinquine e quantità fino a 20', area: 'Prima · entro il 20',
    summary: 'Riconosci gruppi da cinque e da dieci senza contare uno per uno.',
    path: 'cinquine', course: 'v1', theme: ['#164641', '#297873', '#81d29b', '#f9cc7c'], symbol: 'leaf',
    levels: [
      mission('semi', 'Completa la fila', 'Una fila ha cinque posti.', [build('a1', 'Una fila ha cinque semi. Quale blocco completa la seconda fila?'), quiz('cinquine', 1, { visual: { kind: 'dots', n: 9, layout: 'frame' }, skin: 'balloon' })]),
      mission('creatura', 'Quantità a colpo d’occhio', 'Guarda il gruppo intero.', [build('a2'), quiz('cinquine', 2, { visual: { kind: 'dots', n: 8, layout: 'frame' } })]),
      mission('muschi', 'Completa il vassoio', 'Riempi le caselle con tessere intere.', [grid('calco-forestale', 'Completa il vassoio: una fila da cinque è già pronta.', 5, 10, [2, 3, 5])]),
      mission('lanterna', 'Sfida delle cinquine', 'Metti insieme tre prove.', [quiz('cinquine', 0, { visual: { kind: 'eggs', n: 10, rows: 2 } }), order('semi-in-fila', 'Ordina i cartellini dal più piccolo al più grande.', [12, 5, 15, 10], [5, 10, 12, 15], 'Cerca il numero più piccolo tra quelli rimasti.'), build('a2')], { boss: true }),
    ] },
  { id: 'piazza', name: 'Decine e unità fino a 100', area: 'Seconda · entro il 100',
    summary: 'Leggi una quantità come decine intere e unità sciolte.',
    path: 'decine', course: 'v3', theme: ['#263555', '#505da1', '#a8b8fc', '#ffcf7e'], symbol: 'grid',
    levels: [
      mission('barre', 'Cambia dieci unità', 'Dieci unità valgono una barra da dieci.', [build('a3'), quiz('decine', 0, { visual: { kind: 'eggq', n: 56 } })]),
      mission('binari', 'Costruisci la strada', 'Scegli i salti interi che portano al traguardo.', [jump('l6'), match('numeri-targhe', 'Abbina ogni forma al suo numero.', [['3 decine e 4 unità', 34], ['4 decine e 3 unità', 43], ['5 decine', 50]])]),
      mission('facciata', 'La facciata a cento', 'Smista le targhe e riempi i posti liberi.', [
        sort('targhe-intere', 'Metti ogni targa nella scatola giusta.', [30, 42, 60, 67, 82], ['Decine intere', 'Con unità sciolte'],
          [0, 1, 0, 1, 1], 'Guarda l’ultima cifra. Una decina intera non ha unità sciolte.', '30 e 60 hanno zero unità sciolte.'),
        grid('facciata-76', objects.a6.prompt, 76, 100, objects.a6.source)]),
      mission('torre', 'Sfida delle decine', 'Rispondi alle domande sulle decine e sulle unità.', [quiz('decine', 2), quiz('decine', 3), grid('facciata-64', 'Porta 64 posti occupati a 100.', 64, 100, [4, 6, 10, 20])], { boss: true }),
    ] },
  { id: 'ponti', name: 'La tappa alla decina', area: 'Addizioni entro il 100',
    summary: 'Completa la decina, poi aggiungi ciò che resta.',
    path: 'tappa', course: 'v4', material: 'tappa', theme: ['#352957', '#7465aa', '#d2a3e6', '#ffd09a'], symbol: 'bridge',
    levels: [
      mission('arcata', 'Completa la decina', 'Sposta un blocco per arrivare alla decina intera.', [build('a4'), quiz('tappa', 0)]),
      mission('fiume', 'Salti sulla linea', 'Sali sulla decina successiva, poi continua il salto.', [jump('l7'), quiz('tappa', 2)]),
      mission('codice', 'La cifra mancante', 'Trova il numero che completa l’equazione.', [code(quiz('tappa', 1)), jump('l8')]),
      mission('sospeso', 'Sfida della tappa', 'Scegli il pezzo e l’ordine dei passaggi.', [build('a4'), quiz('tappa', 1, { skin: 'door' }), jump('l7')], { boss: true }),
    ] },
  { id: 'officina', name: 'Sottrazioni e calcolo flessibile', area: 'Calcolo entro il 100',
    summary: 'Sposta i blocchi o scegli il salto più comodo: il risultato non cambia.',
    path: 'calcolo', course: 'v4', theme: ['#4c2b43', '#a85163', '#ef9d88', '#ffe29c'], symbol: 'spark',
    levels: [
      mission('motore', 'Il totale non cambia', 'Sposta i pezzi: la somma deve restare uguale.', [build('a5'), quiz('calcolo', 0, { skin: 'target' })]),
      mission('rotaie', 'Sottrai e correggi', 'Togli un numero comodo e restituisci solo se serve.', [jump('l11'), quiz('calcolo', 1, { skin: 'door' })]),
      mission('altra-via', 'La via più comoda', 'Ricostruisci il binario e prova i salti più semplici.', [
        circuit('binari-20', 'Completa il binario. Ogni piattaforma vale un salto di 20.', [0, 20, null, 60, null, 100],
          [30, 40, 50, 70, 80], [40, 80], 'Aggiungi 20 al cartellino prima del buco.', 'I salti sono 0 → 20 → 40 → 60 → 80 → 100.'),
        jump('l9'), quiz('calcolo', 2)]),
      mission('macchina', 'Sfida del calcolo', 'Tre prove di calcolo flessibile.', [quiz('calcolo', 0), jump('l11'), code(quiz('calcolo', 2))], { boss: true }),
    ] },
  { id: 'mercato', name: 'Euro, cambi e resto', area: 'Denaro e calcolo',
    summary: 'Componi importi, cambia i tagli e usa i salti per trovare il resto.',
    path: 'euro', course: 'x1', theme: ['#124e5b', '#237f98', '#6edbce', '#ffd08a'], symbol: 'coin',
    levels: [
      mission('banco', 'Cambia una banconota', 'Cambia la banconota con un solo tipo di taglio.', [build('a9'), quiz('euro', 0)]),
      mission('resto', 'Trova il resto', 'Parti dal prezzo e arriva al pagamento.', [jump('l10'), quiz('euro', 2, { skin: 'target' })]),
      mission('ricevuta', 'Componi il conto', 'Componi il conto e segui i cartelli dei prezzi.', [build('a10'), jump('receipt'),
        maze('vicoli-mercato', 'Segui i cartelli. Di quanto cresce l’importo a ogni svolta?', 17,
          [{ to: 20, options: [2, 3, 5] }, { to: 30, options: [5, 10, 13] }, { to: 42, options: [2, 10, 12] }],
          'Scegli un aumento che arrivi esattamente al prossimo cartello.', 'Da 17 a 42: prima +3, poi +10, poi +12.')]),
      mission('battello', 'Sfida del denaro', 'Cambio, resto e conto.', [quiz('euro', 3), jump('l16'), quiz('euro', 4)], { boss: true }),
    ] },
  { id: 'misure', name: 'Massa e bilancia', area: 'Misura',
    summary: 'Avvicinati alla massa usando due limiti, una prova alla volta.',
    path: null, course: null, material: 'bilancia', theme: ['#344769', '#627fa8', '#9fd3e5', '#fde2a4'], symbol: 'balance',
    levels: [
      mission('sacca', 'Quanto pesa?', 'Un piatto scende: scegli il peso successivo.', [balance('sacca-142', 'sacca', 142, [100, 120, 139, 142, 145, 170])]),
      mission('pesetti', 'Componi la massa', 'Scomponi la massa in pesi da cento, dieci e uno.', [match('pesi-cifre', 'Abbina i gruppi di pesetti alla massa giusta.', [['100 g + 40 g + 2 g', '142 g'], ['70 g + 6 g', '76 g'], ['200 g + 30 g', '230 g']]),
          balance('sasso-76', 'sasso', 76, [55, 67, 72, 76, 79, 90])]),
      mission('misure-in-fila', 'Dal leggero al pesante', 'Ordina le masse dalla più piccola alla più grande.', [order('ordine-masse', 'Ordina le masse dalla più piccola alla più grande.', [132, 108, 147, 120], [108, 120, 132, 147], 'Confronta prima le centinaia, poi le decine.')]),
      mission('calibra', 'Sfida della bilancia', 'Tre prove per calibrare lo strumento.', [balance('cassa-168', 'cassa', 168, [120, 150, 162, 168, 174, 193]),
          choice('piatto-108', 'L’oggetto fa scendere il suo piatto con 108 g sull’altro. Quale frase è vera?', 'Pesa più di 108 g', ['Pesa più di 108 g', 'Pesa meno di 108 g', 'Pesa esattamente 108 g'], 'Il piatto più pesante scende.', 'Sono necessari più di 108 g per arrivare all’equilibrio.'),
          balance('kit-204', 'kit', 204, [180, 195, 201, 204, 211, 240])], { boss: true }),
    ] },
];

for (const world of WORLDS) world.taps = TAPS[world.id] || [];

// Video, serie graduate e percorsi non sono sezioni a parte: sono intermezzi
// dentro il percorso dell'argomento, al punto in cui servono. `after` è il
// numero di tappe che li precedono (2 = dopo la seconda tappa).
const MEDIA = {
  foresta: [
    { after: 2, kind: 'video', title: 'Guarda: le cinquine nel nido', action: 'Guarda la lezione',
      note: 'La lezione V1, dieci minuti', href: '#/corso/v1',
      src: 'media/v1.mp4', captions: 'captions/v1.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: riconoscere i gruppi', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/foresta' },
    { after: 8, kind: 'percorso', title: 'Percorso guidato: le cinquine', action: 'Segui il percorso',
      note: 'Clip, domande e prove una dopo l’altra', href: '#/percorso/cinquine' },
  ],
  piazza: [
    { after: 2, kind: 'video', title: 'Guarda: decine e unità fino a 100', action: 'Guarda la lezione',
      note: 'La lezione V3, dieci minuti', href: '#/corso/v3',
      src: 'media/v3.mp4', captions: 'captions/v3.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: decine e cambi', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/piazza' },
    { after: 9, kind: 'percorso', title: 'Percorso guidato: le decine', action: 'Segui il percorso',
      note: 'Clip, domande e prove una dopo l’altra', href: '#/percorso/decine' },
  ],
  ponti: [
    { after: 2, kind: 'video', title: 'Guarda: passare la decina', action: 'Guarda la lezione',
      note: 'Dal capitolo sulla tappa alla decina', href: '#/corso/v4', chapter: 3,
      src: 'media/v4.mp4', captions: 'captions/v4.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: i salti alla decina', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/ponti' },
    { after: 9, kind: 'percorso', title: 'Percorso guidato: la tappa alla decina', action: 'Segui il percorso',
      note: 'Clip, domande e prove una dopo l’altra', href: '#/percorso/tappa' },
  ],
  officina: [
    { after: 2, kind: 'video', title: 'Guarda: togliere e correggere', action: 'Guarda la lezione',
      note: 'Dal capitolo sulla compensazione', href: '#/corso/v4', chapter: 4,
      src: 'media/v4.mp4', captions: 'captions/v4.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: sottrarre e correggere', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/officina' },
    { after: 9, kind: 'percorso', title: 'Percorso guidato: il calcolo flessibile', action: 'Segui il percorso',
      note: 'Clip, domande e prove una dopo l’altra', href: '#/percorso/calcolo' },
  ],
  mercato: [
    { after: 2, kind: 'video', title: 'Guarda: la bottega e il resto', action: 'Guarda gli esercizi',
      note: 'Dal modulo «La bottega» dell’eserciziario X1', href: '#/eserciziario/x1', chapter: 5,
      src: 'media/x1.mp4', captions: 'captions/x1.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: pagare e dare il resto', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/mercato' },
    { after: 8, kind: 'percorso', title: 'Percorso guidato: gli euro', action: 'Segui il percorso',
      note: 'Clip, domande e prove una dopo l’altra', href: '#/percorso/euro' },
  ],
  misure: [
    { after: 2, kind: 'video', title: 'Guarda: la bilancia e i pesetti', action: 'Guarda il video',
      note: 'Il video di approfondimento sulla bilancia', href: '#/materiali/video/bilancia',
      src: 'media/approfondimenti/bilancia.mp4', captions: 'captions/materiali/bilancia.it.vtt' },
    { after: 5, kind: 'serie', title: 'Serie graduate: comporre e confrontare masse', action: 'Allena l’abilità',
      note: 'Dodici problemi su una sola abilità, senza cronometro', href: '#/avventura/serie/misure' },
  ],
};

export function mediaOf(worldId) { return MEDIA[worldId] || []; }

export function getWorld(id) { return WORLDS.find(world => world.id === id); }

const milestones = [
  ['Tappe', 'steps', 'flag', [1, 3, 6, 12, 20]],
  ['Stelle', 'stars', 'star', [1, 5, 12, 24, 50]],
  ['Precisione', 'perfect', 'target', [1, 3, 5, 9, 15]],
  ['Serie', 'record', 'spark', [2, 3, 5, 10, 20]],
  ['Miglioramento', 'improved', 'bridge', [1, 2, 4, 8, 12]],
  ['Ripasso', 'reviews', 'grid', [1, 2, 3, 6, 10]],
  ['Perseveranza', 'recovered', 'heart', [1, 2, 4, 8, 15]],
];
export const ACHIEVEMENTS = milestones.flatMap(([label, metric, icon, values]) =>
  values.map((value, i) => ({ id: `${metric}-${i + 1}`, label, metric, value, icon, tier: i + 1 })));
