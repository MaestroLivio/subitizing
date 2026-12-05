// I valori cambiano con la strategia richiesta, non con il tempo disponibile.
export const DIFFICULTIES = [
  ['auto', 'Progressiva', 'Nella mappa la prova aggiuntiva cresce fino al guardiano. Nelle serie passi da Base ad Avanzata.'],
  ['base', 'Base', 'Numeri più piccoli, riferimenti evidenti e meno passaggi.'],
  ['media', 'Intermedia', 'Completa una decina o combina più mosse.'],
  ['alta', 'Avanzata', 'Più passaggi, riferimenti più vicini e numeri da confrontare con cura.'],
];
const ranks = ['base', 'media', 'alta'];
export const VARIANTS = 4;
export const EXERCISE_TYPES = {
  choice: ['Scelte e quantità', 'foresta'], build: ['Costruzioni con blocchi', 'foresta'],
  jump: ['Salti e tappe', 'ponti'], order: ['Ordinamento', 'piazza'], match: ['Abbinamenti', 'piazza'],
  grid: ['Mosaici e schieramenti', 'piazza'], balance: ['Bilancia', 'misure'], code: ['Codici matematici', 'officina'],
  sort: ['Smistamento', 'piazza'], circuit: ['Sequenze e binari', 'officina'], maze: ['Svolte e differenze', 'mercato'],
  entry: ['Calcolo numerico', 'officina'], freehop: ['Linea libera', 'ponti'], compare: ['Ragionamento aperto', 'foresta'],
};

const unique = values => [...new Set(values)];
const qty = (part, unit = '') => unit ? `${part} ${unit}` : part;
const signed = value => value < 0 ? `−${-value}` : `+${value}`;
const rotate = (values, n) => [...values.slice(n % values.length), ...values.slice(0, n % values.length)];

// Le alternative riflettono errori comuni: una unità in più o in meno, una
// cinquina o decina saltata, una correzione di segno. Lo stesso ID dà lo stesso ordine.
export function numericOptions(answer, seed, { low = 0, high = Infinity, tight = false, nearby = [], precision = 0 } = {}) {
  const step = 10 ** -precision;
  const surround = (tight ? [-1, 1, -2, 2, -10, 10] : [1, -5, 5, -1, 10, -10, 2, -2])
    .map(offset => Number((answer + offset * step).toFixed(precision)));
  const candidates = tight ? [...surround.slice(0, 2), ...nearby, ...surround.slice(2)] : [...nearby, ...surround];
  const other = unique(candidates).filter(n => n !== answer && n >= low && n <= high).slice(0, 3);
  return rotate([answer, ...other], seed);
}

function problem(rank, i, world) {
  if (world === 'ponti') {
    const [a, b] = [[6 + i, 10], [16 + i, 24 + i], [37 + i, 62 + i]][rank];
    return { a, b, answer: b - a, unit: '', max: 100, prompt: `Parti da ${a}. Quanto manca per arrivare a ${b}${rank ? ' passando per la prossima decina' : ''}?`, operation: '−', complement: true };
  }
  if (world === 'misure') {
    const [a, b] = [[40 + 10 * i, 5], [110 + 10 * i, 6 + i], [230 + 10 * i, 27 + i]][rank];
    return { a, b, answer: a + b, unit: 'g', max: 350, prompt: `Due pesetti: ${a} g e ${b} g. Quanto pesano insieme?`, operation: '+' };
  }
  if (world === 'mercato' || world === 'officina') {
    const [a, b] = [[15 + i, 5], [30 + i * 5, 12 + i], [64 + i * 5, 27 + i]][rank];
    return { a, b, answer: a - b, unit: world === 'mercato' ? '€' : '', max: 100,
      prompt: world === 'mercato' ? `Paghi ${a} €, il prezzo è ${b} €. Qual è il resto?` : `Hai ${a} pezzi e ne usi ${b}. Quanti ne restano?`, operation: '−' };
  }
  const [a, b] = world === 'foresta'
    ? [[5, i + 1], [6 + i, 5], [7 + i, 8]][rank]
    : [[12 + i, 5], [16 + i, 8], [37 + i * 10, 16 + i]][rank];
  return { a, b, answer: a + b, max: world === 'foresta' ? 20 : 100, unit: '',
    prompt: `Nel cesto ci sono ${a} pezzi. Ne arrivano ${b}. Quanti sono adesso?`, operation: '+' };
}

