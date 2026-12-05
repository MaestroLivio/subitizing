import { drawMediatorArt } from './art.js';
import { esc, moneyImage } from './path-play.js';
import { tenBlocks } from './path-figures.js';
import { balanceArt, groupsArt, icon } from './avventura-arte.js';
import { matches } from './materiali.js';
import { distractors } from './avventura-difficolta.js';

const sum = values => values.reduce((total, value) => total + value, 0);
const signed = value => `${value < 0 ? '−' : '+'}${Math.abs(value)}`;
const control = (label, cmd, value = '', rest = '') =>
  `<button type="button" class="av-button av-move ${rest}" data-cmd="${cmd}" data-value="${esc(value)}">${label}</button>`;
const active = (label, cmd, value) => control(label, cmd, value, 'av-main');
const undo = control('Annulla', 'undo');
const check = active('Verifica', 'submit');
const keypad = extras => `<div class="av-keypad">${Array.from({ length: 10 }, (_, n) => control(n, 'digit', n)).join('')}
  ${extras.map(key => control(key, 'symbol', key)).join('')}</div>`;
const blocks = (value, currency) => currency
  ? `<span class="av-money">${moneyImage(value)}<b>${value} €</b></span>`
  : `<span class="av-blocks" aria-hidden="true">${tenBlocks(value)}</span><b>${value}</b>`;
const label = (value, unit) => `${esc(value)}${unit ? ` ${esc(unit.trim())}` : ''}`;
const numberChoices = q => {
  const unit = String(q.field?.answer ?? '').match(/\s+(kg|cm|g|€)$/)?.[1] || q.unit;
  const options = q.choices || distractors(q);
  return `<div class="av-choices">${options.map(value => control(label(value, unit), 'value', value)).join('')}</div>
    <div class="av-moves">${control('Usa il tastierino', 'keypad')}</div>`;
};

function visualDescription(spec) {
  const count = spec.n;
  if (Number.isInteger(count) && count >= 5) {
    const groups = Math.floor(count / 5), rest = count % 5;
    return `Gruppi completi da cinque: ${groups}. ${rest ? `Altri elementi nel gruppo incompleto: ${rest}.` : 'Nessun gruppo incompleto.'}`;
  }
  return 'Rappresentazione della quantità';
}

function lineArt(spec, hops) {
  const start = spec.from;
  const low = spec.min || 0;
  const x = n => 22 + (n - low) / (spec.max - low) * 356;
  const marks = [...new Set([low, start, spec.max, ...hops, ...(spec.references || []), ...(spec.to == null ? [] : [spec.to])])].sort((a, b) => a - b);
  const current = hops.at(-1) ?? start;
  return `<svg class="av-numberline" viewBox="0 0 400 74" role="img" aria-label="Partenza ${start}; ora sei a ${current}">
    <path d="M22 42h356" stroke="#326b75" stroke-width="2"/>
    ${marks.map((n, i) => `<path d="M${x(n)} 35v14" stroke="${spec.references?.includes(n) ? '#9055a9' : '#326b75'}" stroke-width="${spec.references?.includes(n) ? 4 : 2}"/><text x="${x(n)}" y="${i % 2 ? 72 : 60}" text-anchor="middle" fill="#24374e" font-size="12">${n}</text>`).join('')}
    ${hops.map((n, i) => { const from = i ? hops[i - 1] : start; return `<path d="M${x(from)} 37Q${(x(n) + x(from)) / 2} ${7 + i % 3 * 7} ${x(n)} 37" fill="none" stroke="#8c5bb7" stroke-width="2"/>`; }).join('')}
    <circle cx="${x(current)}" cy="42" r="6" fill="#f3bd56" stroke="#24374e" stroke-width="2"/>
  </svg>`;
}

