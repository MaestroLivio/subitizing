// Il colpo d’occhio — PWA. No framework, no build step: the app reads the same
// catalog that drives the four lessons, plus the clips cut from their masters.
// The interface is built for fingers first: big targets, short texts, feedback
// that can be felt (vibration) as well as seen.
import { drawArt, drawMediatorArt } from './art.js';
import { listPaths, renderPath, resumePath, pathPosition, clipCardHtml, bindClipCard } from './paths.js';
import { clipQuestions } from './path-activities.js';
import { riddleInputs } from './riddle-inputs.js';
import { renderMateriali } from './materiali.js';
import { adventureStore, leaveAdventure, renderAdventure } from './avventura.js';

const ACCENT = { v1: '#F97316', v2: '#0284C7', v3: '#16A34A', v4: '#8B5CF6' };
const DEEP = { v1: '#B45309', v2: '#075985', v3: '#15803D', v4: '#6D28D9' };
const VISIBLE = { v1: 2000, v2: 1700, v3: 1400, v4: 1400 };
const BEST_KEY = 'cdd-best-streak';
const TIMING_KEY = 'cdd-practice-timing';

const main = document.getElementById('main');
const toastEl = document.getElementById('toast');
const topEl = document.querySelector('.top');
const bestEl = document.getElementById('best');
const installBtn = document.getElementById('install');

let db = null;
let installPrompt = null;
let stopRound = null;   // cancels the timers of the running game, if any

