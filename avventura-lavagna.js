// La lavagna libera del laboratorio.
//
// Una superficie su cui l’insegnante e i bambini dispongono gli stessi
// artefatti del banco — uova, perline, cubetti, monete, pesetti — senza
// obiettivi, senza timer e senza risposte giuste. I pezzi si trascinano, si
// duplicano, si ruotano, si ingrandiscono e si cancellano. La lavagna ricorda
// l’ultimo lavoro e mostra il totale di ciò che c’è sopra.
//
// Il modulo non conosce il router né lo stato del gioco: riceve un nodo e
// restituisce il markup, come renderLab/bindLab.

import { esc, moneyImage } from './path-play.js';

export const LAV_KEY = 'cdd-lavagna-v1';
export const LAV_VERSION = 1;
export const LAV_MIN_SIZE = 22;
export const LAV_MAX_SIZE = 420;

export const LAV_COLORS = [
  { id: 'orange', label: 'Arancione', value: '#F97316' },
  { id: 'blue', label: 'Blu', value: '#0284C7' },
  { id: 'violet', label: 'Viola', value: '#8B5CF6' },
  { id: 'gold', label: 'Giallo', value: '#F2C14E' },
  { id: 'green', label: 'Verde', value: '#3FA66A' },
];
const colorOf = id => (LAV_COLORS.find(color => color.id === id) || LAV_COLORS[0]).value;

export const LAV_GROUPS = [
  { id: 'quantita', label: 'Quantità' },
  { id: 'denaro', label: 'Denaro' },
  { id: 'misura', label: 'Massa' },
  { id: 'strumenti', label: 'Strumenti' },
];

const UNIT_SHAPES = {
  uovo: 'egg', perlina: 'bead', cubetto: 'cube', gettone: 'dot',
  ingranaggio: 'gear', cristallo: 'crystal', pietra: 'stone',
};

export const LAV_ARTIFACTS = [
  { id: 'uovo', group: 'quantita', label: 'Uovo', value: 1, unit: 'quantita', size: 46, ratio: 1 },
  { id: 'perlina', group: 'quantita', label: 'Perlina', value: 1, unit: 'quantita', size: 40, ratio: 1 },
  { id: 'cubetto', group: 'quantita', label: 'Cubetto', value: 1, unit: 'quantita', size: 40, ratio: 1 },
  { id: 'gettone', group: 'quantita', label: 'Gettone', value: 1, unit: 'quantita', size: 40, ratio: 1 },
  { id: 'ingranaggio', group: 'quantita', label: 'Ingranaggio', value: 1, unit: 'quantita', size: 44, ratio: 1 },
  { id: 'cristallo', group: 'quantita', label: 'Cristallo', value: 1, unit: 'quantita', size: 44, ratio: 1 },
  { id: 'pietra', group: 'quantita', label: 'Pietra', value: 1, unit: 'quantita', size: 42, ratio: 1 },
  { id: 'cinquina', group: 'quantita', label: 'Cinquina', value: 5, unit: 'quantita', size: 44, ratio: 2 },
  { id: 'decina', group: 'quantita', label: 'Decina', value: 10, unit: 'quantita', size: 40, ratio: 2.9 },
  { id: 'centinaio', group: 'quantita', label: 'Centinaio', value: 100, unit: 'quantita', size: 82, ratio: 1 },
  { id: 'moneta-1', group: 'denaro', label: 'Moneta da 1 euro', value: 1, unit: 'euro', size: 56, ratio: 1 },
  { id: 'moneta-2', group: 'denaro', label: 'Moneta da 2 euro', value: 2, unit: 'euro', size: 58, ratio: 1 },
  { id: 'banconota-5', group: 'denaro', label: 'Banconota da 5 euro', value: 5, unit: 'euro', size: 44, ratio: 2.1 },
  { id: 'banconota-10', group: 'denaro', label: 'Banconota da 10 euro', value: 10, unit: 'euro', size: 44, ratio: 2.1 },
  { id: 'banconota-20', group: 'denaro', label: 'Banconota da 20 euro', value: 20, unit: 'euro', size: 44, ratio: 2.1 },
  { id: 'banconota-50', group: 'denaro', label: 'Banconota da 50 euro', value: 50, unit: 'euro', size: 44, ratio: 2.1 },
  { id: 'banconota-100', group: 'denaro', label: 'Banconota da 100 euro', value: 100, unit: 'euro', size: 44, ratio: 2.1 },
  { id: 'pesetto-1', group: 'misura', label: 'Pesetto da 1 grammo', value: 1, unit: 'grammi', size: 46, ratio: 1.1 },
  { id: 'pesetto-10', group: 'misura', label: 'Pesetto da 10 grammi', value: 10, unit: 'grammi', size: 56, ratio: 1.1 },
  { id: 'pesetto-100', group: 'misura', label: 'Pesetto da 100 grammi', value: 100, unit: 'grammi', size: 68, ratio: 1.1 },
  { id: 'frame', group: 'strumenti', label: 'Cornice da dieci', value: 0, unit: 'strumento', size: 190, ratio: 2.5 },
  { id: 'linea', group: 'strumenti', label: 'Linea dei numeri da 0 a 20', value: 0, unit: 'strumento', size: 300, ratio: 4.4 },
  { id: 'griglia', group: 'strumenti', label: 'Griglia del cento', value: 0, unit: 'strumento', size: 120, ratio: 1 },
  { id: 'abaco', group: 'strumenti', label: 'Abaco a due aste', value: 0, unit: 'strumento', size: 140, ratio: 1.35 },
  { id: 'bilancia', group: 'strumenti', label: 'Bilancia a due piatti', value: 0, unit: 'strumento', size: 150, ratio: 1.4 },
];
const ART = new Map(LAV_ARTIFACTS.map(item => [item.id, item]));

