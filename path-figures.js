// Static drawings of the *given data* for a clip question. Nothing here shows
// the result: the figure must be readable before the explanation, so it never
// labels the total, the distance or the missing part.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const moneySrc = (value) => {
  const file = value >= 5 ? `note-${value}euro-specimen.jpg` : `coin-${value}euro-italy.jpg`;
  return `./assets/euro/${file}`;
};

function choc() {
  const slab = () => Array.from({ length: 5 }, (_, i) => `<i class="sq${i === 4 ? ' last' : ''}"></i>`).join('');
  return `<div class="fig-choc" role="img" aria-label="Tavoletta di cioccolato divisa in due file da cinque quadratini">
    <div class="slab">${slab()}</div><div class="seam" aria-hidden="true"></div><div class="slab">${slab()}</div></div>`;
}

function beads(n, offset, capacity) {
  const unit = capacity === 50 ? 10 : 5;
  return Array.from({ length: n }, (_, i) => {
    const color = Math.floor((offset + i) / unit) % 2 ? 'green' : 'yellow';
    const sep = (i + 1) % 5 === 0 && i < n - 1 ? ' sep' : '';
    return `<i class="bead ${color}${sep}"></i>`;
  }).join('');
}

function tray(spec) {
  const groups = spec.groups || [];
  let offset = 0;
  const contents = groups.map((n) => {
    const group = `<span class="group">${beads(n, offset, spec.capacity)}
      <span class="group-count" aria-hidden="true">${n}</span></span>`;
    offset += n;
    return group;
  }).join('');
  return `<div class="fig-tray">
    <div class="necklace" role="img" aria-label="Collana con ${spec.capacity} posti, a gruppi di ${spec.capacity === 50 ? 10 : 5}">
      ${Array.from({ length: spec.capacity }, (_, i) => `<i class="slot${(i + 1) % 5 === 0 && i < spec.capacity - 1 ? ' sep' : ''}"></i>`).join('')}
    </div>
    <div class="tray-groups" role="img" aria-label="${esc(describeTray(groups))}">
      ${contents}
    </div></div>`;
}

function describeTray(groups) {
  return `Vassoio con gruppi di perline: ${groups.join(', ')}.`;
}

export function tenBlocks(n, { slots = false, color = '', loose = false } = {}) {
  const tens = loose ? 0 : Math.floor(n / 10);
  const units = loose ? n : n % 10;
  const description = `${tens} ${tens === 1 ? 'barra' : 'barre'} da dieci e ${units} ${units === 1 ? 'unità sciolta' : 'unità sciolte'}`;
  const cells = Array.from({ length: slots ? 10 : units }, (_, i) =>
    `<i class="ten-blocks-unit${i < units ? ' filled' : ''}"></i>`).join('');
  return `<span class="ten-blocks${color ? ` ten-blocks-${color}` : ''}" role="img" aria-label="${description}">
    ${'<i class="ten-blocks-rod"></i>'.repeat(tens)}${cells ? `<span class="ten-blocks-units">${cells}</span>` : ''}</span>`;
}

function bridge(spec) {
  const row = (n, color, label) => `<div class="bridge-row">
      <span class="bridge-label">${label}: ${n}</span>
      ${tenBlocks(n, { slots: true, color })}</div>`;
  return `<div class="fig-bridge">${row(spec.a, 'warm', 'Arancioni')}${row(spec.b, 'blue', 'Blu')}</div>`;
}

function grid(spec) {
  const aria = spec.filled
    ? `Griglia del cento con ${spec.filled} caselle occupate`
    : 'Griglia vuota con dieci righe da dieci e una linea dopo la quinta colonna';
  return `<div class="fig-grid" role="img" aria-label="${aria}">
    ${Array.from({ length: 100 }, (_, i) => `<i class="${i < (spec.filled || 0) ? 'on' : ''}${(i + 1) % 10 === 0 ? ' rowend' : ''}${i % 10 === 4 ? ' colend' : ''}"></i>`).join('')}</div>`;
}

function money(spec) {
  return `<div class="fig-money" role="img" aria-label="${spec.pieces.map((n) => `${n} euro`).join(', ')}">
    ${spec.pieces.map((n) => `<span class="coin ${n >= 5 ? 'note' : ''}"><img src="${moneySrc(n)}" alt="" draggable="false"><b>${n} €</b></span>`).join('')}</div>`;
}

function line(spec) {
  const min = spec.min ?? 0, max = spec.max, unit = spec.unit || '';
  const x = (n) => 24 + 372 * (n - min) / (max - min);
  const tick = max - min <= 30 ? 5 : 10;
  const ticks = Array.from({ length: Math.floor((max - min) / tick) + 1 }, (_, i) => min + i * tick);
  return `<div class="fig-line"><svg viewBox="0 0 420 92" role="img"
    aria-label="Linea dei numeri da ${min} a ${max}: partenza ${spec.from}${spec.to != null ? `, traguardo ${spec.to}` : ''}">
    <line class="axis" x1="24" x2="396" y1="62" y2="62"/>
    ${ticks.map((n) => `<line x1="${x(n)}" x2="${x(n)}" y1="${n % 10 === 0 ? 55 : 58}" y2="67"/>
      <text x="${x(n)}" y="84">${n}</text>`).join('')}
    ${spec.to != null ? `<rect class="goal" x="${x(spec.to) - 5}" y="57" width="10" height="10"/>` : ''}
    <circle class="start" cx="${x(spec.from)}" cy="62" r="5"/>
    <text class="point" x="${x(spec.from)}" y="42">${spec.from}${unit}</text>
    ${spec.to != null ? `<text class="point goaltext" x="${x(spec.to)}" y="42">${spec.to}${unit}</text>` : ''}
  </svg></div>`;
}

export function figureHtml(spec) {
  if (!spec) return '';
  switch (spec.kind) {
    case 'choc': return choc();
    case 'tray': return tray(spec);
    case 'bridge': return bridge(spec);
    case 'grid': return grid(spec);
    case 'money': return money(spec);
    case 'line': return line(spec);
    default: return '';
  }
}

export function describeFigure(spec) {
  if (!spec) return '';
  switch (spec.kind) {
    case 'choc': return 'Due file da cinque quadratini, divise dal solco centrale. Nessun numero scritto.';
    case 'tray': return `${describeTray(spec.groups)} La collana ha ${spec.capacity} posti.`;
    case 'bridge': return `${spec.a} cubetti arancioni e ${spec.b} blu, con la fila da dieci da completare.`;
    case 'grid': return spec.filled
      ? `Griglia del cento con ${spec.filled} caselle occupate su cento.`
      : 'Griglia vuota: dieci righe da dieci, con la linea dopo la quinta colonna.';
    case 'money': return `Pezzi da ${spec.pieces.map((n) => `${n} €`).join(', ')}.`;
    case 'line': return `Linea dei numeri da ${spec.min ?? 0} a ${spec.max}. Partenza a ${spec.from}${spec.to != null ? `, traguardo a ${spec.to}` : ''}.`;
    default: return '';
  }
}
