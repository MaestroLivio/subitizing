import { esc, moneyImage } from './path-play.js';
import { balanceArt } from './avventura-arte.js';
import { LAB_TOOLS } from './avventura-curricolo.js';

const sum = pieces => pieces.reduce((n, p) => n + p.value, 0);
const supplies = tool => tool === 'monete' ? [1, 2, 5, 10, 20, 50, 100]
  : tool === 'bilancia' ? [1, 5, 10, 100] : [1, 2, 3, 4, 5, 10];
const btn = (label, cmd, value = '', extra = '') => `<button type="button" class="av-button" data-lab="${cmd}" data-value="${esc(value)}" ${extra}>${label}</button>`;
const toolFor = round => round.artifact || round.tools?.[0] || 'nido';
const partsOf = piece => piece.parts ? piece.parts.flatMap(partsOf) : [piece];
const quantityOf = (pieces, color) => sum(pieces.flatMap(partsOf).filter(piece => piece.color === color));
const hasExchange = piece => piece.value === 10 && Boolean(piece.parts) || piece.parts?.some(hasExchange);
const exchanges = { 2:[1,1], 5:[2,2,1], 10:[5,5], 20:[10,10], 50:[20,20,10], 100:[50,50] };
function exactGroup(pieces, target, required) {
  const first = pieces.find(p => p.id === required);
  if (!first || first.value > target) return null;
  const choices = new Map([[first.value, [first]]]);
  for (const p of pieces) {
    if (p === first) continue;
    for (const [value, group] of [...choices]) {
      const next = value + p.value;
      if (next <= target && !choices.has(next)) choices.set(next, [...group, p]);
    }
  }
  return choices.get(target);
}
export function labState(input, round) {
  const state = input.lab ||= { version: 2, pieces: [], equation: '', nextId: 0, selected: null, visited: [], keyboard: 'tiles' };
  state.pieces ||= []; state.visited ||= [];
  state.undoStack ||= []; state.redoStack ||= [];
  state.groupSelection ||= [];
  state.grouping ||= false;
  if (round) state.tool = toolFor(round);
  return state;
}
export function labTotals(state) {
  return Object.fromEntries(['a', 'b', 'c'].map(zone => [zone, sum(state.pieces.filter(p => p.zone === zone))]));
}
export function answerHint(round) {
  const fields = round.task?.fields?.filter(f => f.mode !== 'review');
  if (fields?.length) return fields.map(f => `${f.label}: ${f.answer}`).join('; ');
  if (round.via) return round.operation === '−'
    ? `Togli prima il gruppo che ti porta da ${round.a} a ${round.via}. Poi togli quello che manca.`
    : `Sposta dagli elementi blu solo il gruppo che porta gli arancioni da ${round.a} a ${round.via}. Poi unisci anche ciò che rimane.`;
  if (round.complement) return 'Parti da tutti i posti, separa quelli occupati e guarda quanti rimangono liberi.';
  if (round.kind === 'lab') return round.weigh ? 'Se scende il piatto del cofanetto, aggiungi peso. Se scende quello dei pesetti, togli peso. Fermati quando i piatti sono alla stessa altezza.'
    : `${round.a} ${round.operation} ${round.b} = ${round.target}. Ricostruisci anche il passaggio sul banco.`;
  const answer = round.field?.answer ?? round.answer ?? round.target ?? round.spec?.target ?? round.spec?.to ?? round.goal;
  return answer != null ? `Risposta: ${Array.isArray(answer) ? answer.join(' → ') : answer}.`
    : round.explain || round.hint || 'Confronta il progetto con i dati della consegna.';
}
export function equationTiles(round) {
  const values = round.weigh ? [1, 5, 10, 20, 50, 100, 200, 3]
    : [...new Set([round.a, round.b, round.target, Math.max(0, round.target - 1), round.target + 1, 10, 5, 4, 3, 2, 1])];
  const offset = [...round.id].reduce((n, c) => n + c.codePointAt(0), 0) % values.length;
  return [...values.slice(offset), ...values.slice(0, offset)].map(String);
}