const factories = {
  choice(rank, i, world) {
    const { a, b, answer, unit, max, prompt, operation, complement } = problem(rank, i, world);
    return { prompt, answer, unit, choices: numericOptions(answer, i + rank, { high: max, tight: rank === 2, nearby: [complement ? 10 - a % 10 : operation === '−' ? b : a] }),
      hint: rank ? 'Cerca una tappa comoda prima del risultato.' : 'Riconosci il gruppo intero, poi guarda ciò che cambia.',
      explain: complement ? `${a} + ${answer} = ${b}.` : `${a} ${operation} ${b} = ${qty(answer, unit)}.` };
  },
  build(rank, i, world) {
    if (world === 'mercato') {
      const target = [5 + i, 12 + i, 23 + i][rank];
      return { prompt: `Prepara un pagamento di ${target} €. Usa i tagli sul banco.`,
        spec: { money: true, source: rank === 0 ? [1, 2, 5] : [1, 2, 5, 10, 20], target },
        hint: 'Usa prima un taglio grande, poi completa senza superare la spesa.', explain: `I tagli scelti valgono insieme ${target} €.` };
    }
    const target = [10, 20, world === 'foresta' ? 20 : 40][rank];
    const start = target - [i + 2, 6 + i, 11 + i][rank];
    const diff = target - start;
    const source = rank === 0 ? [diff - 1, diff, diff + 1] : rank === 1 ? [1, 2, 4, 5] : [2, 3, 5];
    return { prompt: `Parti da ${start} pezzi. Costruisci un gruppo da ${target}${rank === 0 ? ' con un solo blocco' : ''}.`,
      spec: { initial: [start], target, source, limit: rank === 0 ? 1 : undefined, frame: rank === 0 ? 10 : undefined },
      hint: 'Per trovare i pezzi che mancano, confronta partenza e traguardo.', explain: `${start} + ${diff} = ${target}.` };
  },
  jump(rank, i, world) {
    const backwards = world === 'officina';
    const sign = backwards ? -1 : 1;
    const from = (backwards ? 33 : 12) + 11 * i;
    const first = backwards ? -(from % 10) : 10 - (from % 10);
    const mid = from + first;
    const final = [0, sign * (i + 1), sign * (i + 2)][rank];
    const via = rank === 2 ? [mid, mid + sign * 10] : rank === 1 ? [mid] : [];
    const goal = mid + (rank === 2 ? sign * 10 : 0) + final;
    const jumps = unique([first, sign * 1, sign * 5, sign * 10, final]).filter(n => n);
    return { prompt: `Parti da ${qty(from, world === 'mercato' ? '€' : '')} e raggiungi ${qty(goal, world === 'mercato' ? '€' : '')}.${via.length ? ` Fermati ${via.map(n => `a ${n}`).join(' e ')}.` : ' Fai un salto solo.'}`,
      spec: { from, to: goal, goal, max: Math.max(from, goal) + 8, min: 0, jumps, via, exactJumps: rank + 1 },
      hint: 'Controlla il verso e guarda la decina indicata.', explain: `Un percorso: ${[from, ...via, goal].join(' → ')}.` };
  },
  order(rank, i, world) {
    const from = world === 'foresta' ? [2 + i, 5 + i, 9 + i][rank]
      : world === 'misure' ? [20 + i, 85 + 5 * i, 112 + 7 * i][rank] : [3 + i, 23 + 5 * i, 58 + 6 * i][rank];
    const answer = Array.from({ length: rank + 3 }, (_, n) => from + 2 * n);
    const cap = answer.at(-1);
    const outside = world === 'foresta' && cap === 20 ? from - 1 : cap + 1;
    const unit = world === 'misure' ? 'g' : '';
    return { prompt: `Scegli solo i cartellini da ${qty(from, unit)} a ${qty(cap, unit)}. Mettili in ordine crescente.`,
      answer, values: rotate([...answer, outside], i + 1).reverse(), unit,
      hint: 'Scarta il cartellino fuori intervallo, poi scegli il più piccolo tra quelli rimasti.', explain: `Ordine: ${answer.join(' → ')}.` };
  },
  match(rank, i, world) {
    const weigh = world === 'misure';
    const unit = weigh ? 'g' : '';
    const values = Array.from({ length: rank + 2 }, (_, n) => [10 + 3 * i + 10 * n, 24 + 3 * i + 10 * n, 63 + i + 9 * n][rank]);
    const pairs = values.map(n => [`${Math.floor(n / 10)} ${weigh ? 'pesetti da 10 g' : 'decine'} e
      ${n % 10} ${weigh ? 'pesetti da 1 g' : 'unità'}`, qty(n, unit)]);
    return { prompt: 'Abbina la descrizione al cartellino corrispondente.', pairs, decoys: [qty(values[0] - 1, unit), qty(values.at(-1) + 1, unit)],
      hint: 'Leggi prima le decine, poi le unità.', explain: `Cartellini abbinati: ${values.join(', ')}.` };
  },
  grid(rank, i, world) {
    const forest = world === 'foresta';
    const capacity = [10, 20, forest ? 20 : 100][rank];
    const filled = [4 + i, 6 + i, forest ? 2 + i : 63 + 4 * i][rank];
    const diff = capacity - filled;
    const remainder = diff % 10;
    const instruction = ['Usa una sola tessera.', 'Usa più tessere.', 'Completa prima la fila interrotta con una sola tessera.'][rank];
    return { prompt: `Completa il mosaico: da ${filled} posti occupati a ${capacity}. ${instruction}`, filled, capacity,
      moves: unique([1, rank === 2 ? 5 : 3, remainder, 10, ...(rank === 2 ? [20] : [])]).filter(Boolean),
      exactMoves: rank === 0 ? 1 : undefined, firstMove: rank === 2 ? remainder : undefined,
      hint: rank === 0 ? 'Confronta i posti vuoti con la dimensione di ogni tessera.'
        : 'Completa prima la fila interrotta; poi aggiungi le file intere.', explain: `${filled} + ${diff} = ${capacity}.` };
  },
  balance(rank, i) {
    const target = [35 + 5 * i, 86 + 8 * i, 145 + 7 * i][rank];
    const deltas = [[-15, -5, 0, 5, 15], [-18, -6, -2, 0, 2, 10], [-9, -4, -1, 0, 1, 3, 8]][rank];
    const name = ['cassetta', 'sacca', 'vaso', 'cofanetto'][i];
    return { prompt: `Trova la massa del contenitore: ${name}. Prova un peso alla volta.`, name, target,
      weights: deltas.map(delta => target + delta), hint: 'Il piatto più pesante scende. Usa ciò che sai dalle prove precedenti.', explain: `Con ${target} g i piatti sono in equilibrio.` };
  },
  code(rank, i, world) {
    const question = factories.choice(rank, i, world);
    return { ...question, prompt: `${question.prompt} Usa il risultato come codice.` };
  },
  sort(rank, i) {
    const items = [[20, 23, 40 + i], [30, 34 + i, 60, 67 + i], [50, 72 + i, 80, 83, 87 + i]][rank];
    const labels = rank === 2 ? ['Decine intere', 'Da 1 a 4 unità', 'Da 5 a 9 unità'] : ['Decine intere', 'Con unità sciolte'];
    const bins = items.map(n => !(n % 10) ? 0 : rank === 2 && n % 10 >= 5 ? 2 : 1);
    return { prompt: 'Smista le targhe in base alle unità.', items: rotate(items, i), labels, bins: rotate(bins, i),
      hint: 'L’ultima cifra dice quante unità sciolte ci sono.', explain: items.map((n, k) => `${n}: ${labels[bins[k]]}`).join(' · ') };
  },
  circuit(rank, i) {
    const step = [2, 5, 10][rank];
    const start = i * 5;
    const sequence = Array.from({ length: 4 + rank }, (_, n) => start + n * step);
    const holes = [[2], [1, 3], [1, 3, 4]][rank];
    const missing = holes.map(n => sequence[n]);
    return { prompt: `Completa il binario. Ogni salto vale ${step}.`,
      track: sequence.map((n, k) => holes.includes(k) ? null : n),
      candidates: rotate([...missing, ...missing.map(n => n + 1), missing[0] + step - 1].filter((n, k, all) => all.indexOf(n) === k), i),
      missing, hint: `Aggiungi ${step} alla piattaforma precedente.`, explain: sequence.join(' → ') };
  },
  maze(rank, i) {
    const start = [5 + i, 17 + i, 25 + i][rank];
    const steps = [[2 + i, 5], [3 + i, 10, 4], [5 + i, 10, 7 + i, 12]][rank];
    let to = start;
    const gates = steps.map((step, index) => ({ to: to += step, options: numericOptions(step, index + i, { low: 1, tight: rank === 2 }) }));
    return { prompt: 'Segui i vicoli. Di quanto cresce l’importo a ogni svolta?', start, gates,
      hint: 'Usa la differenza tra i due cartellini vicini.', explain: `I salti sono ${steps.map(signed).join(', ')}.` };
  },
  entry(rank, i) {
    const n = [3 + i, 16 + i, 27 + i][rank];
    const answer = rank === 2 ? `−${n}` : String(n);
    return { prompt: rank === 2 ? `Ti trovi a 70. Il bersaglio è ${70 - n}. Scrivi il salto con il segno.` : `Sei al numero ${20 + i}. Quanti passi mancano per ${20 + i + n}?`,
      field: { label: rank === 2 ? 'salto con segno' : 'passi', answer, mode: 'number' }, signed: rank === 2,
      hint: 'Confronta i due numeri. Se devi andare indietro, il salto ha segno meno.', explain: `Il salto è ${answer}.` };
  },
  freehop(rank, i) {
    const start = [5 + i, 16 + i, 38 + i][rank];
    const end = [10 + i, 30 + i, 70 + i][rank];
    const marks = rank === 0 ? [start, end] : rank === 1 ? [start, 20, end] : [start, 50, 60, end];
    return { prompt: `Traccia sulla linea il tragitto da ${start} a ${end}.${rank ? ` Usa ${marks.slice(1, -1).join(' e ')} come tappe.` : ''}`,
      spec: { start, domain: [Math.max(0, start - 4), end + 4], marks, arrows: [] },
      hint: 'Guarda dove parti e il primo riferimento.', explain: `Una possibile linea di viaggio: ${marks.join(' → ')}.` };
  },
  compare(rank, i) {
    const { a, b, answer } = problem(rank, i, 'foresta');
    const task = ['Parti dalla cinquina.', 'Dividi un addendo per raggiungere 10.', 'Trova due strategie e spiega quale ti sembra più comoda.'][rank];
    const strategy = rank === 0 ? `Vedo la cinquina e aggiungo ${b}.`
      : `Da ${a} aggiungo ${10 - a} per arrivare a 10, poi aggiungo i ${answer - 10} rimasti.${rank === 2 ? ` Oppure faccio ${a} + 10 e tolgo ${10 - b}.` : ''}`;
    return { prompt: `Spiega come sommi ${a} e ${b}. ${task}`,
      hint: 'Indica quale gruppo riconosci e che cosa resta.', explain: `${a} + ${b} = ${answer}. ${strategy}` };
  },
};

