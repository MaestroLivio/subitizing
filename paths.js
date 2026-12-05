import { clipQuestions, lines, objects } from './path-activities.js';
import { describeFigure, figureHtml } from './path-figures.js';
import { esc, playLine, playObjects } from './path-play.js';

const paths = [
  {
    id: 'cinquine', title: 'Leggere per cinquine', short: 'Cinquine', range: '5 e 10', color: '#C2410C', review: 'v1',
    intro: 'Riconosci gruppi da cinque senza contare gli oggetti uno alla volta.',
    route: ['v1-choc', 'a1', 'v1-collana-20', 'l2'], extra: ['a2', 'l1', 'l14', 'l22', 'l23'],
    quiz: [
      ['Un cartone ha due file piene da cinque. Quante uova?', 10, '5 + 5 = 10.', '', [8, 10, 12, 15]],
      ['Cinque palline e altre quattro: quante?', 9, '5 + 4 = 9.', '', [7, 8, 9, 10]],
      ['Una cinquina e tre unità: quanto valgono insieme?', 8, '5 + 3 = 8.', '', [6, 7, 8, 9]],
    ],
  },
  {
    id: 'decine', title: 'Decine, unità e quantità grandi', short: 'Decine e unità', range: 'fino a 100', color: '#0369A1', review: 'v3',
    intro: 'Leggi una quantità come decine intere e unità; usa gruppi da dieci.',
    route: ['v3-piazza-100', 'a3', 'v2-collana-50', 'v3-amici-100', 'l6'], order: [1, 2, 3, 5, 4], extra: ['a6', 'a7', 'l3', 'l3distance', 'l4', 'l5', 'l15', 'l21'],
    quiz: [
      ['Cinque cartoni pieni da dieci e altre sei uova: quante in tutto?', 56, '50 + 6 = 56.', '', [50, 55, 56, 60]],
      ['Cinque salti da 20 partendo da zero: dove arrivi?', 100, '20 + 20 + 20 + 20 + 20 = 100.', '', [40, 60, 80, 100]],
      ['A 100 mancano 2: quale numero hai?', 98, '100 − 2 = 98.', '', [88, 96, 98, 100]],
      ['Quattro cartoni da 10, con tre posti vuoti nell’ultimo: quante uova?', 37, 'Quattro decine sono 40; togli 3 e ottieni 37.', '', [30, 34, 37, 40]],
    ],
  },
  {
    id: 'tappa', title: 'La tappa alla decina', short: 'Tappa alla decina', range: 'addizioni', color: '#6D28D9', review: 'v4',
    intro: 'Completa la decina con una parte del secondo gruppo, poi aggiungi quello che resta.',
    route: ['v1-tappa-10', 'a4', 'v2-tappa-10', 'v3-tappa-10', 'l7'], order: [1, 2, 3, 5, 4], extra: ['l8'],
    quiz: [
      ['8 + 5: quanto manca a 8 per arrivare a 10?', 2, 'Sposti 2 dal 5; ne restano 3.', '', [1, 2, 3, 5]],
      ['8 + 5 = 10 + …', 3, '8 + 2 = 10, poi 10 + 3 = 13.', '', [2, 3, 5, 7]],
      ['27 + 16: qual è la prima decina che puoi raggiungere?', 30, '27 + 3 = 30; restano 13 da aggiungere.', '', [20, 30, 40, 50]],
    ],
  },
  {
    id: 'calcolo', title: 'Calcolo flessibile: salti e compensazioni', short: 'Calcolo flessibile', range: 'fino a 100', color: '#92400E', review: 'v4',
    intro: 'Sposta blocchi o scegli salti più comodi. Controlla che il risultato non cambi.',
    route: ['v4-compensation', 'a5', 'l9', 'v4-subtraction', 'l11', 'v4-flexible', 'l13'],
    order: [1, 2, 4, 5, 3, 6, 7],
    extra: ['l12', 'l17', 'l18', 'l19', 'l20', 'l24', 'l9distance'],
    quiz: [
      ['19 + 8: se trasformi 19 in 20, quanto resta da aggiungere?', 7, 'Sposti 1 dall’8 al 19: 20 + 7 = 27.', '', [6, 7, 8, 9]],
      ['47 − 29: hai tolto 30. Quanto devi aggiungere per correggere?', 1, 'Hai tolto uno di troppo, quindi restituisci 1.', '', [1, 2, 9, 30]],
      ['43 + 18: fai +20 e poi −2. Dove arrivi?', 61, '43 + 20 − 2 = 61.', '', [59, 60, 61, 63]],
    ],
  },
  {
    id: 'euro', title: 'Euro, salti sulla linea e resto', short: 'Euro e resto', range: 'denaro e calcolo', color: '#15803D', review: 'x1',
    intro: 'Componi importi, cambia i tagli e usa i salti per trovare il resto.',
    route: ['x1-money-value', 'x1-money-count', 'a8', 'l10', 'x1-money-exchange', 'x2-money-rest', 'l16'],
    order: [1, 2, 3, 5, 7, 6, 4],
    extra: ['a9', 'a10', 'l18cents'],
    quiz: [
      ['10 € + 5 € + 2 € + 1 € fanno…', 18, 'Prima sommi le banconote, poi le monete: 10 + 5 + 2 + 1 = 18 €.', ' €', [16, 17, 18, 20]],
      ['Hai 60 €, la macchinina costa 15 €. Quanto resta?', 45, 'Verifica: 15 + 45 = 60 €.', ' €', [35, 40, 45, 50]],
      ['Paghi 50 € per un gioco da 20 €. Il resto è…', 30, 'Da 20 a 50 mancano 30 €.', ' €', [20, 25, 30, 35]],
      ['Quante banconote da 5 € servono per fare 20 €?', 4, 'Sono quattro banconote: 5 + 5 + 5 + 5 = 20 €.', ' banconote', [2, 3, 4, 5]],
      ['50 € − 18 € fanno…', 32, 'Verifica: 32 + 18 = 50 €.', ' €', [28, 30, 32, 38]],
    ],
    summary: [
      ['Componi', 'Somma il valore dei tagli. Quattro pezzi da 2 € valgono 8 €, anche se i pezzi sono quattro.'],
      ['Cambia', 'Due banconote da 5 € valgono quanto una da 10 €. Cambiano i pezzi, il valore resta uguale.'],
      ['Trova il resto', 'Parti dal prezzo e arriva al pagamento. La somma dei salti è il resto. Controlla: prezzo + resto = pagamento.'],
    ],
  },
];

