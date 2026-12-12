// La lavagna libera del laboratorio (versione 5).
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
import { goo } from './avventura-gesti.js';
import { icon } from './avventura-arte.js';

export const LAV_KEY = 'cdd-lavagna-v1';
export const LAV_VERSION = 5;
export const LAV_MIN_SIZE = 22;
export const LAV_MAX_SIZE = 420;

// Trame del foglio: il disegno è in CSS, qui restano nome e icona. La trama
// non è decorazione: serve da riferimento per posare e allineare i pezzi.
export const LAV_PATTERNS = [
  { id: 'dots', label: 'Puntini', glyph: 'dots' },
  { id: 'squares', label: 'Quadretti', glyph: 'pattern' },
  { id: 'lines', label: 'Righe', glyph: 'lines' },
  { id: 'triangles', label: 'Triangoli', glyph: 'triangles' },
];
export const LAV_PAPER_BG = [
  { id: 'cream', label: 'Crema', value: '#fbf6e4' },
  { id: 'white', label: 'Bianco', value: '#ffffff' },
  { id: 'mint', label: 'Menta', value: '#eaf4e8' },
  { id: 'sky', label: 'Cielo', value: '#e9f2fb' },
  { id: 'sand', label: 'Sabbia', value: '#f6ecd6' },
];
const PAPER_INK = { graphite: '#9aa9a2' };
const DEFAULT_PAPER = { pattern: 'dots', ink: 'graphite', bg: 'cream', size: 22 };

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
const paperInk = id => PAPER_INK[id] || colorOf(id);
const paperBg = id => (LAV_PAPER_BG.find(item => item.id === id) || LAV_PAPER_BG[0]).value;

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
  // Nella cassetta restano solo due quantità: il cubetto e il gettone. Gli
  // altri pezzi esistono ancora (servono alle scomposizioni e ai gruppi), ma
  // non si aggiungono più direttamente.
  { id: 'uovo', group: 'quantita', label: 'Uovo', value: 1, unit: 'quantita', size: 46, ratio: 1, hidden: true },
  { id: 'perlina', group: 'quantita', label: 'Perlina', value: 1, unit: 'quantita', size: 40, ratio: 1, hidden: true },
  { id: 'cubetto', group: 'quantita', label: 'Cubetto', value: 1, unit: 'quantita', size: 40, ratio: 1 },
  { id: 'gettone', group: 'quantita', label: 'Gettone', value: 1, unit: 'quantita', size: 40, ratio: 1 },
  { id: 'ingranaggio', group: 'quantita', label: 'Ingranaggio', value: 1, unit: 'quantita', size: 44, ratio: 1, hidden: true },
  { id: 'cristallo', group: 'quantita', label: 'Cristallo', value: 1, unit: 'quantita', size: 44, ratio: 1, hidden: true },
  { id: 'pietra', group: 'quantita', label: 'Pietra', value: 1, unit: 'quantita', size: 42, ratio: 1, hidden: true },
  { id: 'cinquina', group: 'quantita', label: 'Cinquina', value: 5, unit: 'quantita', size: 44, ratio: 2, hidden: true },
  { id: 'decina', group: 'quantita', label: 'Barra da dieci', value: 10, unit: 'quantita', size: 44, ratio: 3.4 },
  { id: 'centinaio', group: 'quantita', label: 'Piastra del cento', value: 100, unit: 'quantita', size: 82, ratio: 1 },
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
  { id: 'testo', group: 'strumenti', label: 'Casella di testo', value: 0, unit: 'testo', size: 180, ratio: 2, hidden: true },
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
      <rect width="10" height="10" fill="${color}" stroke="${INK}" stroke-width="1"/></pattern></defs>
    <rect x="1.5" y="1.5" width="97" height="97" fill="url(#${id})" stroke="${INK}" stroke-width="3"/>
    <path d="M50 0v100M0 50h100" stroke="${INK}" stroke-width="2"/></svg>`;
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
  const line = lineOf(piece);
  const values = ticks(line.min, line.max, line.step);
  const span = line.max - line.min || 1;
  const x = value => 22 + (value - line.min) / span * 396;
  const every = labelEvery(line.min, line.max, line.step);
  const ticksMarkup = values.map(value => {
    const labelled = Math.abs((value - line.min) % every) < 1e-6 || value === line.max;
    return `<line x1="${x(value)}" y1="58" x2="${x(value)}" y2="66" stroke="${color}" stroke-width="${labelled ? 2.4 : 1.3}"/>
      ${labelled ? `<text x="${x(value)}" y="86" text-anchor="middle" font-size="${values.length > 14 ? 10 : 13}" font-weight="800" fill="${INK}">${value}</text>` : ''}`;
  }).join('');
  const jumps = line.jumps.map((jump, index) => {
    const from = x(jump.from), to = x(jump.to);
    const lift = 20 + (index % 3) * 13;
    const middle = (from + to) / 2;
    return `<path d="M${from} 54 Q${middle} ${54 - lift * 2} ${to} 54" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M${to} 54l${jump.to >= jump.from ? -6 : 6} -8M${to} 54l${jump.to >= jump.from ? -10 : 10} 1" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
      <text x="${middle}" y="${44 - lift * 2}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${jumpLabel(jump)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 440 100" role="img" aria-label="${esc(lineAltText(piece))}" class="lav-svg">
    <line x1="22" y1="62" x2="${x(line.max)}" y2="62" stroke="${color}" stroke-width="3"/>${ticksMarkup}${jumps}
    <rect class="lav-hit" data-line-hit="1" x="0" y="0" width="440" height="100" fill="transparent"/></svg>`;
}

function abacusArt(color, piece) {
  const rods = abacusRods(piece);
  const rowGap = 40;
  const height = 18 + rods.length * rowGap;
  const row = (rod, index) => {
    const y = 28 + index * rowGap;
    const fill = colorOf(rod.color);
    const circles = Array.from({ length: 10 }, (_, i) => {
      const cx = 34 + i * 14.5;
      return `<circle cx="${cx}" cy="${y}" r="5.4" fill="${i < rod.count ? fill : '#fbf6e4'}" stroke="${SOFT}" stroke-width="1.5"/>
        <rect class="lav-hit" data-bead="${index}:${i}" x="${cx - 7.6}" y="${y - 10.5}" width="15.2" height="21" fill="transparent"/>`;
    }).join('');
    return `<text x="4" y="${y + 5}" font-size="14" font-weight="800" fill="${INK}">${esc(rod.label)}</text>
      <line x1="24" y1="${y}" x2="176" y2="${y}" stroke="${SOFT}" stroke-width="2.4"/>${circles}`;
  };
  return `<svg viewBox="0 0 184 ${height}" aria-hidden="true" class="lav-svg">
    <rect x="2" y="3" width="180" height="${height - 6}" rx="10" fill="none" stroke="${color}" stroke-width="2.4"/>
    ${rods.map(row).join('')}</svg>`;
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
  const cells = children.every(child => ['cubetto', 'decina', 'centinaio'].includes(child.kind))
    ? children.flatMap(child => Array(ART.get(child.kind).value).fill(child.color)) : [];
  if ([5, 10, 100].includes(cells.length)) {
    const columns = Math.min(10, cells.length);
    return `<svg viewBox="0 0 ${columns * 10} ${cells.length / columns * 10}" class="lav-svg" aria-hidden="true">
      ${cells.map((id, i) => `<rect x="${i % columns * 10}" y="${Math.floor(i / columns) * 10}" width="10" height="10" fill="${colorOf(id)}" stroke="${INK}" stroke-width="1"/>`).join('')}
      ${columns === 10 ? `<path d="M50 0v${cells.length}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${cells.length === 100 ? `<path d="M0 50h100" stroke="${INK}" stroke-width="2"/>` : ''}</svg>`;
  }
  const rows = [];
  for (let i = 0; i < children.length; i += 5) rows.push(children.slice(i, i + 5));
  return `<span class="lav-group" style="--u:calc(var(--size) * .34)">${rows.map(row =>
    `<span class="lav-group-row">${row.map(child =>
      `<i class="lab-unit lab-${UNIT_SHAPES[child.kind] || 'dot'}" style="--u:calc(var(--size) * .34);--piece-color:${colorOf(child.color)}"></i>`).join('')}</span>`).join('')}</span>`;
}

// La casella di testo non è quantità: il simbolo nella cassetta è una «T» su
// un riquadro, il contenuto vero compare solo sul foglio.
function textArt(piece, color) {
  if (piece) return `<span class="lav-text" style="--font:${piece.font || 32}px">${esc(piece.text || '')}</span>`;
  return `<svg viewBox="0 0 60 40" aria-hidden="true" class="lav-svg" style="width:52px">
    <rect x="1.5" y="1.5" width="57" height="37" rx="5" fill="none" stroke="${color}" stroke-width="2.4"/>
    <path d="M18 12h24M30 12v18M23 30h14" fill="none" stroke="#2f3a3f" stroke-width="3" stroke-linecap="round"/></svg>`;
}