function renderBuild(spec, input, theme, physical) {
  const picked = input.picked || [];
  const start = spec.groups?.[0] ?? sum(spec.initial || []);
  const total = start + sum(picked);
  const amount = input.exchanged && spec.exchange
    ? `${Math.floor(total / 10)} barre da dieci`
    : `${total}${spec.money ? ' €' : ''}`;
  const other = spec.groups && spec.groups[1] - sum(picked);
  const capacity = spec.frame || 10;
  const given = spec.given && !spec.money ? `<div class="av-given ${theme === 'dragon' ? 'av-nest-given' : ''}"><span>Da riprodurre</span>${spec.given.map(value =>
    `<span>${Array.from({ length: value }, () => '<i></i>').join('')}</span>`).join('')}</div>` : '';
  return `<div class="av-model">${given}${spec.money ? `<div class="av-model-money">${picked.map(value => blocks(value, true)).join('')}</div>` :
     physical ? `<div class="av-model-bands"><span>${spec.groups ? 'Gruppo arancione' : 'Nel vassoio'} ${tenBlocks(total, { loose: spec.exchange && !input.exchanged })}</span>
       ${spec.groups ? `<span>Gruppo blu ${tenBlocks(other, { color: 'blue' })}</span>` : ''}</div>` :
     spec.frame ? groupsArt(Math.min(capacity, total), capacity, theme) :
      `<div class="av-model-bands"><span>${spec.groups ? 'Gruppo arancione' : 'Nel vassoio'} <strong>${amount}</strong></span>
      ${spec.groups ? `<span>Gruppo blu <strong>${other}</strong></span>` : ''}</div>`}
    ${spec.frame || spec.money ? `<div class="av-model-caption">Nel vassoio: <b>${amount}</b>${spec.groups ? ` · Restano blu: <b>${other}</b>` : ''}</div>` : ''}
    </div><div class="av-choices">${spec.source.map(value => control(`${blocks(value, spec.money)}`, 'piece', value)).join('')}</div>
    <div class="av-moves">${undo}${spec.exchange ? control('Scambia dieci unità', 'exchange') : ''}${check}</div>`;
}

function editableLine(spec, input, review = false) {
  const hops = input.hops || [];
  const [min, max] = spec.domain;
  const x = n => 22 + (n - min) / (max - min) * 356;
  const labels = [...new Set([...spec.marks, ...hops, spec.start])].sort((a, b) => a - b);
  const moves = [...spec.arrows, ...hops.map((n, i) => [i ? hops[i - 1] : spec.start, n])];
  return `<div class="av-model"><svg class="av-numberline" viewBox="0 0 400 74" role="img"
    aria-label="${esc(`Partenza ${spec.start}. ${moves.map(([a, b]) => `Salto da ${a} a ${b}`).join('. ')}`)}">
      <path d="M22 43h356" stroke="#326b75" stroke-width="2"/>
      ${labels.map((n, i) => `<path d="M${x(n)} 35v16" stroke="#326b75" stroke-width="2"/><text x="${x(n)}" y="${i % 2 ? 72 : 60}" text-anchor="middle" fill="#24374e" font-size="12">${n}</text>`).join('')}
      ${moves.map(([a, b], i) => `<path d="M${x(a)} 37Q${(x(a) + x(b)) / 2} ${7 + i % 3 * 7} ${x(b)} 37l${b > a ? '-5 -5' : '5 -5'}" fill="none" stroke="${i >= spec.arrows.length ? '#864fa8' : '#557982'}" stroke-width="2"/>`).join('')}
      </svg><p class="av-model-caption">${moves.length ? moves.map(([a, b]) => `${a} → ${b}`).join(' · ') : `Partenza: ${spec.start}`}</p></div>
      ${review ? '' : `<label class="av-line-entry">Arrivo del prossimo salto <input type="number" inputmode="numeric" min="${min}" max="${max}" data-edit="landing" value="${esc(input.landing || '')}"></label>
      <div class="av-moves">${control('Traccia il salto', 'land')}${undo}${active('Confronta i salti', 'submit')}</div>`}`;
}

function stimulus({ visual, theme }) {
  if (!visual) return '';
  if (theme && ['eggs', 'eggq', 'dots'].includes(visual.kind)) {
    const size = visual.rows === 1 ? 5 : 10;
    const cases = Math.max(1, Math.ceil(visual.n / size));
    const description = theme === 'crystal' && size === 10
      ? `Cofanetti completi da dieci: ${Math.floor(visual.n / 10)}. Cristalli sciolti: ${visual.n % 10}.`
      : visualDescription(visual);
    return `<div class="av-story-cases" role="img" aria-label="${esc(description)}">
      <div aria-hidden="true">${Array.from({ length: cases }, (_, i) =>
        groupsArt(Math.min(size, visual.n - i * size), size, theme)).join('')}</div></div>`;
  }
  return `<canvas class="av-stimulus" role="img" aria-label="${esc(visualDescription(visual))}"></canvas>`;
}

