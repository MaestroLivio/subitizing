// La lavagna libera del laboratorio (versione 2).
//
// Una superficie su cui disporre gli stessi artefatti del banco — uova,
// perline, cubetti, monete, pesetti — senza obiettivi e senza risposte giuste.
// I pezzi si trascinano, si duplicano, si ruotano, si ingrandiscono, si
// compongono e si scompongono; gli strumenti (abaco, linea, bilancia, cornice,
// griglia) non sono disegni ma oggetti da usare: le perline dell’abaco si
// spostano, i segnalini della linea si posano, i piatti della bilancia
// accolgono i pesetti e si abbassano.
//
// Diagnostica della versione 1, tutta corretta qui:
//   1. un pezzo trascinato verso il bordo destro si rimpiccioliva: il pulsante
//      era largo «quanto resta» del foglio e la regola globale
//      `img, svg {max-width:100%}` tagliava il disegno. Ora il pezzo è largo
//      quanto il suo contenuto (`width:max-content`) e il disegno non si taglia.
//   2. gli strumenti ignoravano il colore scelto: ora ogni strumento colora il
//      proprio tratto.
//   3. linea e abaco erano disegnati con inchiostro chiaro da fondo scuro,
//      quasi invisibili sul foglio crema: ora l’inchiostro è scuro.
//   4. gli strumenti erano figure: ora sono strumenti (perline, segnalini,
//      piatti).
//   5. non si potevano unire pezzi né cambiare una banconota.
//   6. il totale contava i pezzi ma non ne mostrava la struttura.
//   7. ogni freccia creava un passo di «Annulla»: ora i movimenti vicini si
//      fondono in un solo passo.
//
// Il modulo non conosce il router né lo stato del gioco: riceve un nodo e
// restituisce il markup, come renderLab/bindLab.

import { esc, moneyImage } from './path-play.js';

export const LAV_KEY = 'cdd-lavagna-v1';
export const LAV_VERSION = 2;
export const LAV_MIN_SIZE = 22;
export const LAV_MAX_SIZE = 420;

const INK = '#2f3a3f';
const SOFT = '#7d8c86';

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
  { id: 'gruppo', group: 'quantita', label: 'Gruppo', value: 0, unit: 'quantita', size: 40, ratio: 2, hidden: true },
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
    <rect x="1.5" y="1.5" width="97" height="97" fill="url(#${id})" stroke="${INK}" stroke-width="3"/></svg>`;
}

function frameArt(color) {
  const cells = Array.from({ length: 10 }, (_, i) =>
    `<rect x="${(i % 5) * 22 + 1}" y="${Math.floor(i / 5) * 22 + 1}" width="20" height="20"
      fill="none" stroke="${SOFT}" stroke-width="1.6"/>`).join('');
  return `<svg viewBox="0 0 110 44" aria-hidden="true" class="lav-svg">
    <rect x="0.8" y="0.8" width="108.4" height="42.4" fill="none" stroke="${color}" stroke-width="2.4"/>
    ${cells}</svg>`;
}

function gridArt(color) {
  const cells = Array.from({ length: 100 }, (_, i) =>
    `<rect x="${(i % 10) * 10}" y="${Math.floor(i / 10) * 10}" width="10" height="10"
      fill="none" stroke="${SOFT}" stroke-width=".7"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="lav-svg">${cells}
    <rect x=".5" y=".5" width="99" height="99" fill="none" stroke="${color}" stroke-width="2.4"/></svg>`;
}

function lineArt(color, piece) {
  const a = piece?.markers?.[0], b = piece?.markers?.[1];
  const x = n => 22 + n * 19.8;
  const ticks = Array.from({ length: 21 }, (_, n) =>
    `<line x1="${x(n)}" y1="52" x2="${x(n)}" y2="68" stroke="${color}" stroke-width="${n % 5 ? 1.4 : 2.6}"/>
     ${n % 5 === 0 ? `<text x="${x(n)}" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${n}</text>` : ''}`).join('');
  const marker = (n, name) => `<g class="lav-marker">
    <path d="M${x(n)} 46l-7-12h14z" fill="${color}" stroke="${INK}" stroke-width="1.2"/>
    <text x="${x(n)}" y="30" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${name}</text></g>`;
  const jump = a != null && b != null && a !== b
    ? `<line x1="${x(a)}" y1="60" x2="${x(b)}" y2="60" stroke="${INK}" stroke-width="2.4" stroke-dasharray="4 4"/>
       <text x="${(x(a) + x(b)) / 2}" y="18" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${b > a ? '+' : '−'}${Math.abs(b - a)}</text>`
    : '';
  return `<svg viewBox="0 0 440 100" aria-hidden="true" class="lav-svg">
    <line x1="22" y1="60" x2="${x(20)}" y2="60" stroke="${color}" stroke-width="3"/>${ticks}${jump}
    ${a != null ? marker(a, 'A') : ''}${b != null ? marker(b, 'B') : ''}
    <rect class="lav-hit" data-line-hit="1" x="0" y="0" width="440" height="100" fill="transparent"/></svg>`;
}

function abacusArt(color, piece) {
  const beads = piece?.beads || { D: 0, U: 0 };
  const row = (y, tag, key) => {
    const active = beads[key] || 0;
    const circles = Array.from({ length: 10 }, (_, i) => {
      const cx = 34 + i * 15.5;
      return `<circle cx="${cx}" cy="${y}" r="5.5" fill="${i < active ? color : '#fbf6e4'}" stroke="${SOFT}" stroke-width="1.6"/>
        <rect class="lav-hit" data-bead="${key}:${i}" x="${cx - 8}" y="${y - 11}" width="16" height="22" fill="transparent"/>`;
    }).join('');
    return `<text x="6" y="${y + 5}" font-size="15" font-weight="800" fill="${INK}">${tag}</text>
      <line x1="24" y1="${y}" x2="176" y2="${y}" stroke="${SOFT}" stroke-width="2.5"/>${circles}`;
  };
  return `<svg viewBox="0 0 182 130" aria-hidden="true" class="lav-svg">
    <rect x="2" y="6" width="178" height="118" rx="10" fill="none" stroke="${color}" stroke-width="2.4"/>
    ${row(34, 'D', 'D')}${row(86, 'U', 'U')}</svg>`;
}

function balanceArt(color, piece) {
  const tilt = piece?.tilt || 0;
  const pan = (x, label) => `<g>
    <path d="M${x} 26v10" stroke="${color}" stroke-width="2"/>
    <path d="M${x - 16} 36h32l-8 16h-16z" fill="#fbf6e4" stroke="${INK}" stroke-width="2.2"/>
    <text x="${x}" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">${label}</text>
    <rect class="lav-hit" data-pan="${x < 80 ? 'sx' : 'dx'}" x="${x - 18}" y="30" width="36" height="34" fill="transparent"/></g>`;
  return `<svg viewBox="0 0 160 92" aria-hidden="true" class="lav-svg">
    <g transform="rotate(${tilt} 80 26)">
      <path d="M18 26h124" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>
      ${pan(18, 'S')}${pan(142, 'D')}
    </g>
    <path d="M80 26v46M44 84h72M80 72l-30 20h60z" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