const fmt = (s) => {
  const m = Math.floor(s / 60), x = Math.round(s % 60);
  return `${m}:${String(x).padStart(2, '0')}`;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const course = (id) => db.courses.find((c) => c.id === id);
const clipsFor = (id) => (db.clips || []).filter((c) => c.video === id);

// Accent tints are computed here instead of CSS colour-mix: school tablets are
// often a few Safari/Chrome versions behind.
function tint(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
// Relative luminance of a #RRGGBB colour, WCAG definition.
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
// Text colour for a filled control, and how readable it actually is.
function onColor(bg) {
  const L = lum(bg);
  const white = 1.05 / (L + 0.05);
  const ink = (L + 0.05) / (lum('#17263D') + 0.05);
  return white >= ink ? { color: '#FFFFFF', ratio: white } : { color: '#17263D', ratio: ink };
}
function vars(id) {
  const a = ACCENT[id] || ACCENT.v1;
  const deep = DEEP[id] || DEEP.v1;
  // Filled buttons need 4.5:1. White on orange stops at 2.8, so orange buttons
  // carry ink text (5.4:1); purple peaks at 4.2 and falls back to --deep (7.1).
  let bg = a;
  let on = onColor(a);
  if (on.ratio < 4.5) {
    bg = deep;
    on = onColor(deep);
  }
  return `--accent:${a};--deep:${deep};--btn:${bg};--on-accent:${on.color};`
    + `--tint:${tint(a, 0.10)};--tint-2:${tint(a, 0.18)}`;
}

function buzz(pattern) {
  if (!adventureStore.profile().settings.haptics || adventureStore.profile().settings.calm) return;
  try { navigator.vibrate?.(pattern); } catch { /* unsupported: fine */ }
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function store(key, value) {
  if (value === undefined) return adventureStore.oldRead(key);
  adventureStore.oldWrite(key, value);
  return value;
}

function scoreAdd(video, ok) {
  const all = store('cdd-scores') || {};
  const s = all[video] || { ok: 0, tot: 0 };
  s.tot += 1;
  if (ok) s.ok += 1;
  all[video] = s;
  store('cdd-scores', all);
  return s;
}

function practiceTiming() {
  if (adventureStore.profile().settings.calm) return 'untimed';
  const value = store(TIMING_KEY);
  return ['standard', 'extended', 'untimed'].includes(value) ? value : 'standard';
}

function practiceSkill(video, spec) {
  if (video === 'v4') return 'Calcolo flessibile';
  if (spec.kind === 'mixed' || spec.kind === 'grid') return 'Decine e unità';
  if (spec.kind === 'necklace') return 'Gruppi e complementi';
  return 'Riconoscimento strutturale';
}

function dueReviewQueue(video, items) {
  const all = store('cdd-review-v1') || {};
  const now = Date.now();
  return Object.entries(all)
    .filter(([key, item]) => key.startsWith(`${video}:`) && item.dueAt <= now)
    .map(([key]) => Number(key.slice(video.length + 1)))
    .filter((index) => Number.isInteger(index) && items[index]);
}

function skillSummary(video) {
  const skills = (store('cdd-skill-stats-v1') || {})[video] || {};
  const entries = Object.entries(skills);
  if (!entries.length) return 'Le abilità allenate appariranno qui dopo i primi lampi.';
  return entries.map(([name, value]) => {
    const percent = value.attempts ? Math.round((value.correct / value.attempts) * 100) : 0;
    return `${name}: ${percent}% (${value.correct}/${value.attempts})`;
  }).join(' · ');
}

function recordPracticeResult(video, index, skill, firstTryCorrect) {
  const review = store('cdd-review-v1') || {};
  const key = `${video}:${index}`;
  const item = review[key] || { attempts: 0, correct: 0, streak: 0 };
  item.attempts += 1;
  item.skill = skill;
  if (firstTryCorrect) {
    item.correct += 1;
    item.streak += 1;
    item.intervalDays = [1, 3, 7, 14][Math.min(item.streak - 1, 3)];
  } else {
    item.streak = 0;
    item.intervalDays = 0.25;
  }
  item.dueAt = Date.now() + item.intervalDays * 86400000;
  review[key] = item;
  store('cdd-review-v1', review);

  const stats = store('cdd-skill-stats-v1') || {};
  const skills = stats[video] || {};
  const result = skills[skill] || { attempts: 0, correct: 0 };
  result.attempts += 1;
  if (firstTryCorrect) result.correct += 1;
  skills[skill] = result;
  stats[video] = skills;
  store('cdd-skill-stats-v1', stats);
}

function structuralDescription(spec) {
  const n = spec.answer;
  switch (spec.kind) {
    case 'eggs': return `Cartone con ${spec.rows === 1 ? 'una fila' : 'due file'} da cinque posti; ${n} posti sono occupati.`;
    case 'choc': return 'Dieci quadratini disposti in due file complete da cinque.';
    case 'necklace': return `Collana divisa in blocchi da ${spec.groupSize}; il blocco spostato contiene ${n} perline.`;
    case 'mixed': return `Rappresentazione per decine, cinquina e unità: ${explain(spec)}`;
    case 'grid': return `Griglia organizzata in righe da dieci: ${explain(spec)}`;
    default: return `Rappresentazione strutturata: ${explain(spec)}`;
  }
}

function bestStreak(n) {
  const best = Number(store(BEST_KEY) || 0);
  if (n > best) {
    store(BEST_KEY, n);
    paintBest();
    return n;
  }
  return best;
}
function paintBest() {
  const n = Number(store(BEST_KEY) || 0);
  bestEl.hidden = !n;
  if (n) bestEl.textContent = `★ record ${n}`;
}

/* ------------------------------ confetti --------------------------------- */

const fx = document.getElementById('fx');
let fxRun = 0;

function burst(x, y, { n = 80, power = 1 } = {}) {
  if (!fx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  fx.width = Math.round(w * dpr);
  fx.height = Math.round(h * dpr);
  const ctx = fx.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#F97316', '#0284C7', '#FACC15', '#16A34A', '#8B5CF6', '#D9A227'];
  const parts = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const sp = (180 + Math.random() * 420) * power;
    return {
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      g: 900 + Math.random() * 400,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 12,
      c: cols[(Math.random() * cols.length) | 0],
      life: 0.9 + Math.random() * 0.5,
    };
  });
  const run = ++fxRun;
  let last = performance.now();
  let age = 0;
  const tick = (now) => {
    if (run !== fxRun) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    age += dt;
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of parts) {
      if (age > p.life) continue;
      alive = true;
      p.vy += p.g * dt;
      p.vx *= 1 - 1.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      const fade = Math.min(1, (p.life - age) / 0.4);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (alive) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(tick);
}

function celebrateAt(el) {
  const prefs = adventureStore.profile().settings;
  if (!prefs.particles || prefs.calm || prefs.motion === 'off' || prefs.quality === 'low') return;
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { n: 70, power: 0.9 });
}

/* -------------------------------- views ---------------------------------- */

function heroBlock() {
  return `
    <section class="home-intro">
      <h1>Raggruppa, calcola, misura</h1>
      <p class="lead">Guarda un esempio, prova con i pezzi, con i salti o con la bilancia, poi rispondi.</p>
    </section>`;
}

function courseCard(c) {
  return `
    <article class="card course" style="${vars(c.id)}">
      <span class="badge">${esc(c.range)}</span>
      <h2>${esc(c.title)}</h2>
      <p>${esc(c.subtitle)}</p>
      <p class="meta">${fmt(c.duration)} · ${c.modules.length} moduli · ${c.practice.length} lampi</p>
      <div class="actions">
        <a class="btn primary" href="#/gioca/${c.id}">★ Gioca</a>
        <a class="btn" href="#/corso/${c.id}">▶ Guarda</a>
        ${c.riddles.length ? `<a class="btn ghost small" href="#/indovinelli/${c.id}">Indovinelli</a>` : ''}
      </div>
    </article>`;
}

function home() {
  main.innerHTML = `
    ${heroBlock()}
    <div class="grid courses home-choices">
      <section class="card">
        <h2>Percorsi guidati</h2>
        <p>Guarda e prova un passo alla volta, poi rispondi alle domande.</p>
        <button type="button" class="btn primary" id="choose-path">Scegli un percorso</button>
      </section>
      <section class="card">
        <h2>Video ed esercizi singoli</h2>
        <p>Guarda un video o scegli un esercizio da fare da solo.</p>
        <a class="btn primary" href="#/materiali">Apri Materiali</a>
      </section>
    </div>
    <h2 id="path-heading" tabindex="-1">Scegli un percorso</h2>
    <section class="grid courses topic-paths" aria-label="Percorsi didattici">
      ${listPaths().map((p) => {
        const resume = resumePath(p.id, adventureStore);
        return `<article class="card course" style="--accent:${p.color};--btn:${p.color};--on-accent:#fff;--tint:${p.color}18">
        <span class="badge">${esc(p.range)}</span><h3>${esc(p.title)}</h3><p>${esc(p.intro)}</p>
         <div class="actions"><a class="btn primary wide" href="#/percorso/${p.id}${resume ? `/${resume}` : ''}">${resume ? `Riprendi dal passo ${pathPosition(p, resume)}` : 'Inizia il percorso'}</a></div>
      </article>`;
      }).join('')}
    </section>
    <details class="review-library"><summary>Video completi per il ripasso (facoltativi)</summary>
    <h2 style="margin:14px 0 12px">Lezioni video</h2>
    <section class="grid courses" aria-label="Le quattro lezioni">
      ${db.courses.map(courseCard).join('')}
    </section>
    <section class="exercise-library" aria-labelledby="exercise-library-title">
      <h2 id="exercise-library-title">Video lunghi di esercizi (ripasso)</h2>
      <p class="lead">I percorsi guidati sono il modo consigliato per esercitarsi; questi video restano disponibili come ripasso.</p>
      <section class="grid courses">
        ${(db.exerciseVideos || []).map((x) => `
          <article class="card course">
            <span class="badge">${esc(x.range)}</span>
            <h3>${esc(x.classLabel)}</h3>
            <p><strong>${esc(x.title)}</strong></p>
            <p>${esc(x.subtitle)}</p>
            <p class="meta">10 minuti · 6 moduli · 24 esercizi · streaming</p>
            <div class="actions"><a class="btn" href="#/eserciziario/${esc(x.id)}">Apri l’eserciziario</a></div>
          </article>`).join('')}
      </section>
    </section></details>
    <p class="credit">I video lunghi restano disponibili solo come ripasso: per imparare e allenarti, segui i percorsi.</p>`;
  main.querySelector('#choose-path').addEventListener('click', () => main.querySelector('#path-heading').focus());
}

function percorso(id, step = 0, optionalId) {
  if (!renderPath(main, id, db.clips || [], step, optionalId, adventureStore)) home();
}

function eserciziario(id) {
  const x = (db.exerciseVideos || []).find((item) => item.id === id);
  if (!x) return home();
  const modules = x.modules.map((m) => `
    <article class="module">
      <div class="num">${m.n}</div>
      <div>
        <h3>${esc(m.title)}</h3>
         <small>${fmt(m.start)}–${fmt(m.start + m.dur)} · ${m.exerciseCount} esercizi</small>
         ${moduleStudy(m)}
        <ul class="beats">${m.beats.map((b) => `<li><button data-seek="${b.start}"><time>${fmt(b.start)}</time>${esc(b.text)}</button></li>`).join('')}</ul>
      </div>
      <div class="actions"><button class="btn small" data-seek="${m.start}">Vai al modulo</button></div>
    </article>`).join('');
  main.innerHTML = `
    <p><a class="crumb" href="#/">← Tutti i contenuti</a></p>
    <h1>${x.id === 'x4' ? esc(x.title) : `Esercizi fino a ${esc(x.range.split('→').at(-1).trim())}`}</h1>
    <p class="lead">${esc(x.classLabel)} · quantità ${esc(x.range)} · circa dieci minuti.</p>
    <p class="note">Il video richiede internet e non viene scaricato automaticamente. Per risparmiare dati, usa una rete Wi-Fi.</p>
    <section class="card">${playerCard(x)}</section>
    <h2 style="margin:22px 0 10px">I sei moduli</h2>
    <div class="modules">${modules}</div>`;
  const video = document.getElementById('vid');
  bindVideoError(video);
  const seek = (time) => {
    video.currentTime = Math.max(0, time);
    video.play().catch(() => {});
  };
  main.querySelectorAll('[data-seek], .transcript-seek').forEach((button) =>
    button.addEventListener('click', () => seek(Number(button.dataset.seek ?? button.dataset.start))));
  main.querySelectorAll('.chapter').forEach((button) =>
    button.addEventListener('click', () => seek(Number(button.dataset.start))));
}

function playerCard(c) {
  const chapters = c.modules.map((m, i) => `
    <button class="chapter" data-start="${m.start}" data-module="${m.n}" aria-current="${i === 0}">
      M${m.n} · ${esc(m.title)}
    </button>`).join('');
  return `
    <p class="note"><strong>Obiettivo:</strong> ${esc(c.subtitle || c.title)}</p>
    <details class="chapter-picker" open><summary>Scegli un capitolo</summary>
      <div class="chapters" role="group" aria-label="Moduli del video">${chapters}</div>
    </details>
    <div class="player"><video id="vid" controls playsinline preload="metadata" src="${esc(c.file)}">
      <track kind="captions" src="captions/${esc(c.id)}.it.vtt" srclang="it" label="Italiano">
      Il tuo browser non legge il video. <a href="${esc(c.file)}">Scarica il file</a>.</video></div>
    <p class="credit">Sottotitoli italiani generati dai testi della voce; parole e tempi sono da revisionare. Puoi attivarli o disattivarli nei controlli del video.</p>
    <div class="video-error note" role="status" hidden></div>
    <details class="transcript">
      <summary>Leggi la trascrizione (contiene le soluzioni)</summary>
      ${c.modules.map((m) => `<section><h3>Modulo ${m.n} · ${esc(m.title)}</h3>
        <ol>${m.beats.map((b) => `<li><button type="button" class="transcript-seek" data-start="${b.start}"><time>${fmt(b.start)}</time> ${esc(b.text)}</button></li>`).join('')}</ol>
      </section>`).join('')}
    </details>`;
}

function moduleStudy(module) {
  const focus = module.sub || module.title;
  return `<p><strong>Prima di guardare:</strong> ${esc(focus)}.</p>
    <p class="meta"><strong>Alla fine:</strong> descrivi il raggruppamento o il passaggio che ti ha aiutato. Controlla che l’operazione corrisponda alla figura.</p>`;
}

function bindVideoError(video) {
  const message = main.querySelector('.video-error');
  video.addEventListener('error', () => {
    message.hidden = false;
    message.innerHTML = 'Il video non si apre. Puoi leggere la trascrizione. <button type="button" class="btn small">Riprova</button>';
    message.querySelector('button').addEventListener('click', () => {
      message.hidden = true;
      video.load();
      video.play().catch(() => {});
    });
  });
}

function corso(id) {
  const c = course(id);
  if (!c) return home();
  const clips = clipsFor(id);
  const courseIndex = db.courses.findIndex((item) => item.id === id);
  const nextCourse = db.courses[courseIndex + 1];
  const nextDescription = id === 'v1'
    ? 'Se riconosci gruppi da cinque e completi il dieci, puoi passare al livello fino a cinquanta.'
    : id === 'v2'
      ? 'Se leggi decine e unità insieme, puoi passare al livello fino a cento.'
      : id === 'v3'
        ? 'Se vuoi provare strategie diverse per addizioni e sottrazioni, continua con il calcolo flessibile.'
        : '';
  const modules = c.modules.map((m) => {
    const clip = clips.find((k) => k.module === m.n);
    return `
      <article class="module" style="${vars(id)}">
        <div class="num">${m.n}</div>
        <div>
          <h3>${esc(m.title)}</h3>
          <small>${esc(m.sub)} · ${fmt(m.start)}–${fmt(m.start + m.dur)}</small>
          ${moduleStudy(m)}
          <ul class="beats">
            ${m.beats.map((b) => `<li><button data-seek="${b.start}"><time>${fmt(b.start)}</time>${esc(b.text)}</button></li>`).join('')}
          </ul>
        </div>
        <div class="actions">
          <button class="btn small" data-seek="${m.start}">Vai al modulo</button>
          ${clip ? `<a class="btn small ghost" href="#/clip/${clip.id}">Apri la clip</a>` : ''}
        </div>
      </article>`;
  }).join('');

  main.innerHTML = `
    <p><a class="crumb" href="#/">← Argomenti</a></p>
    <div class="row" style="${vars(id)}; margin-bottom:12px">
      <h1 style="margin:0">${esc(c.title)}</h1>
      <span class="tag">${esc(c.classLabel)}</span>
    </div>
    <div class="grid split" style="align-items:start">
      <section class="card" style="${vars(id)}">${playerCard(c)}</section>
      <aside class="card" style="${vars(id)}">
        <h2>In questa lezione</h2>
        <p class="lead" style="font-size:16px">${esc(c.subtitle)}</p>
        <p>Livello: ${esc(c.classLabel)} · quantità ${esc(c.range)}.</p>
        <div class="actions">
          <a class="btn primary wide" href="#/gioca/${id}">★ Allena il lampo</a>
          ${c.riddles.length ? `<a class="btn wide" href="#/indovinelli/${id}">Indovinelli</a>` : ''}
          ${nextCourse ? `<p class="credit">${nextDescription}</p><a class="btn ghost wide" href="#/corso/${nextCourse.id}">Prossimo: ${esc(nextCourse.range)}</a>` : '<p class="credit">Hai raggiunto l’ultimo livello disponibile.</p>'}
        </div>
      </aside>
    </div>
    <h2 style="margin:22px 0 10px">I sei moduli</h2>
    <div class="modules">${modules}</div>`;

  const vid = document.getElementById('vid');
  bindVideoError(vid);
  const seek = (t) => {
    if (!vid) return;
    vid.currentTime = Math.max(0, t);
    vid.play().catch(() => {});
  };
  main.querySelectorAll('[data-seek], .transcript-seek').forEach((b) =>
    b.addEventListener('click', () => seek(Number(b.dataset.seek ?? b.dataset.start))));

  const syncChips = () => {
    const t = vid.currentTime;
    main.querySelectorAll('.chapter').forEach((ch) => {
      const start = Number(ch.dataset.start);
      const next = main.querySelector(`.chapter[data-module="${Number(ch.dataset.module) + 1}"]`);
      const end = next ? Number(next.dataset.start) : c.duration + 1;
      const on = t >= start && t < end;
      ch.setAttribute('aria-current', String(on));
    });
  };
  vid.addEventListener('timeupdate', syncChips);
  main.querySelectorAll('.chapter').forEach((ch) => ch.addEventListener('click', () => seek(Number(ch.dataset.start))));
}

/* ----------------------------- practice --------------------------------- */

function explain(spec) {
  const n = spec.answer;
  switch (spec.kind) {
    case 'choc': return 'Due file da cinque, tutte piene: 5 + 5 = 10.';
    case 'eggs': {
      if (n < 5) return `${n} ${n === 1 ? 'uovo' : 'uova'}: meno di cinque, si vedono tutte insieme a colpo d’occhio.`;
      if (spec.rows === 1) return `Una cinquina: tutti e cinque i posti pieni, ${n} uova.`;
      const fives = Math.floor(n / 5), rest = n % 5;
      return `${fives} cinquine${rest ? ` più ${rest}` : ''}: ${fives * 5}${rest ? ` + ${rest}` : ''} = ${n}.`;
    }
    case 'dots': {
      if (n < 5) return `${n} palline: meno di cinque, si vedono tutte in un colpo.`;
      const fives = Math.floor(n / 5), rest = n % 5;
      return `L’occhio legge i gruppi da cinque: ${fives * 5}${rest ? ` + ${rest}` : ''} = ${n}.`;
    }
    case 'mixed': {
      const tens = Math.floor(n / 10), five = Math.floor((n % 10) / 5), units = n % 5;
      const parts = [
        tens ? `${tens} ${tens === 1 ? 'decina' : 'decine'}` : '',
        five ? 'una cinquina' : '',
        units ? `${units} ${units === 1 ? 'unità' : 'unità'}` : '',
      ].filter(Boolean);
      return `${parts.join(' + ')} = ${n}.`;
    }
    case 'necklace': {
      const blocks = Math.floor(n / spec.groupSize), rest = n % spec.groupSize;
      return `${blocks} ${blocks === 1 ? 'blocco' : 'blocchi'} da ${spec.groupSize}${rest ? ` + ${rest}` : ''} = ${n}. Le perline si leggono a blocchi, non una per una.`;
    }
    case 'grid': {
      const rows = Math.floor(n / 10), rest = n % 10;
      return `${rows} righe piene${rest ? ` + ${rest}` : ''} = ${n}. Mezza riga vale cinque.`;
    }
    default: return `${n}.`;
  }
}

function drawNow(spec, reveal) {
  const cv = document.getElementById('art');
  if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, cv.clientWidth || 560);
  const h = Math.max(1, cv.clientHeight || Math.round(w * 0.74));
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawArt(ctx, spec, w, h, { labels: reveal });
}

function drawRiddleVisuals(visual, reveal) {
  const host = document.getElementById('riddle-artifacts');
  if (!host) return;
  const entries = [
    ['physical', visual?.physical, 'Oggetto'],
    ['analog', visual?.analog, 'Struttura'],
  ];
  host.innerHTML = entries.map(([key, spec, label]) => `
    <figure class="riddle-artifact">
      <figcaption>${label}</figcaption>
      <canvas data-mediator="${key}" aria-hidden="true"></canvas>
    </figure>`).join('');
  for (const [key, spec] of entries) {
    const canvas = host.querySelector(`[data-mediator="${key}"]`);
    if (!spec || !canvas) continue;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawMediatorArt(ctx, spec, w, h, { labels: reveal });
  }
}

function groupedChoices(spec, max) {
  const { answer } = spec;
  const set = new Set([answer]);
  const group = spec.groupSize || (['mixed', 'grid'].includes(spec.kind) ? 10 : 5);
  const cands = [answer - group, answer + group, answer + 1, answer - 1, answer + 2, answer - 2];
  for (const c of cands) { if (c >= 0 && c <= max && set.size < 4) set.add(c); }
  for (let v = 0; v <= max && set.size < 4; v++) set.add(v);
  return [...set].sort((a, b) => a - b);
}

function picker() {
  const timing = practiceTiming();
  const dueByCourse = Object.fromEntries(db.courses.map((c) => [c.id, dueReviewQueue(c.id, c.practice).length]));
  main.innerHTML = `
    <span class="eyebrow">Allena il lampo</span>
    <h1>Scegli il tuo livello</h1>
    <p class="lead">Scegli una fascia di numeri e quanto tempo vuoi per guardare.</p>
    <section class="card timing-settings" aria-label="Tempo per guardare">
      <label for="timing">Tempo per guardare</label>
      <select id="timing">
        <option value="standard" ${timing === 'standard' ? 'selected' : ''}>Standard: tempo breve</option>
        <option value="extended" ${timing === 'extended' ? 'selected' : ''}>Tempo esteso: il doppio</option>
        <option value="untimed" ${timing === 'untimed' ? 'selected' : ''}>Senza timer: decido io quando rispondere</option>
      </select>
      <p>Vuoi guardare con calma? Scegli «Senza timer» e dai il via alla risposta quando sei pronto.</p>
      <p class="credit">La scelta vale per lampi e indovinelli e resta salvata su questo dispositivo.</p>
    </section>
    <section class="grid courses" style="margin-top:16px">
      ${db.courses.map((c) => `
        <article class="card course" style="${vars(c.id)}">
          <span class="badge">${esc(c.range)}</span>
          <h2>${esc(c.classLabel)}</h2>
            <p>${c.practice.length} lampi · ${c.riddles.length} indovinelli</p>
            <p class="meta">${esc(skillSummary(c.id))}</p>
          <div class="actions">
            <a class="btn primary" href="#/gioca/${c.id}">Gioca</a>
            ${c.riddles.length ? `<a class="btn" href="#/indovinelli/${c.id}">Indovinelli</a>` : ''}
            ${dueByCourse[c.id] ? `<a class="btn ghost" href="#/ripasso/${c.id}">Ripassa ${dueByCourse[c.id]} ${dueByCourse[c.id] === 1 ? 'lampo' : 'lampi'}</a>` : ''}
          </div>
        </article>`).join('')}
    </section>`;
  document.getElementById('timing').addEventListener('change', (event) => {
    store(TIMING_KEY, event.target.value);
    toast('Tempo aggiornato.');
  });
}

function gioca(id, reviewOnly = false) {
  if (!id) return picker();
  const c = course(id);
  if (!c) return picker();
  const sc = (store('cdd-scores') || {})[id] || { ok: 0, tot: 0 };
  const timing = practiceTiming();
  const visible = (VISIBLE[id] || 2000) * (timing === 'extended' ? 2 : 1);
  const reviewIndices = reviewOnly ? dueReviewQueue(id, c.practice) : [];
  if (reviewOnly && !reviewIndices.length) {
    main.innerHTML = `<section class="card"><h1>Nessun lampo da ripassare</h1>
      <p>Puoi fare una partita o scegliere un altro livello.</p>
      <div class="actions"><a class="btn primary" href="#/gioca/${id}">Fai una partita</a><a class="btn ghost" href="#/gioca">Torna ai giochi</a></div></section>`;
    return;
  }
  const list = reviewOnly && reviewIndices.length
    ? reviewIndices.map((index) => ({ ...c.practice[index], sourceIndex: index }))
    : c.practice.map((item, index) => ({ ...item, sourceIndex: index }));

  main.innerHTML = `
    <section class="exercise-screen">
      <div class="exercise-head">
        <a class="crumb" href="#/corso/${id}">← ${esc(c.title)}</a>
        <div class="row" style="${vars(id)}">
          <h1>Allena il lampo</h1>
          <span class="tag">${esc(c.range)}</span>
        </div>
      </div>
    <section class="stage" id="stage" style="${vars(id)}">
      <div class="gamebar">
        <strong id="roundno">Lampo 1</strong>
        <span id="streak" class="pill" hidden></span>
        <span class="spacer"></span>
        <span id="score">${sc.ok} risposte giuste su ${sc.tot}</span>
      </div>
      <p class="credit timing-status">${timing === 'untimed' ? 'Senza timer: guarda con calma, poi scegli «Ho guardato».' : timing === 'extended' ? 'Tempo esteso: il doppio del tempo standard.' : 'Modalità standard.'}</p>
      <div class="bar" role="progressbar" aria-label="Avanzamento dei lampi" aria-valuemin="1" aria-valuemax="${list.length}" aria-valuenow="1"><i id="progress"></i></div>
      <div class="canvas-wrap" id="wrap">
        <canvas id="art" width="560" height="414" aria-hidden="true"></canvas>
        <div class="peek hidden" id="peek">
          <span class="q">Quanti sono?</span>
          <span class="s">Rispondi con il colpo d’occhio</span>
        </div>
      </div>
      <details class="visual-description">
        <summary>Descrizione accessibile della struttura (può anticipare la risposta)</summary>
        <p id="visual-description-text"></p>
      </details>
      <button class="btn small" id="ready" hidden>Ho guardato: mostra le risposte</button>
      <div class="choices" id="choices" role="group" aria-label="Scegli una risposta"></div>
      <button class="btn ghost small" id="hint" hidden>Mostra un suggerimento</button>
      <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
      <div class="game-controls">
        <button class="btn primary wide" id="next" disabled>Prossimo lampo →</button>
        <button class="btn ghost small" id="again">Rivedi</button>
      </div>
    </section>
    </section>`;

  const max = Number(c.range.split('→')[1].trim());
  let i = 0, answered = false, wrongCount = 0, streak = 0, timer = null;

  const cv = document.getElementById('art');
  const peek = document.getElementById('peek');
  const choicesEl = document.getElementById('choices');
  const feedback = document.getElementById('feedback');
  const nextBtn = document.getElementById('next');
  const readyBtn = document.getElementById('ready');
  const hintBtn = document.getElementById('hint');
  const descriptionText = document.getElementById('visual-description-text');
  const roundNo = document.getElementById('roundno');
  const scoreEl = document.getElementById('score');
  const streakEl = document.getElementById('streak');
  const progressEl = document.getElementById('progress');
  const wrap = document.getElementById('wrap');

  const paintStreak = () => {
    streakEl.hidden = streak < 2;
    if (streak >= 2) streakEl.textContent = `🔥 ${streak} di fila`;
  };

  const revealAnswer = (spec, ok) => {
    answered = true;
    clearTimeout(timer);
    peek.classList.add('hidden');
    drawNow(spec, true);
    const s = scoreAdd(id, ok);
    scoreEl.textContent = `${s.ok} risposte giuste su ${s.tot}`;
    hintBtn.hidden = true;
    nextBtn.disabled = false;
    nextBtn.focus({ preventScroll: true });
  };

  const ask = (spec) => {
    readyBtn.hidden = true;
    peek.classList.remove('hidden');
    const opts = groupedChoices(spec, max);
    choicesEl.innerHTML = opts.map((n) => `<button class="choice" data-n="${n}">${n}</button>`).join('');
    choicesEl.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      if (answered) return;
      const n = Number(b.dataset.n);
      if (n === spec.answer) {
        b.classList.add('correct');
        revealAnswer(spec, wrongCount === 0);
        streak = wrongCount === 0 ? streak + 1 : 1;
        paintStreak();
        const record = bestStreak(streak);
        feedback.className = 'feedback good';
        feedback.innerHTML = `<strong>Esatto, sono ${spec.answer}!</strong> ${esc(explain(spec))}`;
        recordPracticeResult(id, spec.sourceIndex, practiceSkill(id, spec), wrongCount === 0);
        buzz([18, 40, 22]);
        celebrateAt(wrap);
        if (streak > 1 && streak === record) toast(`Nuovo record: ${streak} di fila!`);
        else if (streak === 5) toast('Cinque di fila! Che occhio.');
      } else {
        wrongCount += 1;
        b.classList.add('wrong');
        b.disabled = true;
        buzz(35);
        if (wrongCount >= 2) {
          const right = choicesEl.querySelector(`.choice[data-n="${spec.answer}"]`);
          right?.classList.add('correct');
          revealAnswer(spec, false);
          recordPracticeResult(id, spec.sourceIndex, practiceSkill(id, spec), false);
          streak = 0;
          paintStreak();
          feedback.className = 'feedback bad';
          feedback.innerHTML = `<strong>Sono ${spec.answer}.</strong> ${esc(explain(spec))}`;
        } else {
          feedback.className = 'feedback bad';
          feedback.textContent = `Riprova. ${spec.hint || 'Guarda quali gruppi sono interi e quali sono incompleti.'}`;
          hintBtn.hidden = false;
          choicesEl.querySelector('.choice:not(:disabled)')?.focus({ preventScroll: true });
        }
      }
    }));
  };

  const startRound = () => {
    const spec = list[i];
    answered = false;
    wrongCount = 0;
    nextBtn.disabled = true;
    feedback.textContent = '';
    feedback.className = 'feedback';
    roundNo.textContent = `Lampo ${i + 1} / ${list.length}`;
    progressEl.style.width = `${(i / list.length) * 100}%`;
    progressEl.parentElement.setAttribute('aria-valuenow', String(i + 1));
    choicesEl.innerHTML = '';
    peek.classList.add('hidden');
    drawNow(spec, false);
    descriptionText.textContent = structuralDescription(spec);
    readyBtn.hidden = timing !== 'untimed';
    hintBtn.hidden = true;
    clearTimeout(timer);
    if (timing !== 'untimed') timer = setTimeout(() => ask(spec), visible);
  };

  stopRound = () => clearTimeout(timer);

  document.getElementById('again').addEventListener('click', startRound);
  readyBtn.addEventListener('click', () => ask(list[i]));
  hintBtn.addEventListener('click', () => {
    const spec = list[i];
    feedback.className = 'feedback';
    feedback.textContent = spec.hint || 'Raggruppa gli elementi secondo la struttura mostrata.';
    hintBtn.hidden = true;
    choicesEl.querySelector('.choice:not(:disabled)')?.focus({ preventScroll: true });
  });
  nextBtn.addEventListener('click', () => {
    i += 1;
    if (i >= list.length) {
      i = 0;
      progressEl.style.width = '100%';
      toast('Giro completo! Si ricomincia.');
      burst(window.innerWidth / 2, window.innerHeight * 0.4, { n: 110, power: 1.1 });
      buzz([20, 60, 20, 60, 30]);
    }
    startRound();
  });

  const onResize = () => {
    if (!document.body.contains(cv)) { window.removeEventListener('resize', onResize); return; }
    drawNow(list[i], answered || wrongCount >= 2);
  };
  window.addEventListener('resize', onResize);
  startRound();
}