export function listPaths() { return paths; }

// Gli URL e i progressi conservano gli indici originali anche se cambia l'ordine didattico.
export function pathStepOrder(path, total) {
  const indexes = Array.from({ length: total }, (_, i) => i);
  return path.order ? [0, ...path.order, ...indexes.slice(path.route.length + 1)] : indexes;
}

export function pathPosition(path, step) {
  return pathStepOrder(path, path.route.length + path.quiz.length + 2 + Number(Boolean(path.summary))).indexOf(step) + 1;
}

const storageKey = (id) => `cdd-path-v1-${id}`;
function loadPath(id, storage) {
  if (storage) return storage.oldRead(storageKey(id)) || {};
  try { return JSON.parse(localStorage.getItem(storageKey(id))) || {}; }
  catch { return {}; }
}

export function resumePath(id, storage) {
  return loadPath(id, storage).resume || 0;
}

function clipScreen(clip, key) {
  if (!clip) return { type: 'clip', key, title: 'Clip non disponibile', html: '<p>Puoi continuare con il prossimo passo.</p>' };
  const card = clipCardHtml(clip, key);
  return { type: 'clip', key, title: clipQuestions[key]?.title || clip.title, seconds: card.seconds, html: card.html };
}

const stepInstructions = {
  clip: 'Osserva il disegno e prova a rispondere prima di guardare la spiegazione.',
  line: 'Usa i salti sulla linea e poi scegli «Verifica».',
  object: 'Usa i pezzi a disposizione e poi scegli «Verifica».',
  quiz: 'Leggi la domanda e scegli una risposta.',
  summary: 'Rileggi le tre mosse che hai provato.',
};

