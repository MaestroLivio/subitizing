function node(tag, text, props = {}) {
  return Object.assign(document.createElement(tag), { textContent: text, ...props });
}

function button(text, action) {
  const control = node('button', text, { type: 'button', className: 'btn' });
  control.addEventListener('click', action);
  return control;
}

function group(root, title) {
  const section = node('section', '', { className: 'material-manipulation' });
  section.append(node('h2', title));
  root.append(section);
  return section;
}

function grid(root, model) {
  const section = group(root, 'Segna il prezzo nello schieramento');
  const drawing = node('div', '', { className: 'material-grid' });
  drawing.style.setProperty('--cols', model.columns);
  drawing.setAttribute('role', 'img');
  const status = node('p', '', { className: 'meta' });
  status.setAttribute('role', 'status');
  const controls = node('div', '', { className: 'actions' });
  const input = node('input', '', { id: 'material-shaded', type: 'number', min: 0, max: model.capacity, step: 1 });
  const label = node('label', 'Caselle da segnare', { htmlFor: input.id });
  label.append(input);
  let amount = 0;
  const cells = Array.from({ length: model.capacity }, () => node('span', ''));
  drawing.append(...cells);

  function set(value) {
    amount = Math.max(0, Math.min(model.capacity, value));
    input.value = amount;
    cells.forEach((cell, index) => cell.classList.toggle('filled', index < amount));
    drawing.setAttribute('aria-label', `Schieramento da ${model.capacity} caselle, ${amount} segnate.`);
    status.textContent = `${amount} caselle segnate. Osserva le caselle bianche per trovare il resto.`;
  }
  controls.append(button(`−${model.columns}`, () => set(amount - model.columns)), label,
    button(`+${model.columns}`, () => set(amount + model.columns)));
  input.addEventListener('change', () => set(Number.isInteger(input.valueAsNumber) ? input.valueAsNumber : amount));
  section.append(node('p', 'Segna il prezzo. Usa le file intere quando puoi, poi scrivi l’operazione che dà il resto.'),
    drawing, controls, status);
  set(0);
  return { check: () => amount === model.amount, reset: () => set(0) };
}

function numberLine(root, model) {
  const section = group(root, 'Disegna i salti');
  const drawing = node('div', '', { className: 'material-line' });
  const status = node('p', '', { className: 'meta' });
  status.setAttribute('role', 'status');
  const input = node('input', '', { id: 'material-destination', type: 'number', min: model.domain[0], max: model.domain[1], step: 1 });
  const label = node('label', 'Numero a cui saltare', { htmlFor: input.id });
  label.append(input);
  const [lo, hi] = model.domain;
  const x = value => 38 + (value - lo) / (hi - lo) * 584;
  let jumps = [];

  function show() {
    const arrows = [...model.arrows, ...jumps];
    const ends = [...new Set([...model.marks, ...arrows.flat()])];
    const marks = Array.from({ length: hi - lo + 1 }, (_, index) => {
      const value = lo + index;
      const size = value % 10 === 0 || ends.includes(value) ? 9 : 4;
      return `<line x1="${x(value)}" y1="${75 - size}" x2="${x(value)}" y2="${75 + size}" stroke="currentColor"/>`;
    });
    const positions = ends.sort((a, b) => a - b).map((value, i) => `
      <circle cx="${x(value)}" cy="75" r="4" fill="currentColor"/><text x="${x(value)}" y="${i % 2 ? 110 : 99}">${value}</text>`);
    const paths = arrows.map(([a, b], i) => {
      const height = 30 + 8 * (i % 3);
      const style = b < a ? 'stroke-dasharray="7 4"' : '';
      return `<path d="M${x(a)},66 Q${(x(a) + x(b)) / 2},${66 - height} ${x(b)},66" fill="none"
        stroke="currentColor" stroke-width="2.5" ${style} marker-end="url(#material-arrow)"/>`;
    });
    drawing.innerHTML = `<svg viewBox="0 0 660 118" role="img" aria-label="Linea da ${lo} a ${hi}. ${arrows.length} salti tracciati.">
      <defs><marker id="material-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0 7 3 0 6Z" fill="currentColor"/></marker></defs>
      <path d="M38 75H622" stroke="currentColor" stroke-width="2"/>
      ${marks.join('')}${paths.join('')}${positions.join('')}</svg>`;
    status.textContent = arrows.length
      ? 'Salti: ' + arrows.map(([a, b]) => `da ${a} a ${b} (${b > a ? '+' : '−'}${Math.abs(b - a)})`).join('; ') + '.'
      : `Partenza: ${model.start}.`;
  }

  function add() {
    const start = jumps.at(-1)?.[1] ?? model.start;
    const end = input.valueAsNumber;
    if (!Number.isInteger(end) || end < lo || end > hi || end === start) {
      status.textContent = `Scegli un numero intero tra ${lo} e ${hi}, diverso da ${start}.`;
      return;
    }
    if (jumps.length >= 5) { status.textContent = 'Hai già tracciato cinque salti. Annullane uno per cambiare percorso.'; return; }
    jumps.push([start, end]);
    input.value = '';
    show();
  }
  const controls = node('div', '', { className: 'actions' });
  controls.append(label, button('Traccia il salto', add),
    button('Annulla l’ultimo', () => { jumps.pop(); show(); }));
  input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); add(); } });
  section.append(node('p', 'Leggi la partenza e scegli i tuoi salti. Poi spiega perché hai scelto proprio quella tappa.'), drawing, controls, status);
  show();
  return { reset: () => { jumps = []; input.value = ''; show(); } };
}