// Un termine del conto può essere soltanto:
//   • un pezzo intero del banco (5, 10, 100…);
//   • la ricomposizione di pezzi uguali (cinque unità tornano una cinquina,
//     dieci unità tornano una decina, due cinquine tornano una decina);
//   • uno dei numeri della storia (per esempio 56 o 28), comunque composto.
// Non è un permesso arbitrario: 1+7 non vale se il 7 non è un pezzo, non è
// una ricomposizione e non è un dato della storia, anche se la somma torna.
export function canFormTerms(pieces, terms, story = []) {
  const items = pieces.map(piece => Number(piece.value)).filter(value => value > 0);
  const bins = terms.map(Number).filter(value => value > 0).sort((a, b) => b - a);
  if (!bins.length || items.length > 400) return false;
  const total = items.reduce((n, value) => n + value, 0);
  if (total !== bins.reduce((n, value) => n + value, 0)) return false;
  const storyTerms = new Set(story.map(Number).filter(value => value > 0));
  const counts = new Map();
  for (const value of items) counts.set(value, (counts.get(value) || 0) + 1);
  const failed = new Set();
  const fingerprint = map => [...map.entries()].filter(([, n]) => n > 0)
    .sort((a, b) => a[0] - b[0]).map(([value, n]) => `${value}x${n}`).join(',');
  function subsets(target, map, limit) {
    const values = [...map.keys()].filter(value => map.get(value) > 0).sort((a, b) => b - a);
    const found = [];
    function walk(index, left, take) {
      if (found.length >= limit) return;
      if (left === 0) { found.push(take.slice()); return; }
      if (index >= values.length) return;
      const value = values[index];
      const count = map.get(value);
      for (let n = Math.min(count, Math.floor(left / value)); n >= 1 && found.length < limit; n--) {
        take.push([value, n]);
        walk(index + 1, left - value * n, take);
        take.pop();
      }
      walk(index + 1, left, take);
    }
    walk(0, target, []);
    return found;
  }
  function groupsFor(target, map) {
    const groups = [];
    for (const [value, count] of map) {
      if (value === target) groups.push([[value, 1]]);
      for (let n = 2; n <= count; n++) if (value * n === target) groups.push([[value, n]]);
    }
    // Il banco sa formare soltanto cinquine e decine con pezzi sciolti, e i due
    // numeri della storia sono dati così come sono: per questi valori qualunque
    // composizione coerente va bene, per gli altri no.
    if (target === 5 || target === 10 || storyTerms.has(target)) groups.push(...subsets(target, map, 240));
    return groups;
  }
  function place(index, map) {
    if (index === bins.length) return true;
    const state = `${index}|${fingerprint(map)}`;
    if (failed.has(state)) return false;
    for (const group of groupsFor(bins[index], map)) {
      const next = new Map(map);
      let ok = true;
      for (const [value, n] of group) {
        const left = (next.get(value) || 0) - n;
        if (left < 0) { ok = false; break; }
        next.set(value, left);
      }
      if (ok && place(index + 1, next)) return true;
    }
    failed.add(state);
    return false;
  }
  return place(0, counts);
}
function expression(raw) {
  const sides = raw.replaceAll('−', '-').replaceAll(' ', '').split('=');
  if (sides.length < 2 || sides.length > 4) return null;
  const values = sides.map(side => /^\d+(?:[+-]\d+)*$/.test(side)
    ? side.match(/[+-]?\d+/g).reduce((n, term) => n + Number(term), 0) : NaN);
  return values.every(Number.isFinite) ? { sides, values, true: values.every(n => n === values[0]) } : null;
}
export function validateLab(round, state) {
  const total = labTotals(state);
  if (round.weigh) {
    if (!state.chest || total.c !== round.target) return { correct: false, reason: 'balance', message: 'Confronta i piatti e i pesetti. Puoi cambiare il progetto.' };
  } else {
    const orange = quantityOf(state.pieces, 'orange');
    const blue = quantityOf(state.pieces, 'blue');
    if (orange !== round.a || blue !== (round.operation === '+' ? round.b : 0)) {
      return { correct: false, reason: 'setup', message: 'Controlla i pezzi che hai preso: hai preparato tutte le quantità della consegna?' };
    }
    // Riunire è possibile in qualunque carico, non soltanto nella zona C.
    const reunited = Object.values(total).some(n => n === round.target) && Object.values(total).filter(n => n !== 0).length === 1;
    if (round.operation === '+' ? !reunited : total.a !== round.target || total.b !== round.b || total.c !== 0) {
      return { correct: false, reason: 'result', message: 'Confronta ciò che hai riunito o separato con la richiesta.' };
    }
    if (round.via && !state.visited.includes(round.via)) return { correct: false, reason: 'waypoint', message: `Il totale è giusto. Mostra anche il passaggio per ${round.via}: quanto manca per arrivarci?` };
    if (round.exchange && !state.pieces.some(hasExchange)) return { correct: false, reason: 'exchange', message: 'Il totale è giusto. Seleziona i gruppi che insieme fanno dieci e premi «Ricomponi».' };
  }
  const eq = expression(state.equation);
  if (!eq) return { correct: false, reason: 'equation', message: 'Scrivi il conto completo, con il segno uguale.' };
  if (!eq.true || eq.values[0] !== round.target || !eq.sides.includes(String(round.target))) {
    return { correct: false, reason: 'equation', message: 'Il conto racconta la quantità che hai trovato? Confrontalo con il banco.' };
  }
  const written = eq.sides.find(side => side !== String(round.target)) || String(round.target);
  if (!round.weigh) {
    if (round.operation === '+') {
      const terms = /^\d+(?:\+\d+)*$/.test(written) ? written.split('+').map(Number) : null;
      if (!terms || terms.length < 2 || terms.reduce((n, value) => n + value, 0) !== round.target ||
        ![state.pieces, state.pieces.flatMap(partsOf)].some(pieces =>
          canFormTerms(pieces, terms, [round.a, round.b, round.via, ...Object.values(total)]))) {
        return { correct: false, reason: 'equation', message: 'Il conto è vero. Usa i gruppi che hai davvero sul banco, anche scomposti o ricomposti.' };
      }
    } else {
      const match = written.match(/^(\d+)((?:-\d+)+)$/);
      const subtrahends = match ? match[2].slice(1).split('-').map(Number) : null;
      const removed = state.pieces.filter(piece => piece.zone === 'b');
      const rounded = Math.ceil(round.b / 10) * 10;
      const compensated = round.skillWorld === 'officina' && rounded <= round.a && rounded > round.b &&
        written === `${round.a}-${rounded}+${rounded - round.b}`;
      if (!compensated && (!match || Number(match[1]) !== round.a || !subtrahends ||
        subtrahends.reduce((n, value) => n + value, 0) !== round.b || !canFormTerms(removed, subtrahends, [round.b, round.via, ...Object.values(total)]))) {
        return { correct: false, reason: 'equation', message: 'Il conto è vero. Parti dalla quantità iniziale e sottrai i pezzi che hai spostato.' };
      }
    }
  } else {
    const weights = state.pieces.filter(p => p.zone === 'c').map(p => p.value).sort((a, b) => a - b).join();
    const composed = !written.includes('-') && written.split('+').map(Number).sort((a, b) => a - b).join() === weights;
    if (written === String(round.target)) {
      if (sum(state.pieces.filter(p => p.zone === 'c')) !== round.target) {
        return { correct: false, reason: 'equation', message: 'Scrivi la composizione dei pesetti che hai usato.' };
      }
    } else if (!composed) {
      return { correct: false, reason: 'equation', message: 'Scrivi la composizione dei pesetti che hai usato.' };
    }
  }
  return { correct: true };
}
const historyCommands = new Set(['add', 'chest', 'return', 'move', 'zone', 'split', 'group', 'select', 'equation', 'key']);
const historySnapshot = state => structuredClone({
  pieces: state.pieces, visited: state.visited, chest: Boolean(state.chest), equation: state.equation || '',
});