/* ----------------------------- riddles ---------------------------------- */

const mediatorNames = {
  eggs: 'cartone con le uova', eggq: 'uova divise in file da cinque',
  stickers: 'figurine', cubes: 'cubetti divisi in gruppi', necklace: 'collana a gruppi',
  grid: 'griglia del cento', tenframe: 'dieci frame', abacus: 'abaco a due aste',
  partwhole: 'schema parti-tutto',
};

function describeRiddle(visual, givenOnly = true) {
  if (!visual) return '';
  const parts = [];
  if (visual.physical) parts.push(`A sinistra: ${mediatorNames[visual.physical.kind] || 'oggetti'}.`);
  if (visual.analog) parts.push(`A destra: ${mediatorNames[visual.analog.kind] || 'struttura'}.`);
  if (givenOnly) parts.push('Il disegno mostra i dati della domanda.');
  return parts.join(' ');
}

function indovinelli(id) {
  const c = course(id);
  if (!c) return home();
  if (!c.riddles.length) {
    main.innerHTML = `<section class="card"><h1>Nessun indovinello per questo livello</h1>
      <p>Puoi allenarti con i salti nel percorso di calcolo flessibile.</p>
      <div class="actions"><a class="btn primary" href="#/percorso/calcolo">Apri il percorso di calcolo</a><a class="btn ghost" href="#/gioca">Torna ai giochi</a></div></section>`;
    return;
  }
  main.innerHTML = `
    <section class="exercise-screen riddle-screen" style="${vars(id)}">
      <div class="exercise-head">
        <a class="crumb" href="#/corso/${id}">← ${esc(c.title)}</a>
        <div class="row">
          <h1>Indovinelli</h1>
          <span class="tag">${esc(c.range)}</span>
        </div>
      </div>
      <article class="card riddle-card" id="riddle-card">
        <div class="riddle-progress"><span id="riddle-index"></span><div class="bar" role="progressbar" aria-label="Avanzamento degli indovinelli" aria-valuemin="1" aria-valuemax="${c.riddles.length}" aria-valuenow="1"><i id="riddle-progress"></i></div></div>
        <h2 class="eyebrow" id="riddle-label"></h2>
         <p class="riddle" id="riddle-question"></p>
         <div class="riddle-artifacts" id="riddle-artifacts" aria-label="Artefatti dell’indovinello"></div>
         <p id="riddle-timing">Rileggi la domanda con parole tue e pensa a come rispondere.</p>
         <button type="button" class="btn" id="riddle-ready" hidden>Sono pronto: mostra le risposte</button>
        <details class="visual-description">
          <summary>Leggi i dati del disegno</summary>
          <p id="riddle-visual-description"></p>
        </details>
         <div class="choices" id="riddle-choices" role="group" aria-label="Scegli una risposta" hidden></div>
        <button class="btn ghost small" id="riddle-hint" hidden>Mostra un suggerimento</button>
        <p class="feedback" id="riddle-feedback" role="status" aria-live="polite"></p>
        <div class="riddle-controls">
          <button class="btn ghost small" id="riddle-prev">← Indietro</button>
          <button class="btn primary wide" id="riddle-next" disabled>Avanti →</button>
        </div>
      </article>
    </section>`;

  let i = 0;
  let done = false;
  let wrongCount = 0;
  const label = document.getElementById('riddle-label');
  const question = document.getElementById('riddle-question');
  const choices = document.getElementById('riddle-choices');
  const feedback = document.getElementById('riddle-feedback');
  const index = document.getElementById('riddle-index');
  const progress = document.getElementById('riddle-progress');
  const prev = document.getElementById('riddle-prev');
  const next = document.getElementById('riddle-next');
  const card = document.getElementById('riddle-card');
  const visualDescription = document.getElementById('riddle-visual-description');
  const hintButton = document.getElementById('riddle-hint');
  const reflection = document.getElementById('riddle-timing');
  const ready = document.getElementById('riddle-ready');
  const timing = practiceTiming();
  let countdown;
  const showChoices = () => {
    choices.hidden = false;
    ready.hidden = true;
    reflection.textContent = 'Scegli una risposta e spiega come l’hai trovata.';
    choices.querySelector('button').focus({ preventScroll: true });
  };
  ready.addEventListener('click', showChoices);
  const visual = () => done ? c.riddles[i].visual : riddleInputs[id]?.[i];
  const resizeRiddle = () => {
    drawRiddleVisuals(visual(), done);
    visualDescription.textContent = describeRiddle(visual(), !done);
  };

  const show = (focusChoice = false) => {
    const r = c.riddles[i];
    done = false;
    wrongCount = 0;
    label.textContent = r.index;
    question.textContent = r.question;
    resizeRiddle();
    index.textContent = `Indovinello ${i + 1} / ${c.riddles.length}`;
    progress.style.width = `${((i + 1) / c.riddles.length) * 100}%`;
    progress.parentElement.setAttribute('aria-valuenow', String(i + 1));
    feedback.className = 'feedback';
    feedback.textContent = '';
    hintButton.hidden = true;
    clearInterval(countdown);
    choices.hidden = true;
    ready.hidden = timing !== 'untimed';
    const think = 'Rileggi la domanda con parole tue e pensa a come rispondere.';
    let remaining = timing === 'extended' ? 20 : 10;
    reflection.textContent = timing === 'untimed' ? think : `${think} · ${remaining} s`;
    if (timing !== 'untimed') {
      countdown = setInterval(() => {
        remaining -= 1;
        reflection.textContent = remaining ? `${think} · ${remaining} s` : 'Quando sei pronto, mostra le risposte.';
        if (!remaining) {
          clearInterval(countdown);
          ready.hidden = false;
        }
      }, 1000);
    }
    choices.innerHTML = r.choices.map((n) =>
      `<button class="choice" data-n="${esc(n)}">${esc(n)}</button>`).join('');
    prev.disabled = i === 0;
    next.disabled = true;
    next.textContent = i === c.riddles.length - 1 ? 'Concludi' : 'Prossimo indovinello →';
    choices.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      if (done) return;
      const n = b.dataset.n;
      if (n === String(r.answer)) {
        done = true;
        resizeRiddle();
        b.classList.add('correct');
        hintButton.hidden = true;
        feedback.className = 'feedback good';
        feedback.innerHTML = `<strong>Esatto: ${r.answer}.</strong> ${esc(r.structure)}`;
        scoreAdd(id, true);
        buzz([18, 40, 22]);
        celebrateAt(card);
        next.disabled = false;
        next.focus({ preventScroll: true });
      } else {
        wrongCount += 1;
        b.classList.add('wrong');
        b.disabled = true;
        if (wrongCount >= 2) {
          done = true;
          resizeRiddle();
          hintButton.hidden = true;
          [...choices.querySelectorAll('.choice')].find((b) => b.dataset.n === String(r.answer))?.classList.add('correct');
          feedback.className = 'feedback bad';
          feedback.textContent = `La risposta è ${r.answer}. ${r.structure}`;
          next.disabled = false;
          next.focus({ preventScroll: true });
        } else {
          feedback.className = 'feedback bad';
          feedback.textContent = 'Non ancora. Puoi usare un suggerimento e riprovare.';
          hintButton.hidden = false;
        }
        buzz(30);
        if (!done) choices.querySelector('.choice:not(:disabled)')?.focus({ preventScroll: true });
      }
    }));
    if (focusChoice) question.focus({ preventScroll: true });
  };

  prev.addEventListener('click', () => { if (i > 0) { i--; show(true); } });
  hintButton.addEventListener('click', () => {
    feedback.textContent = 'Cerca un gruppo intero da cinque o dieci, poi guarda le parti che restano.';
    hintButton.hidden = true;
    choices.querySelector('.choice:not(:disabled)')?.focus({ preventScroll: true });
  });
  next.addEventListener('click', () => {
    if (!done) return;
    if (i < c.riddles.length - 1) { i++; show(true); }
    else if (next.textContent === 'Ricomincia') {
      i = 0;
      show(true);
    }
    else {
      label.textContent = 'Percorso completato';
      question.textContent = 'Hai risolto tutti gli indovinelli.';
      reflection.textContent = '';
      document.getElementById('riddle-artifacts').innerHTML = '';
      choices.innerHTML = '';
      feedback.className = 'feedback good';
      feedback.textContent = 'Hai completato il percorso. Puoi ricominciare dal primo indovinello.';
      next.disabled = false;
      next.textContent = 'Ricomincia';
      prev.disabled = false;
    }
  });
  window.addEventListener('resize', resizeRiddle);
  question.tabIndex = -1;
  stopRound = () => {
    clearInterval(countdown);
    window.removeEventListener('resize', resizeRiddle);
  };
  show();
}