function weightArt(value, color) {
  const text = value >= 100 ? '100' : String(value);
  return `<svg viewBox="0 0 100 90" aria-hidden="true" class="lav-svg">
    <path d="M18 78 36 18h28l18 60z" fill="${color}" opacity=".5" stroke="${INK}" stroke-width="2.5"/>
    <path d="M40 16h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <text x="50" y="62" text-anchor="middle" font-size="${text.length > 2 ? 19 : 24}" font-weight="800" fill="${INK}">${text}</text>
    <text x="50" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}">g</text></svg>`;
}

function groupArt(piece, color) {
  const children = piece?.children || [];
  const rows = [];
  for (let i = 0; i < children.length; i += 5) rows.push(children.slice(i, i + 5));
  return `<span class="lav-group" style="--u:calc(var(--size) * .34)">${rows.map(row =>
    `<span class="lav-group-row">${row.map(child =>
      `<i class="lab-unit lab-${UNIT_SHAPES[child.kind] || 'dot'}" style="--u:calc(var(--size) * .34);--piece-color:${colorOf(child.color)}"></i>`).join('')}</span>`).join('')}</span>`;
}

export function artifactArt(id, colorId = 'orange', piece = null) {
  const color = colorOf(colorId);
  const spec = ART.get(id);
  if (!spec) return '';
  if (id === 'gruppo') return groupArt(piece, color);
  if (UNIT_SHAPES[id]) return unitArt(UNIT_SHAPES[id], color);
  if (id === 'cinquina') {
    return `<span class="lav-five">${Array.from({ length: 5 }, () =>
      `<i class="lab-unit lab-dot" style="--u:calc(var(--size) * .3);--piece-color:${color}"></i>`).join('')}</span>`;
  }
  if (id === 'decina') return `<i class="lab-ten-rod" style="--u:calc(var(--size) * .32);--piece-color:${color}"></i>`;
  if (id === 'centinaio') return hundredArt(color);
  if (id.startsWith('moneta') || id.startsWith('banconota')) return moneyImage(spec.value);
  if (id.startsWith('pesetto')) return weightArt(spec.value, color);
  if (id === 'frame') return frameArt(color);
  if (id === 'linea') return lineArt(color, piece);
  if (id === 'griglia') return gridArt(color);
  if (id === 'abaco') return abacusArt(color, piece);
  if (id === 'bilancia') return balanceArt(color, piece);
  return '';
}

// --- valori, cambi e raggruppamenti ----------------------------------------
// Funzioni pure: le usano la lavagna, il collaudo e il tutorial della tappa.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const unitLabel = unit => ({ quantita: '', euro: ' €', grammi: ' g', strumento: '' }[unit] || '');

export const moneyValue = kind => {
  const match = /^(?:moneta|banconota)-(\d+)$/.exec(String(kind || ''));
  return match ? Number(match[1]) : 0;
};
export const moneyKind = value => value >= 5 ? `banconota-${value}` : `moneta-${value}`;
export const isMoney = kind => moneyValue(kind) > 0;
export const isUnit = kind => Boolean(UNIT_SHAPES[kind]);

export function pieceValue(piece) {
  if (!piece) return 0;
  if (piece.kind === 'gruppo') return (piece.children || []).reduce((sum, child) => sum + (ART.get(child.kind)?.value || 0), 0);
  return ART.get(piece.kind)?.value || 0;
}

export function pieceUnit(piece) {
  if (!piece) return '';
  if (piece.kind === 'gruppo') return (piece.children || []).length ? ART.get(piece.children[0].kind)?.unit || '' : '';
  return ART.get(piece.kind)?.unit || '';
}