export function artifactArt(id, colorId = 'orange', piece = null) {
  const color = colorOf(colorId);
  const spec = ART.get(id);
  if (!spec) return '';
  if (id === 'testo') return textArt(piece, color);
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

// --- linea dei numeri configurabile (v3) -----------------------------------
// Funzioni pure: scala, etichette, salti, migrazione dalla v2 e ancora dei
// pezzi dentro gli strumenti. Il collaudo le chiama senza DOM.
export const LAV_LINE_PRESETS = [
  { min: 0, max: 20, step: 1, label: '0–20' },
  { min: 0, max: 50, step: 5, label: '0–50' },
  { min: 0, max: 100, step: 5, label: '0–100' },
  { min: 0, max: 200, step: 10, label: '0–200' },
];
const LINE_MIN = -100, LINE_MAX = 1000;

export function ticks(min, max, step) {
  const lo = Number.isFinite(Number(min)) ? Number(min) : 0;
  const hi = Number.isFinite(Number(max)) ? Number(max) : 20;
  const by = Number.isFinite(Number(step)) && Number(step) > 0 ? Number(step) : 1;
  if (hi < lo) return [];
  const out = [];
  const count = Math.floor((hi - lo) / by + 1e-9);
  for (let index = 0; index <= count; index++) out.push(+(lo + index * by).toFixed(6));
  if (out.at(-1) !== hi) out.push(hi);
  return out;
}

export function labelEvery(min, max, step) {
  const values = ticks(min, max, step);
  const by = Number(step) > 0 ? Number(step) : 1;
  if (values.length <= 11) return by;
  return by * Math.ceil(values.length / 10);
}

export function normalizeLine(line = {}) {
  const min = clamp(Math.round(Number(line.min) || 0), LINE_MIN, LINE_MAX - 1);
  const max = clamp(Math.round(Number(line.max) || 20), min + 1, LINE_MAX);
  const step = clamp(Math.abs(Math.round(Number(line.step) || 1)) || 1, 1, Math.max(1, max - min));
  const jumps = (Array.isArray(line.jumps) ? line.jumps : [])
    .map(jump => ({
      from: clamp(Number(jump?.from) || 0, min, max),
      to: clamp(Number(jump?.to) || 0, min, max),
    }))
    .filter(jump => jump.from !== jump.to);
  return { min, max, step, jumps };
}

export function migrateLine(line, markers) {
  if (line && Number.isFinite(Number(line.min)) && Number.isFinite(Number(line.max))) return normalizeLine(line);
  const base = { min: 0, max: 20, step: 1, jumps: [] };
  const [a, b] = Array.isArray(markers) ? markers : [];
  if (a != null && b != null && Number.isFinite(Number(a)) && Number.isFinite(Number(b)) && Number(a) !== Number(b)) base.jumps = [{ from: Number(a), to: Number(b) }];
  return base;
}

export const lineOf = piece => normalizeLine(piece?.line || migrateLine(null, piece?.markers));

export function jumpLabel(jump) {
  const from = Number(jump?.from) || 0, to = Number(jump?.to) || 0;
  const delta = to - from;
  return delta === 0 ? '0' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`;
}

export function lineAltText(piece) {
  const line = lineOf(piece);
  const jumps = line.jumps.map(jump =>
    `da ${jump.from} a ${jump.to}: ${jump.from < jump.to ? 'più' : 'meno'} ${Math.abs(jump.to - jump.from)}`);
  return `Linea dei numeri da ${line.min} a ${line.max}, passi di ${line.step}.` +
    (jumps.length ? ` Salti: ${jumps.join('; ')}.` : ' Nessun salto.');
}

// --- abaco a più aste ------------------------------------------------------
// Ogni asta ha un valore posizionale, un colore e fino a dieci perline. Le
// aste si leggono dall'alto (più alta) al basso (unità), come su un abaco vero.
export const LAV_ROD_PLACES = [
  { label: 'CM', weight: 100000, name: 'centinaia di migliaia', plural: 'centinaia di migliaia' },
  { label: 'DM', weight: 10000, name: 'decine di migliaia', plural: 'decine di migliaia' },
  { label: 'M', weight: 1000, name: 'migliaia', plural: 'migliaia' },
  { label: 'C', weight: 100, name: 'centinaia', plural: 'centinaia' },
  { label: 'D', weight: 10, name: 'decine', plural: 'decine' },
  { label: 'U', weight: 1, name: 'unità', plural: 'unità' },
];
const ROD_PLACE = weight => LAV_ROD_PLACES.find(place => place.weight === weight);
const rodColor = color => LAV_COLORS.some(item => item.id === color) ? color : 'blue';

function normalizeRod(rod = {}) {
  const weight = Number(rod.weight) > 0 ? Number(rod.weight) : 1;
  const place = ROD_PLACE(weight) || { label: 'U', weight, name: 'unità', plural: 'unità' };
  return {
    label: String(rod.label || place.label).slice(0, 3),
    weight,
    color: rodColor(rod.color),
    count: clamp(Number(rod.count) || 0, 0, 10),
    name: place.name,
    plural: place.plural,
  };
}

export function abacusRods(piece) {
  if (Array.isArray(piece?.rods) && piece.rods.length) return piece.rods.map(normalizeRod);
  const beads = piece?.beads || {};
  return [
    normalizeRod({ weight: 10, color: 'violet', count: beads.D }),
    normalizeRod({ weight: 1, color: 'blue', count: beads.U }),
  ];
}

export function abacusValue(piece) {
  return abacusRods(piece).reduce((sum, rod) => sum + rod.count * rod.weight, 0);
}

export function abacusReading(piece) {
  return abacusRods(piece).map(rod => `${rod.count} ${rod.count === 1 ? rod.name : rod.plural}`).join(' e ');
}

export function abacusAltText(piece) {
  return `Abaco: ${abacusReading(piece)}. Vale ${abacusValue(piece)}. Tocca una perlina per spostarla.`;
}

// Le aste nascono in ordine posizionale, dalla più alta (decine) alle unità.
export function defaultRods() {
  return [
    normalizeRod({ weight: 10, color: 'violet' }),
    normalizeRod({ weight: 1, color: 'blue' }),
  ];
}

export function sortRods(rods) {
  return [...rods].sort((a, b) => b.weight - a.weight);
}

// L'asta successiva è la prima posizione non ancora usata salendo di grado;
// se l'abaco è già al massimo si scende. Il numero di aste resta leggibile
// (al massimo sei) e ognuna tiene il proprio colore.
export function nextRod(rods) {
  const used = new Set(rods.map(rod => rod.weight));
  const ascending = [...LAV_ROD_PLACES].sort((a, b) => a.weight - b.weight);
  const top = Math.max(...rods.map(rod => rod.weight), 0);
  const up = ascending.find(place => place.weight > top && !used.has(place.weight));
  const down = [...ascending].reverse().find(place => place.weight < top && !used.has(place.weight));
  return normalizeRod({ weight: (up || down)?.weight || 1, color: up ? 'green' : 'gold' });
}

// --- ancoraggio negli strumenti --------------------------------------------
export const HOST_GRID = {
  frame: { cols: 5, rows: 2 },
  griglia: { cols: 10, rows: 10 },
  abaco: { cols: 2, rows: 1 },
  bilancia: { cols: 2, rows: 1 },
};
export const hostCapacity = kind => {
  const grid = HOST_GRID[kind];
  return grid ? grid.cols * grid.rows : 0;
};
export const hostAccepts = (piece, host) => {
  if (!piece || !host) return false;
  const unit = pieceUnit(piece);
  if (!unit || unit === 'strumento') return false;
  if (host.kind === 'bilancia') return unit === 'grammi';
  if (host.kind === 'abaco') return unit === 'quantita';
  if (host.kind === 'frame' || host.kind === 'griglia') return unit === 'quantita';
  return false;
};
export function slotFor(piece, host, pieces = []) {
  const capacity = hostCapacity(host?.kind);
  if (!capacity) return null;
  const taken = new Set(pieces
    .filter(item => item && item.id !== piece?.id && item.host === host.id && Number.isInteger(item.slot))
    .map(item => item.slot));
  for (let slot = 0; slot < capacity; slot++) if (!taken.has(slot)) return slot;
  return capacity - 1;
}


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
  if (!unit || unit === 'strumento' || unit === 'testo') return null;
  if (unit === 'euro') return null;
  const eligible = piece => !piece.children?.length || unit === 'quantita' &&
    [5, 10].includes(pieceValue(piece)) && piece.children.every(child => ['cubetto', 'decina'].includes(child.kind));
  if (!pieces.every(piece => pieceUnit(piece) === unit && eligible(piece))) return null;
  const value = pieces.reduce((sum, piece) => sum + pieceValue(piece), 0);
  return { unit, value };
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
  const base = `left:${piece.x}%;top:${piece.y}%;--rot:${piece.rot || 0}deg`;
  if (piece.kind === 'testo') return `${base};--font:${piece.font || 32}px`;
  return `${base};--size:${piece.fit || piece.size}px;--ratio:${piece.ratio || 1}`;
}

function pieceLabel(piece, pieces, showCounts = false) {
  const spec = ART.get(piece.kind);
  const value = pieceValue(piece);
  const label = piece.kind === 'gruppo' && value === 10 ? 'Barra da dieci'
    : piece.kind === 'gruppo' && value === 100 ? 'Piastra del cento' : spec.label;
  const base = `${label}${value && (showCounts || !piece.children?.length) ? `, valore ${value}${unitLabel(spec.unit)}` : ''}`;
  if (piece.kind === 'testo') return `Casella di testo: ${piece.text || 'vuota'}. Toccala per modificarla nel pannello dell’oggetto.`;
  if (piece.kind === 'abaco') return `${base}. ${showCounts ? abacusAltText(piece) : 'Tocca una perlina per spostarla.'}`;
  if (piece.kind === 'linea') return `${base}. ${lineAltText(piece)}`;
  if (piece.kind === 'bilancia') {
    const sides = balanceTotals(pieces, piece.id);
    if (!showCounts) return `${base}. ${sides.sx === sides.dx ? 'Piatti in equilibrio' : `Scende il piatto ${sides.sx > sides.dx ? 'sinistro' : 'destro'}`}.`;
    return `${base}. Sinistro ${sides.sx}${unitLabel(sides.unit || 'grammi')}, destro ${sides.dx}${unitLabel(sides.unit || 'grammi')}.`;
  }
  return `${base}. Frecce per spostare, più e meno per la dimensione.`;
}

function pieceMarkup(piece, pieces, showCounts = false) {
  const spec = ART.get(piece.kind);
  const pan = piece.pan ? ` data-pan-on="${piece.pan}"` : '';
  const host = piece.host ? ` data-host="${esc(piece.host)}" data-slot="${Number.isInteger(piece.slot) ? piece.slot : ''}"` : '';
  const count = showCounts && piece.children?.length ? `<span class="lav-badge" aria-hidden="true">${piece.children.length}</span>` : '';
  return `<button type="button" class="lav-piece ${spec.unit === 'strumento' ? 'lav-tool' : ''} ${piece.kind === 'testo' ? 'lav-text-piece' : ''} ${piece.host ? 'hosted' : ''}" data-id="${esc(piece.id)}"${pan}${host} style="${pieceStyle(piece)}"
    aria-label="${esc(pieceLabel(piece, pieces, showCounts))}">
    <span class="lav-art" style="--piece-color:${colorOf(piece.color)}">${artifactArt(piece.kind, piece.color, piece)}</span>${count}
  </button>`;
}

function normalizeInkItem(item) {
  if (!item || !['path', 'line', 'dot'].includes(item.type)) return null;
  const color = rodColor(item.color);
  const width = clamp(Number(item.width) || 3, 1, 20);
  if (item.type === 'path') {
    const points = (Array.isArray(item.points) ? item.points : [])
      .map(point => [clamp(Number(point?.[0]) || 0, 0, 100), clamp(Number(point?.[1]) || 0, 0, 100)]);
    return points.length >= 2 ? { type: 'path', color, width, points } : null;
  }
  if (item.type === 'line') {
    return { type: 'line', color, width,
      x1: clamp(Number(item.x1) || 0, 0, 100), y1: clamp(Number(item.y1) || 0, 0, 100),
      x2: clamp(Number(item.x2) || 0, 0, 100), y2: clamp(Number(item.y2) || 0, 0, 100) };
  }
  return { type: 'dot', color, width,
    x: clamp(Number(item.x) || 0, 0, 100), y: clamp(Number(item.y) || 0, 0, 100) };
}

export function normalizePaper(paper = {}, legacySquares = false) {
  const pattern = LAV_PATTERNS.some(item => item.id === paper.pattern) ? paper.pattern
    : legacySquares ? 'squares' : DEFAULT_PAPER.pattern;
  const ink = paper.ink === 'graphite' || LAV_COLORS.some(color => color.id === paper.ink) ? paper.ink : DEFAULT_PAPER.ink;
  const bg = LAV_PAPER_BG.some(item => item.id === paper.bg) ? paper.bg : DEFAULT_PAPER.bg;
  const size = clamp(Math.round(Number(paper.size) || DEFAULT_PAPER.size), 12, 44);
  return { pattern, ink, bg, size };
}

function loadBoard() {
  try {
    const raw = JSON.parse(localStorage.getItem(LAV_KEY) || 'null');
    if (!Array.isArray(raw?.pieces)) return { pieces: [], ink: [], paper: normalizePaper(), counts: false, snap: true };
    const pieces = raw.pieces.filter(piece => piece && ART.has(piece.kind) &&
      Number.isFinite(piece.x) && Number.isFinite(piece.y)).map(piece => {
      const spec = ART.get(piece.kind);
      return {
        id: String(piece.id || `p-${++uid}`), kind: piece.kind,
        x: clamp(piece.x, 2, 98), y: clamp(piece.y, 3, 97),
        size: clamp(Number(piece.size) || spec.size, LAV_MIN_SIZE, LAV_MAX_SIZE),
        rot: Number(piece.rot) || 0,
        ratio: spec.ratio,
        color: LAV_COLORS.some(color => color.id === piece.color) ? piece.color : 'orange',
        children: Array.isArray(piece.children) ? piece.children.filter(child => ART.has(child.kind)) : undefined,
        beads: piece.beads && { D: clamp(Number(piece.beads.D) || 0, 0, 10), U: clamp(Number(piece.beads.U) || 0, 0, 10) },
        rods: Array.isArray(piece.rods) && piece.rods.length ? piece.rods.slice(0, 6).map(rod => normalizeRod(rod)) : undefined,
        line: piece.kind === 'linea' ? migrateLine(piece.line, piece.markers) : undefined,
        text: piece.kind === 'testo' ? String(piece.text ?? '').slice(0, 240) : undefined,
        font: piece.kind === 'testo' ? clamp(Math.round(Number(piece.font) || 32), 12, 96) : undefined,
        host: typeof piece.host === 'string' ? piece.host : undefined,
        slot: Number.isInteger(piece.slot) ? clamp(piece.slot, 0, 99) : undefined,
        pan: piece.pan === 'sx' || piece.pan === 'dx' ? piece.pan : undefined,
      };
    });
    // Un pezzo ancorato a uno strumento che non c'è più torna libero.
    const ids = new Set(pieces.map(piece => piece.id));
    for (const piece of pieces) {
      if (piece.host && !ids.has(piece.host)) { piece.host = undefined; piece.slot = undefined; piece.pan = undefined; }
    }
    const ink = (Array.isArray(raw.ink) ? raw.ink : []).map(normalizeInkItem).filter(Boolean);
    return {
      pieces, ink,
      paper: normalizePaper(raw.paper, Boolean(raw.squares)),
      counts: Boolean(raw.counts),
      snap: raw.snap === undefined ? true : Boolean(raw.snap),
    };
  } catch { return { pieces: [], ink: [], paper: normalizePaper(), counts: false, snap: true }; }
}

export function renderLavagna() {
  const tabIcon = { quantita: 'layers', denaro: 'coin', misura: 'balance', strumenti: 'grid' };
  const tabs = LAV_GROUPS.map((group, index) =>
    `<button type="button" class="lav-tab" data-group="${group.id}" title="${esc(group.label)}"
      aria-pressed="${index === 0}">${icon(tabIcon[group.id])}<span>${esc(group.label)}</span></button>`).join('');
  const colors = LAV_COLORS.map((color, index) =>
    `<button type="button" class="lav-color" data-color="${color.id}" aria-label="Colore ${esc(color.label)}"
      aria-pressed="${index === 0}" style="--swatch:${color.value}"><span aria-hidden="true"></span></button>`).join('');
  const patterns = LAV_PATTERNS.map(item =>
    `<button type="button" class="lav-paper-choice" data-paper-pattern="${item.id}"
      aria-label="Trama ${esc(item.label)}" title="${esc(item.label)}">${icon(item.glyph)}<span>${esc(item.label)}</span></button>`).join('');
  const inks = [{ id: 'graphite', label: 'Grigio', value: PAPER_INK.graphite }, ...LAV_COLORS].map(color =>
    `<button type="button" class="lav-color lav-paper-ink" data-paper-ink="${color.id}" aria-label="Trama ${esc(color.label)}"
      title="Trama ${esc(color.label)}" style="--swatch:${color.value}"><span aria-hidden="true"></span></button>`).join('');
  const backgrounds = LAV_PAPER_BG.map(color =>
    `<button type="button" class="lav-color lav-paper-bg" data-paper-bg="${color.id}" aria-label="Foglio ${esc(color.label)}"
      title="Foglio ${esc(color.label)}" style="--swatch:${color.value}"><span aria-hidden="true"></span></button>`).join('');
  const tool = (id, glyph, label, hint) =>
    `<button type="button" class="av-button lav-ibtn" data-tool="${id}" aria-pressed="${id === 'select'}"
      aria-label="${esc(label)}" title="${esc(hint)}">${icon(glyph)}</button>`;
  const act = (id, glyph, label, hint = '', extra = '') =>
    `<button type="button" class="av-button lav-ibtn" data-act="${id}" aria-label="${esc(label)}"
      title="${esc(hint || label)}" ${extra}>${icon(glyph)}</button>`;
  const chev = icon('chevron', 'lav-chev');
  return `<section class="lav" data-lav>
    <div class="lav-stage">
      <div class="lav-board" data-lav-board role="group"
        aria-label="Lavagna interattiva: scegli un artefatto dalla cassetta e trascinalo qui">
        <svg class="lav-ink" data-ink viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="lav-marquee" data-marquee hidden></div>
        <div class="lav-anchor" data-anchor-point hidden></div>
        <p class="lav-empty" data-lav-empty>Scegli un artefatto dalla cassetta, poi trascinalo qui.<br>
          <small>Puoi anche toccarlo per aggiungerlo al centro.</small>
          <small class="lav-only-small">La cassetta degli artefatti è qui sotto.</small></p>
      </div>

      <div class="lav-float lav-tools" data-float="tools">
        <button type="button" class="lav-float-handle" data-fold="tools" aria-expanded="true"
          aria-label="Comandi della lavagna" title="Mostra o nascondi i comandi">${icon('sliders')}<span>Comandi</span>${chev}</button>
        <div class="lav-float-body">
          <div class="lav-bar-group lav-bar-draw" role="group" aria-label="Strumenti di lavoro">
            ${tool('select', 'cursor', 'Seleziona', 'Seleziona e sposta i pezzi')}
            ${act('multi', 'layers', 'Più pezzi', 'Selezione multipla: i tocchi aggiungono o tolgono pezzi')}
            ${tool('pen', 'pen', 'Penna', 'Penna: trascina sul foglio per disegnare')}
            ${tool('eraser', 'eraser', 'Gomma', 'Gomma: tocca o trascina sopra un tratto per toglierlo')}
            ${tool('ruler', 'ruler', 'Riga', 'Riga: trascina da un punto all’altro per una linea dritta')}
            ${tool('dot', 'dot', 'Punto', 'Punto: tocca il foglio per segnare un punto')}
            ${tool('text', 'text', 'Casella di testo', 'Tocca il foglio per inserire una casella di testo')}
          </div>
          <div class="lav-bar-group" role="group" aria-label="Foglio e azioni">
            ${act('undo', 'undo', 'Annulla', 'Annulla l’ultima azione')}
            ${act('clear', 'trash', 'Nuova lavagna', 'Svuota il foglio e ricomincia')}
            ${act('snap', 'magnet', 'Allinea alla trama', 'Allinea i pezzi alla trama del foglio', 'aria-pressed="true"')}
            ${act('counts', 'hash', 'Mostra i conteggi', 'Mostra o nascondi i conteggi automatici', 'aria-pressed="false"')}
            ${act('paper', 'pattern', 'Trama e colore del foglio', 'Scegli trama, colore, sfondo e grandezza')}
          </div>
        </div>
      </div>

      <div class="lav-float lav-object" data-float="object" data-lav-object hidden>
        <button type="button" class="lav-float-handle" data-fold="object" aria-expanded="true"
          aria-label="Comandi dell’oggetto" title="Mostra o nascondi i comandi dell’oggetto">${icon('star')}<span>Oggetto</span>${chev}</button>
        <div class="lav-float-body">
          <div class="lav-bar-group" role="group" aria-label="Modifica del pezzo">
            ${act('dup', 'copy', 'Duplica', 'Duplica la selezione')}
            ${act('rotate', 'rotate', 'Ruota', 'Ruota la selezione di 15 gradi')}
            ${act('smaller', 'minus', 'Rimpicciolisci', 'Rimpicciolisci il pezzo', 'disabled')}
            ${act('bigger', 'plus', 'Ingrandisci', 'Ingrandisci il pezzo', 'disabled')}
            ${act('delete', 'trash', 'Elimina', 'Elimina la selezione', 'disabled')}
          </div>
          <div class="lav-bar-group" role="group" aria-label="Strumenti del pezzo">
            ${act('compose', 'merge', 'Componi', 'Ricomponi i pezzi in gruppi', 'disabled')}
            ${act('split', 'split', 'Scomponi', 'Scomponi il pezzo in parti più piccole', 'disabled')}
            ${act('money', 'coin', 'Cambia denaro', 'Cambia una banconota con monete equivalenti', 'disabled')}
            ${act('move-line', 'anchor', 'Sposta linea', 'Sposta la linea dei numeri sul foglio', 'disabled')}
            ${act('pan-sx', 'balance', 'Piatto sinistro', 'Metti i pesetti sul piatto sinistro', 'hidden')}
            ${act('pan-dx', 'balance', 'Piatto destro', 'Metti i pesetti sul piatto destro', 'hidden')}
          </div>
          <div class="lav-menu" data-lav-menu hidden></div>
        </div>
      </div>

      <div class="lav-float lav-paper-panel" data-float="paper" data-lav-paper hidden>
        <button type="button" class="lav-float-handle" data-fold="paper" aria-expanded="true"
          aria-label="Trama del foglio" title="Mostra o nascondi le trame">${icon('pattern')}<span>Trama</span>${chev}</button>
        <div class="lav-float-body">
          <div class="lav-paper-grid" role="group" aria-label="Tipo di trama">${patterns}</div>
          <p class="lav-menu-title">Colore della trama</p>
          <div class="lav-paper-row" role="group" aria-label="Colore della trama">${inks}</div>
          <p class="lav-menu-title">Colore del foglio</p>
          <div class="lav-paper-row" role="group" aria-label="Colore del foglio">${backgrounds}</div>
          <label class="lav-paper-size">Grandezza della trama <output data-paper-size-out>22 px</output>
            <input type="range" min="12" max="44" step="2" data-paper-size value="22"></label>
          ${act('clear-ink', 'broom', 'Pulisci i tratti', 'Togli tutti i segni di penna dal foglio')}
        </div>
      </div>

      <div class="lav-float lav-palette" data-float="palette">
        <button type="button" class="lav-float-handle" data-fold="palette" aria-expanded="true"
          aria-label="Cassetta degli artefatti" title="Mostra o nascondi la cassetta">${icon('chest')}<span>Cassetta</span>${chev}</button>
        <div class="lav-float-body">
          <div class="lav-tabs" role="group" aria-label="Categorie di artefatti">${tabs}</div>
          <div class="lav-shelf" data-shelf></div>
          <div class="lav-colors" role="group" aria-label="Colore degli artefatti">${colors}</div>
        </div>
      </div>

      <p class="lav-live sr-only" data-lav-live aria-live="polite"></p>
    </div>
    <div class="lav-status">
      <p class="lav-total" data-lav-total aria-live="polite"></p>
      <p class="lav-readout" data-lav-readout aria-live="polite"></p>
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
  const inkLayer = root.querySelector('[data-ink]');
  const marquee = root.querySelector('[data-marquee]');
  const anchorPoint = root.querySelector('[data-anchor-point]');
  const objectBar = root.querySelector('[data-lav-object]');
  const paperPanel = root.querySelector('[data-lav-paper]');
  const moveLineButton = root.querySelector('[data-act="move-line"]');
  const multiButton = root.querySelector('[data-act="multi"]');
  const countsButton = root.querySelector('[data-act="counts"]');
  const snapButton = root.querySelector('[data-act="snap"]');
  const paperButton = root.querySelector('[data-act="paper"]');
  const paperSize = root.querySelector('[data-paper-size]');
  const paperSizeOut = root.querySelector('[data-paper-size-out]');
  const toolButtons = [...root.querySelectorAll('[data-tool]')];
  const menuButtons = [...root.querySelectorAll('[data-act="compose"],[data-act="split"],[data-act="money"]')];
  const editButtons = [...root.querySelectorAll('[data-act="dup"],[data-act="rotate"],[data-act="smaller"],[data-act="bigger"],[data-act="delete"]')];
  const panButtons = [...root.querySelectorAll('[data-act="pan-sx"],[data-act="pan-dx"]')];
  const toolGroup = root.querySelector('[aria-label="Strumenti del pezzo"]');
  const loaded = loadBoard();
  const state = {
    pieces: loaded.pieces, ink: loaded.ink, paper: loaded.paper,
    group: 'quantita', color: 'orange', selection: [],
    counts: loaded.counts, snap: loaded.snap, history: [], drops: 0, lastSnap: { key: '', at: 0 },
    linePending: null, lineMove: false, lineFrom: null, lineSteps: 1, lineSign: 1,
    tool: 'select', multi: false, textFont: 32,
  };
  let drag = null;
  let inkStroke = null;
  let eraseSnapshot = false;
  let marqueeBox = null;
  let moved = false;
  let hint = '';
  let hotHost = null;
  let savedFold = {};
  try { savedFold = JSON.parse(localStorage.getItem('cdd-lav-fold') || '{}') || {}; } catch { savedFold = {}; }

  const sound = name => { try { api.sound?.(name); } catch {} };

  const announce = message => { if (live) live.textContent = message; };
  const find = id => state.pieces.find(piece => piece.id === id);
  const pieceEl = id => board.querySelector(`.lav-piece[data-id="${CSS.escape(id)}"]`);
  const selected = () => state.selection.map(find).filter(Boolean);
  const only = () => state.selection.length === 1 ? selected()[0] || null : null;
  const unitText = unit => unit === 'euro' ? ' €' : unit === 'grammi' ? ' g' : '';

  function save() {
    try {
      localStorage.setItem(LAV_KEY, JSON.stringify({
        version: LAV_VERSION, pieces: state.pieces, ink: state.ink,
        paper: state.paper, counts: state.counts, snap: state.snap,
      }));
    }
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
    state.history.push(JSON.stringify({ pieces: state.pieces, ink: state.ink }));
    if (state.history.length > 40) state.history.shift();
  }

  function totals() {
    const value = { elementi: 0, quantita: 0, euro: 0, grammi: 0 };
    for (const piece of state.pieces) {
      const spec = ART.get(piece.kind);
      if (spec.unit in value) value[spec.unit] += pieceValue(piece);
      if (spec.unit !== 'strumento' && spec.unit !== 'testo') value.elementi += 1;
    }
    return value;
  }

  // I conteggi sono spenti per impostazione predefinita: il numero è ciò che
  // il bambino deve costruire, non una scritta pronta. L'opzione «Mostra i
  // conteggi» li riaccende per chi li vuole.
  function paintTotal() {
    if (!state.counts) {
      totalLine.hidden = true;
      totalLine.textContent = '';
      return;
    }
    const value = totals();
    const parts = [];
    if (value.elementi) parts.push(`${value.elementi} ${value.elementi === 1 ? 'elemento' : 'elementi'}`);
    if (value.quantita) parts.push(`quantità ${value.quantita}`);
    if (value.euro) parts.push(`${value.euro} €`);
    if (value.grammi) parts.push(`${value.grammi} g`);
    const structure = structureOf(state.pieces);
    totalLine.hidden = !parts.length;
    totalLine.textContent = parts.length ? `Sulla lavagna: ${parts.join(' · ')}${structure ? ` — ${structure}` : ''}` : '';
  }

  // --- trama e colore del foglio -------------------------------------------
  function hexAlpha(hex, alpha = '66') {
    return /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}${alpha}` : hex;
  }

  function applyPaper() {
    const paper = state.paper;
    for (const item of LAV_PATTERNS) board.classList.toggle(`pattern-${item.id}`, item.id === paper.pattern);
    board.classList.toggle('snap', state.snap);
    board.style.setProperty('--paper-bg', paperBg(paper.bg));
    board.style.setProperty('--paper-ink', paperInk(paper.ink));
    board.style.setProperty('--paper-ink-soft', hexAlpha(paperInk(paper.ink)));
    board.style.setProperty('--paper-size', `${paper.size}px`);
    for (const button of root.querySelectorAll('[data-paper-pattern]')) {
      button.setAttribute('aria-pressed', String(button.dataset.paperPattern === paper.pattern));
    }
    for (const button of root.querySelectorAll('[data-paper-ink]')) {
      button.setAttribute('aria-pressed', String(button.dataset.paperInk === paper.ink));
    }
    for (const button of root.querySelectorAll('[data-paper-bg]')) {
      button.setAttribute('aria-pressed', String(button.dataset.paperBg === paper.bg));
    }
    if (paperSize) paperSize.value = String(paper.size);
    if (paperSizeOut) paperSizeOut.textContent = `${paper.size} px`;
    if (countsButton) countsButton.setAttribute('aria-pressed', String(state.counts));
    if (snapButton) {
      snapButton.setAttribute('aria-pressed', String(state.snap));
      snapButton.title = state.snap ? 'Allineamento alla trama attivo' : 'Allineamento libero';
    }
    if (paperButton) paperButton.setAttribute('aria-pressed', String(!paperPanel.hidden));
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
    hideAnchor();
    for (const balance of state.pieces.filter(piece => piece.kind === 'bilancia')) {
      balance.tilt = balanceTotals(state.pieces, balance.id).tilt;
    }
    board.querySelectorAll('.lav-piece').forEach(element => element.remove());
    for (const piece of state.pieces) board.insertAdjacentHTML('beforeend', pieceMarkup(piece, state.pieces, state.counts));
    empty.hidden = state.pieces.length > 0 || state.ink.length > 0;
    for (const piece of state.pieces) {
      const host = piece.host ? find(piece.host) : null;
      if (host && (host.kind === 'frame' || host.kind === 'griglia')) {
        placeInHost(piece);
        applyStyle(piece);
      } else fitInside(piece);
    }
    applyPaper();
    paintInk();
    applyTool();
    paintTotal();
    paintSelection();
  }

  // --- segni sul foglio: penna, gomma, riga, punto --------------------------
  function boardPoint(event) {
    const box = board.getBoundingClientRect();
    return {
      x: clamp((event.clientX - box.left) / box.width * 100, 0, 100),
      y: clamp((event.clientY - box.top) / box.height * 100, 0, 100),
    };
  }

  function inkMarkup() {
    return state.ink.map(item => {
      const color = colorOf(item.color);
      if (item.type === 'path') {
        const points = item.points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
        return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${item.width}"
          vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (item.type === 'line') {
        return `<line x1="${item.x1}" y1="${item.y1}" x2="${item.x2}" y2="${item.y2}" stroke="${color}"
          stroke-width="${item.width}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
      }
      return `<path d="M${item.x} ${item.y} l.01 0" stroke="${color}" stroke-width="${item.width}"
        vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
    }).join('');
  }

  function paintInk() {
    if (inkLayer) inkLayer.innerHTML = inkMarkup();
  }

  function applyTool() {
    board.classList.toggle('drawing', ['pen', 'eraser', 'ruler', 'dot'].includes(state.tool));
    board.classList.toggle('texting', state.tool === 'text');
    board.classList.toggle('erasing', state.tool === 'eraser');
    board.classList.toggle('multi', state.multi);
    for (const button of toolButtons) button.setAttribute('aria-pressed', String(button.dataset.tool === state.tool));
    if (multiButton) multiButton.setAttribute('aria-pressed', String(state.multi));
  }

  function toolHint(tool) {
    return {
      select: '',
      pen: 'Penna: trascina sul foglio per disegnare. Il colore è quello scelto nella cassetta.',
      eraser: 'Gomma: tocca o trascina sopra un tratto per toglierlo.',
      ruler: 'Riga: trascina da un punto all’altro per una linea dritta.',
      dot: 'Punto: tocca il foglio per segnare un punto.',
      text: 'Testo: tocca il foglio per inserire una casella di testo.',
    }[tool] || '';
  }

  function setTool(tool) {
    state.tool = tool;
    state.lineMove = false;
    state.linePending = null;
    hint = toolHint(tool);
    applyTool();
    paintSelection();
    if (tool !== 'select') {
      announce(hint);
      sound('tap');
    }
  }

  function distanceToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const length = dx * dx + dy * dy;
    const t = length ? clamp(((px - x1) * dx + (py - y1) * dy) / length, 0, 1) : 0;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function inkHit(item, point) {
    const near = 3.2;
    if (item.type === 'dot') return Math.hypot(point.x - item.x, point.y - item.y) <= near + item.width / 4;
    if (item.type === 'line') return distanceToSegment(point.x, point.y, item.x1, item.y1, item.x2, item.y2) <= near + item.width / 4;
    for (let index = 1; index < item.points.length; index++) {
      const [x1, y1] = item.points[index - 1], [x2, y2] = item.points[index];
      if (distanceToSegment(point.x, point.y, x1, y1, x2, y2) <= near + item.width / 4) return true;
    }
    return false;
  }

  function eraseAt(point) {
    const before = state.ink.length;
    state.ink = state.ink.filter(item => !inkHit(item, point));
    if (state.ink.length === before) return;
    paintInk(); save(); sound('poof');
    announce(state.ink.length ? 'Tratto tolto.' : 'Foglio pulito: non ci sono più tratti.');
  }

  function startInk(event) {
    event.preventDefault();
    const point = boardPoint(event);
    if (state.tool === 'eraser') {
      if (!eraseSnapshot) { snapshot('ink'); eraseSnapshot = true; }
      eraseAt(point);
      try { board.setPointerCapture?.(event.pointerId); } catch {}
      return;
    }
    snapshot('ink');
    if (state.tool === 'pen') {
      inkStroke = { type: 'path', color: state.color, width: 3, points: [[point.x, point.y]] };
      state.ink.push(inkStroke);
    } else if (state.tool === 'ruler') {
      inkStroke = { type: 'line', color: state.color, width: 3, x1: point.x, y1: point.y, x2: point.x, y2: point.y };
      state.ink.push(inkStroke);
    } else if (state.tool === 'dot') {
      state.ink.push({ type: 'dot', color: state.color, width: 5, x: point.x, y: point.y });
      inkStroke = null;
    }
    paintInk();
    try { board.setPointerCapture?.(event.pointerId); } catch {}
    sound('tap');
  }

  function moveInk(event) {
    const point = boardPoint(event);
    if (state.tool === 'eraser') { eraseAt(point); return; }
    if (!inkStroke) return;
    if (inkStroke.type === 'path') {
      const last = inkStroke.points.at(-1);
      if (Math.hypot(point.x - last[0], point.y - last[1]) > .25) inkStroke.points.push([point.x, point.y]);
    } else {
      inkStroke.x2 = point.x;
      inkStroke.y2 = point.y;
    }
    paintInk();
  }

  function endInk() {
    if (inkStroke) {
      if (inkStroke.type === 'path' && inkStroke.points.length < 2) {
        state.ink = state.ink.filter(item => item !== inkStroke);
      }
      if (inkStroke.type === 'line' && Math.hypot(inkStroke.x2 - inkStroke.x1, inkStroke.y2 - inkStroke.y1) < .6) {
        state.ink = state.ink.filter(item => item !== inkStroke);
      }
      inkStroke = null;
    }
    eraseSnapshot = false;
    paintInk(); save();
  }

  function clearInk() {
    if (!state.ink.length) { announce('Non ci sono tratti da pulire.'); return; }
    snapshot('ink');
    state.ink = [];
    paintInk(); save(); sound('poof');
    announce('Tratti cancellati. Annulla per riportarli.');
  }

  // Ancora un pezzo a un posto dello strumento: la posizione è calcolata dal
  // riquadro reale dell'ospite, il posto da `slotFor` (puro e testato).
  function placeInHost(piece) {
    const host = find(piece.host);
    if (!host) { piece.host = undefined; piece.slot = undefined; return; }
    const hostEl = board.querySelector(`.lav-piece[data-id="${CSS.escape(host.id)}"]`);
    const area = board.getBoundingClientRect();
    if (!hostEl || !area.width || !area.height) return;
    const grid = HOST_GRID[host.kind] || { cols: 1, rows: 1 };
    const capacity = grid.cols * grid.rows;
    const slot = clamp(Number.isInteger(piece.slot) ? piece.slot : 0, 0, capacity - 1);
    const col = slot % grid.cols, row = Math.floor(slot / grid.cols);
    const inset = host.kind === 'griglia' ? .03 : .1;
    const fx = inset + ((col + .5) / grid.cols) * (1 - inset * 2);
    const fy = inset + ((row + .5) / grid.rows) * (1 - inset * 2);
    const box = hostEl.getBoundingClientRect();
    piece.x = clamp((box.left - area.left + box.width * fx) / area.width * 100, 2, 98);
    piece.y = clamp((box.top - area.top + box.height * fy) / area.height * 100, 3, 97);
    // Il pezzo entra nella cella: la griglia del cento ha celle piccole, la
    // cornice da dieci celle larghe. La dimensione originale resta in `size`,
    // così liberando il pezzo torna com'era.
    const cell = Math.min(box.width * (1 - inset * 2) / grid.cols, box.height * (1 - inset * 2) / grid.rows);
    piece.fit = clamp(Math.round(cell * (host.kind === 'griglia' ? 1.08 : .82)), 9, piece.size);
  }

  function slotAt(clientX, clientY, host) {
    const element = pieceEl(host.id);
    const grid = HOST_GRID[host.kind];
    if (!element || !grid) return null;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const col = clamp(Math.floor((clientX - box.left) / box.width * grid.cols), 0, grid.cols - 1);
    const row = clamp(Math.floor((clientY - box.top) / box.height * grid.rows), 0, grid.rows - 1);
    return row * grid.cols + col;
  }

  function freeSlotNear(host, wanted, ignoreId) {
    const grid = HOST_GRID[host.kind];
    const capacity = hostCapacity(host.kind);
    if (!grid || !capacity) return null;
    const taken = new Set(state.pieces
      .filter(item => item && item.id !== ignoreId && item.host === host.id && Number.isInteger(item.slot))
      .map(item => item.slot));
    if (!taken.has(wanted)) return wanted;
    let best = null, bestDistance = Infinity;
    for (let slot = 0; slot < capacity; slot++) {
      if (taken.has(slot)) continue;
      const dx = (slot % grid.cols) - (wanted % grid.cols);
      const dy = Math.floor(slot / grid.cols) - Math.floor(wanted / grid.cols);
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) { best = slot; bestDistance = distance; }
    }
    return best;
  }

  function paintSelection() {
    for (const element of board.querySelectorAll('.lav-piece')) {
      const on = state.selection.includes(element.dataset.id);
      element.classList.toggle('selected', on);
      element.setAttribute('aria-pressed', String(on));
    }
    const list = selected();
    const one = only();
    const on = list.length > 0;
    if (objectBar) objectBar.hidden = !on;
    for (const button of editButtons) button.disabled = !on;
    if (moveLineButton) {
      const isLine = on && list.every(piece => piece.kind === 'linea');
      if (!isLine) state.lineMove = false;
      moveLineButton.disabled = !isLine;
      moveLineButton.setAttribute('aria-pressed', String(state.lineMove));
      moveLineButton.setAttribute('aria-label', state.lineMove ? 'Linea pronta: trascinala' : 'Sposta la linea');
      moveLineButton.title = state.lineMove ? 'Trascina la linea sul foglio' : 'Sposta la linea dei numeri';
    }
    if (multiButton) multiButton.setAttribute('aria-pressed', String(state.multi));
    board.classList.toggle('moving-line', Boolean(one && one.kind === 'linea' && state.lineMove));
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
    // «Economia di pulsanti»: la fila degli strumenti compare solo se almeno
    // uno dei suoi comandi serve al pezzo scelto.
    if (toolGroup) {
      toolGroup.hidden = ![...toolGroup.querySelectorAll('button')]
        .some(button => !button.disabled && !button.hidden);
    }
    paintReadout();
    paintPanel();
  }

  function paintReadout() {
    const lines = [];
    for (const balance of state.pieces.filter(piece => piece.kind === 'bilancia')) {
      const sides = balanceTotals(state.pieces, balance.id);
      const unit = unitText(sides.unit || 'grammi');
      if (!sides.count) lines.push('Bilancia vuota: trascina i pesetti su un piatto (S = sinistro, D = destro).');
      else if (sides.unit === 'mista') lines.push('Bilancia: sui piatti ci sono unità diverse. Per pesare usa solo i pesetti.');
      else if (!state.counts) {
        lines.push(sides.sx === sides.dx
          ? 'Bilancia: i piatti sono in equilibrio.'
          : `Bilancia: scende il piatto ${sides.sx > sides.dx ? 'sinistro' : 'destro'}.`);
      }
      else if (sides.sx === sides.dx) lines.push(`Bilancia: ${sides.sx}${unit} a sinistra e ${sides.dx}${unit} a destra. I piatti sono in equilibrio.`);
      else lines.push(`Bilancia: ${sides.sx}${unit} a sinistra, ${sides.dx}${unit} a destra. Scende il piatto ${sides.sx > sides.dx ? 'sinistro' : 'destro'}: ${Math.abs(sides.sx - sides.dx)}${unit} di più.`);
    }
    const tool = only();
    if (tool?.kind === 'abaco') {
      lines.push(state.counts
        ? `Abaco: ${abacusReading(tool)}. Vale ${abacusValue(tool)}. Tocca una perlina per spostarla; il colore di ogni asta si sceglie qui sotto.`
        : 'Abaco: tocca le perline per spostarle; il colore di ogni asta si sceglie qui sotto.');
    }
    if (tool?.kind === 'linea') {
      const line = lineOf(tool);
      const jumps = line.jumps.map(jump => `da ${jump.from} a ${jump.to} (${jumpLabel(jump)})`);
      lines.push(`Linea: da ${line.min} a ${line.max}, passi di ${line.step}. ` +
        (jumps.length ? `Salti: ${jumps.join(', ')}.` : 'Nessun salto: aggiungine uno dal pannello.'));
      if (state.lineMove) lines.push('Linea pronta da spostare: trascinala sul foglio con il dito o il mouse.');
      else if (state.linePending) lines.push(`Salto in corso: partenza ${state.linePending.from}. Tocca il numero d’arrivo.`);
      else lines.push('Per un salto: 1° tocco = partenza, 2° tocco = arrivo. Oppure usa «Da» e «Passi» qui sotto.');
    }
    if (tool?.kind === 'frame' || tool?.kind === 'griglia') {
      const grid = HOST_GRID[tool.kind];
      const hosted = state.pieces.filter(piece => piece.host === tool.id).length;
      lines.push(`${tool.kind === 'frame' ? 'Cornice da dieci' : 'Griglia del cento'}: ${grid.cols} × ${grid.rows} posti` +
        (state.counts ? `, ${hosted} occupati.` : '.') +
        (tool.kind === 'frame' ? ' Ogni posto è una cornice, non un conteggio.' : ''));
    }
    if (tool?.host) {
      const host = find(tool.host);
      const slotText = state.counts && Number.isInteger(tool.slot) ? `, posto ${tool.slot + 1}` : '';
      if (host) lines.push(`Ancorato a ${ART.get(host.kind)?.label || host.kind}${slotText}.`);
    }
    if (state.multi) lines.push('Selezione multipla attiva: i tocchi aggiungono o tolgono pezzi; trascina sul foglio vuoto per un riquadro.');
    if (state.tool !== 'select') lines.push(toolHint(state.tool));
    if (hint) lines.push(hint);
    readout.textContent = lines.join(' ');
    readout.hidden = !lines.length;
  }

  function paintPanel() {
    const list = selected();
    const one = only();
    const options = [];
    if (one?.kind === 'testo') {
      const font = one.font || 32;
      options.push(`<p class="lav-menu-title">Casella di testo</p>
        <label class="lav-text-field">Testo<textarea data-text-edit maxlength="240" rows="3">${esc(one.text || '')}</textarea></label>
        <label class="lav-text-field lav-text-size">Dimensione carattere <output data-text-size-out>${font}</output>
          <input type="range" min="12" max="96" step="2" value="${font}" data-text-size></label>`);
    }
    if (one && isMoney(one.kind)) {
      options.push(`<p class="lav-menu-title">Cambia ${moneyValue(one.kind)} € in…</p>`);
      options.push(...changeOptions(moneyValue(one.kind)).map(option =>
        `<button type="button" class="av-button" data-change="${option.parts.join(',')}">${esc(option.label)}</button>`));
    }
    const group = groupMoneyOption(list);
    if (group) options.push(`<button type="button" class="av-button av-main" data-group-money="${group.value}">Raggruppa in ${esc(group.label)}</button>`);
    if (one?.kind === 'abaco') {
      const rods = abacusRods(one);
      const command = (label, cmd, disabled = false) =>
        `<button type="button" class="av-button lav-icon-btn" data-beadcmd="${cmd}" ${disabled ? 'disabled' : ''} aria-label="${label === '−' ? 'Togli una perlina' : 'Aggiungi una perlina'}">${label}</button>`;
      options.push(`<p class="lav-menu-title">Aste e perline dell’abaco</p>
        ${rods.map((rod, index) => `<span class="lav-rod-row">
          <b class="lav-rod-label">${esc(rod.label)}</b><span class="lav-rod-name">${esc(rod.name)}</span>
          ${command('−', `${index}:-1`, rod.count === 0)}
          <span class="lav-rod-count" aria-live="polite">${rod.count}</span>
          ${command('+', `${index}:+1`, rod.count === 10)}
          <label class="lav-rod-color">Colore<select data-rod-color="${index}">
            ${LAV_COLORS.map(color => `<option value="${color.id}"${color.id === rod.color ? ' selected' : ''}>${color.label}</option>`).join('')}
          </select></label>
        </span>`).join('')}
        <span class="lav-menu-row">
          <button type="button" class="av-button" data-rod="add">Aggiungi asta</button>
          <button type="button" class="av-button" data-rod="remove" ${rods.length <= 1 ? 'disabled' : ''}>Togli asta</button>
          <button type="button" class="av-button" data-beadcmd="reset">Azzera</button>
        </span>`);
    }
    if (one?.kind === 'linea') {
      const line = lineOf(one);
      const pending = state.linePending?.id === one.id;
      const from = clamp(Math.round((state.lineFrom ?? line.min) / line.step) * line.step, line.min, line.max);
      const steps = state.lineSteps || 1;
      const sign = state.lineSign || 1;
      options.push(`<p class="lav-menu-title">Linea dei numeri</p>
        <div class="lav-line-config">
          <label class="lav-line-field">Minimo<input type="number" inputmode="numeric" min="-100" max="999" step="1" value="${line.min}" data-line-field="min"></label>
          <label class="lav-line-field">Massimo<input type="number" inputmode="numeric" min="-99" max="1000" step="1" value="${line.max}" data-line-field="max"></label>
          <label class="lav-line-field">Passo<select data-line-field="step">${[1, 2, 5, 10].map(value =>
            `<option value="${value}"${value === line.step ? ' selected' : ''}>${value}</option>`).join('')}</select></label>
        </div>
        <span class="lav-menu-row">${LAV_LINE_PRESETS.map(preset =>
          `<button type="button" class="av-button" data-line-preset="${preset.min}:${preset.max}:${preset.step}">${preset.label}</button>`).join('')}</span>
        <p class="lav-line-note">Per un salto: <b>1° clic = partenza</b>, <b>2° clic = arrivo</b>. Oppure indica «Da» e «Passi»: sulle frecce compare + o − con il numero di passi.</p>
        <div class="lav-line-jump">
          <label class="lav-line-field">Da<input type="number" inputmode="numeric" min="${line.min}" max="${line.max}" step="${line.step}" value="${from}" data-line-from></label>
          <label class="lav-line-field">Passi (×${line.step})<input type="number" inputmode="numeric" min="1" max="999" step="1" value="${steps}" data-line-steps></label>
          <span class="lav-line-sign" role="group" aria-label="Direzione del salto">
            <button type="button" class="av-button" data-line-sign="1" aria-pressed="${sign === 1}">+ avanti</button>
            <button type="button" class="av-button" data-line-sign="-1" aria-pressed="${sign === -1}">− indietro</button>
          </span>
          <button type="button" class="av-button av-main" data-line-apply>Aggiungi salto</button>
        </div>
        <span class="lav-menu-row">
          <button type="button" class="av-button ${state.lineMove ? 'av-main' : ''}" data-line="move" aria-pressed="${state.lineMove}">${state.lineMove ? 'Sposta: trascina' : 'Sposta la linea'}</button>
          <button type="button" class="av-button" data-line="add">${pending ? 'Tocca la partenza…' : 'Salto con 2 tocchi'}</button>
          <button type="button" class="av-button" data-line="clearjumps" ${line.jumps.length ? '' : 'disabled'}>Togli i salti</button></span>
        ${line.jumps.map((jump, index) => `<span class="lav-jump-row"><span>Da ${jump.from} a ${jump.to}: <b>${jumpLabel(jump)}</b></span>
          <button type="button" class="av-button" data-line-jump="${index}" aria-label="Togli il salto da ${jump.from} a ${jump.to}">Togli</button></span>`).join('')}`);
    }
    if (one && (one.kind === 'frame' || one.kind === 'griglia')) {
      const hosted = state.pieces.filter(piece => piece.host === one.id).length;
      const free = state.pieces.filter(piece => !piece.host && hostAccepts(piece, one)).length;
      options.push(`<p class="lav-menu-title">Posti dello strumento</p>
        <span class="lav-menu-row"><button type="button" class="av-button" data-anchor="free" ${free ? '' : 'disabled'}>Raccogli i pezzi (${hosted}/${hostCapacity(one.kind)})</button>
        <button type="button" class="av-button" data-anchor="release" ${hosted ? '' : 'disabled'}>Libera i pezzi</button></span>`);
    }
    if (one?.host) {
      options.push(`<span class="lav-menu-row"><button type="button" class="av-button" data-anchor="release-one">Libera dal pannello</button></span>`);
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
    if (state.selection.length !== 1 || find(state.selection[0])?.kind !== 'linea') state.lineMove = false;
    paintSelection();
  }

  function selectAll() {
    state.selection = state.pieces.map(piece => piece.id);
    state.lineMove = false;
    paintSelection();
    announce(`${state.selection.length} pezzi selezionati.`);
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
      rods: kind === 'abaco' ? defaultRods() : undefined,
      line: kind === 'linea' ? migrateLine(null, null) : undefined,
    };
    state.pieces.push(piece);
    state.selection = [piece.id];
    paintBoard();
    const element = pieceEl(piece.id);
    goo.pop(element, { from: .62, peak: 1.08 });
    goo.burstAt(element, { count: 6, seed: `add-${kind}`, edge: 'left' });
    sound('pop');
    save(); focusPiece(piece.id);
    const rect = board.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      board.scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    }
    announce(`${spec.label} ${spec.value ? `da ${spec.value}${unitLabel(spec.unit)} ` : ''}aggiunto.`);
  }

  // Una casella di testo dove si tocca: nasce vuota e si scrive subito nel
  // pannello dell'oggetto, senza finestre di dialogo.
  function addTextAt(point) {
    snapshot();
    const piece = {
      id: newId(), kind: 'testo',
      x: clamp(point.x, 6, 94), y: clamp(point.y, 5, 95),
      size: 180, rot: 0, ratio: 2, color: state.color,
      text: '', font: clamp(state.textFont || 32, 12, 96),
    };
    state.pieces.push(piece);
    state.selection = [piece.id];
    state.tool = 'select';
    hint = '';
    paintBoard(); save();
    const element = pieceEl(piece.id);
    goo.pop(element, { from: .7, peak: 1.06 });
    sound('pop');
    focusPiece(piece.id);
    setFold('object', true);
    root.querySelector('[data-text-edit]')?.focus({ preventScroll: true });
    announce('Casella di testo aggiunta: scrivi nel pannello dell’oggetto.');
  }

  function remove() {
    const list = selected();
    if (!list.length) return;
    snapshot();
    for (const piece of list) {
      const element = pieceEl(piece.id);
      const box = element?.getBoundingClientRect();
      if (box) goo.burstAtPoint(box.left + box.width / 2, box.top + box.height / 2,
        { count: 8, seed: `remove-${piece.kind}`, color: '#f4badc' });
    }
    sound('poof');
    const gone = new Set(list.map(piece => piece.id));
    for (const piece of state.pieces) if (piece.host && gone.has(piece.host)) { piece.host = undefined; piece.pan = undefined; }
    state.pieces = state.pieces.filter(item => !gone.has(item.id));
    state.selection = [];
    paintBoard(); save();
    announce(list.length === 1 ? 'Pezzo eliminato.' : `${list.length} pezzi eliminati.`);
  }

  function nextFreeSlot(host) {
    const capacity = hostCapacity(host.kind);
    const taken = new Set(state.pieces
      .filter(piece => piece && piece.host === host.id && Number.isInteger(piece.slot))
      .map(piece => piece.slot));
    for (let slot = 0; slot < capacity; slot++) if (!taken.has(slot)) return slot;
    return null;
  }

  function newHostLike(host) {
    const spec = ART.get(host.kind);
    const spot = freeSpot(spec);
    return {
      id: newId(), kind: host.kind, x: spot.x, y: spot.y,
      size: spec.size, rot: 0, ratio: spec.ratio, color: host.color,
    };
  }

  // Duplicare segue la struttura: dentro una cornice o una griglia le copie
  // entrano nelle celle libere; quando non c'è più posto si apre un altro
  // strumento uguale e le altre copie continuano lì. Fuori dalla griglia la
  // copia è libera, come sempre.
  function duplicate() {
    const list = selected();
    if (!list.length) return;
    snapshot();
    const copies = [];
    const groups = new Map();
    for (const piece of list) {
      const host = piece.host ? find(piece.host) : null;
      if (host && (host.kind === 'frame' || host.kind === 'griglia')) {
        if (!groups.has(host.id)) groups.set(host.id, { host, pieces: [] });
        groups.get(host.id).pieces.push(piece);
      } else {
        const copy = { ...piece, id: newId(),
          x: clamp(piece.x + 5, 2, 98), y: clamp(piece.y + 5, 3, 97) };
        delete copy.fit;
        state.pieces.push(copy);
        copies.push(copy);
      }
    }
    for (const { host, pieces } of groups.values()) {
      let target = host;
      for (const piece of pieces) {
        let slot = nextFreeSlot(target);
        if (slot == null) {
          target = newHostLike(host);
          state.pieces.push(target);
          slot = 0;
        }
        const copy = { ...piece, id: newId(), host: target.id, slot };
        delete copy.fit;
        state.pieces.push(copy);
        copies.push(copy);
      }
    }
    state.selection = copies.map(piece => piece.id);
    paintBoard();
    for (const copy of copies) goo.pop(pieceEl(copy.id), { from: .7, peak: 1.05 });
    sound('pop'); save(); focusPiece(copies[0].id);
    const hosts = new Set(copies.filter(copy => copy.host).map(copy => copy.host)).size;
    announce(copies.length === 1 ? 'Pezzo duplicato.' :
      `${copies.length} pezzi duplicati${hosts > 1 ? `, distribuiti in ${hosts} strumenti` : ''}.`);
  }

  function rotate() {
    const list = selected();
    if (!list.length) return;
    snapshot('rotate');
    for (const piece of list) piece.rot = (piece.rot + 15) % 360;
    for (const piece of list) {
      const element = applyStyle(piece);
      goo.springTilt(element, 3);
    }
    sound('tap');
    save();
    announce(`Ruotato di ${list[0].rot} gradi.`);
  }

  function scale(factor) {
    const list = selected();
    if (!list.length) return;
    snapshot('scale');
    for (const piece of list) {
      if (piece.kind === 'testo') piece.font = clamp(Math.round((piece.font || 32) * factor), 12, 96);
      else piece.size = clamp(Math.round(piece.size * factor), LAV_MIN_SIZE, LAV_MAX_SIZE);
    }
    for (const piece of list) { applyStyle(piece); fitInside(piece); }
    for (const piece of list) goo.pop(pieceEl(piece.id), { from: .94, peak: 1.04, duration: 220 });
    sound('tap');
    save();
    const one = list[0];
    announce(one.kind === 'testo' ? `Carattere ${one.font} pixel.` : `Dimensione ${one.size} pixel.`);
  }

  function undo() {
    const last = state.history.pop();
    if (!last) { announce('Non c’è nulla da annullare.'); return; }
    const saved = JSON.parse(last);
    if (Array.isArray(saved)) {
      state.pieces = saved;
    } else {
      state.pieces = saved.pieces || [];
      state.ink = saved.ink || [];
    }
    state.selection = [];
    state.lastSnap = { key: '', at: 0 };
    paintBoard(); save();
    announce('Annullato.');
  }

  function clearBoard() {
    if (!state.pieces.length && !state.ink.length) return;
    snapshot();
    state.pieces = [];
    state.ink = [];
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
    paintBoard();
    const element = pieceEl(piece.id);
    goo.pop(element, { from: .6, peak: 1.1 });
    goo.burstAt(element, { count: 10, seed: `compose-${option.value}`, color: '#c9eea9' });
    sound('squish');
    save(); focusPiece(piece.id);
    announce(`Gruppo di ${option.value}${unitText(option.unit)}: ${children.length} pezzi in cornici da cinque.`);
  }

  function spread(parts, from, base = {}) {
    return parts.map((child, index) => ({
      id: newId(), kind: child.kind,
      x: clamp(from.x + ((index % 5) - 2) * 6.5, 5, 95),
      y: clamp(from.y + Math.floor(index / 5) * 8.5, 5, 95),
      size: (base.size && child.kind === 'gruppo' ? base.size : ART.get(child.kind).size),
      rot: 0, ratio: ART.get(child.kind).ratio, color: child.color || base.color || state.color,
      rods: child.kind === 'abaco' ? defaultRods() : undefined,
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
    paintBoard();
    for (const piece of pieces) goo.pop(pieceEl(piece.id), { from: .55, peak: 1.06 });
    sound('splat');
    save(); focusPiece(pieces[0].id);
    announce(`Scomposto in ${parts.length} pezzi.`);
  }

  function changeMoney(parts) {
    const one = only();
    if (!one || !isMoney(one.kind)) return;
    snapshot('money');
    const pieces = spread(parts.map(value => ({ kind: moneyKind(value), color: one.color })), one, one);
    state.pieces = state.pieces.filter(piece => piece.id !== one.id).concat(pieces);
    state.selection = pieces.map(piece => piece.id);
    paintBoard();
    for (const piece of pieces) goo.pop(pieceEl(piece.id), { from: .6, peak: 1.07 });
    sound('coin');
    save(); focusPiece(pieces[0].id);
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
    paintBoard();
    goo.pop(pieceEl(piece.id), { from: .6, peak: 1.1 });
    goo.burstAt(pieceEl(piece.id), { count: 10, seed: `group-${value}`, color: '#ffcd73' });
    sound('squish');
    save(); focusPiece(piece.id);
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

  function setBeads(index, delta) {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    const rods = sortRods(abacusRods(one));
    const rod = rods[index];
    if (!rod) return;
    rod.count = clamp(rod.count + delta, 0, 10);
    one.rods = rods;
    delete one.beads;
    paintBoard(); save(); sound('clack');
    announce(`Abaco: ${abacusReading(one)}. Vale ${abacusValue(one)}.`);
    focusPiece(one.id);
  }

  function setRodColor(index, color) {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    const rods = sortRods(abacusRods(one));
    if (!rods[index]) return;
    rods[index].color = rodColor(color);
    one.rods = rods;
    delete one.beads;
    paintBoard(); save(); sound('tap');
    announce(`Colore dell’asta ${rods[index].label}: ${LAV_COLORS.find(item => item.id === rods[index].color)?.label || ''}.`);
    focusPiece(one.id);
  }

  function addRod() {
    const one = only();
    if (one?.kind !== 'abaco') return;
    const rods = sortRods(abacusRods(one));
    if (rods.length >= 6) { announce('L’abaco ha già sei aste: è il massimo leggibile.'); return; }
    snapshot('beads');
    rods.unshift(nextRod(rods));
    one.rods = sortRods(rods);
    delete one.beads;
    paintBoard(); save(); sound('clack');
    announce(`Aggiunta l’asta ${one.rods[0].label}. Ora l’abaco ha ${one.rods.length} aste.`);
    focusPiece(one.id);
  }

  function removeRod() {
    const one = only();
    if (one?.kind !== 'abaco') return;
    const rods = sortRods(abacusRods(one));
    if (rods.length <= 1) { announce('Deve restare almeno un’asta.'); return; }
    snapshot('beads');
    rods.shift();
    one.rods = rods;
    delete one.beads;
    paintBoard(); save(); sound('poof');
    announce(`Tolta l’asta più alta. Restano ${rods.length} aste: ${abacusReading(one)}.`);
    focusPiece(one.id);
  }

  function resetRods() {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    one.rods = sortRods(abacusRods(one)).map(rod => ({ ...rod, count: 0 }));
    delete one.beads;
    paintBoard(); save(); sound('poof');
    announce('Abaco azzerato.');
    focusPiece(one.id);
  }

  // --- linea dei numeri: configurazione e salti -----------------------------
  function lineField(field, value) {
    const one = only();
    if (one?.kind !== 'linea') return;
    snapshot('linea');
    one.line = normalizeLine({ ...lineOf(one), [field]: Number(value) });
    state.linePending = null;
    hint = '';
    paintBoard(); save(); sound('tap');
    announce(`Linea da ${one.line.min} a ${one.line.max}, passi di ${one.line.step}.`);
    focusPiece(one.id);
  }

  function linePreset(min, max, step) {
    const one = only();
    if (one?.kind !== 'linea') return;
    snapshot('linea');
    one.line = normalizeLine({ min, max, step, jumps: [] });
    state.linePending = null;
    hint = '';
    paintBoard(); save(); sound('pop');
    announce(`Linea da ${min} a ${max}, passi di ${step}.`);
    focusPiece(one.id);
  }

  function lineTap(value) {
    const one = only();
    if (one?.kind !== 'linea') return;
    const line = lineOf(one);
    if (state.linePending?.id !== one.id) {
      state.linePending = { id: one.id, from: value };
      hint = `Partenza ${value}. Tocca il numero d’arrivo.`;
      paintSelection();
      announce(`Partenza ${value}. Tocca l’arrivo del salto.`);
      return;
    }
    const from = state.linePending.from;
    if (from == null) {
      state.linePending.from = value;
      hint = `Partenza ${value}. Tocca il numero d’arrivo.`;
      paintSelection();
      announce(hint);
      return;
    }
    if (from === value) {
      state.linePending = null;
      hint = 'Partenza e arrivo coincidono: salto annullato.';
      paintSelection();
      announce(hint);
      return;
    }
    snapshot('linea');
    one.line = normalizeLine({ ...line, jumps: [...line.jumps, { from, to: value }] });
    state.linePending = null;
    hint = '';
    paintBoard(); save();
    goo.pop(pieceEl(one.id), { from: .94, peak: 1.04 });
    goo.burstAt(pieceEl(one.id), { count: 8, seed: `jump-${from}-${value}`, color: '#9fd8f5' });
    sound('boing');
    announce(`Salto da ${from} a ${value}: ${jumpLabel({ from, to: value })}.`);
    focusPiece(one.id);
  }

  function removeJump(index) {
    const one = only();
    if (one?.kind !== 'linea') return;
    const line = lineOf(one);
    if (!line.jumps[index]) return;
    snapshot('linea');
    one.line = normalizeLine({ ...line, jumps: line.jumps.filter((_, at) => at !== index) });
    paintBoard(); save(); sound('poof');
    announce('Salto tolto.');
    focusPiece(one.id);
  }

  function clearJumps() {
    const one = only();
    if (one?.kind !== 'linea') return;
    snapshot('linea');
    one.line = normalizeLine({ ...lineOf(one), jumps: [] });
    state.linePending = null;
    paintBoard(); save(); sound('poof');
    announce('Salti tolti.');
    focusPiece(one.id);
  }

  function toggleLineMove() {
    const one = only();
    if (one?.kind !== 'linea') return;
    state.lineMove = !state.lineMove;
    state.linePending = null;
    hint = state.lineMove
      ? 'Sposta la linea: trascinala sul foglio con il dito o il mouse.'
      : 'Linea ferma: i tocchi sui numeri aggiungono salti.';
    paintSelection();
    sound('tap');
    announce(hint);
  }

  // Il salto si può anche scrivere: «Da 7, 3 passi indietro» diventa 7 → 4.
  function applyLineJump() {
    const one = only();
    if (one?.kind !== 'linea') return;
    const line = lineOf(one);
    const from = clamp(Math.round((Number(state.lineFrom ?? line.min) || line.min) / line.step) * line.step, line.min, line.max);
    const steps = clamp(Math.round(Number(state.lineSteps) || 1), 1, 999);
    const to = clamp(from + steps * line.step * state.lineSign, line.min, line.max);
    if (to === from) { announce('Il salto esce dalla linea: scegli un altro numero di passi.'); return; }
    snapshot('linea');
    one.line = normalizeLine({ ...line, jumps: [...line.jumps, { from, to }] });
    state.linePending = null;
    hint = '';
    paintBoard(); save();
    goo.pop(pieceEl(one.id), { from: .94, peak: 1.04 });
    sound('boing');
    announce(`Salto da ${from} a ${to}: ${jumpLabel({ from, to })}.`);
    focusPiece(one.id);
  }

  // --- ancoraggio negli strumenti -------------------------------------------
  function anchorFree(host) {
    const free = state.pieces.filter(piece => !piece.host && hostAccepts(piece, host));
    let room = hostCapacity(host.kind) - state.pieces.filter(piece => piece.host === host.id).length;
    if (!free.length || room <= 0) { announce('Nessun pezzo libero da ancorare.'); return; }
    snapshot('anchor');
    let placed = 0;
    for (const piece of free) {
      if (room <= 0) break;
      piece.host = host.id;
      piece.slot = slotFor(piece, host, state.pieces);
      piece.pan = undefined;
      placeInHost(piece);
      room--; placed++;
    }
    paintBoard(); save(); sound('clack');
    goo.pop(pieceEl(host.id), { from: .94, peak: 1.03 });
    announce(`${placed} ${placed === 1 ? 'pezzo ancorato' : 'pezzi ancorati'}.`);
    focusPiece(host.id);
  }

  function releaseHosted(host = null) {
    snapshot('anchor');
    let freed = 0;
    for (const piece of state.pieces) {
      if (!piece.host || (host && piece.host !== host.id)) continue;
      piece.host = undefined; piece.slot = undefined; piece.pan = undefined;
      delete piece.fit;
      freed++;
    }
    paintBoard(); save(); sound('whoosh');
    announce(freed === 1 ? 'Pezzo liberato.' : `${freed} pezzi liberati.`);
  }

  // Un pezzo trascinato sull'abaco non resta sopra lo strumento: entra nelle
  // aste come perline, dalla più alta alla più bassa. Il pezzo sparisce perché
  // ora è rappresentato dall'abaco (una lettura, non un conteggio).
  function feedAbacus(host, piece) {
    let value = pieceValue(piece);
    if (pieceUnit(piece) !== 'quantita' || !value) return false;
    snapshot('drop');
    const rods = sortRods(abacusRods(host));
    for (const rod of rods) {
      if (value < rod.weight) continue;
      const add = Math.min(10 - rod.count, Math.floor(value / rod.weight));
      rod.count += add;
      value -= add * rod.weight;
    }
    host.rods = rods;
    delete host.beads;
    state.pieces = state.pieces.filter(item => item.id !== piece.id);
    state.selection = [host.id];
    paintBoard(); save(); sound('clack');
    goo.pop(pieceEl(host.id), { from: .94, peak: 1.04 });
    announce(`Abaco: ${abacusReading(host)}. Vale ${abacusValue(host)}.`);
    focusPiece(host.id);
    return true;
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

  // I pannelli flottanti si chiudono dal loro titolo e restano chiusi al
  // ritorno: il foglio guadagna spazio senza perdere i comandi.
  function setFold(name, open, persist = true) {
    const handle = root.querySelector(`[data-fold="${name}"]`);
    const panel = handle?.closest('.lav-float');
    if (!handle || !panel) return;
    handle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('folded', !open);
    if (!persist) return;
    savedFold[name] = open;
    try { localStorage.setItem('cdd-lav-fold', JSON.stringify(savedFold)); } catch {}
  }

  for (const handle of root.querySelectorAll('[data-fold]')) {
    const name = handle.dataset.fold;
    // In schermo ridotto i pannelli partono chiusi: comanda il foglio.
    setFold(name, savedFold[name] === undefined ? !root.closest('.av-compact') : Boolean(savedFold[name]), false);
    handle.addEventListener('click', () => {
      setFold(name, handle.getAttribute('aria-expanded') !== 'true');
      sound('tap');
    });
  }

  function setPaperPanel(open) {
    if (!paperPanel) return;
    paperPanel.hidden = !open;
    if (open) setFold('paper', true);
    if (paperButton) paperButton.setAttribute('aria-pressed', String(open));
  }

  // La casella di testo si modifica sul posto: si ridisegna solo il pezzo,
  // altrimenti il cursore salterebbe fuori dal riquadro di scrittura.
  function refreshTextPiece(piece) {
    const element = pieceEl(piece.id);
    if (!element) return;
    element.setAttribute('style', pieceStyle(piece));
    const art = element.querySelector('.lav-art');
    if (art) art.innerHTML = artifactArt('testo', piece.color, piece);
    element.setAttribute('aria-label', pieceLabel(piece, state.pieces, state.counts));
  }

  root.addEventListener('click', event => {
    // --- il foglio: trama, colore dei segni, sfondo -----------------------
    const pattern = event.target.closest('[data-paper-pattern]');
    if (pattern) {
      state.paper = { ...state.paper, pattern: pattern.dataset.paperPattern };
      applyPaper(); save(); sound('tap');
      announce(`Trama ${LAV_PATTERNS.find(item => item.id === state.paper.pattern)?.label || ''}.`);
      return;
    }
    const paperInk = event.target.closest('[data-paper-ink]');
    if (paperInk) {
      state.paper = { ...state.paper, ink: paperInk.dataset.paperInk };
      applyPaper(); save(); sound('tap');
      announce(`Trama color ${paperInk.getAttribute('aria-label').replace('Trama ', '')}.`);
      return;
    }
    const paperBg = event.target.closest('[data-paper-bg]');
    if (paperBg) {
      state.paper = { ...state.paper, bg: paperBg.dataset.paperBg };
      applyPaper(); save(); sound('tap');
      announce(`Foglio ${paperBg.getAttribute('aria-label').replace('Foglio ', '')}.`);
      return;
    }
    const change = event.target.closest('[data-change]');
    if (change) { changeMoney(change.dataset.change.split(',').map(Number)); return; }
    const group = event.target.closest('[data-group-money]');
    if (group) { groupMoney(Number(group.dataset.groupMoney)); return; }
    const bead = event.target.closest('[data-beadcmd]');
    if (bead) {
      const [key, delta] = bead.dataset.beadcmd.split(':');
      if (key === 'reset') resetRods();
      else setBeads(Number(key), Number(delta));
      return;
    }
    const rod = event.target.closest('[data-rod]');
    if (rod) { if (rod.dataset.rod === 'add') addRod(); else removeRod(); return; }
    const line = event.target.closest('[data-line]');
    if (line) {
      if (line.dataset.line === 'add') { state.linePending = null; hint = 'Tocca la linea sul numero di partenza.'; paintSelection(); announce('Aggiungi salto: tocca la partenza sulla linea.'); }
      else if (line.dataset.line === 'clearjumps') clearJumps();
      else if (line.dataset.line === 'move') toggleLineMove();
      return;
    }
    const lineApply = event.target.closest('[data-line-apply]');
    if (lineApply) { applyLineJump(); return; }
    const lineSign = event.target.closest('[data-line-sign]');
    if (lineSign) {
      state.lineSign = Number(lineSign.dataset.lineSign) === -1 ? -1 : 1;
      paintPanel();
      announce(state.lineSign === 1 ? 'Salto in avanti.' : 'Salto indietro.');
      return;
    }
    const preset = event.target.closest('[data-line-preset]');
    if (preset) {
      const [min, max, step] = preset.dataset.linePreset.split(':').map(Number);
      linePreset(min, max, step);
      return;
    }
    const jump = event.target.closest('[data-line-jump]');
    if (jump) { removeJump(Number(jump.dataset.lineJump)); return; }
    const anchor = event.target.closest('[data-anchor]');
    if (anchor) {
      const one = only();
      if (anchor.dataset.anchor === 'free' && one) anchorFree(one);
      else if (anchor.dataset.anchor === 'release' && one) releaseHosted(one);
      else if (anchor.dataset.anchor === 'release-one') releaseHosted();
      return;
    }
    const pans = event.target.closest('[data-balance]');
    if (pans) { clearPans(); return; }
    const pan = event.target.closest('[data-pan]');
    if (pan) { assignPan(pan.dataset.pan); return; }
    const tool = event.target.closest('[data-tool]');
    if (tool) { setTool(tool.dataset.tool); return; }
    const tab = event.target.closest('.lav-tab');
    if (tab) { state.group = tab.dataset.group; paintShelf(); announce(`Categoria ${tab.textContent}.`); return; }
    const swatch = event.target.closest('.lav-color[data-color]');
    if (swatch) {
      state.color = swatch.dataset.color;
      for (const button of root.querySelectorAll('.lav-color[data-color]')) button.setAttribute('aria-pressed', String(button === swatch));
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
    else if (action === 'money') {
      setFold('object', true);
      menu.hidden = false;
      menu.scrollIntoView({ block: 'nearest' });
      announce('Scegli il cambio nel pannello dell’oggetto.');
    }
    else if (action === 'pan-sx') assignPan('sx');
    else if (action === 'pan-dx') assignPan('dx');
    else if (action === 'move-line') toggleLineMove();
    else if (action === 'clear-ink') clearInk();
    else if (action === 'counts') {
      state.counts = !state.counts;
      paintBoard(); save(); sound('tap');
      announce(state.counts ? 'Conteggi visibili.' : 'Conteggi nascosti: il numero lo costruisci tu.');
    }
    else if (action === 'snap') {
      state.snap = !state.snap;
      applyPaper(); save(); sound('tap');
      announce(state.snap ? 'Pezzi allineati alla trama del foglio.' : 'Pezzi liberi di stare dove vuoi.');
    }
    else if (action === 'paper') {
      setPaperPanel(paperPanel.hidden);
      sound('tap');
    }
    else if (action === 'select-all') selectAll();
    else if (action === 'multi') {
      state.multi = !state.multi;
      if (state.multi) state.selection = [];
      applyTool(); paintSelection(); sound('tap');
      announce(state.multi ? 'Selezione multipla attiva: tocca i pezzi o trascina un riquadro sul foglio vuoto.' : 'Selezione singola.');
    }
  });
  root.addEventListener('change', event => {
    const field = event.target.closest('[data-line-field]');
    if (field) lineField(field.dataset.lineField, field.value);
    const color = event.target.closest('[data-rod-color]');
    if (color) setRodColor(Number(color.dataset.rodColor), color.value);
    if (event.target.matches('[data-paper-size]')) save();
  });
  root.addEventListener('input', event => {
    if (event.target.matches('[data-line-from]')) state.lineFrom = Number(event.target.value);
    if (event.target.matches('[data-line-steps]')) state.lineSteps = Number(event.target.value);
    if (event.target.matches('[data-paper-size]')) {
      state.paper = { ...state.paper, size: clamp(Math.round(Number(event.target.value) || 22), 12, 44) };
      applyPaper();
    }
    if (event.target.matches('[data-text-edit]')) {
      const one = only();
      if (one?.kind === 'testo') { one.text = event.target.value.slice(0, 240); refreshTextPiece(one); }
    }
    if (event.target.matches('[data-text-size]')) {
      const one = only();
      if (one?.kind === 'testo') {
        one.font = clamp(Math.round(Number(event.target.value) || 32), 12, 96);
        state.textFont = one.font;
        const out = menu.querySelector('[data-text-size-out]');
        if (out) out.textContent = one.font;
        refreshTextPiece(one);
      }
    }
  });
  root.addEventListener('change', event => {
    if (event.target.matches('[data-text-edit]') || event.target.matches('[data-text-size]')) {
      save();
      const one = only();
      if (one?.kind === 'testo') announce(one.text ? 'Testo aggiornato.' : 'La casella di testo è vuota: scrivi qualcosa.');
    }
  });

  // --- perline, segnalini, piatti -------------------------------------------
  function beadAt(index, bead) {
    const one = only();
    if (one?.kind !== 'abaco') return;
    snapshot('beads');
    const rods = sortRods(abacusRods(one));
    const rod = rods[index];
    if (!rod) return;
    rod.count = rod.count === bead + 1 ? bead : bead + 1;
    one.rods = rods;
    delete one.beads;
    paintBoard(); save(); sound('clack');
    goo.pop(pieceEl(one.id), { from: .97, peak: 1.02, duration: 200 });
    announce(`Abaco: ${abacusReading(one)}. Vale ${abacusValue(one)}.`);
    focusPiece(one.id);
  }

  function lineValueAt(clientX, svg) {
    const one = svg?.closest('.lav-piece') && find(svg.closest('.lav-piece').dataset.id);
    if (one?.kind !== 'linea') return null;
    const line = lineOf(one);
    const box = svg.getBoundingClientRect();
    if (!box.width) return null;
    const ratio = clamp((clientX - box.left) / box.width, 0, 1);
    const raw = line.min + ratio * (line.max - line.min);
    return clamp(Math.round(raw / line.step) * line.step, line.min, line.max);
  }

  // --- trascinamento --------------------------------------------------------
  board.addEventListener('pointerdown', event => {
    // La casella di testo nasce dove si tocca e si scrive subito.
    if (state.tool === 'text') { event.preventDefault(); addTextAt(boardPoint(event)); return; }
    // Gli strumenti di disegno prendono il foglio: penna, gomma, riga e punto
    // non spostano i pezzi, scrivono sopra il foglio.
    if (state.tool !== 'select') { startInk(event); return; }
    const bead = event.target.closest('[data-bead]');
    if (bead) {
      event.preventDefault();
      const [rod, index] = bead.dataset.bead.split(':').map(Number);
      beadAt(rod, index);
      return;
    }
    const element = event.target.closest('.lav-piece');
    const lineHit = event.target.closest('[data-line-hit]');
    const movingLine = state.lineMove && element && find(element.dataset.id)?.kind === 'linea';
    if (lineHit && !movingLine) {
      event.preventDefault();
      const svg = lineHit.closest('svg');
      const piece = lineHit.closest('.lav-piece');
      if (piece) select(piece.dataset.id);
      const value = lineValueAt(event.clientX, svg);
      if (value != null) lineTap(value);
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
    if (!element) {
      if (state.multi) startMarquee(event);
      else select(null);
      return;
    }
    event.preventDefault();
    select(element.dataset.id, state.multi || event.shiftKey);
    element.focus({ preventScroll: true });
    if (state.multi) { sound('tap'); return; }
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

  // --- riquadro di selezione multipla --------------------------------------
  function startMarquee(event) {
    event.preventDefault();
    const point = boardPoint(event);
    marqueeBox = { x0: point.x, y0: point.y, x1: point.x, y1: point.y };
    if (marquee) marquee.hidden = false;
    paintMarquee();
    try { board.setPointerCapture?.(event.pointerId); } catch {}
  }

  function paintMarquee() {
    if (!marquee || !marqueeBox) return;
    const { x0, y0, x1, y1 } = marqueeBox;
    marquee.style.left = `${Math.min(x0, x1)}%`;
    marquee.style.top = `${Math.min(y0, y1)}%`;
    marquee.style.width = `${Math.abs(x1 - x0)}%`;
    marquee.style.height = `${Math.abs(y1 - y0)}%`;
  }

  function endMarquee() {
    if (!marqueeBox) return;
    const { x0, y0, x1, y1 } = marqueeBox;
    const left = Math.min(x0, x1), right = Math.max(x0, x1);
    const top = Math.min(y0, y1), bottom = Math.max(y0, y1);
    const inside = state.pieces
      .filter(piece => piece.x >= left && piece.x <= right && piece.y >= top && piece.y <= bottom)
      .map(piece => piece.id);
    state.selection = [...new Set([...state.selection, ...inside])];
    marqueeBox = null;
    if (marquee) marquee.hidden = true;
    paintSelection();
    announce(inside.length ? `${inside.length} pezzi aggiunti alla selezione.` : 'Nessun pezzo nel riquadro.');
  }

  // La trama è la griglia su cui si posa: con l'allineamento acceso il centro
  // del pezzo va al centro di una casella della trama, quella che si vede.
  function paperCell() {
    const rect = board.getBoundingClientRect();
    const size = Number(state.paper?.size) || 22;
    return {
      x: Math.max(1, size / Math.max(1, rect.width) * 100),
      y: Math.max(1, size / Math.max(1, rect.height) * 100),
    };
  }

  board.addEventListener('pointermove', event => {
    if (state.tool !== 'select') { moveInk(event); return; }
    if (marqueeBox) {
      const point = boardPoint(event);
      marqueeBox.x1 = point.x; marqueeBox.y1 = point.y;
      paintMarquee();
      return;
    }
    if (!drag) return;
    const { rect, piece, hx, hy } = drag;
    let x = (event.clientX - rect.left - drag.dx) / rect.width * 100;
    let y = (event.clientY - rect.top - drag.dy) / rect.height * 100;
    if (state.snap) {
      const cell = paperCell();
      x = (Math.floor(x / cell.x) + .5) * cell.x;
      y = (Math.floor(y / cell.y) + .5) * cell.y;
    }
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
    if (piece.host && (Math.abs(x - beforeX) > 1 || Math.abs(y - beforeY) > 1)) {
      piece.host = undefined; piece.slot = undefined; piece.pan = undefined;
      delete piece.fit;
    }
    anchorPreview(event.clientX, event.clientY, piece);
  });

  const endDrag = event => {
    if (!drag) return;
    drag.element.classList.remove('dragging');
    hideAnchor();
    if (moved) {
      const { piece } = drag;
      if (pieceUnit(piece) && pieceUnit(piece) !== 'strumento') {
        const target = panAt(event.clientX, event.clientY, piece.id);
        if (target) {
          const balance = target.balance;
          piece.host = balance.id; piece.pan = target.pan; piece.slot = undefined;
          delete piece.fit;
          piece.x = clamp(balance.x + (target.pan === 'sx' ? -7 : 7), 6, 94);
          piece.y = clamp(balance.y + 8 + state.pieces.filter(item => item.host === balance.id && item.id !== piece.id).length * 3, 6, 94);
          save(); paintBoard(); sound('boing');
          goo.pop(pieceEl(piece.id), { from: .94, peak: 1.04 });
          const sides = balanceTotals(state.pieces, balance.id);
          announce(`Pezzo sul piatto ${target.pan === 'sx' ? 'sinistro' : 'destro'}: ${sides[target.pan]}${unitText(sides.unit || 'grammi')}.`);
          drag = null; moved = false;
          return;
        }
        const host = hostAt(event.clientX, event.clientY, piece);
        if (host?.kind === 'abaco') {
          feedAbacus(host, piece);
          drag = null; moved = false;
          return;
        }
        if (host && host.kind !== 'bilancia') {
          snapshot('anchor');
          piece.host = host.id;
          // La cella si sceglie da dove si lascia il pezzo; se è occupata si
          // cerca la più vicina libera, così lo spostamento resta prevedibile.
          const wanted = slotAt(event.clientX, event.clientY, host);
          piece.slot = wanted == null
            ? slotFor(piece, host, state.pieces)
            : freeSlotNear(host, wanted, piece.id);
          piece.pan = undefined;
          placeInHost(piece);
          paintBoard(); save(); sound('clack');
          goo.pop(pieceEl(piece.id), { from: .9, peak: 1.05 });
          announce(`Ancorato a ${ART.get(host.kind).label}, posto ${piece.slot + 1}.`);
          drag = null; moved = false;
          return;
        }
      }
      delete piece.fit;
      save(); paintBoard(); announce('Pezzo spostato.');
      goo.burstAt(pieceEl(piece.id), { count: 5, seed: `drop-${piece.kind}`, edge: 'right' });
      sound('whoosh');
    }
    drag = null; moved = false;
  };
  board.addEventListener('pointerup', event => {
    if (state.tool !== 'select') { endInk(); return; }
    if (marqueeBox) { endMarquee(); return; }
    endDrag(event);
  });
  board.addEventListener('pointercancel', event => {
    if (state.tool !== 'select') { endInk(); return; }
    if (marqueeBox) { marqueeBox = null; if (marquee) marquee.hidden = true; return; }
    endDrag(event);
  });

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

  function hostAt(clientX, clientY, piece) {
    let best = null, bestDistance = 48;
    for (const host of state.pieces) {
      if (host.id === piece.id || !HOST_GRID[host.kind]) continue;
      if (!hostAccepts(piece, host)) continue;
      const element = pieceEl(host.id);
      if (!element) continue;
      const box = element.getBoundingClientRect();
      const dx = Math.max(box.left - clientX, 0, clientX - box.right);
      const dy = Math.max(box.top - clientY, 0, clientY - box.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance < bestDistance) { best = host; bestDistance = distance; }
    }
    return best;
  }

  // Il posto che accoglierà il pezzo si accende già durante il trascinamento:
  // la trama dello strumento fa da guida, non da decorazione.
  function hideAnchor() {
    if (anchorPoint) anchorPoint.hidden = true;
    if (hotHost) {
      pieceEl(hotHost.id)?.classList.remove('anchor-host');
      hotHost = null;
    }
  }

  function anchorPreview(clientX, clientY, piece) {
    if (!anchorPoint) return;
    if (!piece || pieceUnit(piece) === 'strumento') { hideAnchor(); return; }
    const host = hostAt(clientX, clientY, piece);
    if (!host || !HOST_GRID[host.kind] || host.kind === 'bilancia' || host.kind === 'abaco') { hideAnchor(); return; }
    const element = pieceEl(host.id);
    const area = board.getBoundingClientRect();
    const box = element?.getBoundingClientRect();
    if (!box || !area.width || !area.height) { hideAnchor(); return; }
    const grid = HOST_GRID[host.kind];
    const wanted = slotAt(clientX, clientY, host);
    const slot = wanted == null ? slotFor(piece, host, state.pieces) : freeSlotNear(host, wanted, piece.id);
    if (slot == null) { hideAnchor(); return; }
    if (hotHost && hotHost.id !== host.id) pieceEl(hotHost.id)?.classList.remove('anchor-host');
    hotHost = host;
    element.classList.add('anchor-host');
    const inset = host.kind === 'griglia' ? .03 : .1;
    const cellW = box.width * (1 - inset * 2) / grid.cols;
    const cellH = box.height * (1 - inset * 2) / grid.rows;
    const col = slot % grid.cols, row = Math.floor(slot / grid.cols);
    anchorPoint.hidden = false;
    anchorPoint.dataset.slot = String(slot + 1);
    anchorPoint.style.left = `${(box.left - area.left + box.width * inset + col * cellW) / area.width * 100}%`;
    anchorPoint.style.top = `${(box.top - area.top + box.height * inset + row * cellH) / area.height * 100}%`;
    anchorPoint.style.width = `${cellW / area.width * 100}%`;
    anchorPoint.style.height = `${cellH / area.height * 100}%`;
  }

  // Chi arriva con il tasto Tab seleziona il pezzo che riceve il fuoco: le
  // frecce funzionano subito, senza un clic.
  root.addEventListener('focusin', event => {
    if (state.multi) return;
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