/* ------------------------------- clips ---------------------------------- */

function clips(id) {
  const list = db.clips || [];
  const index = list.findIndex((item) => item.id === id);
  const clip = list[index];
  if (clip) {
    const section = clip.video.startsWith('x') ? 'eserciziario' : 'corso';
    const card = clipCardHtml(clip, clip.id);
    main.innerHTML = `<p><a class="crumb" href="#/clip">← Tutte le clip</a></p>
      <article class="card"><h1>${esc(clipQuestions[clip.id]?.title || clip.title)}</h1>${card.html}
      <div class="actions"><a class="btn ghost" href="#/${section}/${esc(clip.video)}">${section === 'corso' ? 'Apri la lezione' : 'Apri l’eserciziario'}</a>
        <a class="btn ghost" href="#/materiali">Vedi anche i nuovi Materiali</a></div></article>
      <nav class="journey-nav" aria-label="Clip dell’archivio">
        ${list[index - 1] ? `<a class="btn ghost journey-arrow" href="#/clip/${esc(list[index - 1].id)}">← Indietro</a>` : ''}
        ${list[index + 1] ? `<a class="btn primary journey-next" href="#/clip/${esc(list[index + 1].id)}">Avanti →</a>` : ''}
      </nav>`;
    bindClipCard(main.querySelector('article'), card.seconds, {}, () => {});
    return;
  }
  main.innerHTML = `
    <h1>Archivio delle clip</h1>
    <section class="card material-feature">
      <h2>Nuovi Materiali</h2>
      <p>Trova clip, video ed esercizi su quantità, calcolo, tappa alla decina e bilancia.</p>
      <a class="btn primary" href="#/materiali">Apri Materiali</a>
    </section>
    <h2 id="archive-clips">Clip dei percorsi</h2>
    <p>Guarda i dati, prenditi il tempo per pensare, poi segui la spiegazione.</p>
    <section class="grid clips" aria-labelledby="archive-clips">
      ${list.map((k) => `
        <article class="card clip">
          <h3>${esc(clipQuestions[k.id]?.title || k.title)}</h3>
          <p>${esc(clipQuestions[k.id]?.question || 'Guarda la clip e segui la spiegazione.')}</p>
          <p class="credit">${fmt(k.dur)} · ${esc(k.course || '')}</p>
          <div class="actions"><a class="btn small" href="#/clip/${esc(k.id)}">Guarda la clip</a></div>
        </article>`).join('') || '<p class="note">Le clip non sono ancora state generate.</p>'}
    </section>`;
}