// Il cambio di una banconota: composizioni equivalenti, dalla più corta.
const CHANGE = {
  2: [[1, 1]],
  5: [[2, 2, 1], [1, 1, 1, 1, 1]],
  10: [[5, 5], [5, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
  20: [[10, 10], [10, 5, 5], [5, 5, 5, 5]],
  50: [[20, 20, 10], [20, 20, 5, 5], [10, 10, 10, 10, 10]],
  100: [[50, 50], [50, 20, 20, 10], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10]],
};

export function labelParts(parts) {
  const counts = new Map();
  for (const part of parts) counts.set(part, (counts.get(part) || 0) + 1);
  const pieces = [...counts.entries()].sort((a, b) => b[0] - a[0]).map(([value, n]) => {
    const noun = value >= 5 ? (n === 1 ? 'banconota' : 'banconote') : (n === 1 ? 'moneta' : 'monete');
    return `${n} ${noun} da ${value} €`;
  });
  return pieces.length <= 1 ? pieces[0] || '' : `${pieces.slice(0, -1).join(', ')} e ${pieces.at(-1)}`;
}

export function changeOptions(value) {
  return (CHANGE[value] || []).map(parts => ({ value, parts, label: labelParts(parts) }));
}

// Se la selezione è di soli euro e la somma è un taglio, si può raggruppare.
export function groupMoneyOption(pieces) {
  if (!pieces.length || pieces.length < 2) return null;
  if (!pieces.every(piece => pieceUnit(piece) === 'euro')) return null;
  const total = pieces.reduce((sum, piece) => sum + pieceValue(piece), 0);
  if (![2, 5, 10, 20, 50, 100].includes(total)) return null;
  if (pieces.some(piece => pieceValue(piece) >= total)) return null;
  return { value: total, label: total >= 5 ? `una banconota da ${total} €` : `monete per ${total} €` };
}

// Se la selezione è di pezzi dello stesso tipo di unità, si può comporre.
export function composeOption(pieces) {
  if (pieces.length < 2) return null;
  const unit = pieceUnit(pieces[0]);
  if (!unit || unit === 'strumento') return null;
  if (unit === 'euro') return null;
  if (!pieces.every(piece => pieceUnit(piece) === unit && !piece.children?.length)) return null;
  return { unit, value: pieces.reduce((sum, piece) => sum + pieceValue(piece), 0) };
}

export function decomposeParts(piece) {
  if (!piece) return null;
  if (piece.kind === 'gruppo') return (piece.children || []).map(child => ({ kind: child.kind, color: child.color }));
  const value = pieceValue(piece);
  const unit = pieceUnit(piece);
  if (unit === 'euro') {
    const options = changeOptions(value);
    return options.length ? options[0].parts.map(part => ({ kind: moneyKind(part), color: piece.color })) : null;
  }
  if (unit === 'grammi') {
    if (value === 100) return Array.from({ length: 10 }, () => ({ kind: 'pesetto-10', color: piece.color }));
    if (value === 10) return Array.from({ length: 10 }, () => ({ kind: 'pesetto-1', color: piece.color }));
    return null;
  }
  if (unit === 'quantita') {
    if (piece.kind === 'centinaio') return Array.from({ length: 10 }, () => ({ kind: 'decina', color: piece.color }));
    if (piece.kind === 'decina') return Array.from({ length: 10 }, () => ({ kind: 'cubetto', color: piece.color }));
    if (piece.kind === 'cinquina') return Array.from({ length: 5 }, () => ({ kind: 'cubetto', color: piece.color }));
    return null;
  }
  return null;
}

export function balanceTotals(pieces, balanceId) {
  const sides = { sx: 0, dx: 0 };
  const units = new Set();
  let count = 0;
  for (const piece of pieces) {
    if (piece.host !== balanceId || !piece.pan) continue;
    count += 1;
    units.add(pieceUnit(piece));
    sides[piece.pan] += pieceValue(piece);
  }
  const unit = units.size === 1 ? [...units][0] : units.size ? 'mista' : '';
  return { ...sides, unit: unit === 'mista' ? 'mista' : unit, count, tilt: sides.sx === sides.dx ? 0 : sides.sx > sides.dx ? 7 : -7 };
}

export function structureOf(pieces) {
  let decine = 0, cinquine = 0, unita = 0;
  for (const piece of pieces) {
    if (pieceUnit(piece) !== 'quantita') continue;
    const value = pieceValue(piece);
    if (piece.kind === 'centinaio') decine += value / 10;
    else if (piece.kind === 'decina' || piece.kind === 'gruppo' && value >= 10) decine += Math.floor(value / 10), unita += value % 10;
    else if (piece.kind === 'cinquina') cinquine += 1;
    else if (value === 1) unita += 1;
    else if (value === 5) cinquine += 1;
    else unita += value;
  }
  const parts = [];
  if (decine) parts.push(`${decine} ${decine === 1 ? 'decina' : 'decine'}`);
  if (cinquine) parts.push(`${cinquine} ${cinquine === 1 ? 'cinquina' : 'cinquine'}`);
  if (unita) parts.push(`${unita} ${unita === 1 ? 'unità' : 'unità'}`);
  return parts.join(' e ');
}

function pieceStyle(piece) {
  return `left:${piece.x}%;top:${piece.y}%;--size:${piece.size}px;--ratio:${piece.ratio || 1};--rot:${piece.rot || 0}deg`;
}

function pieceLabel(piece, pieces) {
  const spec = ART.get(piece.kind);
  const value = pieceValue(piece);
  const base = `${spec.label}${value ? `, valore ${value}${unitLabel(spec.unit)}` : ''}`;
  if (piece.kind === 'abaco') {
    const beads = piece.beads || { D: 0, U: 0 };
    return `${base}: ${beads.D} decine e ${beads.U} unità, totale ${beads.D * 10 + beads.U}. Tocca una perlina per spostarla.`;
  }
  if (piece.kind === 'linea') {
    const [a, b] = piece.markers || [];
    return `${base}. ${a == null ? 'Tocca la linea per posare il segnalino A' : `Segnalino A a ${a}`}${b == null ? '' : `, B a ${b}`}.`;
  }
  if (piece.kind === 'bilancia') {
    const sides = balanceTotals(pieces, piece.id);
    return `${base}. Sinistro ${sides.sx}${unitLabel(sides.unit || 'grammi')}, destro ${sides.dx}${unitLabel(sides.unit || 'grammi')}.`;
  }
  return `${base}. Frecce per spostare, più e meno per la dimensione.`;
}

function pieceMarkup(piece, pieces) {
  const spec = ART.get(piece.kind);
  const pan = piece.pan ? ` data-pan-on="${piece.pan}"` : '';
  const count = piece.children?.length ? `<span class="lav-badge" aria-hidden="true">${piece.children.length}</span>` : '';
  return `<button type="button" class="lav-piece ${spec.unit === 'strumento' ? 'lav-tool' : ''}" data-id="${esc(piece.id)}"${pan} style="${pieceStyle(piece)}"
    aria-label="${esc(pieceLabel(piece, pieces))}">
    <span class="lav-art" style="--piece-color:${colorOf(piece.color)}">${artifactArt(piece.kind, piece.color, piece)}</span>${count}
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
      children: Array.isArray(piece.children) ? piece.children.filter(child => ART.has(child.kind)) : undefined,
      beads: piece.beads && { D: clamp(Number(piece.beads.D) || 0, 0, 10), U: clamp(Number(piece.beads.U) || 0, 0, 10) },
      markers: Array.isArray(piece.markers) ? piece.markers.map(n => clamp(Number(n) || 0, 0, 20)) : undefined,
      host: typeof piece.host === 'string' ? piece.host : undefined,
      pan: piece.pan === 'sx' || piece.pan === 'dx' ? piece.pan : undefined,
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
      <div class="lav-bar-group lav-bar-tools">
        <button type="button" class="av-button" data-act="compose" disabled>Componi</button>
        <button type="button" class="av-button" data-act="split" disabled>Scomponi</button>
        <button type="button" class="av-button" data-act="money" disabled>Cambia denaro</button>
        <button type="button" class="av-button" data-act="pan-sx" hidden>Piatto sinistro</button>
        <button type="button" class="av-button" data-act="pan-dx" hidden>Piatto destro</button>
      </div>
      <div class="lav-toggles">
        <label class="lav-toggle"><input type="checkbox" data-act="snap"> Allinea</label>
        <label class="lav-toggle"><input type="checkbox" data-act="total" checked> Mostra totale</label>
      </div>
    </div>
    <div class="lav-body">
      <div class="lav-stage">
        <div class="lav-board" data-lav-board role="group"
          aria-label="Lavagna interattiva: scegli un artefatto dalla cassetta e trascinalo qui">
          <p class="lav-empty" data-lav-empty>Scegli un artefatto dalla cassetta, poi trascinalo qui.<br>
            <small>Puoi anche toccarlo per aggiungerlo al centro.</small>
            <small class="lav-only-small">La cassetta degli artefatti è qui sotto.</small></p>
        </div>
        <div class="lav-menu" data-lav-menu hidden></div>
        <p class="lav-total" data-lav-total aria-live="polite"></p>
        <p class="lav-readout" data-lav-readout aria-live="polite"></p>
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

// --- motore della lavagna --------------------------------------------------

const newId = () => `p-${Date.now().toString(36)}-${++uid}`;

export function bindLavagna(root, api = {}) {
  const board = root.querySelector('[data-lav-board]');
  const shelf = root.querySelector('[data-shelf]');
  const totalLine = root.querySelector('[data-lav-total]');
  const readout = root.querySelector('[data-lav-readout]');
  const live = root.querySelector('[data-lav-live]');
  const empty = root.querySelector('[data-lav-empty]');
  const menu = root.querySelector('[data-lav-menu]');
  const menuButtons = [...root.querySelectorAll('[data-act="compose"],[data-act="split"],[data-act="money"]')];
  const editButtons = [...root.querySelectorAll('[data-act="dup"],[data-act="rotate"],[data-act="smaller"],[data-act="bigger"],[data-act="delete"]')];
  const panButtons = [...root.querySelectorAll('[data-act="pan-sx"],[data-act="pan-dx"]')];
  const state = {
    pieces: loadPieces(), group: 'quantita', color: 'orange', selection: [],
    showTotal: true, snap: false, history: [], drops: 0, lastSnap: { key: '', at: 0 },
  };
  let drag = null;
  let moved = false;
  let hint = '';

  const announce = message => { if (live) live.textContent = message; };
  const find = id => state.pieces.find(piece => piece.id === id);
  const pieceEl = id => board.querySelector(`.lav-piece[data-id="${CSS.escape(id)}"]`);
  const selected = () => state.selection.map(find).filter(Boolean);
  const only = () => state.selection.length === 1 ? selected()[0] || null : null;
  const unitText = unit => unit === 'euro' ? ' €' : unit === 'grammi' ? ' g' : '';

  function save() {
    try { localStorage.setItem(LAV_KEY, JSON.stringify({ version: LAV_VERSION, pieces: state.pieces })); }
    catch { api.tell?.('La lavagna non può essere salvata: lo spazio del browser è pieno.'); }
  }

  // Un passo di «Annulla» per gesto, non per fotogramma: le frecce tenute
  // premute restano un unico movimento.
  function snapshot(key = '') {
    const now = Date.now();
    if (key && state.lastSnap.key === key && now - state.lastSnap.at < 700) {
      state.lastSnap.at = now;
      return;
    }
    state.lastSnap = { key, at: now };
    state.history.push(JSON.stringify(state.pieces));
    if (state.history.length > 40) state.history.shift();
  }

  function totals() {
    const value = { elementi: 0, quantita: 0, euro: 0, grammi: 0 };
    for (const piece of state.pieces) {
      const spec = ART.get(piece.kind);
      if (spec.unit in value) value[spec.unit] += pieceValue(piece);
      if (spec.unit !== 'strumento') value.elementi += 1;
    }
    return value;
  }

  function paintTotal() {
    const value = totals();
    const parts = [];
    if (value.elementi) parts.push(`${value.elementi} ${value.elementi === 1 ? 'elemento' : 'elementi'}`);
    if (value.quantita) parts.push(`quantità ${value.quantita}`);
    if (value.euro) parts.push(`${value.euro} €`);
    if (value.grammi) parts.push(`${value.grammi} g`);
    const structure = structureOf(state.pieces);
    totalLine.hidden = !state.showTotal || !parts.length;
    totalLine.textContent = parts.length ? `Sulla lavagna: ${parts.join(' · ')}${structure ? ` — ${structure}` : ''}` : '';
  }

  function paintShelf() {
    shelf.innerHTML = LAV_ARTIFACTS.filter(item => item.group === state.group && !item.hidden).map(item => `
      <button type="button" class="lav-item" data-add="${item.id}"
        aria-label="Aggiungi ${esc(item.label)}${item.value ? `, valore ${item.value}${unitLabel(item.unit)}` : ''}">
        <span class="lav-item-art" style="--size:${Math.min(item.size, 54)}px;--ratio:${item.ratio}">${artifactArt(item.id, state.color)}</span>
        <span class="lav-item-label">${esc(item.label)}</span>
      </button>`).join('');
    for (const tab of root.querySelectorAll('.lav-tab')) tab.setAttribute('aria-pressed', String(tab.dataset.group === state.group));
  }

  function paintBoard() {
    for (const balance of state.pieces.filter(piece => piece.kind === 'bilancia')) {
      balance.tilt = balanceTotals(state.pieces, balance.id).tilt;
    }
    board.querySelectorAll('.lav-piece').forEach(element => element.remove());
    for (const piece of state.pieces) board.insertAdjacentHTML('beforeend', pieceMarkup(piece, state.pieces));
    empty.hidden = state.pieces.length > 0;
    for (const piece of state.pieces) fitInside(piece);
    paintTotal();
    paintSelection();
  }

  function paintSelection() {
    for (const element of board.querySelectorAll('.lav-piece')) {
      const on = state.selection.includes(element.dataset.id);
      element.classList.toggle('selected', on);
      element.setAttribute('aria-pressed', String(on));
    }
    const list = selected();
    const on = list.length > 0;
    for (const button of editButtons) button.disabled = !on;
    const compose = composeOption(list);
    const split = list.length === 1 ? decomposeParts(list[0]) : null;
    const money = (list.length === 1 && isMoney(list[0].kind)) || groupMoneyOption(list);
    const [composeBtn, splitBtn, moneyBtn] = menuButtons;
    composeBtn.disabled = !compose;
    splitBtn.disabled = !split;
    moneyBtn.disabled = !money;
    const balance = state.pieces.find(piece => piece.kind === 'bilancia');
    const assignable = list.filter(piece => pieceUnit(piece) && pieceUnit(piece) !== 'strumento');
    for (const button of panButtons) button.hidden = !(balance && assignable.length);
    paintReadout();
    paintPanel();
  }

  function paintReadout() {
    const lines = [];
    for (const balance of state.pieces.filter(piece => piece.kind === 'bilancia')) {
      const sides = balanceTotals(state.pieces, balance.id);
      const unit = unitText(sides.unit || 'grammi');
      if (!sides.count) lines.push('Bilancia vuota: trascina i pesetti su un piatto (S = sinistro, D = destro).');
      else if (sides.unit === 'mista') lines.push(`Bilancia: sui piatti ci sono unità diverse (${sides.sx} e ${sides.dx}). Per pesare usa solo i pesetti.`);
      else if (sides.sx === sides.dx) lines.push(`Bilancia: ${sides.sx}${unit} a sinistra e ${sides.dx}${unit} a destra. I piatti sono in equilibrio.`);
      else lines.push(`Bilancia: ${sides.sx}${unit} a sinistra, ${sides.dx}${unit} a destra. Scende il piatto ${sides.sx > sides.dx ? 'sinistro' : 'destro'}: ${Math.abs(sides.sx - sides.dx)}${unit} di più.`);
    }
    const tool = only();
    if (tool?.kind === 'abaco') {
      const beads = tool.beads || { D: 0, U: 0 };
      lines.push(`Abaco: ${beads.D} ${beads.D === 1 ? 'decina' : 'decine'} e ${beads.U} ${beads.U === 1 ? 'unità' : 'unità'}. Vale ${beads.D * 10 + beads.U}. Tocca una perlina per spostarla.`);
    }
    if (tool?.kind === 'linea') {
      const [a, b] = tool.markers || [];
      if (a == null) lines.push('Linea: tocca un numero per posare il segnalino A; con Shift + tocco posi il segnalino B.');
      else if (b == null) lines.push(`Linea: il segnalino A è su ${a}. Shift + tocco per il segnalino B.`);
      else lines.push(`Linea: da ${a} a ${b}, ${b >= a ? '+' : '−'}${Math.abs(b - a)}. Il segno dice se il salto va avanti o indietro.`);
    }
    if (tool?.kind === 'frame') lines.push('Cornice da dieci: dieci posti, due righe da cinque. Ogni posto è una cornice, non un conteggio.');
    if (hint) lines.push(hint);
    readout.textContent = lines.join(' ');
    readout.hidden = !lines.length;
  }

  function paintPanel() {
    const list = selected();
    const one = only();
    const options = [];
    if (one && isMoney(one.kind)) {
      options.push(`<p class="lav-menu-title">Cambia ${moneyValue(one.kind)} € in…</p>`);
      options.push(...changeOptions(moneyValue(one.kind)).map(option =>
        `<button type="button" class="av-button" data-change="${option.parts.join(',')}">${esc(option.label)}</button>`));
    }
    const group = groupMoneyOption(list);
    if (group) options.push(`<button type="button" class="av-button av-main" data-group-money="${group.value}">Raggruppa in ${esc(group.label)}</button>`);
    if (one?.kind === 'abaco') {
      const beads = one.beads || { D: 0, U: 0 };
      const command = (label, cmd, disabled = false) =>
        `<button type="button" class="av-button lav-icon-btn" data-beadcmd="${cmd}" ${disabled ? 'disabled' : ''}>${label}</button>`;
      options.push(`<p class="lav-menu-title">Perline dell’abaco</p>
        <span class="lav-menu-row">${command('−', 'U:-1', beads.U === 0)}${command('+', 'U:+1', beads.U === 10)}
        <span>unità</span>${command('−', 'D:-1', beads.D === 0)}${command('+', 'D:+1', beads.D === 10)}<span>decine</span>
        ${command('Azzera', 'reset')}</span>`);
    }
    if (one?.kind === 'linea') {
      options.push(`<p class="lav-menu-title">Segnalini della linea</p>
        <span class="lav-menu-row">
        ${[0, 5, 10, 15, 20].map(n => `<button type="button" class="av-button" data-linecmd="A:${n}">A=${n}</button>`).join('')}
        <button type="button" class="av-button" data-linecmd="clear">Azzera</button></span>`);
    }
    if (one?.kind === 'bilancia') {
      options.push(`<p class="lav-menu-title">Piatti della bilancia</p>
        <span class="lav-menu-row"><button type="button" class="av-button" data-balance="clear">Svuota i piatti</button></span>`);
    }
    const assignable = list.filter(piece => pieceUnit(piece) && pieceUnit(piece) !== 'strumento');
    if (assignable.length && state.pieces.some(piece => piece.kind === 'bilancia')) {
      const title = assignable.length === 1 ? ART.get(assignable[0].kind).label : `${assignable.length} pezzi`;
      options.push(`<p class="lav-menu-title">${esc(title)}</p>
        <span class="lav-menu-row"><button type="button" class="av-button" data-pan="sx">Piatto sinistro</button>
        <button type="button" class="av-button" data-pan="dx">Piatto destro</button>
        ${assignable.some(piece => piece.host) ? '<button type="button" class="av-button" data-pan="free">Togli dal piatto</button>' : ''}</span>`);
    }
    menu.innerHTML = options.join('');
    menu.hidden = !options.length;
  }

  function focusPiece(id) {
    pieceEl(id)?.focus({ preventScroll: true });
  }

  function fitInside(piece) {
    const element = pieceEl(piece.id);
    if (!element) return;
    const area = board.getBoundingClientRect();
    if (!area.width || !area.height) return;
    const box = element.getBoundingClientRect();
    const halfX = box.width / 2 / area.width * 100;
    const halfY = box.height / 2 / area.height * 100;
    const x = clamp(piece.x, Math.min(50, halfX + 1), Math.max(50, 99 - halfX));
    const y = clamp(piece.y, Math.min(50, halfY + 1), Math.max(50, 99 - halfY));
    if (x !== piece.x || y !== piece.y) {
      piece.x = x; piece.y = y;
      element.style.left = `${x}%`;
      element.style.top = `${y}%`;
    }
  }

  function select(id, additive = false) {
    if (!id) state.selection = [];
    else if (additive) state.selection = state.selection.includes(id) ? state.selection.filter(item => item !== id) : [...state.selection, id];
    else state.selection = [id];
    hint = '';
    paintSelection();
  }

  function applyStyle(piece) {
    const element = pieceEl(piece.id);
    if (element) element.setAttribute('style', pieceStyle(piece));
    return element;
  }

  // Il primo posto libero della griglia: un pezzo nuovo non cade sopra uno
  // vecchio, così si può sempre prendere. La griglia è fissa (deterministica).
  function freeSpot(spec) {
    const spots = [];
    for (let row = 0; row < 4; row++) for (let column = 0; column < 4; column++) {
      spots.push({ x: [18, 39, 60, 81][column], y: [18, 39, 60, 81][row] });
    }
    const want = spec.unit === 'strumento' ? 26 : 14;
    let best = spots[0], bestScore = -1;
    for (const spot of spots) {
      let score = Infinity;
      for (const piece of state.pieces) score = Math.min(score, Math.hypot(piece.x - spot.x, piece.y - spot.y));
      if (score >= want) return spot;
      if (score > bestScore) { bestScore = score; best = spot; }
    }
    return best;
  }

  function add(kind) {
    const spec = ART.get(kind);
    if (!spec) return;
    snapshot();
    const spot = freeSpot(spec);
    state.drops += 1;
    const piece = {
      id: newId(), kind,
      x: spot.x, y: spot.y,
      size: spec.size, rot: 0, ratio: spec.ratio, color: state.color,
      beads: kind === 'abaco' ? { D: 0, U: 0 } : undefined,
      markers: kind === 'linea' ? [0, null] : undefined,
    };
    state.pieces.push(piece);
    paintBoard();
    state.selection = [piece.id];
    paintSelection();
    save(); focusPiece(piece.id);
    const rect = board.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      board.scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    }
    announce(`${spec.label} ${spec.value ? `da ${spec.value}${unitLabel(spec.unit)} ` : ''}aggiunto.`);
  }

  function remove() {
    const list = selected();
    if (!list.length) return;
    snapshot();
    const gone = new Set(list.map(piece => piece.id));
    for (const piece of state.pieces) if (piece.host && gone.has(piece.host)) { piece.host = undefined; piece.pan = undefined; }
    state.pieces = state.pieces.filter(item => !gone.has(item.id));
    state.selection = [];
    paintBoard(); save();
    announce(list.length === 1 ? 'Pezzo eliminato.' : `${list.length} pezzi eliminati.`);
  }

  function duplicate() {
    const list = selected();
    if (!list.length) return;
    snapshot();
    const copies = list.map(piece => ({ ...piece, id: newId(),
      x: clamp(piece.x + 5, 2, 98), y: clamp(piece.y + 5, 3, 97) }));
    state.pieces.push(...copies);
    paintBoard();
    state.selection = copies.map(piece => piece.id);
    paintSelection(); save(); focusPiece(copies[0].id);
    announce(copies.length === 1 ? 'Pezzo duplicato.' : `${copies.length} pezzi duplicati.`);
  }

  function rotate() {
    const list = selected();
    if (!list.length) return;
    snapshot('rotate');
    for (const piece of list) piece.rot = (piece.rot + 15) % 360;
    for (const piece of list) applyStyle(piece);
    save();
    announce(`Ruotato di ${list[0].rot} gradi.`);
  }

  function scale(factor) {
    const list = selected();
    if (!list.length) return;
    snapshot('scale');
    for (const piece of list) piece.size = clamp(Math.round(piece.size * factor), LAV_MIN_SIZE, LAV_MAX_SIZE);
    for (const piece of list) { applyStyle(piece); fitInside(piece); }
    save();
    announce(`Dimensione ${list[0].size} pixel.`);
  }

  function undo() {
    const last = state.history.pop();
    if (!last) { announce('Non c’è nulla da annullare.'); return; }
    state.pieces = JSON.parse(last);
    state.selection = [];
    state.lastSnap = { key: '', at: 0 };
    paintBoard(); save();
    announce('Annullato.');
  }

  function clearBoard() {
    if (!state.pieces.length) return;
    snapshot();
    state.pieces = [];
    state.selection = [];
    paintBoard(); save();
    announce('Lavagna svuotata. Annulla per tornare indietro.');
  }

  function compose() {
    const list = selected();
    const option = composeOption(list);
    if (!option) { announce('Per comporre servono due o più pezzi dello stesso tipo.'); return; }
    snapshot('compose');
    const children = list.flatMap(piece => piece.children?.length ? piece.children : [{ kind: piece.kind, color: piece.color }]);
    const child = [...children].sort((a, b) => (ART.get(b.kind).value || 0) - (ART.get(a.kind).value || 0))[0];
    const piece = {
      id: newId(), kind: 'gruppo', children,
      x: list.reduce((sum, item) => sum + item.x, 0) / list.length,
      y: list.reduce((sum, item) => sum + item.y, 0) / list.length,
      size: Math.max(40, child ? ART.get(child.kind).size : 40), rot: 0, ratio: 2, color: child?.color || state.color,
    };
    const gone = new Set(list.map(item => item.id));
    state.pieces = state.pieces.filter(item => !gone.has(item.id)).concat(piece);
    state.selection = [piece.id];
    paintBoard(); save(); focusPiece(piece.id);
    announce(`Gruppo di ${option.value}${unitText(option.unit)}: ${children.length} pezzi in cornici da cinque.`);
  }

  function spread(parts, from, base = {}) {
    return parts.map((child, index) => ({
      id: newId(), kind: child.kind,
      x: clamp(from.x + ((index % 5) - 2) * 6.5, 5, 95),
      y: clamp(from.y + Math.floor(index / 5) * 8.5, 5, 95),
      size: (base.size && child.kind === 'gruppo' ? base.size : ART.get(child.kind).size),
      rot: 0, ratio: ART.get(child.kind).ratio, color: child.color || base.color || state.color,
      beads: child.kind === 'abaco' ? { D: 0, U: 0 } : undefined,
      markers: child.kind === 'linea' ? [0, null] : undefined,
    }));
  }

  function split() {
    const one = only();
    const parts = decomposeParts(one);
    if (!one || !parts) { announce('Questo pezzo non si può scomporre.'); return; }
    snapshot('split');
    const pieces = spread(parts, one, one);
    state.pieces = state.pieces.filter(piece => piece.id !== one.id).concat(pieces);
    state.selection = pieces.map(piece => piece.id);
    paintBoard(); save(); focusPiece(pieces[0].id);
    announce(`Scomposto in ${parts.length} pezzi.`);
  }

  function changeMoney(parts) {
    const one = only();
    if (!one || !isMoney(one.kind)) return;
    snapshot('money');
    const pieces = spread(parts.map(value => ({ kind: moneyKind(value), color: one.color })), one, one);
    state.pieces = state.pieces.filter(piece => piece.id !== one.id).concat(pieces);
    state.selection = pieces.map(piece => piece.id);
    paintBoard(); save(); focusPiece(pieces[0].id);
    announce(`Cambiato in ${labelParts(parts)}: il valore non cambia.`);
  }

  function groupMoney(value) {
    const list = selected();
    const option = groupMoneyOption(list);
    if (!option || option.value !== value) return;
    snapshot('money');
    const one = list[0];
    const piece = { id: newId(), kind: moneyKind(value), x: one.x, y: one.y,
      size: ART.get(moneyKind(value)).size, rot: 0, ratio: ART.get(moneyKind(value)).ratio, color: one.color };
    const gone = new Set(list.map(item => item.id));
    state.pieces = state.pieces.filter(item => !gone.has(item.id)).concat(piece);
    state.selection = [piece.id];
    paintBoard(); save(); focusPiece(piece.id);
    announce(`Raggruppato in ${option.label}: il valore non cambia.`);
  }

  function assignPan(pan) {
    const list = selected().filter(piece => pieceUnit(piece) && pieceUnit(piece) !== 'strumento');
    const balance = state.pieces.find(piece => piece.kind === 'bilancia');
    if (!balance || !list.length) return;
    snapshot('pan');
    for (const [index, piece] of list.entries()) {
      if (pan === 'free') { piece.host = undefined; piece.pan = undefined; continue; }
      piece.host = balance.id;
      piece.pan = pan;
      piece.x = clamp(balance.x + (pan === 'sx' ? -7 : 7), 6, 94);
      piece.y = clamp(balance.y + 8 + index * 3, 6, 94);
    }
    paintBoard(); save();
    const sides = balanceTotals(state.pieces, balance.id);
    announce(pan === 'free' ? 'Pezzo tolto dal piatto.' :
      `Piatto ${pan === 'sx' ? 'sinistro' : 'destro'}: ${sides[pan]}${unitText(sides.unit || 'grammi')}.`);
  }

  function setBeads(key, delta) {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    one.beads ||= { D: 0, U: 0 };
    one.beads[key] = clamp(one.beads[key] + delta, 0, 10);
    paintBoard(); save();
    announce(`Abaco: ${one.beads.D} decine e ${one.beads.U} unità.`);
    focusPiece(one.id);
  }

  function setMarker(value) {
    const one = only();
    if (one?.kind !== 'linea') return;
    snapshot('linea');
    const markers = one.markers || [null, null];
    if (value === 'clear') { one.markers = [null, null]; }
    else if (value === 'B') { markers[1] = null; one.markers = markers; }
    else {
      const n = clamp(Number(value) || 0, 0, 20);
      one.markers = markers[0] == null || markers[1] != null ? [n, null] : [markers[0], n];
    }
    paintBoard(); save();
    const [a, b] = one.markers;
    announce(a == null ? 'Segnalini azzerati.' : b == null ? `Segnalino A su ${a}.` : `Da ${a} a ${b}.`);
    focusPiece(one.id);
  }

  function clearPans() {
    const balance = only();
    if (balance?.kind !== 'bilancia') return;
    snapshot('pan');
    for (const piece of state.pieces) if (piece.host === balance.id) { piece.host = undefined; piece.pan = undefined; }
    paintBoard(); save();
    announce('Piatti svuotati.');
  }

  // --- cassetta, colori e comandi -------------------------------------------
  shelf.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (button) add(button.dataset.add);
  });

  root.addEventListener('click', event => {
    const change = event.target.closest('[data-change]');
    if (change) { changeMoney(change.dataset.change.split(',').map(Number)); return; }
    const group = event.target.closest('[data-group-money]');
    if (group) { groupMoney(Number(group.dataset.groupMoney)); return; }
    const bead = event.target.closest('[data-beadcmd]');
    if (bead) {
      const [key, delta] = bead.dataset.beadcmd.split(':');
      if (key === 'reset') { const one = only(); if (one) { snapshot('beads'); one.beads = { D: 0, U: 0 }; paintBoard(); save(); } }
      else setBeads(key, Number(delta));
      return;
    }
    const line = event.target.closest('[data-linecmd]');
    if (line) { setMarker(line.dataset.linecmd); return; }
    const pans = event.target.closest('[data-balance]');
    if (pans) { clearPans(); return; }
    const pan = event.target.closest('[data-pan]');
    if (pan) { assignPan(pan.dataset.pan); return; }
    const tab = event.target.closest('.lav-tab');
    if (tab) { state.group = tab.dataset.group; paintShelf(); announce(`Categoria ${tab.textContent}.`); return; }
    const swatch = event.target.closest('.lav-color');
    if (swatch) {
      state.color = swatch.dataset.color;
      for (const button of root.querySelectorAll('.lav-color')) button.setAttribute('aria-pressed', String(button === swatch));
      const list = selected();
      if (list.length) {
        snapshot('color');
        for (const piece of list) piece.color = state.color;
        paintBoard(); save();
      }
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
    else if (action === 'compose') compose();
    else if (action === 'split') split();
    else if (action === 'money') { menu.hidden = false; menu.scrollIntoView({ block: 'nearest' }); announce('Scegli il cambio nel riquadro sotto il foglio.'); }
    else if (action === 'pan-sx') assignPan('sx');
    else if (action === 'pan-dx') assignPan('dx');
  });
  root.querySelector('[data-act="total"]').addEventListener('change', event => {
    state.showTotal = event.target.checked; paintTotal();
  });
  root.querySelector('[data-act="snap"]').addEventListener('change', event => {
    state.snap = event.target.checked;
    board.classList.toggle('snap', state.snap);
    announce(state.snap ? 'Allineamento a cinque punti attivo.' : 'Allineamento libero.');
  });

  // --- perline, segnalini, piatti -------------------------------------------
  function beadAt(key, index) {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    one.beads ||= { D: 0, U: 0 };
    one.beads[key] = one.beads[key] === index + 1 ? index : index + 1;
    paintBoard(); save();
    announce(`Abaco: ${one.beads.D} decine e ${one.beads.U} unità. Vale ${one.beads.D * 10 + one.beads.U}.`);
    focusPiece(one.id);
  }

  function markerAt(clientX, svg, withShift) {
    const one = svg.closest('.lav-piece') && find(svg.closest('.lav-piece').dataset.id);
    if (one?.kind !== 'linea') return;
    const box = svg.getBoundingClientRect();
    const n = clamp(Math.round(((clientX - box.left) / box.width * 440 - 22) / 19.8), 0, 20);
    snapshot('linea');
    const markers = one.markers || [null, null];
    if (withShift) { one.markers = [markers[0] == null ? n : markers[0], n]; }
    else one.markers = [n, null];
    paintBoard(); save();
    const [a, b] = one.markers;
    announce(b == null ? `Segnalino A su ${a}.` : `Da ${a} a ${b}: ${b >= a ? '+' : '−'}${Math.abs(b - a)}.`);
    focusPiece(one.id);
  }

  // --- trascinamento --------------------------------------------------------
  board.addEventListener('pointerdown', event => {
    const bead = event.target.closest('[data-bead]');
    if (bead) { event.preventDefault(); beadAt(bead.dataset.bead.split(':')[0], Number(bead.dataset.bead.split(':')[1])); return; }
    const lineHit = event.target.closest('[data-line-hit]');
    if (lineHit) {
      event.preventDefault();
      const svg = lineHit.closest('svg');
      const piece = lineHit.closest('.lav-piece');
      if (piece) select(piece.dataset.id);
      markerAt(event.clientX, svg, event.shiftKey);
      return;
    }
    const panHit = event.target.closest('[data-pan]');
    if (panHit) {
      event.preventDefault();
      const assignable = selected().filter(piece => pieceUnit(piece) && pieceUnit(piece) !== 'strumento');
      if (assignable.length) assignPan(panHit.dataset.pan);
      else {
        const piece = panHit.closest('.lav-piece');
        if (piece) select(piece.dataset.id);
        announce('Scegli un pesetto e poi tocca un piatto, oppure trascinalo sopra.');
      }
      return;
    }
    const element = event.target.closest('.lav-piece');
    if (!element) return;
    event.preventDefault();
    select(element.dataset.id, event.shiftKey);
    element.focus({ preventScroll: true });
    const area = board.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const piece = find(element.dataset.id);
    drag = {
      element, piece, rect: area, snapshot: false,
      hx: box.width / 2 / area.width * 100, hy: box.height / 2 / area.height * 100,
      children: state.pieces.filter(item => item.host === piece.id).map(item => ({ piece: item, dx: item.x - piece.x, dy: item.y - piece.y })),
      dx: event.clientX - (area.left + piece.x / 100 * area.width),
      dy: event.clientY - (area.top + piece.y / 100 * area.height),
    };
    // Un evento sintetico (o un dito già sollevato) non ha una cattura valida:
    // la si prova e, se il browser la rifiuta, il trascinamento funziona lo stesso.
    try { element.setPointerCapture?.(event.pointerId); } catch {}
    element.classList.add('dragging');
    moved = false;
  });

  board.addEventListener('pointermove', event => {
    if (!drag) return;
    const { rect, piece, hx, hy } = drag;
    let x = (event.clientX - rect.left - drag.dx) / rect.width * 100;
    let y = (event.clientY - rect.top - drag.dy) / rect.height * 100;
    if (state.snap) { x = Math.round(x / 5) * 5; y = Math.round(y / 5) * 5; }
    x = clamp(x, Math.min(50, hx + 1), Math.max(50, 99 - hx));
    y = clamp(y, Math.min(50, hy + 1), Math.max(50, 99 - hy));
    if (!drag.snapshot && (Math.abs(x - piece.x) > .2 || Math.abs(y - piece.y) > .2)) {
      snapshot(); drag.snapshot = true; moved = true;
    }
    const beforeX = piece.x, beforeY = piece.y;
    piece.x = x; piece.y = y;
    drag.element.style.left = `${x}%`;
    drag.element.style.top = `${y}%`;
    if (drag.children.length) {
      for (const child of drag.children) {
        child.piece.x = clamp(x + child.dx, 4, 96);
        child.piece.y = clamp(y + child.dy, 4, 96);
        const el = pieceEl(child.piece.id);
        if (el) { el.style.left = `${child.piece.x}%`; el.style.top = `${child.piece.y}%`; }
      }
    }
    if (piece.host && (Math.abs(x - beforeX) > 1 || Math.abs(y - beforeY) > 1)) { piece.host = undefined; piece.pan = undefined; }
  });

  const endDrag = event => {
    if (!drag) return;
    drag.element.classList.remove('dragging');
    if (moved) {
      const { piece } = drag;
      if (!piece.host && pieceUnit(piece) && pieceUnit(piece) !== 'strumento') {
        const target = panAt(event.clientX, event.clientY, piece.id);
        if (target) {
          const balance = target.balance;
          piece.host = balance.id; piece.pan = target.pan;
          piece.x = clamp(balance.x + (target.pan === 'sx' ? -7 : 7), 6, 94);
          piece.y = clamp(balance.y + 8 + state.pieces.filter(item => item.host === balance.id && item.id !== piece.id).length * 3, 6, 94);
          save(); paintBoard();
          const sides = balanceTotals(state.pieces, balance.id);
          announce(`Pezzo sul piatto ${target.pan === 'sx' ? 'sinistro' : 'destro'}: ${sides[target.pan]}${unitText(sides.unit || 'grammi')}.`);
          drag = null; moved = false;
          return;
        }
      }
      save(); paintBoard(); announce('Pezzo spostato.');
    }
    drag = null; moved = false;
  };
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', endDrag);

  function panAt(clientX, clientY, ignoreId) {
    for (const balance of state.pieces.filter(piece => piece.kind === 'bilancia' && piece.id !== ignoreId)) {
      const element = pieceEl(balance.id);
      if (!element) continue;
      const box = element.getBoundingClientRect();
      const spots = { sx: [box.left + box.width * .11, box.top + box.height * .48], dx: [box.left + box.width * .89, box.top + box.height * .48] };
      const radius = Math.max(30, box.width * .3);
      for (const [pan, [cx, cy]] of Object.entries(spots)) {
        if (Math.hypot(clientX - cx, clientY - cy) <= radius) return { balance, pan };
      }
    }
    return null;
  }

  // Chi arriva con il tasto Tab seleziona il pezzo che riceve il fuoco: le
  // frecce funzionano subito, senza un clic.
  root.addEventListener('focusin', event => {
    const element = event.target.closest?.('.lav-piece');
    if (element && !state.selection.includes(element.dataset.id)) select(element.dataset.id);
  });

  // --- tastiera -------------------------------------------------------------
  root.addEventListener('keydown', event => {
    if (event.target.matches('input, textarea, select')) return;
    const piece = only();
    const command = event.ctrlKey || event.metaKey;
    if (command && event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); return; }
    if (command && event.key.toLowerCase() === 'd') { event.preventDefault(); duplicate(); return; }
    if (event.key === 'Escape') { event.preventDefault(); menu.hidden = true; select(null); return; }
    if (event.key.toLowerCase() === 'g' && !command) { event.preventDefault(); compose(); return; }
    if (event.key.toLowerCase() === 's' && !command) { event.preventDefault(); split(); return; }
    if (!piece) return;
    const step = event.shiftKey ? 5 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      event.preventDefault();
      snapshot('move');
      piece.x = clamp(piece.x + moves[event.key][0], 2, 98);
      piece.y = clamp(piece.y + moves[event.key][1], 3, 97);
      applyStyle(piece); save();
      return;
    }
    if (event.key === '+' || event.key === '=') { event.preventDefault(); scale(1.15); return; }
    if (event.key === '-') { event.preventDefault(); scale(1 / 1.15); return; }
    if (event.key === '[') { event.preventDefault(); snapshot('rotate'); piece.rot = (piece.rot - 15 + 360) % 360; applyStyle(piece); save(); return; }
    if (event.key === ']') { event.preventDefault(); snapshot('rotate'); piece.rot = (piece.rot + 15) % 360; applyStyle(piece); save(); return; }
    if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); remove(); return; }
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