export function labMove(round, input, cmd, value) {
  const state = labState(input, round);
  if (cmd === 'undo') {
    if (!state.undoStack.length) return {};
    state.redoStack.push(historySnapshot(state));
    Object.assign(state, state.undoStack.pop(), { selected: null, grouping: false, groupSelection: [] });
    return { message: 'Ultima operazione annullata.' };
  }
  if (cmd === 'redo') {
    if (!state.redoStack.length) return {};
    state.undoStack.push(historySnapshot(state));
    Object.assign(state, state.redoStack.pop(), { selected: null, grouping: false, groupSelection: [] });
    return { message: 'Operazione ripristinata.' };
  }
  if (!historyCommands.has(cmd)) return applyLabMove(round, state, cmd, value);
  const before = historySnapshot(state);
  const result = applyLabMove(round, state, cmd, value);
  if (JSON.stringify(before) !== JSON.stringify(historySnapshot(state))) {
    state.undoStack.push(before);
    if (state.undoStack.length > 100) state.undoStack.shift();
    state.redoStack = [];
  }
  return result;
}

function applyLabMove(round, state, cmd, value) {
  if (cmd === 'submit') return validateLab(round, state);
  if (cmd === 'equation') { state.equation = String(value).slice(0, 70); return {}; }
  if (cmd === 'caret') {
    const [start,end]=String(value).split(':').map(Number);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return {};
    state.caret=Math.max(0,Math.min(state.equation.length,start));state.selectionEnd=Math.max(state.caret,Math.min(state.equation.length,end));return {};
  }
  if (cmd === 'key') {
    if (/^(?:\d{1,3}|[+−=])$/.test(value)) {
      const start=state.caret??state.equation.length,end=state.selectionEnd??start;
      if (state.equation.length - (end-start) + String(value).length > 70) return {};
      state.equation=state.equation.slice(0,start)+value+state.equation.slice(end);
      state.caret=start+String(value).length;state.selectionEnd=state.caret;
    }
    return {};
  }
  if (cmd === 'erase') {
    const start=state.caret??state.equation.length,end=state.selectionEnd??start,from=end>start?start:Math.max(0,start-1);
    state.equation=state.equation.slice(0,from)+state.equation.slice(end);state.caret=from;state.selectionEnd=from;return {};
  }
  if (cmd === 'keyboard') { state.keyboard = value; return {}; }
  if (cmd === 'chest') { state.chest = !state.chest; return {}; }
  if (cmd === 'release') { state.selected = null; state.grouping = false; state.groupSelection = []; return {}; }
  if (cmd === 'grab') { state.grouping=false;state.groupSelection=[];state.selected=Number(value);return {}; }
  if (cmd === 'select') {
    if (state.grouping) {
      const id = Number(value);
      if (!state.pieces.some(p => p.id === id)) return {};
      state.groupSelection = state.groupSelection.includes(id)
        ? state.groupSelection.filter(n => n !== id) : [...state.groupSelection, id];
      return {};
    }
    // Secondo tocco sullo stesso pezzo: restituzione. Nessun tasto cancella.
    if (state.selected === Number(value)) return applyLabMove(round, state, 'return');
    state.selected = Number(value); return {};
  }
  if (cmd === 'zone') {
    if (state.grouping) return { message: 'Conferma Ricomponi oppure annulla la selezione prima di spostare.' };
    return state.selected == null ? {} : applyLabMove(round, state, 'move', value);
  }
  if (cmd === 'add') {
    const [color, raw] = String(value).split(':');
    const n = Number(raw);
    if (!['orange','blue'].includes(color) || color === 'blue' && (round.operation !== '+' || round.weigh) || !supplies(state.tool).includes(n)) return {};
    if (state.pieces.length >= 180) return { message: 'Raggruppa il materiale o riportane una parte in magazzino.' };
    state.pieces.push({ id: ++state.nextId, value: n, color, zone: round.weigh ? 'c' : color === 'blue' ? 'b' : 'a' });
    state.selected = null; state.visited = []; return {};
  }
  if (cmd === 'group') {
    if (!state.grouping) {
      state.grouping = true;
      state.groupSelection = state.selected == null ? [] : [state.selected];
      return { message: 'Seleziona le caselle da riunire, poi premi di nuovo Ricomponi. Esc annulla.' };
    }
    const chosen = state.pieces.filter(p => state.groupSelection.includes(p.id));
    if (chosen.length < 2) return { message: 'Seleziona almeno due caselle da riunire.' };
    const first = chosen[0], total = sum(chosen);
    const multibase = state.tool === 'cubi';
    const mixed = chosen.some(p => p.color !== first.color || p.mixed);
    if (chosen.some(p => p.zone !== first.zone) || mixed && !multibase) {
      return { message: multibase ? 'Porta i pezzi nello stesso riquadro prima di riunirli.' : 'Scegli pezzi dello stesso colore e nello stesso riquadro.' };
    }
    const allowed = ['monete', 'bilancia'].includes(state.tool) ? supplies(state.tool) : [5, 10, 100];
    if (!allowed.includes(total)) return { message: 'La selezione deve formare una cinquina, una decina, un centinaio o un cambio disponibile nel magazzino.' };
    const ids = new Set(chosen.map(p => p.id));
    state.pieces = state.pieces.filter(p => !ids.has(p.id));
    state.pieces.push({ id: ++state.nextId, value: total, color: first.color, zone: first.zone,
      ...(multibase && { parts: chosen, mixed }) });
    state.selected = null; state.grouping = false; state.groupSelection = [];
    return {};
  }
  const piece = state.pieces.find(p => p.id === state.selected);
  if (!piece) return {};
  if (cmd === 'return') {
    state.pieces = state.pieces.filter(p => p.id !== piece.id); state.selected = null; state.visited = []; return {};
  }
  if (cmd === 'move' && ['a','b','c'].includes(value) && (!round.weigh || value === 'c')) {
    piece.zone = value; state.selected = null;
    if (round.via && round.operation === '−' && value === 'b' && quantityOf(state.pieces, 'orange') === round.a &&
        labTotals(state).a === round.via && !state.visited.includes(round.via)) {
      state.visited.push(labTotals(state).a);
    }
    if (round.via && value === 'a' && quantityOf([piece], 'blue') > 0 &&
      quantityOf(state.pieces, 'orange') === round.a &&
      quantityOf(state.pieces, 'blue') === round.b && labTotals(state).a === round.via &&
      !state.visited.includes(round.via)) state.visited.push(round.via);
    return {};
  }
  if (cmd === 'split' && piece.value > 1) {
    const step = piece.value >= 100 ? 10 : 1;
    const parts = piece.parts || (state.tool === 'monete' ? exchanges[piece.value] : Array(piece.value / step).fill(step))
      ?.map(value => ({ value, color: piece.color }));
    if (!parts) return {};
    if (state.pieces.length - 1 + parts.length > 180) return { message: 'Questo gruppo è grande. Sposta o restituisci prima altro materiale.' };
    state.pieces = state.pieces.filter(p => p.id !== piece.id);
    for (const part of parts) state.pieces.push({ ...part, id: ++state.nextId, zone: piece.zone });
  }
  state.selected = null;
  return {};
}
function row(n, shape = 'dot', offset = 0) {
  // La cinquina è un gruppo indivisibile nel layout, anche in un contenitore stretto.
  return `<span class="lab-row" data-quantity="${n}">${Array.from({ length: Math.ceil(n / 5) }, (_, group) =>
    `<span class="lab-five">${Array.from({ length: Math.min(5, n - group * 5) }, (_, i) =>
      `<i class="lab-unit lab-${shape}${shape === 'bead' ? (Math.floor((offset + group*5+i)/5)%2 ? ' bead-green' : ' bead-yellow') : ''}"></i>`).join('')}</span>`).join('')}</span>`;
}
export function pieceArt(piece, tool, offset = 0) {
  const n = piece.value;
  if (tool === 'monete') return `${moneyImage(n)}<span>${n} €</span>`;
  if (tool === 'bilancia') return `<span class="lab-weight">${n}<small>g</small></span>`;
  if (tool === 'abaco') return `<span class="lab-abacus-piece">${[[100,'C'],[10,'D'],[1,'U']].map(([base,label]) => {
    const count = Math.floor(n/base)%10;
    return count ? `<span><small>${label}</small>${row(count, 'dot')}</span>` : '';
  }).join('')}</span>`;
  if (tool === 'linea') {
    const sign = piece.color === 'blue' ? '+' : piece.zone === 'b' ? '−' : '';
    return `<span class="lab-hop" aria-hidden="true">⌒<small>${sign}${n}</small></span>`;
  }
  if (tool === 'frame') {
    return `<span class="lab-frames">${Array.from({ length: Math.ceil(n/10) }, (_, index) =>
      `<span class="lab-row lab-frame" data-quantity="${Math.min(10,n-index*10)}">${[0,1].map(group =>
        `<span class="lab-five">${Array.from({length:5}, (_, i) =>
          `<i class="lab-frame-slot">${index*10+group*5+i<n?'<i class="lab-unit lab-dot"></i>':''}</i>`).join('')}</span>`).join('')}</span>`).join('')}</span>`;
  }
  if (tool === 'cubi') {
    const colors = partsOf(piece).flatMap(part => Array(part.value).fill(part.color));
    const strips = [];
    for (let i = 0; i < colors.length; i += 10) {
      const strip = colors.slice(i, i + 10);
      strips.push(`<span class="lab-multibase-strip">${strip.map((color, index) =>
        `<i class="${piece.mixed && color === 'blue' ? 'lab-multibase-blue' : ''}${index === 5 ? ' lab-multibase-mid' : ''}"></i>`).join('')}</span>`);
    }
    return `<span class="lab-multibase ${n >= 100 ? 'lab-multibase-plate' : ''}" aria-hidden="true">${strips.join('')}</span>`;
  }
  return row(n, { nido:'egg', cristalli:'crystal', pietre:'stone', componenti:'gear', collana:'bead' }[tool] || 'dot', offset);
}
function lineDomain(round, state) {
  const direction = round.operation === '−' ? -1 : 1, start = round.a;
  let steps;
  if (direction === 1) {
    // I salti seguono l'ordine dei ripiani: prima la parte che tocca la
    // decina, poi il resto. Così la tappa richiesta dalla storia si vede.
    if (round.via && state.visited.includes(round.via)) {
      steps = [round.via - start, round.target - round.via].filter(value => value > 0);
    } else {
      const rank = { a: 0, c: 1, b: 2 };
      steps = state.pieces.filter(p => p.color === 'blue')
        .sort((p, q) => rank[p.zone] - rank[q.zone]).map(p => p.value);
    }
  } else {
    steps = state.pieces.filter(p => p.zone === 'b').map(p => p.value);
  }
  const points = [start];
  let at = start;
  for (const value of steps) { at += direction * value; points.push(at); }
  const low = Math.min(...points), high = Math.max(...points);
  const from = Math.max(0, Math.floor(low / 10) * 10);
  let to = Math.ceil(high / 10) * 10;
  if (to <= from) to = from + 20;
  return { direction, start, steps, from, to, step: to - from <= 20 ? 5 : 10 };
}
function lineArt(round, state) {
  const { direction, start, steps, from, to, step } = lineDomain(round, state);
  const span = to - from, x = n => 18 + (n - from) / span * 324;
  const ticks = Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => from + i * step);
  // Passi singoli consecutivi: sono un solo tratto da leggere. Il numero di
  // archi non cambia ciò che è successo, l'etichetta resta vera.
  const runs = [];
  for (const value of steps) {
    const last = runs.at(-1);
    if (value === 1 && last?.unit) last.count++;
    else runs.push({ value, count: 1, unit: value === 1 });
  }
  // I salti piccoli hanno etichette larghe quanto l'arco: due file di
  // etichette, assegnate senza sovrapporsi, le tengono leggibili.
  const label = value => `${direction === 1 ? '+' : '−'}${value}`;
  const rows = [[], []];
  let at = start;
  const hops = runs.map(run => {
    const value = run.value * run.count, begin = at; at += direction * value;
    const left = x(Math.min(begin, at)), right = x(Math.max(begin, at)), cx = (left + right) / 2;
    const rise = Math.min(36, (right - left) * .55 + 12), apex = 82 - rise;
    const text = label(value), half = 4 + text.length * 6.2;
    const free = rows.findIndex(row => row.every(cell => Math.abs(cx - cell.cx) >= half + cell.half + 2));
    const row = free === -1 ? rows.reduce((best, cells, index) => {
      const gap = Math.max(...cells.map(cell => Math.abs(cx - cell.cx) - half - cell.half));
      return !best || gap > best.gap ? { index, gap } : best;
    }, null).index : free;
    rows[row].push({ cx, half });
    // Le tappe intermedie restano visibili come punti: quattro passi da uno
    // sono quattro appoggi, anche se l'etichetta dice «−4».
    const landings = Array.from({ length: run.count - 1 }, (_, i) =>
      `<circle cx="${x(begin + direction * run.value * (i + 1))}" cy="82" r="3.5" fill="#a9c5c6"/>`).join('');
    return `<path d="M${left} 82Q${cx} ${apex} ${right} 82" fill="none"
      stroke="${direction === 1 ? '#0284C7' : '#EF4444'}" stroke-width="5"${direction === 1 ? '' : ' stroke-dasharray="10 7"'}/>
      ${landings}<text x="${cx}" y="${apex - (row ? 28 : 6)}" text-anchor="middle" fill="${direction === 1 ? '#a9d8f5' : '#ffb3a7'}" font-size="20" font-weight="800">${text}</text>`;
  }).join('');
  return `<svg class="lab-line" viewBox="0 0 360 132" role="img"
    aria-label="Linea dei numeri da ${from} a ${to}. Partenza al passo ${start}.">
    <path d="M18 82H342" stroke="#a9c5c6" stroke-width="4"/>
    ${ticks.map(n => `<path d="M${x(n)} 75v14" stroke="#a9c5c6" stroke-width="3"/><text x="${x(n)}" y="116" text-anchor="middle" fill="#e9f2da" font-size="24" font-weight="800">${n}</text>`).join('')}
    ${hops}<circle cx="${x(start)}" cy="82" r="8" fill="#ffcd73" stroke="#173341" stroke-width="2"/></svg>`;
}
export function renderLab(round, input, options = {}) {
  const state = labState(input, round), tool = state.tool, total = labTotals(state);
  const colors = round.operation === '+' && !round.weigh ? ['orange','blue'] : ['orange'];
  const zones = round.weigh ? ['c'] : round.operation === '−' ? ['a','b'] : ['a','b','c'];
  const names = options.names || (round.weigh ? { c: 'Pesetti' } :
    round.complement ? { a: 'Posti liberi', b: 'Occupati' } :
    round.skillWorld === 'mercato' && round.operation === '−' ? { a: 'Resto', b: 'Prezzo' } :
    round.operation === '−' ? { a: 'Rimangono', b: 'Usati' } : { a: 'Arancioni', b: 'Blu', c: 'Insieme' });
  const outcome = total.c === round.target ? 'equal' : total.c < round.target ? 'low' : 'high';
  const artFor = (piece, offset = 0) => round.complement && piece.zone !== 'b'
    ? row(piece.value, 'bead-slot') : pieceArt(piece, tool, offset);
  const numberLine = tool === 'linea' && !options.workspace ? `<div class="lab-line-strip">${lineArt(round, state)}</div>` : '';
  return `<section class="lab lab-direct" data-tool="${tool}" aria-label="${esc(LAB_TOOLS[tool])}">
    ${options.workspace ?? `<div class="lab-workspace">
      ${options.readOnly ? '' : `<div class="lab-warehouse" data-drop-zone="warehouse">
        <button type="button" class="lab-stock-title" data-lab="return" aria-label="Magazzino: restituisci il pezzo selezionato">▣ <span>Magazzino</span></button>
        <div class="lab-stock-content">${round.weigh ? btn('<span class="lab-chest">▰</span>', 'chest', '', 'aria-label="Posa o riprendi il cofanetto"') : ''}
        ${colors.map(color => `<div class="lab-stock-row" style="--piece-color:${round.skillWorld==='officina'?'#8B5CF6':color==='blue'?'#0284C7':'#F97316'}">
          ${supplies(tool).map(n=>{
            const what = round.complement ? (n === 1 ? 'posto' : 'posti')
              : tool === 'monete' ? 'euro'
              : tool === 'bilancia' ? (n === 1 ? 'grammo' : 'grammi')
              : color === 'blue' ? (n === 1 ? 'elemento blu' : 'elementi blu')
              : round.skillWorld === 'officina' ? (n === 1 ? 'componente viola' : 'componenti viola')
              : (n === 1 ? 'elemento arancione' : 'elementi arancioni');
            return btn(`${artFor({value:n,color})}<small class="lab-stock-number">${colors.length===2?`<span aria-hidden="true">${color==='blue'?'◆':'●'}</span> `:''}${n}</small>`, 'add', `${color}:${n}`,
              `aria-label="Prendi ${n} ${what}" title="Prendi ${n} ${what}" data-drag-source="${color}:${n}"`);
          }).join('')}</div>`).join('')}</div>
      </div>`}
      ${numberLine}
      ${round.weigh && state.chest ? `<div class="lab-balance" role="img" aria-label="${outcome==='equal'?'Piatti in equilibrio':outcome==='low'?'Scende il cofanetto':'Scendono i pesetti'}">${balanceArt('Cofanetto',outcome,null,esc,'chest')}</div>` : ''}
      ${round.complement ? `<p class="lab-collar-label">Collana da ${round.a} posti · i posti vuoti sono cornici, non perline</p>` : ''}
      <div class="lab-table">${zones.map(zone=>{
        let offset=0;
        return `<section class="lab-zone" data-drop-zone="${zone}">
          ${options.readOnly ? `<h3>${names[zone]}</h3>` : btn(names[zone],'zone',zone,`aria-label="${names[zone]}. Sposta qui il pezzo selezionato." title="${names[zone]}: riquadro di lavoro; qui arriva il pezzo selezionato."`)}
          <div class="lab-items">${state.pieces.filter(p=>p.zone===zone).map((p,i)=>{
            const art=artFor(p,offset); offset+=p.value;
            const material = round.complement ? (p.value === 1 ? 'posto' : 'posti') : p.color === 'blue' ? 'blu' : round.skillWorld === 'officina' ? 'viola' : 'arancioni';
            const description = p.mixed ? `${quantityOf([p], 'orange')} arancioni e ${quantityOf([p], 'blue')} blu` : `${p.value} ${material}`;
            const color = round.skillWorld === 'officina' ? '#8B5CF6' : p.mixed || p.color !== 'blue' ? '#F97316' : '#0284C7';
            const size = tool === 'monete' ? `${p.value} euro` : tool === 'bilancia' ? `${p.value} grammi` : description;
            if (options.readOnly) return `<span class="lab-frozen-piece" style="--piece-color:${color}" role="img" aria-label="${size}">${art}</span>`;
            return btn(`${colors.length===2?`<span class="lab-origin" aria-hidden="true">${p.mixed?'●◆':p.color==='blue'?'◆':'●'}</span>`:''}${art}`,'select',p.id,`tabindex="0" aria-pressed="${state.grouping ? state.groupSelection.includes(p.id) : state.selected===p.id}" data-piece-id="${p.id}" aria-label="${size}, ${names[zone]}. ${state.grouping ? 'Seleziona per ricomporre.' : 'Tocca due volte per restituire.'}" style="--piece-color:${color}"`);
          }).join('')}</div></section>`;
      }).join('')}</div>
      ${options.readOnly ? '' : `<div class="lab-mini-tools">${btn('<span aria-hidden="true">↔</span>','split','',`aria-label="Scomponi il gruppo selezionato in pezzi più piccoli" title="Scomponi: separa il gruppo selezionato in pezzi più piccoli"`)}
        ${btn(`<span aria-hidden="true">→←</span>${state.grouping ? ' Riunisci la selezione' : ''}`,'group','',
          `aria-label="${tool==='monete'?'Cambia con moneta o banconota equivalente':tool==='bilancia'?'Cambia con un pesetto equivalente':'Riunisci i pezzi selezionati nello stesso riquadro'}" title="${tool==='monete'?'Cambia':'Ricomponi'}"`)}
        ${btn('<span aria-hidden="true">↶</span>', 'undo', '', `aria-label="Annulla" title="Annulla l’ultima operazione" ${state.undoStack.length ? '' : 'disabled'}`)}
        ${btn('<span aria-hidden="true">↷</span>', 'redo', '', `aria-label="Ripristina" title="Ripristina l’operazione annullata" ${state.redoStack.length ? '' : 'disabled'}`)}
        <span class="lab-tool-name">${esc(LAB_TOOLS[tool])}</span></div>
      ${state.grouping ? `<p class="lab-grouping" role="status">Scegli i pezzi da riunire. ${btn('Annulla selezione','release')}</p>` : ''}
      ${options.afterWorkspace || ''}`}
    </div>`}
    ${options.readOnly ? `<p class="lab-equation">${esc(state.equation)}</p>` : `<section class="lab-register">${options.fields || ''}<label class="sr-only" for="lab-equation">Scrivi il conto</label>
      <input id="lab-equation" class="lab-equation" type="text" inputmode="${options.text ? 'text' : 'none'}" maxlength="${options.text ? 512 : 70}" autocomplete="off" placeholder="Scrivi il conto" aria-label="Scrivi il conto" value="${esc(state.equation)}">
      <div class="lab-keypad" aria-label="Tastiera matematica">${[...(state.keyboard==='digits'?['1','2','3','4','5','6','7','8','9','0']:options.values??equationTiles(round)), ...(options.signs || ['+','−','=']),...(options.keys || [])].map(key=>btn(esc(key),'key',key)).join('')}
        ${btn('⌫','erase','','aria-label="Cancella l’ultimo simbolo"')}${btn('123','keyboard',state.keyboard==='digits'?'tiles':'digits','aria-label="Cambia tra cifre e tessere"')}
        ${btn('♫','listen-equation','','aria-label="Ascolta il conto"')}</div>
      ${btn('Controlliamo insieme','submit')}
    </section>`}
  </section>`;
}
export function bindLab(root, dispatch, saveEquation) {
  let drag, ghost, suppress=false;
  const clear=()=>{ghost?.remove();ghost=null;drag=null;};
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'){dispatch([['release']]);return;}
    if(!event.target.matches('[data-piece-id]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Delete','Backspace'].includes(event.key))return;
    event.preventDefault();
    if(['Delete','Backspace'].includes(event.key)){dispatch([['grab',event.target.dataset.pieceId],['return']]);return;}
    const pieces=[...root.querySelectorAll('[data-piece-id]')],dir=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1;
    pieces[(pieces.indexOf(event.target)+dir+pieces.length)%pieces.length]?.focus();
  });
  root.querySelector('.lab-equation')?.addEventListener('input',event=>saveEquation?.(event.target.value,event.target.selectionStart,event.target.selectionEnd));
  root.querySelector('.lab-equation')?.addEventListener('focus',()=>root.classList.add('lab-editing'));
  root.addEventListener('pointerdown',event=>{
    if(!event.target.closest('.lab-register'))root.classList.remove('lab-editing');
    const item=event.target.closest('[data-piece-id],[data-drag-source]');
    if(!item||event.button>0)return;
    drag={item,id:item.dataset.pieceId,source:item.dataset.dragSource,x:event.clientX,y:event.clientY,pointer:event.pointerId};
    item.setPointerCapture?.(event.pointerId);
  });
  root.addEventListener('pointermove',event=>{
    if(!drag||drag.pointer!==event.pointerId||Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<9&&!ghost)return;
    event.preventDefault();
    if(!ghost){ghost=drag.item.cloneNode(true);ghost.classList.add('lab-ghost');ghost.setAttribute('aria-hidden','true');document.body.append(ghost);}
    ghost.style.left=`${event.clientX}px`;ghost.style.top=`${event.clientY}px`;
  });
  root.addEventListener('pointerup',event=>{
    if(!drag)return;
    if(ghost){
      const zone=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-drop-zone]')?.dataset.dropZone,saved=drag;
      clear();suppress=true;
      // I colori del magazzino hanno destinazioni proprie, anche se trascinati.
      if(saved.source&&zone&&zone!=='warehouse')dispatch([['add',saved.source]]);
      else if(saved.id&&zone)dispatch([['grab',saved.id],[zone==='warehouse'?'return':'move',zone]]);
      setTimeout(()=>{suppress=false;},0);
    }else clear();
  });
  root.addEventListener('pointercancel',clear);
  root.addEventListener('click',event=>{
    const control=event.target.closest('[data-lab]');
    if (!control && !suppress) {
      const zone=event.target.closest('[data-drop-zone]')?.dataset.dropZone;
      if (zone && zone !== 'warehouse') dispatch([['zone',zone]]);
    }
    if(control&&!suppress){
      const eq=root.querySelector('.lab-equation'),cmd=control.dataset.lab;
      dispatch([...(eq&&['key','erase'].includes(cmd)?[['caret',`${eq.selectionStart}:${eq.selectionEnd}`]]:[]),[cmd,control.dataset.value]]);
    }
  });
  return clear;
}