function info() {
  main.innerHTML = `
    <span class="eyebrow">Info</span>
    <h1>Informazioni sull’app</h1>
    <div class="grid info-grid" style="margin-top:12px">
      <section class="card">
        <h2>Come si usa</h2>
        <p>Segui un percorso passo per passo o scegli un video, una clip o un esercizio in Materiali.</p>
        <p>Per riconoscere una quantità, guarda i gruppi: per esempio cinque perline insieme o una fila completa da dieci.</p>
        <p><strong>Allena il lampo</strong>: scegli il tempo standard, il doppio o nessun timer. Puoi chiedere un aiuto o una descrizione del disegno.</p>
        <p><strong>Indovinelli</strong>: le stesse domande della sfida finale dei video.</p>
        <p>I punteggi e il ripasso per abilità restano nel browser di questo dispositivo. Il ripasso è facoltativo.</p>
        <div class="actions"><a class="btn primary" href="#/">Percorsi</a><a class="btn ghost" href="#/gioca">Giochi</a><a class="btn ghost" href="#/materiali">Materiali</a></div>
      </section>
      <section class="card">
        <h2>Installazione</h2>
        <p>Nel browser cerca «Installa app» o «Aggiungi alla schermata Home». Puoi anche scaricare il pacchetto qui sotto.</p>
        <p>Scarica l’installer per il tuo sistema. L’APK Android è già firmato e si installa dal dispositivo. Windows installa automaticamente le nuove versioni; su macOS l’app segnala gli aggiornamenti e apre il DMG da installare manualmente.</p>
        <div class="actions">
          <a class="btn primary" href="https://github.com/MaestroLivio/subitizing/releases/latest/download/Colpo-dOcchio-Android.apk">Android · APK firmato</a>
          <a class="btn primary" href="https://github.com/MaestroLivio/subitizing/releases/latest/download/Colpo-dOcchio-macOS-ARM64.dmg">macOS · Apple Silicon</a>
          <a class="btn primary" href="https://github.com/MaestroLivio/subitizing/releases/latest/download/Colpo-dOcchio-Windows-x64-Setup.exe">Windows · x64</a>
        </div>
        <p class="note"><strong>In sviluppo iniziale.</strong> Queste app non sono un
          prodotto finito: scaricale e usale a tuo rischio. Sono fornite così come sono,
          senza garanzie, e tra una versione e l’altra possono cambiare o smettere di
          funzionare. I progressi restano nei dati locali dell’app: se la disinstalli,
          si perdono.</p>
        <p class="credit">macOS: app per Apple Silicon, firmata ad hoc ma non verificata da Apple.
          Se viene bloccata, autorizzala in Impostazioni di Sistema → Privacy e Sicurezza → Apri comunque.
          Windows: l’installer non è firmato e SmartScreen può mostrare un avviso.</p>
      </section>
      <section class="card">
        <h2>Offline</h2>
        <p><strong>Nel sito:</strong> pagine e giochi possono funzionare offline dopo il primo caricamento. Per i video completi serve internet. Le clip non si scaricano da sole.</p>
        <p><strong>Nelle app per computer e Android:</strong> trovi le quattro lezioni originali, le clip e gli allenamenti. Gli eserciziari video e i tre video di Materiali si guardano online.</p>
      </section>
      <section class="card">
        <h2>Crediti</h2>
        <p>Musica: brani strumentali di <a href="https://incompetech.com">Kevin MacLeod</a> (incompetech.com),
          licenza Creative Commons BY 4.0. Le tracce sono montate con dissolvenze e abbassate sotto la voce.</p>
        <p class="credit">Voci: sintesi italiana. Grafica disegnata a codice, con riproduzioni ufficiali degli euro della BCE.
        <a href="assets/euro/ATTRIBUTION.md">Fonti delle immagini</a>.</p>
      </section>
    </div>`;
}