let uid = 0;

function unitArt(shape, color) {
  return `<i class="lab-unit lab-${shape}" style="--u:calc(var(--size) * .82);--piece-color:${color}"></i>`;
}

function hundredArt(color) {
  const id = `lav-grid-${++uid}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="lav-svg">
    <defs><pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="5" cy="5" r="3" fill="${color}"/></pattern></defs>
    <rect x="1.5" y="1.5" width="97" height="97" fill="url(#${id})" stroke="#4a4b41" stroke-width="3"/></svg>`;
}

function frameArt() {
  const cells = Array.from({ length: 10 }, (_, i) =>
    `<rect x="${(i % 5) * 22 + 1}" y="${Math.floor(i / 5) * 22 + 1}" width="20" height="20"
      fill="none" stroke="#99a59b" stroke-width="1.6"/>`).join('');
  return `<svg viewBox="0 0 110 44" aria-hidden="true" class="lav-svg">
    <rect x="0.8" y="0.8" width="108.4" height="42.4" fill="none" stroke="#53675f" stroke-width="1.6"/>
    ${cells}</svg>`;
}

function gridArt() {
  const cells = Array.from({ length: 100 }, (_, i) =>
    `<rect x="${(i % 10) * 10}" y="${Math.floor(i / 10) * 10}" width="10" height="10"
      fill="none" stroke="#6f8479" stroke-width=".7"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="lav-svg">${cells}
    <rect x=".5" y=".5" width="99" height="99" fill="none" stroke="#53675f" stroke-width="1.6"/></svg>`;
}

function lineArt() {
  const x = n => 22 + n * 19.8;
  const ticks = Array.from({ length: 21 }, (_, n) =>
    `<line x1="${x(n)}" y1="52" x2="${x(n)}" y2="68" stroke="#a9c5c6" stroke-width="${n % 5 ? 1.6 : 2.6}"/>
     ${n % 5 === 0 ? `<text x="${x(n)}" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#e9f2da">${n}</text>` : ''}`).join('');
  return `<svg viewBox="0 0 440 100" aria-hidden="true" class="lav-svg">
    <line x1="22" y1="60" x2="${x(20)}" y2="60" stroke="#a9c5c6" stroke-width="3"/>${ticks}</svg>`;
}

function abacusArt() {
  const row = (y, tag, count) => `<text x="6" y="${y + 5}" font-size="15" font-weight="700" fill="#e9f2da">${tag}</text>
    <line x1="24" y1="${y}" x2="176" y2="${y}" stroke="#a9c5c6" stroke-width="2.5"/>
    ${Array.from({ length: count }, (_, i) => `<circle cx="${34 + i * 15.5}" cy="${y}" r="5.5"
      fill="none" stroke="#99a59b" stroke-width="1.6"/>`).join('')}`;
  return `<svg viewBox="0 0 182 130" aria-hidden="true" class="lav-svg">
    <rect x="2" y="6" width="178" height="118" rx="10" fill="none" stroke="#53675f" stroke-width="1.6"/>
    ${row(34, 'D', 10)}${row(86, 'U', 10)}</svg>`;
}

function balanceArt() {
  return `<svg viewBox="0 0 160 120" aria-hidden="true" class="lav-svg">
    <path d="M80 18v70M40 96h80M80 96l-26 18h52z" fill="none" stroke="#a9c5c6" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 26h124" stroke="#a9c5c6" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 26v10m124-10v10" stroke="#a9c5c6" stroke-width="2"/>
    <path d="M2 36h32l-8 16H10zM126 36h32l-8 16h-16z" fill="none" stroke="#a9c5c6" stroke-width="2.6"/>
  </svg>`;
}

function weightArt(value) {
  const text = value >= 100 ? '100' : String(value);
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="lav-svg">
    <path d="M18 78 36 18h28l18 60z" fill="#9aa6ad" stroke="#4a4b41" stroke-width="2.5"/>
    <path d="M40 16h20" stroke="#4a4b41" stroke-width="5" stroke-linecap="round"/>
    <text x="50" y="62" text-anchor="middle" font-size="${text.length > 2 ? 19 : 24}" font-weight="800" fill="#1d2a33">${text}</text>
    <text x="50" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#1d2a33">g</text></svg>`;
}

export function artifactArt(id, colorId = 'orange') {
  const color = colorOf(colorId);
  const spec = ART.get(id);
  if (!spec) return '';
  if (UNIT_SHAPES[id]) return unitArt(UNIT_SHAPES[id], color);
  if (id === 'cinquina') {
    return `<span class="lav-five">${Array.from({ length: 5 }, () =>
      `<i class="lab-unit lab-dot" style="--u:calc(var(--size) * .3);--piece-color:${color}"></i>`).join('')}</span>`;
  }
  if (id === 'decina') return `<i class="lab-ten-rod" style="--u:calc(var(--size) * .32);--piece-color:${color}"></i>`;
  if (id === 'centinaio') return hundredArt(color);
  if (id.startsWith('moneta') || id.startsWith('banconota')) {
    return `${moneyImage(spec.value)}`;
  }
  if (id.startsWith('pesetto')) return weightArt(spec.value);
  if (id === 'frame') return frameArt();
  if (id === 'linea') return lineArt();
  if (id === 'griglia') return gridArt();
  if (id === 'abaco') return abacusArt();
  if (id === 'bilancia') return balanceArt();
  return '';
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const unitLabel = unit => ({ quantita: '', euro: ' €', grammi: ' g', strumento: '' }[unit] || '');

function pieceStyle(piece) {
  return `left:${piece.x}%;top:${piece.y}%;--size:${piece.size}px;--ratio:${piece.ratio || 1};--rot:${piece.rot || 0}deg`;
}

function pieceMarkup(piece) {
  const spec = ART.get(piece.kind);
  return `<button type="button" class="lav-piece" data-id="${esc(piece.id)}" style="${pieceStyle(piece)}"
    aria-label="${esc(spec.label)}${spec.value ? `, valore ${spec.value}${unitLabel(spec.unit)}` : ''}. Frecce per spostare, più e meno per la dimensione.">
    <span class="lav-art" style="--piece-color:${colorOf(piece.color)}">${artifactArt(piece.kind, piece.color)}</span>
  </button>`;
}

function loadPieces() {
  try {
    const raw = JSON.parse(localStorage.getItem(LAV_KEY) || 'null');
    if (!Array.isArray(raw?.pieces)) return [];
    return raw.pieces.filter(piece => piece && ART.has(piece.kind) &&
      Number.isFinite(piece.x) && Number.isFinite(piece.y)).map(piece => ({
      id: String(piece.id || `p-${++uid}`), kind: piece.kind,
      x: clamp(piece.x, 2, 98), y: clamp(piece.y, 3, 97),
      size: clamp(Number(piece.size) || ART.get(piece.kind).size, LAV_MIN_SIZE, LAV_MAX_SIZE),
      rot: Number(piece.rot) || 0,
      ratio: ART.get(piece.kind).ratio,
      color: LAV_COLORS.some(color => color.id === piece.color) ? piece.color : 'orange',
    }));
  } catch { return []; }
}

export function renderLavagna() {
  const tabs = LAV_GROUPS.map((group, index) =>
    `<button type="button" class="lav-tab" data-group="${group.id}"
      aria-pressed="${index === 0}">${esc(group.label)}</button>`).join('');
  const colors = LAV_COLORS.map((color, index) =>
    `<button type="button" class="lav-color" data-color="${color.id}" aria-label="Colore ${esc(color.label)}"
      aria-pressed="${index === 0}" style="--swatch:${color.value}"><span aria-hidden="true"></span></button>`).join('');
  return `<section class="lav" data-lav>
    <div class="lav-bar" role="toolbar" aria-label="Azioni della lavagna">
      <div class="lav-bar-group">
        <button type="button" class="av-button" data-act="clear">Nuova lavagna</button>
        <button type="button" class="av-button" data-act="undo">Annulla</button>
      </div>
      <div class="lav-bar-group lav-bar-edit">
        <button type="button" class="av-button" data-act="dup" disabled>Duplica</button>
        <button type="button" class="av-button" data-act="rotate" disabled>Ruota</button>
        <button type="button" class="av-button lav-icon-btn" data-act="smaller" disabled aria-label="Rimpicciolisci il pezzo">−</button>
        <button type="button" class="av-button lav-icon-btn" data-act="bigger" disabled aria-label="Ingrandisci il pezzo">+</button>
        <button type="button" class="av-button" data-act="delete" disabled>Elimina</button>
      </div>
      <label class="lav-toggle"><input type="checkbox" data-act="total" checked> Mostra totale</label>
    </div>
    <div class="lav-body">
      <div class="lav-stage">
        <div class="lav-board" data-lav-board role="group"
          aria-label="Lavagna interattiva: scegli un artefatto dalla cassetta e trascinalo qui">
          <p class="lav-empty" data-lav-empty>Scegli un artefatto dalla cassetta, poi trascinalo qui.<br>
            <small>Puoi anche toccarlo per aggiungerlo al centro.</small>
            <small class="lav-only-small">La cassetta degli artefatti è qui sotto.</small></p>
        </div>
        <p class="lav-total" data-lav-total aria-live="polite"></p>
        <p class="lav-live sr-only" data-lav-live aria-live="polite"></p>
      </div>
      <aside class="lav-palette" aria-label="Cassetta degli artefatti">
        <div class="lav-tabs" role="group" aria-label="Categorie di artefatti">${tabs}</div>
        <div class="lav-shelf" data-shelf></div>
        <div class="lav-colors" role="group" aria-label="Colore degli artefatti">${colors}</div>
      </aside>
    </div>
  </section>`;
}

export function bindLavagna(root, api = {}) {
  const board = root.querySelector('[data-lav-board]');
  const shelf = root.querySelector('[data-shelf]');
  const totalLine = root.querySelector('[data-lav-total]');
  const live = root.querySelector('[data-lav-live]');
  const empty = root.querySelector('[data-lav-empty]');
  const editButtons = [...root.querySelectorAll('[data-act="dup"],[data-act="rotate"],[data-act="smaller"],[data-act="bigger"],[data-act="delete"]')];
  const state = { pieces: loadPieces(), group: 'quantita', color: 'orange', selected: null, showTotal: true, history: [], drops: 0 };
  let drag = null;
  let moved = false;

  const announce = message => { if (live) live.textContent = message; };
  const find = id => state.pieces.find(piece => piece.id === id);

  function save() {
    try { localStorage.setItem(LAV_KEY, JSON.stringify({ version: LAV_VERSION, pieces: state.pieces })); }
    catch { api.tell?.('La lavagna non può essere salvata: lo spazio del browser è pieno.'); }
  }

  function snapshot() {
    state.history.push(JSON.stringify(state.pieces));
    if (state.history.length > 40) state.history.shift();
  }

  function totals() {
    const value = { pezzi: state.pieces.length, quantita: 0, euro: 0, grammi: 0 };
    for (const piece of state.pieces) {
      const spec = ART.get(piece.kind);
      if (spec.unit in value) value[spec.unit] += spec.value;
    }
    return value;
  }

  function paintTotal() {
    const value = totals();
    const parts = [];
    if (value.pezzi) parts.push(`${value.pezzi} ${value.pezzi === 1 ? 'pezzo' : 'pezzi'}`);
    if (value.quantita) parts.push(`quantità ${value.quantita}`);
    if (value.euro) parts.push(`${value.euro} €`);
    if (value.grammi) parts.push(`${value.grammi} g`);
    totalLine.hidden = !state.showTotal || !parts.length;
    totalLine.textContent = parts.length ? `Sulla lavagna: ${parts.join(' · ')}` : '';
  }

  function paintShelf() {
    shelf.innerHTML = LAV_ARTIFACTS.filter(item => item.group === state.group).map(item => `
      <button type="button" class="lav-item" data-add="${item.id}"
        aria-label="Aggiungi ${esc(item.label)}${item.value ? `, valore ${item.value}${unitLabel(item.unit)}` : ''}">
        <span class="lav-item-art" style="--size:${Math.min(item.size, 54)}px;--ratio:${item.ratio}">${artifactArt(item.id, state.color)}</span>
        <span class="lav-item-label">${esc(item.label)}</span>
      </button>`).join('');
    for (const tab of root.querySelectorAll('.lav-tab')) tab.setAttribute('aria-pressed', String(tab.dataset.group === state.group));
  }

  function paintBoard() {
    board.querySelectorAll('.lav-piece').forEach(element => element.remove());
    for (const piece of state.pieces) board.insertAdjacentHTML('beforeend', pieceMarkup(piece));
    empty.hidden = state.pieces.length > 0;
    paintTotal();
    paintSelection();
  }

  function paintSelection() {
    for (const element of board.querySelectorAll('.lav-piece')) {
      element.classList.toggle('selected', element.dataset.id === state.selected);
      element.setAttribute('aria-pressed', String(element.dataset.id === state.selected));
    }
    const has = Boolean(state.selected && find(state.selected));
    for (const button of editButtons) button.disabled = !has;
  }

  function focusPiece(id) {
    board.querySelector(`.lav-piece[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }

  function select(id) {
    state.selected = id;
    paintSelection();
  }

  function applyStyle(piece) {
    const element = [...board.querySelectorAll('.lav-piece')].find(node => node.dataset.id === piece.id);
    if (element) element.setAttribute('style', pieceStyle(piece));
    return element;
  }

  function add(kind) {
    const spec = ART.get(kind);
    if (!spec) return;
    snapshot();
    const column = state.drops % 4, row = Math.floor(state.drops / 4) % 3;
    state.drops += 1;
    const piece = {
      id: `p-${Date.now().toString(36)}-${++uid}`, kind,
      // Gli strumenti sono larghi: si posano al centro, dove entrano interi.
      x: spec.unit === 'strumento' ? 50 : 50 + (column - 1.5) * 7, y: 42 + row * 9,
      size: spec.size, rot: 0, ratio: spec.ratio, color: state.color,
    };
    state.pieces.push(piece);
    board.insertAdjacentHTML('beforeend', pieceMarkup(piece));
    empty.hidden = true;
    select(piece.id);
    save(); paintTotal(); focusPiece(piece.id);
    // Su un telefono la cassetta può stare sotto il foglio: si riporta in
    // vista il punto dove il pezzo è appena arrivato.
    const rect = board.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      board.scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    }
    announce(`${spec.label} ${spec.value ? `da ${spec.value}${unitLabel(spec.unit)} ` : ''}aggiunto.`);
  }

  function remove() {
    const piece = find(state.selected);
    if (!piece) return;
    snapshot();
    state.pieces = state.pieces.filter(item => item.id !== piece.id);
    state.selected = null;
    paintBoard(); save();
    announce('Pezzo eliminato.');
  }

  function duplicate() {
    const piece = find(state.selected);
    if (!piece) return;
    snapshot();
    const copy = { ...piece, id: `p-${Date.now().toString(36)}-${++uid}`,
      x: clamp(piece.x + 5, 2, 98), y: clamp(piece.y + 5, 3, 97) };
    state.pieces.push(copy);
    board.insertAdjacentHTML('beforeend', pieceMarkup(copy));
    select(copy.id); save(); paintTotal(); focusPiece(copy.id);
    announce('Pezzo duplicato.');
  }

  function rotate() {
    const piece = find(state.selected);
    if (!piece) return;
    snapshot();
    piece.rot = (piece.rot + 15) % 360;
    applyStyle(piece); save();
    announce(`Ruotato di ${piece.rot} gradi.`);
  }

  function scale(factor) {
    const piece = find(state.selected);
    if (!piece) return;
    snapshot();
    piece.size = clamp(Math.round(piece.size * factor), LAV_MIN_SIZE, LAV_MAX_SIZE);
    applyStyle(piece); save();
    announce(`Dimensione ${piece.size} pixel.`);
  }

  function undo() {
    const last = state.history.pop();
    if (!last) { announce('Non c’è nulla da annullare.'); return; }
    state.pieces = JSON.parse(last);
    state.selected = null;
    paintBoard(); save();
    announce('Annullato.');
  }

  function clearBoard() {
    if (!state.pieces.length) return;
    snapshot();
    state.pieces = [];
    state.selected = null;
    paintBoard(); save();
    announce('Lavagna svuotata. Annulla per tornare indietro.');
  }

  // --- cassetta e colori -----------------------------------------------------
  shelf.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (button) add(button.dataset.add);
  });
  root.addEventListener('click', event => {
    const piece = event.target.closest('.lav-piece');
    if (piece) { select(piece.dataset.id); return; }
    const tab = event.target.closest('.lav-tab');
    if (tab) { state.group = tab.dataset.group; paintShelf(); announce(`Categoria ${tab.textContent}.`); return; }
    const swatch = event.target.closest('.lav-color');
    if (swatch) {
      state.color = swatch.dataset.color;
      for (const button of root.querySelectorAll('.lav-color')) button.setAttribute('aria-pressed', String(button === swatch));
      const piece = find(state.selected);
      if (piece) { snapshot(); piece.color = state.color; save(); paintBoard(); }
      paintShelf();
      announce(`Colore ${swatch.getAttribute('aria-label').replace('Colore ', '')}.`);
      return;
    }
    const action = event.target.closest('[data-act]')?.dataset.act;
    if (!action) return;
    if (action === 'clear') clearBoard();
    else if (action === 'undo') undo();
    else if (action === 'dup') duplicate();
    else if (action === 'rotate') rotate();
    else if (action === 'bigger') scale(1.15);
    else if (action === 'smaller') scale(1 / 1.15);
    else if (action === 'delete') remove();
  });
  root.querySelector('[data-act="total"]').addEventListener('change', event => {
    state.showTotal = event.target.checked; paintTotal();
  });

  // --- trascinamento --------------------------------------------------------
  board.addEventListener('pointerdown', event => {
    const element = event.target.closest('.lav-piece');
    if (!element) return;
    event.preventDefault();
    select(element.dataset.id);
    element.focus({ preventScroll: true });
    const rect = board.getBoundingClientRect();
    const piece = find(element.dataset.id);
    drag = {
      element, piece, rect, snapshot: false,
      dx: event.clientX - (rect.left + piece.x / 100 * rect.width),
      dy: event.clientY - (rect.top + piece.y / 100 * rect.height),
    };
    element.setPointerCapture?.(event.pointerId);
    element.classList.add('dragging');
    moved = false;
  });
  board.addEventListener('pointermove', event => {
    if (!drag) return;
    const { rect, piece } = drag;
    const x = clamp((event.clientX - rect.left - drag.dx) / rect.width * 100, 2, 98);
    const y = clamp((event.clientY - rect.top - drag.dy) / rect.height * 100, 3, 97);
    if (!drag.snapshot && (Math.abs(x - piece.x) > .2 || Math.abs(y - piece.y) > .2)) {
      snapshot(); drag.snapshot = true; moved = true;
    }
    piece.x = x; piece.y = y;
    drag.element.style.left = `${x}%`;
    drag.element.style.top = `${y}%`;
  });
  const endDrag = () => {
    if (!drag) return;
    drag.element.classList.remove('dragging');
    if (moved) { save(); announce('Pezzo spostato.'); }
    drag = null;
  };
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', endDrag);

  // Chi arriva con il tasto Tab seleziona il pezzo che riceve il fuoco: le
  // frecce funzionano subito, senza un clic.
  root.addEventListener('focusin', event => {
    const element = event.target.closest?.('.lav-piece');
    if (element && element.dataset.id !== state.selected) select(element.dataset.id);
  });

  // --- tastiera -------------------------------------------------------------
  root.addEventListener('keydown', event => {
    if (event.target.matches('input, textarea, select')) return;
    const piece = find(state.selected);
    const command = event.ctrlKey || event.metaKey;
    if (command && event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); return; }
    if (command && event.key.toLowerCase() === 'd') { event.preventDefault(); duplicate(); return; }
    if (!piece) return;
    const step = event.shiftKey ? 5 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      event.preventDefault();
      snapshot();
      piece.x = clamp(piece.x + moves[event.key][0], 2, 98);
      piece.y = clamp(piece.y + moves[event.key][1], 3, 97);
      applyStyle(piece); save();
      return;
    }
    if (event.key === '+' || event.key === '=') { event.preventDefault(); scale(1.15); return; }
    if (event.key === '-') { event.preventDefault(); scale(1 / 1.15); return; }
    if (event.key === '[') { event.preventDefault(); snapshot(); piece.rot = (piece.rot - 15 + 360) % 360; applyStyle(piece); save(); return; }
    if (event.key === ']') { event.preventDefault(); snapshot(); piece.rot = (piece.rot + 15) % 360; applyStyle(piece); save(); return; }
    if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); remove(); return; }
    if (event.key === 'Escape') { event.preventDefault(); select(null); return; }
  });

  paintShelf();
  paintBoard();
  if (state.pieces.length) announce(`${state.pieces.length} pezzi ritrovati sulla lavagna.`);
  root.dataset.ready = 'true';
  return () => { drag = null; };
}

export function resetLavagna() {
  try { localStorage.removeItem(LAV_KEY); } catch {}
}