// Il confronto compare dopo il tentativo; il suggerimento non dà il totale.
const quizReview = {
  cinquine: [
    ['5 | 5', 'Controlla quante file da cinque sono piene.'],
    ['5 | 4', 'Una cinquina è piena; l’altro gruppo è più piccolo.'],
    ['5 | 1 + 1 + 1', 'Una cinquina vale cinque, anche se la conti come un gruppo.'],
  ],
  decine: [
    ['10 + 10 + 10 + 10 + 10 | 6', 'Le sei uova sciolte si aggiungono ai cinque cartoni.'],
    ['0 → 20 → 40 → 60 → 80 → 100', 'Ogni salto vale venti, non dieci.'],
    ['□ + 2 = 100', 'Il numero da trovare è prima del cento, non dopo.'],
    ['10 | 10 | 10 | 10 − 3', 'I posti vuoti si tolgono, non si aggiungono.'],
  ],
  tappa: [
    ['8 + □ = 10', 'Conta i posti rimasti nella prima decina, non i cinque da aggiungere.'],
    ['5 = 2 + 3', 'I cubetti usati per arrivare a dieci non vanno aggiunti di nuovo.'],
    ['27 → □ → 43', 'Cerca la prima decina dopo 27, non l’arrivo.'],
  ],
  calcolo: [
    ['19 + (1 + 7) = 20 + 7', 'Togli dall’otto il pezzo che hai già spostato.'],
    ['47 → −30 → +1', 'Hai tolto troppo: per correggere devi aggiungere.'],
    ['43 → 63 → 61', 'Il secondo salto va indietro di due.'],
  ],
  euro: [
    ['Banconote: 10 € | 5 € · Monete: 2 € | 1 €', 'Somma il valore dei tagli, non il numero dei pezzi.'],
    ['15 € + □ = 60 €', 'Quello che cerchi va dal prezzo al pagamento.'],
    ['20 € + □ = 50 €', 'Il resto non è il prezzo: è ciò che manca per arrivare a 50 €.'],
    ['5 € | 5 € | 5 € | 5 €', 'La domanda chiede quante banconote, non quanti euro.'],
    ['18 € + □ = 50 €', 'Controlla che il prezzo più il resto dia esattamente il pagamento.'],
  ],
};

function extraPractice(key) {
  const spec = objects[key] || lines[key];
  if (spec.compare || spec.strategies || spec.follow || key === 'a10') {
    return 'Circa 2–3 min. Sceglilo se vuoi provare più di un passaggio.';
  }
  if (objects[key]) return 'Circa 1–2 min. Sceglilo se vuoi allenarti con pezzi da spostare o da combinare.';
  return 'Circa 1–2 min. Sceglilo se vuoi allenarti a scegliere i salti sulla linea.';
}