/* ------------------------------- router --------------------------------- */

const ROUTES = [
  [/^\/?$/, () => renderAdventure(main, db)],
  [/^\/avventura(?:\/([a-z]+)(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?)?)?$/, (...parts) => renderAdventure(main, db, ...parts)],
  // La vecchia biblioteca non è più una sezione: video, serie e percorsi
  // vivono dentro gli argomenti. Il collegamento storico torna alla home.
  [/^\/biblioteca$/, () => { location.replace('#/'); }],
  [/^\/percorso\/([a-z0-9-]+)(?:\/(?:(\d+)|extra\/([a-z0-9]+)))?$/, percorso],
  [/^\/corso\/(v\d)$/, corso],
  [/^\/gioca\/?(v\d)?$/, gioca],
  [/^\/ripasso\/(v\d)$/, (id) => gioca(id, true)],
  [/^\/indovinelli\/(v\d)$/, indovinelli],
  [/^\/eserciziario\/(x[1-4])$/, eserciziario],
  [/^\/clip(?:\/([a-z0-9-]+))?\/?$/, clips],
  [/^\/materiali(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?)?\/?$/, (kind, id) => renderMateriali(main, kind, id)],
  [/^\/info\/?$/, info],
];

function markTab(path) {
  const tab = path.startsWith('/corso') ? 'home'
    : path.startsWith('/gioca') || path.startsWith('/ripasso') || path.startsWith('/indovinelli') ? 'gioca'
    : path.startsWith('/clip') || path.startsWith('/materiali') ? 'clip'
    : path.startsWith('/info') ? 'info'
    : 'home';
  document.querySelectorAll('.tabbar a').forEach((a) => {
    a.setAttribute('aria-current', String(a.dataset.tab === tab));
  });
}