export function exerciseSeries(kind, difficulty, world = EXERCISE_TYPES[kind]?.[1]) {
  if (!factories[kind]) return [];
  const selected = ranks.includes(difficulty) ? [difficulty] : ranks;
  return selected.flatMap(tier => Array.from({ length: VARIANTS }, (_, i) => ({
    id: `${kind}-${world}-${tier}-${i + 1}`, kind, tier, skillWorld: world, ...factories[kind](ranks.indexOf(tier), i, world),
  })));
}

export function missionRounds(world, level, difficulty) {
  if (world.id === 'libero' || !difficulty) return level.rounds;
  const position = world.levels.indexOf(level);
  if (difficulty === 'auto' && position >= 0) {
    const tier = ranks[level.boss ? 2 : Number(position > 0)];
    const original = level.rounds.at(-1);
    const added = exerciseSeries(original.kind, tier, world.id)[position % VARIANTS];
    return [...level.rounds, { ...added, id: `${level.id}-extra-${added.id}`, skin: original.skin }];
  }
  if (!ranks.includes(difficulty)) return level.rounds;
  return level.rounds.map((round, i) => {
    const variant = (Math.max(0, position) + i) % VARIANTS;
    // Questi obiettivi legano la mossa al briefing della mappa.
    if (round.spec?.exchange || round.spec?.uniform || round.spec?.groups || typeof round.answer === 'string') {
      return { ...round, tier: difficulty };
    }
    return { ...exerciseSeries(round.kind, difficulty, world.id)[variant], ...(round.skin && { skin: round.skin }) };
  });
}

export function distractors(round, input) {
  if (round.kind === 'match') {
    if (round.decoys?.length) return round.decoys;
    const answers = round.pairs.map(([, answer]) => answer);
    const answer = answers[input.matched || 0];
    const value = Number.parseInt(answer, 10);
    return [1, -1, 2, -2, 5, 10].filter(offset => value + offset >= 0)
      .map(offset => typeof answer === 'number' ? value + offset : String(answer).replace(/\d+/, String(value + offset)))
      .filter(n => !answers.includes(n)).slice(0, 2);
  }
  const value = Number(String(round.field?.answer || round.answer).replace('−', '-').replace(',', '.').match(/^[+-]?\d+(?:\.\d+)?/)?.[0]);
  if (!Number.isFinite(value)) return [];
  const precision = String(value).split('.')[1]?.length || 0;
  const seed = [...round.id].reduce((total, char) => total + char.codePointAt(0), 0);
  return numericOptions(value, seed, { low: round.signed ? -Infinity : 0, precision, tight: round.tier === 'alta',
    nearby: round.signed ? [-value] : [] }).map(n => round.signed ? (n < 0 ? `−${String(-n).replace('.', ',')}` : `+${String(n).replace('.', ',')}`) : String(n).replace('.', ','));
}