// Question + given data first, the explanation only after the reflection time.
// Exported so `#/clip/<id>` shows exactly the same screen.
export function clipCardHtml(clip, key) {
  const q = clipQuestions[key];
  const seconds = q?.seconds ?? 8;
  return {
    seconds,
    html: `${q ? `<p class="clip-question">${esc(q.question)}</p>
      <figure class="clip-figure">${figureHtml(q.figure)}<figcaption>${esc(describeFigure(q.figure))}</figcaption></figure>` : ''}
      <div class="clip-think">
        <p class="clip-timer">Tempo per pensare: <strong>${seconds}</strong> s</p>
        <button type="button" class="btn primary clip-play" disabled>Guarda la spiegazione</button>
        <p class="clip-status" role="status"></p>
      </div>
      <div class="clip-player hidden">
        <video class="journey-video" controls playsinline preload="metadata" src="${esc(clip.file)}${clip.answerStart ? `#t=${clip.answerStart}` : ''}">
          ${clip.captions ? `<track kind="captions" src="${esc(clip.captions)}" srclang="it" label="Italiano" default>` : ''}
          Il browser non può riprodurre questo video.
        </video>
      </div>
      <details class="clip-why" hidden><summary>Che cosa spiega questa clip</summary>
        <p>${esc(clip.caption || '')}</p><p class="credit">${esc(clip.course || '')}</p></details>`,
  };
}

function quizScreen([prompt, answer, explanation, unit = '', choices], i, [diagram, hint]) {
  // The wrong options are written per question: a fixed answer ±2 pattern made
  // the right one predictable and produced impossible values (e.g. 103/100).
  const values = [...new Set(choices && choices.length ? choices : [answer])];
  if (!values.includes(answer)) values.push(answer);
  const order = seededOrder(values, prompt);
  return {
    key: `quiz-${i}`, type: 'quiz', title: 'Prova tu', explanation, answer, unit, hint,
    html: `<p class="quiz-question">${esc(prompt)}</p>
      <div class="quiz-options" role="group" aria-label="Scegli una risposta">
        ${order.map((n) => `<button type="button" class="choice journey-answer" data-value="${n}">${n}${esc(unit)}</button>`).join('')}
      </div><p class="quiz-feedback" role="status" tabindex="-1"></p>
      <p class="note quiz-diagram" hidden><strong>Schema:</strong> ${esc(diagram)}</p>`,
  };
}

// Deterministic Fisher–Yates: the same question always shows the same order,
// but the correct answer is not always in the same place.
function seededOrder(list, key) {
  let seed = 2166136261;
  for (const ch of String(key)) seed = Math.imul(seed ^ ch.codePointAt(0), 16777619) >>> 0;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const out = [...list];
  for (let j = out.length - 1; j > 0; j--) {
    const k = Math.floor(rand() * (j + 1));
    [out[j], out[k]] = [out[k], out[j]];
  }
  return out;
}

function bindQuiz(root, step, state, save) {
  const options = root.querySelectorAll('.journey-answer');
  const feedback = root.querySelector('.quiz-feedback');
  const diagram = root.querySelector('.quiz-diagram');
  const draw = () => {
    options.forEach((button) => {
      const n = Number(button.dataset.value);
      button.disabled = Boolean(state.done || state.wrong?.includes(n));
      button.classList.toggle('wrong', Boolean(state.wrong?.includes(n)));
      button.classList.toggle('correct', Boolean(state.done && n === step.answer));
    });
    feedback.textContent = state.done ? `${step.explanation} ${step.hint}` : state.wrong?.length
      ? `Riprova. ${step.hint}` : '';
    diagram.hidden = !state.done;
    save();
  };
  options.forEach((button) => button.addEventListener('click', () => {
    const n = Number(button.dataset.value);
    if (n === step.answer) state.done = true;
    else {
      state.wrong = [...(state.wrong || []), n];
      state.done = state.wrong.length >= 2;
    }
    if (state.done) state.solved = true;
    draw();
    feedback.focus({ preventScroll: true });
  }));
  draw();
}

export function bindClipCard(root, seconds, state, save) {
  const player = root.querySelector('video');
  const play = root.querySelector('.clip-play');
  if (!player || !play) return;
  const box = root.querySelector('.clip-player');
  const details = root.querySelector('.clip-why');
  const timer = root.querySelector('.clip-timer');
  const status = root.querySelector('.clip-status');
  let left = state.watched ? 0 : seconds;
  const showTimer = () => {
    timer.innerHTML = left > 0 ? `Tempo per pensare: <strong>${left}</strong> s`
      : seconds === 0 ? 'Prenditi il tempo che ti serve.' : 'Tempo di riflessione finito.';
    play.disabled = left > 0;
  };
  showTimer();
  let interval = null;
  if (left > 0) {
    interval = setInterval(() => {
      if (!root.isConnected) { clearInterval(interval); return; }
      left -= 1;
      showTimer();
      if (left <= 0) {
        clearInterval(interval);
        status.textContent = 'Puoi guardare la spiegazione quando vuoi.';
      }
    }, 1000);
  }
  const reveal = (autoplay) => {
    clearInterval(interval);
    play.hidden = true;
    timer.hidden = true;
    status.textContent = '';
    box.classList.remove('hidden');
    details.hidden = !state.finished;
    if (!state.watched) {
      state.watched = true;
      save();
    }
    if (autoplay) player.play().catch(() => {});
    if (autoplay) player.focus({ preventScroll: true });
  };
  play.addEventListener('click', () => reveal(true));
  // Una clip già guardata in questo percorso si riapre subito: il tempo di
  // riflessione è stato fatto nella prima visita.
  if (state.watched) reveal(false);
  player.addEventListener('ended', () => {
    details.hidden = false;
    state.finished = true;
    save();
  });
  player.addEventListener('error', () => {
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = 'La clip non si apre. Controlla la rete o passa al prossimo passo.';
    player.replaceWith(note);
  });
}

export function renderPath(main, id, clips, requestedStep = 0, optionalId, storage) {
  const p = paths.find((path) => path.id === id);
  if (!p) return false;
  const progress = loadPath(id, storage);
  const base = `#/percorso/${id}`;
  const extras = [...p.extra, ...p.extra.flatMap((key) => lines[key]?.follow || []), ...(id === 'euro' ? ['receipt'] : [])];
  if (optionalId && !extras.includes(optionalId)) return false;
  const activity = (key) => {
    const spec = objects[key] || lines[key];
    return spec ? { key, type: objects[key] ? 'object' : 'line', title: spec.title, html: `<p>${esc(spec.prompt)}</p>`, spec }
      : clipScreen(clips.find((clip) => clip.id === key), key);
  };
  const optionalLinks = `<ul class="extra-paths">${p.extra.map((key) =>
    `<li><a href="${base}/extra/${key}">${esc(activity(key).title)}</a><p class="meta">${extraPractice(key)}</p></li>`).join('')}</ul>`;
  const steps = [
    { type: 'welcome', title: p.title, html: `<p class="eyebrow">Che cosa imparerai</p><p class="lead">${esc(p.intro)}</p><p>Guarda un esempio, fai pratica e alla fine rispondi alle domande.</p>
      ${progress.resume ? `<a class="btn primary" href="${base}/${progress.resume}">Riprendi dal passo ${pathPosition(p, progress.resume)}</a>` : ''}
      <details class="visual-description"><summary>Altre attività per allenarti</summary>${optionalLinks}</details>` },
    ...p.route.map(activity),
    ...p.quiz.map((question, i) => quizScreen(question, i, quizReview[p.id][i])),
  ];
  if (p.summary) steps.push({
    type: 'summary', title: 'Lezione in breve',
    html: `<div class="journey-summary">${p.summary.map(([title, detail]) => `<section><h3>${esc(title)}</h3><p>${esc(detail)}</p></section>`).join('')}</div>`,
  });
  const review = p.review.startsWith('x') ? 'eserciziario' : 'corso';
  const count = steps.filter((step) => ['line', 'object', 'quiz'].includes(step.type)).length;
  const completed = steps.filter((step) => progress[step.key]?.done || progress[step.key]?.solved).length;
  const nextPath = paths[paths.indexOf(p) + 1];
  steps.push({
    type: 'complete', title: 'Fine del percorso',
    html: `<p>Attività verificate: ${completed} su ${count}.</p><p><strong>Ricorda:</strong> ${esc(p.intro)}</p>
      <div class="actions">
        <a class="btn primary" href="${nextPath ? `#/percorso/${nextPath.id}` : '#/materiali'}">${nextPath ? `Prossimo percorso: ${esc(nextPath.short)}` : 'Fai pratica in Materiali'}</a>
        <a class="btn ghost" href="#/${review}/${p.review}">Guarda il video di ripasso</a>
      </div>
      <details class="visual-description"><summary>Altre attività per allenarti</summary>${optionalLinks}
        <button type="button" class="btn ghost restart-path">Ricomincia questo percorso</button></details>`,
  });
  const index = Math.max(0, Math.min(Number(requestedStep) || 0, steps.length - 1));
  const step = optionalId ? activity(optionalId) : steps[index];
  const order = pathStepOrder(p, steps.length);
  const position = order.indexOf(index);
  if (!optionalId && index > 0) progress.resume = index;
  const previous = optionalId ? `<a class="btn ghost journey-arrow" href="${base}">← Torna al percorso</a>`
    : position ? `<a class="btn ghost journey-arrow" href="${base}/${order[position - 1]}">← Indietro</a>` : '<span></span>';
  const next = optionalId
    ? step.key === 'a10' ? 'receipt' : step.spec?.follow
    : order[position + 1];
  const nextUrl = optionalId ? `${base}/extra/${next}` : `${base}/${next}`;
  main.innerHTML = `<p class="journey-crumb"><a class="crumb" href="#/biblioteca">← Tutti i percorsi</a>
    ${index || optionalId ? `<strong>${esc(p.short)}</strong>` : ''}</p>
    ${optionalId ? '<p class="journey-progress">Allenamento facoltativo</p>' : `<div class="journey-progress" role="progressbar"
      aria-label="Avanzamento del percorso" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${position + 1}">
      <span>Passo ${position + 1} di ${steps.length}</span><div class="bar"><i style="width:${(position + 1) / steps.length * 100}%;background:${p.color}"></i></div></div>`}
    <section class="journey-screen card" aria-labelledby="journey-step-title">
      <h1 id="journey-step-title" tabindex="-1">${esc(step.title)}</h1>
      ${optionalId ? `<p class="note">${extraPractice(optionalId)}</p>` : ''}
      ${stepInstructions[step.type] ? `<p class="journey-instruction">${stepInstructions[step.type]}</p>` : ''}
      ${step.html}</section>
    <nav class="journey-nav" aria-label="Schermate del percorso">${previous}
      ${next != null && (!optionalId || extras.includes(next))
        ? `<a class="btn primary journey-next" href="${nextUrl}">${index === 0 && !optionalId ? 'Inizia →' : 'Avanti →'}</a>`
         : ''}
    </nav>`;
  const save = () => {
    if (storage) { storage.oldWrite(storageKey(id), progress); return; }
    try { localStorage.setItem(storageKey(id), JSON.stringify(progress)); } catch {}
  };
  const state = step.key ? progress[step.key] ||= {} : {};
  // Feedback and constructed answers belong to an attempt. Keep the progress
  // marker, but reopen each activity in its original, unanswered state.
  if (['quiz', 'line', 'object'].includes(step.type)) {
    if (state.done) state.solved = true;
    state.done = false;
    state.wrong = [];
    state.message = '';
    if (step.type === 'line') state.hops = [];
    if (step.type === 'object') {
      state.pieces = [];
      state.first = null;
      state.exchanged = false;
    }
  }
  const root = main.querySelector('.journey-screen');
  if (step.type === 'line') playLine(root, step.spec, state, save);
  if (step.type === 'object') playObjects(root, step.spec, state, save);
  if (step.type === 'quiz') bindQuiz(root, step, state, save);
  if (step.type === 'clip') bindClipCard(root, step.seconds, state, save);
  if (optionalId && next && extras.includes(next)) {
    main.querySelector('.journey-next').addEventListener('click', (event) => {
      if (state.done) return;
      event.preventDefault();
      const feedback = root.querySelector('.play-feedback');
      feedback.textContent = 'Prima prova e verifica questa attività.';
      feedback.focus();
    });
  }
  main.querySelector('.restart-path')?.addEventListener('click', () => {
    if (storage) storage.oldRemove(storageKey(id));
    else { try { localStorage.removeItem(storageKey(id)); } catch {} }
    location.hash = base;
  });
  save();
  return true;
}