function render() {
  if (stopRound) { stopRound(); stopRound = null; }
  leaveAdventure();
  toastEl.classList.remove('show');
  const path = (location.hash || '#/').replace(/^#/, '');
  const exerciseScreen = /^\/(?:gioca\/v\d|ripasso\/v\d|indovinelli\/v\d)\/?$/.test(path);
  document.body.classList.toggle('exercise-mode', exerciseScreen);
  markTab(path);
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      fn(...m.slice(1));
      const target = main.querySelector('[data-av-focus]') ||
        main.querySelector('#journey-step-title, .av-root h1[tabindex]') || main;
      target.focus({ preventScroll: true });
      if (target.dataset.avFocus !== 'resume-tap') window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
  }
  home();
}

async function boot() {
  try {
    db = await fetch('data/content.json', { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  } catch (e) {
    main.innerHTML = `<p class="note">Non riesco a leggere i contenuti (${esc(e.message)}). Se hai aperto il file
      direttamente dal disco, avvia il server: <code>node pwa/server.mjs</code>.</p>`;
    return;
  }
  paintBest();
  render();
  window.addEventListener('hashchange', render);

  const onScroll = () => topEl.classList.toggle('stuck', window.scrollY > 6);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!installPrompt) return;
    installBtn.hidden = true;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
}

boot();
