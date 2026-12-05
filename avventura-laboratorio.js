import { esc, moneyImage } from './path-play.js';
import { tenBlocks } from './path-figures.js';
import { balanceArt } from './avventura-arte.js';
import { LAB_TOOLS } from './avventura-curricolo.js';

const sum = pieces => pieces.reduce((n, p) => n + p.value, 0);
const clone = value => JSON.parse(JSON.stringify(value));
const supplies = (round, tool) => tool === 'monete' ? [1, 2, 5, 10, 20, 50, 100] : tool === 'bilancia' ? [1, 5, 10, 100] : [1, 2, 3, 4, 5, 10];
export function equationTiles(round) {
  // La massa ignota non entra mai nella tastiera: solo riferimenti pubblici.
  const candidates = round.weigh ? [1, 5, 10, 20, 50, 100, 200, 3]
    : [...new Set([round.a, round.b, round.target, Math.max(0, round.target - 1), round.target + 1, 10, 5, 1])];
  const offset = [...round.id].reduce((n, c) => n + c.codePointAt(0), 0) % candidates.length;
  return [...candidates.slice(offset), ...candidates.slice(0, offset)].map(String);
}
const btn = (label, cmd, value = '', extra = '') => `<button type="button" class="av-button" data-lab="${cmd}" data-value="${esc(value)}" ${extra}>${label}</button>`;
export function labState(input) {
  return input.lab ||= { tool: '', stage: 'setup', pieces: [], history: [], redo: [], equation: '', nextId: 0, color: 'orange', zone: 'a', selected: null };
}
const remember = state => {
  state.history.push(clone({ ...state, history: [], redo: [] }));
  if (state.history.length > 80) state.history.shift();
  state.redo = [];
};
export function labTotals(state) {
  return Object.fromEntries(['a', 'b', 'c'].map(zone => [zone, sum(state.pieces.filter(p => p.zone === zone))]));
}
function expression(raw) {
  const text = raw.replaceAll('−', '-').replaceAll(' ', '');
  const sides = text.split('=');
  if (sides.length < 2 || sides.length > 4) return null;
  const values = sides.map(side => {
    if (!/^\d+(?:[+-]\d+)*$/.test(side)) return NaN;
    return (side.match(/[+-]?\d+/g) || []).reduce((total, n) => total + Number(n), 0);
  });
  return values.every(Number.isFinite) ? { sides, values, true: values.every(n => n === values[0]) } : null;
}
export function validateLab(round, state) {
  if (!state.tool || !state.snapshot) return { correct: false, reason: 'setup', message: 'Prepara e conferma la scena della storia prima di consegnare.' };
  const total = labTotals(state);
  const first = state.snapshot;
  if (round.weigh) {
    if (!state.chest || total.c !== round.target) return { correct: false, reason: 'balance', message: 'Osserva i due piatti e confronta i pesetti. Il progetto resta modificabile.' };
  } else {
    if (first.a !== round.a || first.b !== (round.operation === '+' ? round.b : 0) || first.c !== 0 ||
      first.orange !== round.a || first.blue !== (round.operation === '+' ? round.b : 0)) {
      return { correct: false, reason: 'setup', message: 'Riascolta i dati: la scena iniziale che hai preparato non li rappresenta ancora. Torna a preparare il banco.' };
    }
    if (round.operation === '+' ? total.c !== round.target || total.a !== 0 || total.b !== 0
      : total.a !== round.target || total.b !== round.b || total.c !== 0) {
      return { correct: false, reason: 'result', message: 'Confronta ciò che hai riunito o separato con la richiesta della storia.' };
    }
    if (round.via && !state.visited?.includes(round.via)) return { correct: false, reason: 'waypoint', message: 'Il totale è coerente. La consegna chiede anche di passare per la decina: riprova il trasferimento tra i carichi.' };
  }
  const eq = expression(state.equation);
  if (!eq) return { correct: false, reason: 'equation', message: 'Scrivi un’uguaglianza completa con numeri, segni e uguale.' };
  if (!eq.true || eq.values[0] !== round.target) return { correct: false, reason: 'equation', message: 'Il conto e il materiale raccontano la stessa quantità? Puoi modificare entrambi.' };
  if (!eq.sides.includes(String(round.target))) return { correct: false, reason: 'equation', message: 'Il conto descrive i gruppi. Scrivi anche la quantità che hai trovato, da sola in un membro dell’uguaglianza.' };
  if (!round.weigh) {
    const normal = `${round.a}${round.operation === '−' ? '-' : '+'}${round.b}`;
    const reversed = `${round.b}+${round.a}`;
    if (!eq.sides.some(side => side === normal || round.operation === '+' && side === reversed)) {
      return { correct: false, reason: 'equation', message: 'Il conto è vero. Usa anche i due dati della storia per raccontare proprio questa azione.' };
    }
  } else {
    const weights = state.pieces.filter(p => p.zone === 'c').map(p => p.value).sort((a, b) => a - b);
    if (!eq.sides.some(side => !side.includes('-') && side.split('+').map(Number).sort((a, b) => a - b).join() === weights.join())) {
      return { correct: false, reason: 'equation', message: 'Scrivi la composizione dei pesetti che hai usato sul piatto.' };
    }
  }
  return { correct: true };
}
export function labMove(round, input, cmd, value) {
  const state = labState(input);
  if (cmd === 'submit') return validateLab(round, state);
  if (cmd === 'undo' || cmd === 'redo') {
    const source = state[cmd === 'undo' ? 'history' : 'redo'];
    const previous = source.pop();
    if (!previous) return {};
    const history = state.history, redo = state.redo;
    (cmd === 'undo' ? redo : history).push(clone({ ...state, history: [], redo: [] }));
    Object.assign(state, previous, { history, redo });
    return {};
  }
  if (cmd === 'select') { state.selected = Number(value); return {}; }
  if (cmd === 'color') { state.color = value; return {}; }
  if (cmd === 'zone') {
    if (state.selected != null) return labMove(round, input, 'move', value);
    state.zone = value; return {};
  }
  if (cmd === 'key') {
    if (!/^(?:\d{1,3}|[+−=])$/.test(value) || state.equation.length >= 70) return {};
    remember(state); state.equation += value; return {};
  }
  if (cmd === 'erase') { remember(state); state.equation = state.equation.slice(0, -1); return {}; }
  if (cmd === 'clear') { remember(state); state.equation = ''; return {}; }
  if (cmd === 'register') { state.register = !state.register; return {}; }
  if (cmd === 'keyboard') { state.keyboard = value; return {}; }
  if (cmd === 'tool') {
    if (!round.tools.includes(value)) return {};
    remember(state); state.tool = value; return {};
  }
  if (cmd === 'chest') { remember(state); state.chest = !state.chest; return {}; }
  if (cmd === 'start') {
    remember(state);
    state.snapshot = { ...labTotals(state),
      orange: sum(state.pieces.filter(p => p.color === 'orange')),
      blue: sum(state.pieces.filter(p => p.color === 'blue')) };
    state.stage = 'work'; state.visited = []; return {};
  }
  if (cmd === 'setup') { remember(state); state.stage = 'setup'; state.snapshot = null; return {}; }
  if (cmd === 'add') {
    // Magazzino identico per famiglia, indipendente dal bersaglio. Non blocca il superamento.
    const allowed = supplies(round, state.tool);
    if (!allowed.includes(Number(value))) return {};
    if (state.pieces.length >= 180) return { message: 'Il tavolo contiene molti oggetti. Puoi raggruppare o rimettere materiale in magazzino.' };
    if (state.stage !== 'setup' && !round.weigh) return { message: 'Per aggiungere materiale dal magazzino torna a preparare la scena. Durante il lavoro sposta i tuoi oggetti.' };
    remember(state);
    state.pieces.push({ id: ++state.nextId, value: Number(value), color: state.color, zone: round.weigh ? 'c' : state.zone });
    return {};
  }
  if (cmd === 'move' || cmd === 'return' || cmd === 'split' || cmd === 'group') {
    const piece = state.pieces.find(p => p.id === state.selected);
    if (!piece) return { message: 'Scegli prima un oggetto o un gruppo.' };
    remember(state);
    if (cmd === 'return') {
      if (state.stage !== 'setup' && !round.weigh) return { message: 'I pezzi del lavoro si conservano. Torna alla preparazione per cambiare il materiale iniziale.' };
      state.pieces = state.pieces.filter(p => p.id !== piece.id);
    }
    if (cmd === 'move' && ['a', 'b', 'c'].includes(value)) piece.zone = value;
    if (cmd === 'split' && piece.value > 1) {
      state.pieces = state.pieces.filter(p => p.id !== piece.id);
      const step = piece.value >= 100 ? 10 : 1;
      for (let i = 0; i < piece.value / step; i++) state.pieces.push({ ...piece, id: ++state.nextId, value: step });
    }
    if (cmd === 'group') {
      const same = state.pieces.filter(p => p.zone === piece.zone && p.color === piece.color && p.value <= 10);
      if (sum(same) >= 10) {
        let need = 10;
        for (const part of same) {
          if (!need) break;
          const used = Math.min(need, part.value);
          part.value -= used; need -= used;
        }
        state.pieces = state.pieces.filter(p => p.value > 0);
        state.pieces.push({ ...piece, id: ++state.nextId, value: 10 });
      }
    }
    state.selected = null;
    if (state.stage === 'work') (state.visited ||= []).push(labTotals(state).a);
    return {};
  }
  return {};
}
function pieceArt(piece, tool) {
  if (tool === 'monete') return `${moneyImage(piece.value)}<span>${piece.value} €</span>`;
  if (tool === 'bilancia') return `<span class="lab-weight">${piece.value}<small>g</small></span>`;
  if (tool === 'nido' && piece.value < 100) return `<span class="lab-eggs">${Array.from({ length: piece.value }, () => '<i></i>').join('')}</span>`;
  return tenBlocks(piece.value, { color: piece.color === 'blue' ? 'blue' : '' });
}
export function renderLab(round, input) {
  const state = labState(input);
  const total = labTotals(state);
  const names = round.weigh ? { a: 'Cofanetto', b: 'Appoggio', c: 'Pesetti' }
    : round.operation === '−' ? { a: 'Carico rimasto', b: 'Pezzi usati / prezzo', c: 'Appoggio libero' }
    : { a: 'Primo carico', b: 'Secondo carico', c: 'Carico riunito' };
  const outcome = total.c === round.target ? 'equal' : total.c < round.target ? 'low' : 'high';
  return `<section class="lab" aria-label="Laboratorio">
    <details class="lab-instruction"><summary>Come preparo la scena</summary><p>${esc(round.setup)}</p></details>
    <div class="lab-tools" aria-label="Scegli un artefatto">${round.tools.map(tool => btn(LAB_TOOLS[tool], 'tool', tool, `aria-pressed="${state.tool === tool}"`)).join('')}</div>
    ${!state.tool ? '<div class="lab-empty"><span aria-hidden="true">✦</span><p>Il banco è vuoto. Scegli tu lo strumento e prepara la storia.</p></div>' : `
    <details class="lab-warehouse" ${state.stage === 'setup' || round.weigh ? 'open' : ''}><summary>Magazzino · prendi il materiale</summary><div class="lab-supply" aria-label="Magazzino">
      ${round.weigh ? btn('Posa / riprendi il cofanetto', 'chest') : `<div class="lab-colors">${btn(`${round.skillWorld === 'officina' ? 'Viola' : 'Arancione'} · primo carico`, 'color', 'orange', `aria-pressed="${state.color === 'orange'}"`)}${round.operation === '+' ? btn('Blu · secondo carico', 'color', 'blue', `aria-pressed="${state.color === 'blue'}"`) : ''}</div>`}
      <div class="lab-parts">${supplies(round, state.tool).map(value =>
        btn(pieceArt({ value, color: state.color }, state.tool), 'add', value, `style="--piece-color:${state.color === 'blue' ? '#0284C7' : round.skillWorld === 'officina' ? '#8B5CF6' : '#F97316'}" aria-label="Prendi ${value}${state.tool === 'bilancia' ? ' grammi' : state.tool === 'monete' ? ' euro' : ' elementi'}" data-drag-source="${value}"`)).join('')}</div>
    </div></details>
    ${round.weigh && state.chest ? `<div class="lab-balance" role="img" aria-label="${outcome === 'equal' ? 'Piatti in equilibrio' : outcome === 'low' ? 'Scende il cofanetto' : 'Scendono i pesetti'}">${balanceArt('Cofanetto', outcome, null, esc, 'chest')}</div>` : ''}
    <div class="lab-table">${['a', 'b', 'c'].filter(zone => !round.weigh || zone === 'c').map(zone => `<section class="lab-zone ${state.zone === zone ? 'lab-zone-active' : ''}" data-drop-zone="${zone}">
      ${btn(names[zone], 'zone', zone, `aria-pressed="${state.zone === zone}"`)}
      <div class="lab-items">${state.pieces.filter(p => p.zone === zone).map((piece, index) => btn(pieceArt(piece, state.tool), 'select', piece.id,
        `tabindex="${state.selected === piece.id || state.selected == null && index === 0 ? 0 : -1}" aria-label="${piece.value}${state.tool === 'bilancia' ? ' grammi' : ' elementi'} ${round.skillWorld === 'officina' ? 'viola' : piece.color === 'blue' ? 'blu' : 'arancioni'}, ${names[zone]}" aria-pressed="${state.selected === piece.id}" data-piece-id="${piece.id}" style="--piece-color:${piece.color === 'blue' ? '#0284C7' : '#F97316'}"`)).join('')}</div>
    </section>`).join('')}</div>
    <div class="lab-actions">${btn('Apri il gruppo', 'split')}${state.tool !== 'monete' ? btn('Forma una decina', 'group') : ''}${btn('Rimetti in magazzino', 'return')}
      ${btn('Annulla', 'undo')}${btn('Rifai', 'redo')}
      ${state.stage === 'setup' ? btn('Ho preparato la scena: lavoro sui gruppi', 'start') : btn('Torna alla preparazione', 'setup')}
      ${btn(state.register ? 'Torna al banco' : 'Scrivi il conto', 'register')}</div>
    ${state.register ? `<section class="lab-register"><h2>Il cartellino del tuo lavoro</h2>
      <output class="lab-equation" aria-label="Equazione scritta">${esc(state.equation) || '□'}</output>
      <div class="lab-keypad">${[...(state.keyboard === 'digits' ? ['1','2','3','4','5','6','7','8','9','0'] : equationTiles(round)), '+','−','='].map(key => btn(key, 'key', key)).join('')}${btn('⌫', 'erase')}${btn('Svuota', 'clear')}${btn('Ascolta il conto', 'listen-equation')}</div>
      ${btn(state.keyboard === 'digits' ? 'Usa tessere con numeri' : 'Usa tutte le cifre', 'keyboard', state.keyboard === 'digits' ? 'tiles' : 'digits')}</section>` : ''}
    ${btn('Controlliamo insieme', 'submit')}
    `}</section>`;
}
// Puntatore unificato: mouse, dito e penna. Il tocco-tocco usa gli stessi comandi.
export function bindLab(root, dispatch) {
  let drag, ghost, suppress = false;
  const clear = () => { ghost?.remove(); ghost = null; drag = null; };
  root.addEventListener('keydown', event => {
    if (!event.target.matches('[data-piece-id]') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const pieces = [...root.querySelectorAll('[data-piece-id]')];
    const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
    pieces[(pieces.indexOf(event.target) + direction + pieces.length) % pieces.length]?.focus();
  });
  root.addEventListener('pointerdown', event => {
    const item = event.target.closest('[data-piece-id], [data-drag-source]');
    if (!item || event.button > 0) return;
    drag = { item, id: item.dataset.pieceId, source: item.dataset.dragSource, x: event.clientX, y: event.clientY, pointer: event.pointerId };
    item.setPointerCapture?.(event.pointerId);
  });
  root.addEventListener('pointermove', event => {
    if (!drag || drag.pointer !== event.pointerId || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 9 && !ghost) return;
    event.preventDefault();
    if (!ghost) {
      ghost = drag.item.cloneNode(true); ghost.classList.add('lab-ghost'); ghost.setAttribute('aria-hidden', 'true'); document.body.append(ghost);
    }
    ghost.style.left = `${event.clientX}px`; ghost.style.top = `${event.clientY}px`;
  });
  root.addEventListener('pointerup', event => {
    if (!drag) return;
    if (ghost) {
      const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop-zone]')?.dataset.dropZone;
      const saved = drag;
      clear(); suppress = true;
      if (zone) dispatch(saved.source ? [['zone', zone], ['add', saved.source]] : [['select', saved.id], ['move', zone]]);
      setTimeout(() => { suppress = false; }, 0);
    } else clear();
  });
  root.addEventListener('pointercancel', clear);
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-lab]');
    if (control && !suppress) dispatch([[control.dataset.lab, control.dataset.value]]);
  });
  return clear;
}