export function bindManipulation(root, model) {
  return model.kind === 'grid' ? grid(root, model) : numberLine(root, model);
}

function paintBalance(root, name, trial, outcome) {
  const left = outcome === 'poco' ? 23 : outcome === 'troppo' ? -23 : 0;
  const text = outcome === 'poco' ? 'Scende il piatto dell’oggetto.'
    : outcome === 'troppo' ? 'Scende il piatto dei pesetti.'
      : outcome === 'uguale' ? 'I piatti sono in equilibrio.' : 'Scegli il primo peso.';
  function pan(x, y, label) {
    return `<path d="M${x} ${y} l-70 66h140z" fill="#eef5f7" stroke="#587585" stroke-width="2"/>
      <rect x="${x - 71}" y="${y + 60}" width="142" height="10" rx="4" fill="#20425a"/>
      <text x="${x}" y="${y + 52}">${label}</text>`;
  }
  const safeName = name.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  root.innerHTML = `<svg viewBox="0 0 540 192" role="img" aria-label="${text}">
    <path d="M270 58v112m-33 0h66" stroke="#20425a" stroke-width="7" stroke-linecap="round"/>
    <path d="M123 ${58 + left} L417 ${58 - left}" stroke="#20425a" stroke-width="6" stroke-linecap="round"/>
    ${pan(123, 58 + left, safeName)}${pan(417, 58 - left, trial === null ? 'Pesetti' : `${trial} g`)}
    <circle cx="270" cy="58" r="7" fill="#20425a"/>
  </svg>`;
}

export function bindSimulator(root, { name, target, weights }) {
  const section = group(root, 'Prova sulla bilancia');
  const drawing = node('div', '', { className: 'material-balance' });
  const choices = node('div', '', { className: 'actions' });
  const status = node('p', '', { className: 'note' });
  status.setAttribute('role', 'status');
  const history = node('ol', '', { className: 'material-tries' });
  const prediction = node('input', '', { type: 'text', maxLength: 180 });
  const predictionLabel = node('label', 'Prima della prova: quale piatto pensi che scenderà, e perché? (facoltativo)');
  predictionLabel.append(prediction);
  let low = null;
  let high = null;
  let achieved = false;
  const knobs = weights.map(weight => ({ weight, control: button(`${weight} g`, () => tryWeight(weight)) }));

  function show(at = null, result = '') {
    paintBalance(drawing, name, at, result);
    for (const { control, weight } of knobs) {
      control.disabled = achieved || (low !== null && weight <= low) || (high !== null && weight >= high);
    }
    if (achieved) status.textContent = `Equilibrio: la misura è ${at} g.`;
    else if (at === null) status.textContent = 'Scegli un peso. Osserva quale piatto scende.';
    else {
      const limits = low !== null && high !== null ? `tra ${low} g e ${high} g`
        : low !== null ? `più di ${low} g` : `meno di ${high} g`;
      status.textContent = `${result === 'poco' ? 'Scende l’oggetto: i pesetti non bastano.' : 'Scendono i pesetti: pesano troppo.'} Cerca ${limits}.`;
    }
  }
  function tryWeight(weight) {
    let result;
    let text;
    if (weight === target) {
      achieved = true; result = 'uguale'; text = 'equilibrio';
    } else if (weight < target) {
      low = weight; result = 'poco'; text = 'troppo poco';
    } else {
      high = weight; result = 'troppo'; text = 'troppo';
    }
    const guess = prediction.value.trim();
    history.append(node('li', `${weight} g: ${text}.${guess ? ` La tua previsione: ${guess}` : ''}`));
    prediction.value = '';
    show(weight, result);
    const next = knobs.find(({ control }) => !control.disabled)?.control;
    (next || reset).focus({ preventScroll: true });
  }
  const reset = button('Ricomincia', () => {
    low = high = null;
    achieved = false;
    prediction.value = '';
    history.replaceChildren();
    show();
    knobs[0].control.focus();
  });
  section.append(drawing, predictionLabel, choices, status,
    node('p', 'Per scegliere la prossima prova, usa il peso più alto che era troppo poco e quello più basso che era troppo.'),
    node('h3', 'Tentativi fatti'), history, reset);
  choices.append(...knobs.map(({ control }) => control));
  show();
}
