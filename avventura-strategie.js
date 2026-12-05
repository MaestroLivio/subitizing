import { numericOptions } from './avventura-difficolta.js';

export const STRATEGIES = [
  { id: 'cinquina', world: 'foresta', title: 'Raggruppa per cinque', badge: 'Mosaico delle cinquine', icon: 'leaf', values: [[5, 4], [10, 3], [5, 7]] },
  { id: 'scambio', world: 'piazza', title: 'Scambia dieci unità', badge: 'Barra di cristallo', icon: 'grid', values: [[6, 4], [7, 3], [8, 2]] },
  { id: 'tappa', world: 'ponti', title: 'Passa per la decina', badge: 'Pietra della decina', icon: 'bridge', values: [[27, 18], [38, 17], [46, 19]] },
  { id: 'correzione', world: 'officina', title: 'Sottrai e correggi', badge: 'Ingranaggio dei salti', icon: 'spark', values: [[47, 29], [62, 29], [74, 38]] },
  { id: 'resto', world: 'mercato', title: 'Dal prezzo al pagamento', badge: 'Biglietto del battello', icon: 'coin', values: [[13, 20], [17, 25], [28, 50]] },
  { id: 'intervallo', world: 'misure', title: 'Restringi l’intervallo', badge: 'Bilancia di Pico', icon: 'balance', values: [[45, 50, 55], [72, 76, 80], [131, 135, 140]] },
];
const scenes = ['Al deposito', 'Sul battello', 'Alla torre'];
export const STRATEGY_SCENES = scenes;
const box = (prompt, spec) => ({ kind: 'build', prompt, spec });
const grid = (filled, goal, moves, capacity = 20) =>
  ({ kind: 'grid', prompt: `Lo schieramento parte da ${filled}. Portalo a ${goal}.`, filled, goal, moves, capacity });
const jump = (prompt, from, goal, jumps, via = [], twoRoutes = false, references = via) => ({
  kind: 'jump', prompt, spec: { from, to: goal, goal, jumps, via, min: Math.max(0, Math.min(from, goal, ...via) - 7),
    max: Math.max(from, goal) + 10, references, twoRoutes },
});
const equation = (prompt, answer, wrong = []) => ({ kind: 'choice', prompt, answer,
  choices: numericOptions(answer, Math.abs(answer), { low: answer < 0 ? -100 : 0, nearby: wrong }) });