const controlTable = {
  choice: (q) => `${stimulus(q)}
    <div class="av-choices av-choice-${q.skin || 'tiles'}">${q.choices.map((value, i) => control(label(value, q.unit), 'pick', i)).join('')}</div>`,
  build: (q, input) => renderBuild(q.spec, input, q.theme, q.representation === 'Oggetti' && q.theme !== 'dragon'),
  jump: (q, input) => `<div class="av-model">${lineArt(q.spec, input.hops || [])}</div>
    ${input.firstRoute ? `<p class="av-model-caption">Prima via: ${[q.spec.from, ...input.firstRoute].join(' → ')}</p>` : ''}
    <div class="av-choices">${q.spec.jumps.map(n => control(signed(n), 'hop', n)).join('')}</div><div class="av-moves">${undo}${check}</div>`,
  order: (q, input) => {
    const picked = input.picked || [];
    return `<p class="av-sequence">${picked.length ? picked.map(esc).join(' → ') : 'Dal più piccolo al più grande'}</p>
      <div class="av-choices">${q.values.filter(n => !picked.includes(n)).map(n => control(label(n, q.unit), 'order', n)).join('')}</div><div class="av-moves">${undo}${check}</div>`;
  },
  code: (q, input) => input.keypad ? `<div class="av-sequence av-code" aria-label="Codice inserito: ${(input.digits || []).join('') || 'nessuna cifra'}">
    ${icon('lock')} ${(input.digits || []).join(' ') || 'Scrivi il codice'}</div>
    ${keypad([])}
    <div class="av-moves">${undo}${check}${control('Vedi alternative', 'keypad')}</div>` : numberChoices(q),
  entry: (q, input) => input.keypad ? `<div class="av-sequence av-code" aria-label="Risposta inserita: ${esc((input.digits || []).join('') || 'nessun numero')}">
    ${icon('target')} ${esc((input.digits || []).join('') || 'Scrivi il numero')}</div>
    ${keypad([...(q.signed ? ['+', '−'] : []), ...(q.decimal ? [','] : [])])}
    <div class="av-moves">${undo}${check}${control('Vedi alternative', 'keypad')}</div>` : numberChoices(q),
  freehop: (q, input) => editableLine(q.spec, input),
  compare: (q, input) => `<label class="av-explain">Scrivi la tua idea (facoltativo)
    <textarea rows="2" maxlength="400" data-edit="text">${esc(input.text || '')}</textarea></label>
    <div class="av-moves">${active('Confronta con un esempio', 'submit')}</div>`,
  circuit: (q, input) => {
    let hole = 0;
    const picked = input.picked || [];
    return `<ol class="av-track" aria-label="Binario">${q.track.map(value =>
      `<li>${value ?? picked[hole++] ?? '<span aria-label="Posto vuoto">?</span>'}</li>`).join('')}</ol>
      <div class="av-choices">${q.candidates.filter(n => !picked.includes(n)).map(n => control(n, 'track', n)).join('')}</div>
      <div class="av-moves">${undo}${check}</div>`;
  },
  sort: (q, input) => {
    const placed = input.placed || {};
    return `<div class="av-bins">${q.labels.map((label, bin) => control(
      `${icon('chest')} <span>${esc(label)}</span><strong>${q.items.filter((_, i) => placed[i] === bin).join(' · ') || 'Vuota'}</strong>`, 'bin', bin)).join('')}</div>
      <div class="av-choices">${q.items.map((number, i) => placed[i] === undefined ?
      control(`${number}${input.selected === i ? ' ✓' : ''}`, 'sort', i) : '').join('')}</div>
      <div class="av-moves">${undo}${check}</div>`;
  },
  maze: (q, input) => {
    const index = input.gate || 0;
    const from = index ? q.gates[index - 1].to : q.start;
    const gate = q.gates[index];
    return `<div class="av-alleys" aria-label="Sei a ${from} euro. Il cartello successivo segna ${gate.to} euro.">
      <span>${icon('flag')} ${from} €</span><span class="av-alley-path" aria-hidden="true"></span>
      <span>${icon('target')} ${gate.to} €</span></div>
      <p class="av-trail">Svolta ${index + 1} di ${q.gates.length}</p>
      <div class="av-choices">${gate.options.map(value => control(`${signed(value)} €`, 'turn', value, 'av-alley-turn')).join('')}</div>`;
  },
  match: (q, input) => {
    const index = input.matched || 0;
    const wrong = distractors(q, input);
    const options = [...q.pairs.map((pair, i) => [pair[1], i]).filter(([, i]) => i >= index),
      ...wrong.map((value, i) => [value, -i - 1])].sort(([a], [b]) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
    return `<div class="av-sequence">${esc(q.pairs[index]?.[0] || '')} <b>→</b> <span>${index}/${q.pairs.length} abbinati</span></div>
      <div class="av-choices">${options.map(([value, i]) => control(esc(value), 'match', i)).join('')}</div>`;
  },
  grid: (q, input) => {
    const total = q.filled + sum(input.picked || []);
    return `<div class="av-model">${groupsArt(total, q.capacity, q.theme)}<div class="av-model-caption">${total} posti occupati</div></div>
      <div class="av-choices">${q.moves.map(n => control(`+${n}`, 'grid', n)).join('')}</div><div class="av-moves">${undo}${check}</div>`;
  },
  balance: (q, input) => `<div class="av-model">${balanceArt(q.name, input.outcome, input.weight, esc, q.theme)}</div>
    <div class="av-choices">${q.weights.map(n => control(`${n} g`, 'weigh', n)).join('')}</div>
    ${input.weight == null ? '' : `<p class="av-model-caption">Ultima prova: ${input.weight} g · ${input.low == null ? 'minimo da trovare' : `più di ${input.low} g`} · ${input.high == null ? 'massimo da trovare' : `meno di ${input.high} g`}</p>`}`,
};

export function checks(round, input) {
  const picked = input.picked || [];
  if (round.kind === 'build') {
    const spec = round.spec;
    const start = spec.groups?.[0] ?? sum(spec.initial || []);
    return picked.length > 0 && start + sum(picked) === spec.target &&
      (!spec.exchange || input.exchanged) && (!spec.uniform || new Set(picked).size === 1);
  }
  if (round.kind === 'jump') {
    const { spec } = round;
    const hops = input.hops || [];
    return hops.at(-1) === spec.goal && (spec.via || []).every(n => hops.includes(n)) &&
      (!spec.exactJumps || spec.exactJumps === hops.length);
  }
  if (round.kind === 'order') return picked.length === round.answer.length && picked.every((n, i) => n === round.answer[i]);
  if (round.kind === 'code') return (input.digits || []).join('') === String(round.answer);
  if (round.kind === 'entry') return matches(round.field, (input.digits || []).join(''));
  if (round.kind === 'circuit') return picked.length === round.missing.length && picked.every((number, i) => number === round.missing[i]);
  if (round.kind === 'sort') return round.bins.every((bin, i) => input.placed?.[i] === bin);
  return round.kind === 'grid' && round.filled + sum(picked) === (round.goal ?? round.capacity) &&
    (!round.exactMoves || picked.length === round.exactMoves) && (!round.firstMove || picked[0] === round.firstMove);
}

function attempt(round, input) {
  if (checks(round, input)) return { correct: true };
  if (round.kind === 'jump' && input.hops?.at(-1) === round.spec.goal &&
    (round.spec.via || []).some(n => !input.hops.includes(n))) return { correct: false, reason: 'waypoint' };
  if (round.kind === 'build' && round.spec.exchange && !input.exchanged &&
    sum(round.spec.initial || []) + sum(input.picked || []) === round.spec.target) {
    return { correct: false, reason: 'exchange' };
  }
  if (round.kind === 'build' && round.spec.money) return { correct: false, reason: 'exchange-value' };
  if (round.kind === 'entry' && round.signed && String(round.field.answer)[0] !== input.digits?.join('')[0]) {
    return { correct: false, reason: 'sign' };
  }
  if (round.kind === 'order') return { correct: false, reason: 'order' };
  if (['grid', 'build', 'sort'].includes(round.kind)) return { correct: false, reason: 'group' };
  return { correct: false, reason: 'result' };
}

function pickAnswer(answer, value) {
  if (answer === value) return { correct: true };
  if (Number.isInteger(answer) && answer >= 10 && answer <= 99 &&
    value === (answer % 10) * 10 + Math.floor(answer / 10)) return { correct: false, reason: 'place' };
  if (Number.isInteger(answer) && Number.isInteger(value) && Math.abs(answer - value) === 5) return { correct: false, reason: 'five' };
  return { correct: false };
}

export function move(round, input, cmd, value) {
  const picked = input.picked ||= [];
  if (cmd === 'pick') return pickAnswer(round.answer, round.choices[value]);
  if (cmd === 'value') {
    if (round.kind === 'code') return { correct: String(value) === String(round.answer) };
    return attempt(round, { digits: [String(value)] });
  }
  if (cmd === 'keypad') input.keypad = !input.keypad;
  if (cmd === 'submit') {
    if (round.kind === 'compare') return { correct: true, graded: false };
    if (round.kind === 'freehop') return input.hops?.length
      ? { correct: true, graded: false } : { message: 'Traccia almeno un salto prima di confrontare.' };
    const result = attempt(round, input);
    if (!result.correct || !round.spec?.twoRoutes) return result;
    if (!input.firstRoute) {
      input.firstRoute = input.hops;
      input.hops = [];
      return { message: 'Prima via registrata. Prova a cambiare l’ordine dei salti dopo la tappa.' };
    }
    if (input.hops.join(',') === input.firstRoute.join(',')) {
      input.hops = [];
      return { message: 'È la stessa via. Cambia almeno un salto e mantieni la tappa.' };
    }
    return { correct: true, twoWays: true };
  }
  if (cmd === 'undo') {
    if (['jump', 'freehop'].includes(round.kind)) input.hops?.pop();
    else if (['code', 'entry'].includes(round.kind)) input.digits?.pop();
    else if (round.kind === 'sort') {
      const last = input.history?.pop();
      if (last !== undefined) delete input.placed[last];
      input.selected = undefined;
    } else picked.pop();
    input.exchanged = false;
  }
  if (cmd === 'digit') {
    const digits = input.digits ||= [];
    if (digits.length >= (round.kind === 'entry' ? 8 : 3)) return { message: 'Cancella l’ultima cifra per cambiare la risposta.' };
    digits.push(value);
  }
  if (cmd === 'symbol') {
    const digits = input.digits ||= [];
    if (value === ',' && !digits.includes(',')) digits.push(value);
    if (value === '+' || value === '−') {
      if (['+', '−'].includes(digits[0])) digits[0] = value;
      else digits.unshift(value);
    }
  }
  if (cmd === 'land') {
    const hops = input.hops ||= [];
    const n = Number(input.landing);
    const [min, max] = round.spec.domain;
    if (!input.landing || !Number.isInteger(n) || n < min || n > max || n === (hops.at(-1) ?? round.spec.start)) {
      return { message: `Indica un numero diverso da quello di partenza, da ${min} a ${max}.` };
    }
    if (hops.length >= 8) return { message: 'Annulla un salto per cambiare strada.' };
    hops.push(n);
    input.landing = '';
  }
  if (cmd === 'exchange') {
    const total = sum(round.spec.initial || []) + sum(picked);
    if (picked.length && total === round.spec.target) input.exchanged = true;
    else return { message: 'Prima completa le dieci unità da scambiare.' };
  }
  if (cmd === 'piece') {
    const spec = round.spec;
    if (spec.groups && sum(picked) + value > spec.groups[1]) return { message: 'Non ci sono abbastanza pezzi nel gruppo blu.' };
    if (spec.frame && (spec.limit ? 0 : sum(picked)) + value + (spec.groups?.[0] ?? sum(spec.initial || [])) > spec.frame) {
      return { message: 'Il blocco è troppo grande per i posti liberi.' };
    }
    if (spec.limit) picked.splice(0, picked.length, value);
    else picked.push(value);
    input.exchanged = false;
  }
  if (cmd === 'hop') {
    const hops = input.hops ||= [];
    const landing = (hops.at(-1) ?? round.spec.from) + value;
    if (landing < (round.spec.min || 0) || landing > round.spec.max) return { message: 'Questo salto esce dalla linea. Provane un altro.' };
    if (hops.length >= 9) return { message: 'Annulla l’ultimo salto per cambiare strada.' };
    hops.push(landing);
  }
  if (cmd === 'order' && !picked.includes(value)) picked.push(value);
  if (cmd === 'track' && picked.length < round.missing.length) picked.push(value);
  if (cmd === 'sort') input.selected = value;
  if (cmd === 'bin') {
    if (input.selected === undefined) return { message: 'Prima scegli una targa.' };
    input.placed ||= {};
    input.history ||= [];
    input.placed[input.selected] = value;
    input.history.push(input.selected);
    input.selected = undefined;
  }
  if (cmd === 'grid') {
    if (round.filled + sum(picked) + value > round.capacity) return { message: 'La tessera supera i posti liberi. Provane una più piccola.' };
    picked.push(value);
  }
  if (cmd === 'match') {
    if (value !== (input.matched || 0)) return { correct: false };
    input.matched = value + 1;
    return input.matched === round.pairs.length ? { correct: true } : { message: 'Abbinamento riuscito. Completa il prossimo.' };
  }
  if (cmd === 'turn') {
    const index = input.gate || 0;
    const from = index ? round.gates[index - 1].to : round.start;
    if (from + value !== round.gates[index].to) return { correct: false };
    input.gate = index + 1;
    return input.gate === round.gates.length ? { correct: true } : { message: 'Hai trovato il vicolo. Cerca la prossima svolta.' };
  }
  if (cmd === 'weigh') {
    if (value <= (input.low ?? -Infinity) || value >= (input.high ?? Infinity)) {
      return { message: 'Questo peso è fuori dall’intervallo che hai trovato. Scegline uno al suo interno.' };
    }
    input.weight = value;
    input.outcome = value === round.target ? 'equal' : value < round.target ? 'low' : 'high';
    if (input.outcome === 'equal') return { correct: true };
    if (input.outcome === 'low') input.low = value;
    else input.high = value;
    return { message: `${input.outcome === 'low' ? 'Scende l’oggetto.' : 'Scendono i pesetti.'} Restringi l’intervallo.` };
  }
  return {};
}

export function renderRound(round, input, waiting, toolOutput) {
  if (waiting) return `${round.kind === 'freehop' ? editableLine(round.spec, input, true) : ''}
    <div class="av-solved">${icon(['freehop','compare'].includes(round.kind) ? 'grid' : 'check')}<div><p>${esc(round.explain)}</p>
    ${round.kind === 'compare' && input.text ? `<p>La tua idea: ${esc(input.text)}</p>` : ''}</div></div>`;
  const figure = round.figure ? `<img class="av-bank-figure" src="${esc(round.figure.file)}" alt="${esc(round.figure.alt)}">` : '';
  const worked = toolOutput?.kind === 'grid' ? groupsArt(toolOutput.count, toolOutput.capacity)
    : toolOutput?.kind === 'freehop'
      ? `<p class="av-trail">I tuoi salti: ${toolOutput.hops.map(esc).join(' → ')}</p>` : '';
  return figure + worked + controlTable[round.kind](round, input);
}

export function roundRecap(round, input) {
  const picked = input.picked || [];
  switch (round.kind) {
    case 'build': {
      const { spec } = round;
      const groups = spec.initial || (spec.groups ? [spec.groups[0]] : []);
      return `<p>Pezzi aggiunti: ${picked.join(' + ')}${spec.money ? ' €' : ''}. ${groups.length ? `Partenza: ${sum(groups)}.` : ''}
        ${input.exchanged ? 'La fila è diventata una barra da dieci.' : ''}</p>`;
    }
    case 'grid': return groupsArt(round.filled + sum(picked), round.capacity, round.theme);
    case 'jump': return `<p>${input.firstRoute ? `Prima via: ${[round.spec.from, ...input.firstRoute].join(' → ')}.<br>` : ''}
      ${input.firstRoute ? 'Seconda via' : 'Percorso'}: ${[round.spec.from, ...input.hops].join(' → ')}.</p>`;
    case 'balance': return `<div class="av-model">${balanceArt(round.name, input.outcome, input.weight, esc, round.theme)}</div>`;
    case 'entry': return `<p>Risposta: ${esc(round.field.answer)}.</p>`;
    case 'choice': return `<p>Risposta: ${esc(round.answer)}.</p>`;
    default: return '';
  }
}

export function paintStimulus(root, round) {
  const cv = root.querySelector('.av-stimulus');
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(rect.width * dpr));
  cv.height = Math.max(1, Math.round(rect.height * dpr));
  if (round.visual) {
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    drawMediatorArt(ctx, round.visual, rect.width, rect.height, { labels: false });
  }
}
