export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = (parts) => parts.reduce((total, part) => total + part, 0);
const signed = (n) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`;
const action = (label, name, value = '') => `<button type="button" class="btn small" data-action="${name}" data-value="${value}">${label}</button>`;

function frame(count, size, chocolate = false) {
  const columns = size === 100 ? 10 : 5;
  return `<div class="play-frame ${chocolate ? 'play-chocolate' : ''}" style="--cells:${columns}" role="img" aria-label="${Math.min(count, size)} posti occupati su ${size}">
    ${Array.from({ length: size }, (_, i) => `<i${i < count ? ' class="filled"' : ''}></i>`).join('')}</div>`;
}

function blocks(n) {
  const bars = Math.floor(n / 10);
  return `<span class="play-blocks" role="img" aria-label="${n} cubetti">${'<i class="ten"></i>'.repeat(bars)}${'<i></i>'.repeat(n % 10)}</span>`;
}

export function moneyImage(value) {
  if (![1, 2, 5, 10, 20, 50, 100].includes(value)) return '';
  const file = value >= 5 ? `note-${value}euro-specimen.jpg` : `coin-${value}euro-italy.jpg`;
  return `<img class="money-image" src="./assets/euro/${file}" alt="" draggable="false">`;
}

export function playObjects(root, spec, state, save) {
  const initial = spec.initial || [];
  const quantity = (n) => `${n}${spec.money ? ' €' : ''}`;
  const palette = spec.source;
  const asPiece = (n) => spec.money ? moneyImage(n) : '';
  const controls = palette.map((n) => {
    const verb = spec.groups ? 'Sposta' : 'Aggiungi';
    const name = spec.money && n >= 5 ? `banconota da ${quantity(n)}` : spec.money ? `moneta da ${quantity(n)}` : quantity(n);
    return `<button type="button" class="artifact-piece ${spec.money ? 'money-piece' : 'number-block'}" draggable="true"
      data-action="add" data-value="${n}" aria-label="${verb} ${name}">${spec.money ? asPiece(n) : blocks(n)}<strong>${spec.groups ? 'Sposta ' : '+'}${quantity(n)}</strong></button>`;
  }).join('');
  root.innerHTML += `<div class="artifact-builder">
    <div class="play-given"></div>
    <p class="meta">Arrivo · vassoio</p>
    <div class="artifact-tray" role="group" aria-label="Composizione sul vassoio"></div>
    <p class="artifact-total" aria-live="polite"></p>
    <p class="meta">Partenza · pezzi disponibili</p>
    <div class="artifact-sources" role="group" aria-label="Pezzi disponibili">${controls}</div>
    <div class="line-controls">
      ${spec.exchange ? action('Scambia con una barra', 'exchange') : ''}
      ${action('Annulla', 'undo')}${action('Svuota', 'reset')}${action('Verifica', 'check')}
    </div>
    <p class="play-feedback" role="status"></p>
  </div>`;
  const tray = root.querySelector('.artifact-tray');
  const feedback = root.querySelector('.play-feedback');
  const paletteButtons = root.querySelectorAll('.artifact-sources button');
  const fixed = (values) => values.map((n) => `<span class="given-piece">${asPiece(n) || (spec.money ? '' : blocks(n))}<span>${quantity(n)}</span></span>`).join('');
  const initialModel = root.querySelector('.play-given');
  const pieces = () => [...initial, ...(state.pieces || [])];
  const total = () => sum(pieces());
  const draw = () => {
    const picked = state.pieces || [];
    if (spec.groups) {
      const shift = sum(picked);
      const left = spec.groups[0] + shift, right = spec.groups[1] - shift;
      initialModel.innerHTML = `<div class="block-pair"><div><strong>Arancioni: ${left}</strong>${blocks(left)}</div><div><strong>Blu: ${right}</strong>${blocks(right)}</div></div>`;
      tray.innerHTML = spec.frame ? frame(left, spec.frame) : `<strong>${left} + ${right} = □</strong>`;
    } else {
      const given = spec.given || [];
      initialModel.innerHTML = given.some(Array.isArray)
        ? `<div class="block-pair">${given.map((group) => `<div>${fixed(group)}</div>`).join('')}</div>`
        : given.length ? `<div class="play-composition">${fixed(given)}</div>` : '';
      if (state.first) {
        initialModel.innerHTML += `<div><strong>Prima composizione · ${spec.target} €</strong><div class="play-composition">${fixed(state.first)}</div></div>`;
      }
      if (spec.frame) {
        const grid = frame(total(), spec.frame, spec.material === 'chocolate');
        tray.innerHTML = spec.money ? `${grid}<div class="play-composition">${fixed(picked)}</div>` : grid;
      } else {
        tray.innerHTML = fixed(state.exchanged ? [10, 10, 10, 10, 10, 10] : pieces()) || 'Il vassoio è vuoto.';
      }
    }
    root.querySelector('.artifact-total').textContent = spec.groups
      ? `Hai spostato ${sum(picked)} cubetti in tutto.`
      : `Sul vassoio: ${quantity(total())}.`;
    feedback.textContent = state.message || '';
    paletteButtons.forEach((button) => {
      const value = Number(button.dataset.value);
      const overTarget = spec.money && spec.target != null && total() + value > spec.target;
      button.disabled = Boolean(state.done || overTarget || state.first && value === 10);
    });
    const exchange = root.querySelector('[data-action="exchange"]');
    if (exchange) exchange.disabled = total() !== spec.target || Boolean(state.exchanged);
    root.querySelector('[data-action="undo"]').disabled = !picked.length;
    root.querySelector('[data-action="check"]').disabled = Boolean(state.done);
    save();
  };
  const add = (n) => {
    if (state.done || !palette.includes(n) || state.first && n === 10) return;
    const picked = state.pieces || [];
    const after = spec.groups ? spec.groups[0] + sum(picked) + n : spec.limit ? sum(initial) + n : total() + n;
    if (spec.groups && sum(picked) + n > spec.groups[1] || after > (spec.frame || 100)) {
      state.message = 'Il blocco non entra. Prova con un blocco più piccolo.';
    } else if (spec.money && spec.target != null && after > spec.target) {
      state.message = 'Supereresti l’importo: scegli un taglio più piccolo.';
    } else {
      state.pieces = spec.limit ? [n] : [...picked, n];
      state.exchanged = false;
      state.message = '';
    }
    draw();
  };
  const finish = () => {
    const picked = state.pieces || [];
    const result = spec.groups ? spec.groups[0] + sum(picked) : total();
    if (!picked.length || result !== spec.target) {
      state.message = 'Non ancora. Confronta il vassoio con la domanda; puoi annullare una mossa e riprovare.';
    } else if (spec.exchange && !state.exchanged) {
      state.message = 'Ora puoi scambiare le dieci unità con una barra.';
    } else if (spec.uniform && new Set(picked).size !== 1) {
      state.message = 'Hai raggiunto il valore. Ora prova usando un solo tipo di taglio.';
    } else if (spec.twice && !state.first) {
      state.first = [...picked];
      state.pieces = [];
      state.message = 'Prima composizione riuscita. Ora componi lo stesso importo senza usare la banconota da 10 €.';
    } else if (state.first && [...state.first].sort().join() === [...picked].sort().join()) {
      state.message = 'Hai scelto gli stessi tagli. Trova un secondo modo di pagare.';
    } else {
      state.done = true;
      state.solved = true;
      state.message = spec.answer;
    }
  };
  root.querySelector('.artifact-builder').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'add': add(Number(button.dataset.value)); return;
      case 'undo': state.pieces?.pop(); state.done = false; state.exchanged = false; state.message = ''; break;
      case 'reset': Object.keys(state).forEach((key) => delete state[key]); break;
      case 'exchange': state.exchanged = true; state.message = 'Una nuova barra occupa il posto delle dieci unità.'; break;
      case 'check': finish(); break;
    }
    draw();
    if (button.disabled) (state.done ? feedback : root.querySelector('.artifact-sources button:not(:disabled)'))?.focus();
  });
  feedback.tabIndex = -1;
  paletteButtons.forEach((button) => button.addEventListener('dragstart', (event) => {
    event.dataTransfer.setData('application/x-colpo-piece', button.dataset.value);
  }));
  tray.addEventListener('dragover', (event) => event.preventDefault());
  tray.addEventListener('drop', (event) => {
    event.preventDefault();
    add(Number(event.dataTransfer.getData('application/x-colpo-piece')));
  });
  draw();
}

export function playLine(root, spec, state, save) {
  const min = spec.min ?? 0;
  const start = () => state.from ?? spec.from;
  const position = () => start() == null ? null : start() + sum(state.hops || []);
  const clock = (n) => `${10 + Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const label = (n) => spec.format === 'clock' ? clock(n) : `${n}${spec.unit || ''}`;
  const jumpLabel = (n) => `${signed(n)}${spec.format === 'clock' ? ' min' : spec.unit || ''}`;
  const feedbackFor = (message) => { state.message = message; };
  const startOptions = spec.starts
    ? `<div class="line-controls" role="group" aria-label="Punto di partenza">${spec.starts.map((n) => action(`Parti da ${label(n)}`, 'start', n)).join('')}</div>` : '';
  const jumpOptions = spec.jumps.map((n) => action(`<span aria-hidden="true">${jumpLabel(n)}</span><span class="sr-only">Salta ${n > 0 ? 'avanti' : 'indietro'} di ${Math.abs(n)}${spec.format === 'clock' ? ' minuti' : spec.unit || ''}</span>`, 'jump', n)).join('');
  root.innerHTML += `<div class="number-line-practice">
    <p class="play-equation">${esc(spec.equation)}</p>
    ${spec.context ? `<p>${esc(spec.context)}</p>` : ''}
    ${startOptions}
    <div class="play-line-graphic"></div>
    <p class="line-status"></p>
    <div class="line-controls" role="group" aria-label="Salti sulla linea">
      ${jumpOptions}${spec.repeat ? action(`Ripeti +5 ${spec.repeat} volte`, 'repeat') : ''}
    </div>
    <details class="jump-history"><summary>Rileggi i tuoi salti</summary><ol></ol></details>
    <p class="first-trail"></p>
    <div class="line-controls">
      ${action('Annulla l’ultimo salto', 'undo')}${action('Ricomincia', 'reset')}
      ${action('Mostra un indizio', 'hint')}${action('Verifica', 'check')}
    </div><p class="play-feedback" role="status" tabindex="-1"></p>
  </div>`;
  const graphic = root.querySelector('.play-line-graphic');
  const status = root.querySelector('.line-status');
  const feedback = root.querySelector('.play-feedback');
  const pointX = (n) => 22 + 376 * (n - min) / (spec.max - min);
  const x = (n) => pointX(n).toFixed(2);
  const trail = () => (state.hops || []).reduce((points, hop) => [...points, points.at(-1) + hop], [start()]);
  const draw = () => {
    const current = position();
    const hops = state.hops || [];
    const points = trail();
    const tickStep = spec.max - min <= 30 ? 1 : 5;
    const labelStep = spec.max - min <= 30 ? 5 : 10;
    const ticks = Array.from({ length: Math.floor((spec.max - min) / tickStep) + 1 }, (_, i) => min + i * tickStep);
    const top = 142;
    const arcs = hops.slice(-8).map((hop, i, displayed) => {
      const from = points[hops.length - displayed.length + i], to = from + hop;
      const height = 37 + (i % 4) * 23;
      const midpoint = (pointX(from) + pointX(to)) / 2;
      const y = top - height;
      return `<g class="${hop > 0 ? 'forward-jump' : 'backward-jump'}">
        <path d="M${x(from)},${top - 4} C${x(from)},${y} ${x(to)},${y} ${x(to)},${top - 8}" marker-end="url(#jump-arrow)"/>
        <text x="${midpoint}" y="${top - height * .77 - 3}">${signed(hop)}</text></g>`;
    }).join('');
    graphic.innerHTML = `<svg viewBox="0 0 420 166" aria-hidden="true">
      <defs><marker id="jump-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z"/></marker></defs>
      <line class="axis" x1="22" x2="398" y1="${top}" y2="${top}"/>
      ${ticks.map((n) => `<line x1="${x(n)}" x2="${x(n)}" y1="${n % 5 === 0 ? top - 7 : top - 3}" y2="${top + 4}"/>
        ${n % labelStep === 0 ? `<text x="${x(n)}" y="${top + 18}">${label(n).replace(spec.unit || '∅', '')}</text>` : ''}`).join('')}
      ${spec.to == null ? '' : `<rect class="line-goal" x="${pointX(spec.to) - 5}" y="${top - 5}" width="10" height="10"/>`}
      ${arcs}${current == null ? '' : `<circle class="line-current" cx="${x(current)}" cy="${top}" r="5"/>`}
    </svg>`;
    status.textContent = current == null ? `Arrivo: ${label(spec.to)}. Scegli la partenza.`
      : `${hops.length ? 'Il tuo arrivo' : 'Partenza'}: ${label(current)}.${spec.to != null ? ` Traguardo: ${label(spec.to)}.` : ''}${hops.length ? ` ${hops.length} ${hops.length === 1 ? 'salto' : 'salti'}.` : ''}`;
    root.querySelector('.jump-history ol').innerHTML = hops.map((hop, i) => `<li>${label(points[i])} ${jumpLabel(hop)} → ${label(points[i + 1])}</li>`).join('') || '<li>Non hai ancora fatto salti.</li>';
    root.querySelector('.first-trail').textContent = state.first ? `Primo percorso: ${state.first.map(jumpLabel).join(', ')}.` : '';
    feedback.textContent = state.message || '';
    root.querySelectorAll('[data-action="start"]').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.value) === start())));
    root.querySelectorAll('[data-action="jump"]').forEach((button) => { button.disabled = current == null || Boolean(state.done); });
    root.querySelector('[data-action="undo"]').disabled = !hops.length;
    root.querySelector('[data-action="check"]').disabled = Boolean(state.done);
    save();
  };
  const move = (n) => {
    if (position() == null || state.done) return;
    const next = position() + n;
    if (next < min || next > spec.max || spec.to != null && !spec.compare && next > spec.to) {
      feedbackFor(spec.to != null && next > spec.to ? 'Quel salto supererebbe il traguardo.' : 'Quel salto uscirebbe dalla linea.');
      return;
    }
    const hops = state.hops || [];
    if (hops.length >= (spec.limit ?? 24)) {
      feedbackFor('Prova un percorso più breve: annulla un salto o ricomincia.');
      return;
    }
    state.hops = [...hops, n];
    feedbackFor(`Da ${label(position() - n)}, ${n > 0 ? 'avanti' : 'indietro'} di ${Math.abs(n)}: ora sei a ${label(position())}.`);
  };
  const verify = () => {
    const hops = state.hops || [];
    const points = trail();
    let waypoint = 0;
    for (const point of points.slice(1)) if (point === spec.via?.[waypoint]) waypoint++;
    if (!hops.length || position() !== spec.goal || spec.requiredStart != null && start() !== spec.requiredStart) {
      feedbackFor('Non ancora. Controlla da dove parti e quanto ti fanno avanzare o arretrare i salti.');
      return;
    }
    if (waypoint !== (spec.via?.length || 0) || spec.exactJumps && hops.length !== spec.exactJumps) {
      feedbackFor('L’arrivo è giusto. Per questa prova usa anche la tappa o il numero di salti richiesto.');
      return;
    }
    if (spec.strategies && (state.first ? !hops.some((n) => n < 0) : !points.slice(1, -1).some((n) => n % 10 === 0))) {
      feedbackFor(state.first ? 'Prova un percorso che includa una correzione all’indietro.' : 'Prova a fermarti a una decina intera.');
      return;
    }
    if (spec.compare && !state.first) {
      state.first = [...hops];
      state.hops = [];
      feedbackFor('Primo percorso riuscito. Inventa ora un percorso diverso.');
    } else if (state.first?.join() === hops.join()) {
      feedbackFor('Questi salti sono uguali ai precedenti. Prova a cambiare percorso.');
    } else {
      state.done = true;
      state.solved = true;
      feedbackFor(spec.answer);
    }
  };
  root.querySelector('.number-line-practice').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const value = Number(button.dataset.value);
    switch (button.dataset.action) {
      case 'start': Object.keys(state).forEach((key) => delete state[key]); state.from = value; break;
      case 'jump': move(value); break;
      case 'repeat': if (!state.hops?.length) for (let i = 0; i < spec.repeat; i++) move(5); break;
      case 'undo': state.hops?.pop(); state.done = false; feedbackFor('Ultimo salto annullato.'); break;
      case 'reset': Object.keys(state).forEach((key) => delete state[key]); break;
      case 'hint': feedbackFor(spec.to != null ? 'Indica la partenza e il traguardo. In quale direzione devi andare?' : 'Guarda le tacche più grandi: puoi usare un gruppo intero invece di molti salti piccoli?'); break;
      case 'check': verify(); break;
    }
    draw();
    if (button.disabled) feedback.focus({ preventScroll: true });
  });
  draw();
}