const sequences = {
  cinquina(a, b) {
    const total = a + b;
    return [box(`Nel vassoio hai ${a} semi. Prepara un carico da ${total} semi.`, { initial: [a], source: [1, 2, 5], target: total, frame: 20 }),
      grid(a, total, [1, 2, 5, 10]),
      equation(`${a} + □ = ${total}`, b, [b + 5]),
      `Puoi partire da ${a} e aggiungere ${b}; oppure puoi partire da ${b} e aggiungere ${a}. Entrambe le composizioni danno ${total}.`];
  },
  scambio(a, b) {
    return [box(`Parti da ${a} cubetti sciolti. Completa la decina e scambiala con una barra.`,
      { initial: [a], source: [1, b, b + 1], target: 10, frame: 10, exchange: true }),
      grid(a, 10, [1, 2, b, 5].filter((n, i, all) => all.indexOf(n) === i), 10),
      equation(`${a} unità + ${b} unità = □ decina`, 1, [10, a, b]),
      `Una barra rappresenta ${a} + ${b} = 10 unità. Puoi comporre la fila con un blocco oppure usare più blocchi: lo scambio mantiene la quantità.`];
  },
  tappa(a, b) {
    const mid = Math.ceil(a / 10) * 10;
    return [box(`Hai ${a} cubetti arancioni e ${b} blu. Sposta solo i blu necessari per raggiungere ${mid}.`,
      { groups: [a, b], source: [1, mid - a, 5].filter((n, i, all) => all.indexOf(n) === i), target: mid, frame: 100 }),
      jump(`Vai da ${a} a ${a + b}, passando per ${mid}. Registra due percorsi diversi.`, a, a + b, [mid - a, 5, 10], [mid], true),
      equation(`${a} + ${b} = ${mid} + □`, a + b - mid, [b, mid - a]),
      `Da ${a} arrivi a ${mid}. Dopo la tappa puoi aggiungere prima 10 e poi 5, oppure prima 5 e poi 10. Arrivi comunque a ${a + b}.`];
  },
  correzione(a, b) {
    const rounded = Math.round(b / 10) * 10;
    return [box(`Dal carico di ${a} pezzi ne togli ${b}. Ricomponi il carico accanto al gruppo tolto per trovare ciò che resta.`,
      { initial: [b], source: [1, 5, 10], target: a }),
      jump(`Parti da ${a}. Togli ${rounded} e correggi per sottrarre ${b}.`, a, a - b, [-rounded, -(rounded - b), rounded - b], [a - rounded]),
      { ...equation(`${a} − ${b} = (${a} − ${rounded}) + □. Qual è la correzione?`, rounded - b, [0, rounded - b + 1]),
        kind: 'entry', choices: undefined, field: { label: 'correzione con segno', answer: `+${rounded - b}`, mode: 'number' }, signed: true },
      `Puoi sottrarre ${rounded} e poi aggiungere ${rounded - b}; oppure sottrarre prima le decine di ${b} e poi le unità.`];
  },
  resto(price, pay) {
    const checkpoint = Math.ceil(price / 10) * 10;
    const after = pay - checkpoint;
    return [box(`Il prezzo è ${price} €. Paghi ${pay} €. Componi il resto con monete e banconote.`,
      { money: true, source: [1, 2, 5, 10, 20], target: pay - price }),
      jump(`Parti dal prezzo (${price} €) e raggiungi il pagamento (${pay} €).${after ? ` Fai tappa a ${checkpoint} €.` : ''}`,
        price, pay, [...new Set([1, 5, checkpoint - price, after])].filter(Boolean), after ? [checkpoint] : []),
      equation(`${price} € + □ € = ${pay} €`, pay - price, [price, pay]),
      `Il resto è ${pay - price} €: puoi calcolarlo come ${pay} − ${price}, oppure risalire dal prezzo al pagamento.`];
  },
  intervallo(low, target, high) {
    return [{ kind: 'balance', prompt: 'Pesa il cofanetto. Usa i pesetti a disposizione per trovare l’equilibrio.',
      name: 'cofanetto', target, weights: [low - 5, low, target, high, high + 5] },
      { ...jump(`Sulla linea delle masse, parti da ${low} g e raggiungi ${high} g passando per la massa appena trovata.`,
        low, high, [...new Set([1, target - low, high - target, high - low])], [target], false, []) },
      equation(`${low} g < □ < ${high} g. Quale massa proposta rispetta entrambi i limiti?`, target, [low, high, high + 1]),
      `Con ${low} g scende il cofanetto, con ${high} g scendono i pesetti. Stringere l’intervallo è diverso dal provare ogni peso in ordine.`];
  },
};

export function strategyRounds(strategy, variant) {
  const [physical, analog, symbolic, model] = sequences[strategy.id](...strategy.values[variant]);
  return [physical, analog, symbolic, {
    kind: 'compare', prompt: 'Quale passaggio ti è stato più utile? Spiegalo o confronta direttamente i due ragionamenti.', explain: model,
  }].map((round, index) => ({
    id: `${strategy.id}-${variant}-${index}`, skillWorld: strategy.world, representation: ['Oggetti', 'Schema', 'Simboli', 'Confronto'][index],
    contextGoal: `Tappa della strategia · ${scenes[variant]}`,
    hint: ['Guarda i pezzi che conosci e scegli un gruppo intero.', 'Segui i gruppi o i riferimenti della linea.', 'Controlla che l’espressione mantenga la stessa relazione.', 'Puoi raccontarlo anche a voce.'][index],
    explain: index === 3 ? model : `Hai completato il passaggio. ${index === 2 ? model : 'Ora cerca la stessa relazione in un’altra forma.'}`,
    ...round,
  }));
}

const byReason = { waypoint: 'tappa', sign: 'correzione', exchange: 'scambio', 'exchange-value': 'resto', five: 'cinquina', place: 'scambio' };
export function strategyFor(world, reason) {
  return STRATEGIES.find(item => item.id === byReason[reason]) || STRATEGIES.find(item => item.world === world) || STRATEGIES[0];
}

export function nextStrategyVariant(profile, strategy, after = -1) {
  const evidence = profile.strategyEvidence?.[strategy.id] || {};
  const others = strategy.values.map((_, i) => i).filter(i => i !== after);
  return others.find(i => !evidence[i]) ?? others.find(i => evidence[i] === 'guided') ?? others[0];
}
