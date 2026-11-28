// Il colpo d’occhio — PWA. No framework, no build step: the app reads the same
// scripts that drive the three videos, plus the clips cut from their masters.
import { drawArt } from './art.js';

const ACCENT = { v1: '#F97316', v2: '#0284C7', v3: '#22C55E' };
const VISIBLE = { v1: 2200, v2: 1800, v3: 1500 };
const main = document.getElementById('main');
const toastEl = document.getElementById('toast');
let db = null;
let current = null;          // active practice session
let installPrompt = null;

const fmt = (s) => {
  const m = Math.floor(s / 60), x = Math.round(s % 60);
  return `${m}:${String(x).padStart(2, '0')}`;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const course = (id) => db.courses.find((c) => c.id === id);
const clipsFor = (id) => (db.clips || []).filter((c) => c.video === id);

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function store(key, value) {
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
    localStorage.setItem(key, JSON.stringify(value));
    return value;
  } catch { return null; }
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

/* ------------------------------- views ---------------------------------- */

function home() {
  const cards = db.courses.map((c) => `
    <article class="card course" style="--accent:${ACCENT[c.id]}">
      <span class="badge">${esc(c.range)}</span>
      <h2>${esc(c.title)}</h2>
      <p>${esc(c.subtitle)}</p>
      <p class="credit">${fmt(c.duration)} di video · ${c.modules.length} moduli · ${c.practice.length} lampi · ${c.riddles.length} indovinelli</p>
      <div class="actions">
        <a class="btn primary" href="#/corso/${c.id}">Guarda la lezione</a>
        <a class="btn" href="#/gioca/${c.id}">Allena il lampo</a>
        <a class="btn ghost" href="#/indovinelli/${c.id}">Indovinelli</a>
      </div>
    </article>`).join('');

  main.innerHTML = `
    <section class="hero">
      <span class="eyebrow">Subitizing e fatti matematici</span>
      <h1>Riconoscere una quantità senza contarla.</h1>
      <p class="lead">Tre lezioni video, due giochi. Il colpo d’occhio si allena guardando la struttura:
        cinquine, decine, tappe al dieci. Niente conteggio uno per uno.</p>
      <div class="row">
        <a class="btn primary" href="#/corso/v1" style="--accent:${ACCENT.v1}">Inizia da 0–20</a>
        <a class="btn" href="#/clip">Guarda le clip</a>
      </div>
    </section>
    <section class="grid courses" aria-label="Le tre lezioni">${cards}</section>
    <section class="card" style="margin-top:22px">
      <h2>Come si usa</h2>
      <p class="lead">Ogni lezione ha un video di dieci minuti diviso in sei moduli: puoi saltare a un modulo,
        riascoltare una frase, oppure aprire la clip che mostra solo quel passaggio. Poi si gioca:
        un lampo di due secondi, la domanda, la struttura che spiega la risposta.</p>
      <p class="credit">Le clip e i giochi sono ritagliati dagli stessi video: quello che si vede è quello che si studia.</p>
    </section>`;
}

function playerCard(c) {
  const chapters = c.modules.map((m, i) => `
    <button class="chapter" data-start="${m.start}" data-module="${m.n}" aria-current="${i === 0}">
      M${m.n} · ${esc(m.title)}
    </button>`).join('');
  return `
    <div class="player"><video id="vid" controls playsinline preload="metadata" src="${esc(c.file)}">
      Il tuo browser non legge il video. <a href="${esc(c.file)}">Scarica il file</a>.</video></div>
    <div class="chapters" role="group" aria-label="Moduli del video">${chapters}</div>`;
}

function corso(id) {
  const c = course(id);
  if (!c) return home();
  const clips = clipsFor(id);
  const modules = c.modules.map((m) => {
    const clip = clips.find((k) => k.module === m.n);
    return `
      <article class="module" style="--accent:${ACCENT[id]}">
        <div class="num">${m.n}</div>
        <div>
          <h3>${esc(m.title)}</h3>
          <small>${esc(m.sub)} · ${fmt(m.start)}–${fmt(m.start + m.dur)}</small>
          <ul class="beats">
            ${m.beats.map((b) => `<li><button data-seek="${b.start}"><time>${fmt(b.start)}</time>${esc(b.text)}</button></li>`).join('')}
          </ul>
        </div>
        <div class="actions">
          <button class="btn small" data-seek="${m.start}">Vai al modulo</button>
          ${clip ? `<button class="btn small ghost" data-clip="${clip.id}">Clip</button>` : ''}
        </div>
      </article>`;
  }).join('');

  main.innerHTML = `
    <p><a class="crumb" href="#/">← Tutte le lezioni</a></p>
    <div class="row" style="--accent:${ACCENT[id]}; margin-bottom:14px">
      <h1 style="margin:0">${esc(c.title)}</h1>
      <span class="tag">${esc(c.classLabel)}</span>
    </div>
    <div class="grid split" style="align-items:start">
      <section class="card" style="--accent:${ACCENT[id]}">${playerCard(c)}
        <div id="clipbox" class="hidden" style="margin-top:14px"></div>
      </section>
      <aside class="card">
        <h2>In questa lezione</h2>
        <p class="lead" style="font-size:16px">${esc(c.subtitle)}</p>
        <div class="actions">
          <a class="btn primary" href="#/gioca/${id}" style="--accent:${ACCENT[id]}">Allena il lampo</a>
          <a class="btn" href="#/indovinelli/${id}">Indovinelli</a>
        </div>
      </aside>
    </div>
    <div class="modules">${modules}</div>`;

  const vid = document.getElementById('vid');
  const seek = (t) => {
    if (!vid) return;
    vid.currentTime = Math.max(0, t);
    vid.play().catch(() => {});
  };
  main.querySelectorAll('[data-seek]').forEach((b) => b.addEventListener('click', () => seek(Number(b.dataset.seek))));

  main.querySelectorAll('[data-clip]').forEach((b) => b.addEventListener('click', () => {
    const clip = clips.find((k) => k.id === b.dataset.clip);
    const box = document.getElementById('clipbox');
    box.classList.remove('hidden');
    box.innerHTML = `<h3>${esc(clip.title)}</h3>
      <video controls playsinline preload="metadata" src="${esc(clip.file)}" style="width:100%;border-radius:16px;background:#000"></video>
      <p class="credit">${esc(clip.caption || '')}</p>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));

  const syncChips = () => {
    const t = vid.currentTime;
    main.querySelectorAll('.chapter').forEach((ch) => {
      const start = Number(ch.dataset.start);
      const next = main.querySelector(`.chapter[data-module="${Number(ch.dataset.module) + 1}"]`);
      const end = next ? Number(next.dataset.start) : c.duration + 1;
      ch.setAttribute('aria-current', String(t >= start && t < end));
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
      const parts = [tens ? `${tens} ${tens === 1 ? 'decina' : 'decine'}` : '', five ? 'una cinquina' : '', units ? `${units} ${units === 1 ? 'unità' : 'unità'}` : ''].filter(Boolean);
      return `${parts.join(' + ')} = ${n}.`;
    }
    case 'necklace': {
      const blocks = Math.floor(n / spec.groupSize), rest = n % spec.groupSize;
      return `${blocks} ${blocks === 1 ? 'blocco' : 'blocchi'} da ${spec.groupSize}${rest ? ` + ${rest}` : ''} = ${n}. Le perline spostate si leggono a blocchi, non una per una.`;
    }
    case 'grid': {
      const rows = Math.floor(n / 10), rest = n % 10;
      return `${rows} righe piene${rest ? ` + ${rest}` : ''} = ${n}. Mezza riga vale cinque.`;
    }
    default: return `${n}.`;
  }
}

function drawNow(spec, frames) {
  const cv = document.getElementById('art');
  if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth || 560, h = cv.clientHeight || 400;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawArt(ctx, spec, w, h, { frames });
}

function shuffleChoices(answer, max) {
  const set = new Set([answer]);
  const cands = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 5, answer - 5, answer + 10, answer - 10];
  for (const c of cands) { if (c >= 0 && c <= max && set.size < 4) set.add(c); }
  for (let v = 0; v <= max && set.size < 4; v++) set.add(v);
  return [...set].sort((a, b) => a - b);
}

function gioca(id) {
  const c = course(id);
  if (!c) return home();
  const sc = (store('cdd-scores') || {})[id] || { ok: 0, tot: 0 };
  main.innerHTML = `
    <p><a class="crumb" href="#/corso/${id}">← ${esc(c.title)}</a></p>
    <div class="row" style="--accent:${ACCENT[id]}">
      <h1 style="margin:0">Allena il lampo</h1>
      <span class="tag">${esc(c.range)}</span>
    </div>
    <p class="lead">Guarda la quantità per ${(VISIBLE[id] / 1000).toFixed(1)} secondi, poi rispondi.
      Se sbagli non è un problema: la struttura ti mostra perché.</p>
    <section class="stage" id="stage" style="--accent:${ACCENT[id]}">
      <div class="scoreline"><span id="roundno">Lampo 1</span><span class="spacer"></span>
        <span id="score">${sc.ok} / ${sc.tot} giusti</span></div>
      <div class="canvas-wrap">
        <canvas id="art" width="560" height="400" aria-label="Quantità da riconoscere"></canvas>
        <div class="curtain hidden" id="curtain"><strong>Quanti sono?</strong><span>Rispondi con il colpo d’occhio</span></div>
      </div>
      <div class="choices" id="choices"></div>
      <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
      <div class="row"><button class="btn primary" id="next" disabled style="--accent:${ACCENT[id]}">Prossimo lampo</button>
        <button class="btn ghost" id="again">Rivedi questo lampo</button></div>
    </section>`;

  const list = c.practice;
  let i = 0, answered = false, wrongCount = 0, timer = null;
  const cv = document.getElementById('art');
  const curtain = document.getElementById('curtain');
  const choicesEl = document.getElementById('choices');
  const feedback = document.getElementById('feedback');
  const nextBtn = document.getElementById('next');
  const roundNo = document.getElementById('roundno');
  const scoreEl = document.getElementById('score');

  const startRound = () => {
    const spec = list[i];
    answered = false; wrongCount = 0;
    nextBtn.disabled = true;
    feedback.textContent = ''; feedback.className = 'feedback';
    roundNo.textContent = `Lampo ${i + 1} di ${list.length}`;
    choicesEl.innerHTML = '';
    curtain.classList.add('hidden');
    cv.classList.remove('hidden');
    drawNow(spec, false);
    clearTimeout(timer);
    timer = setTimeout(() => {
      curtain.classList.remove('hidden');
      cv.classList.add('hidden');
      ask(spec);
    }, VISIBLE[id]);
  };

  const ask = (spec) => {
    const max = Number(c.range.split('→')[1].trim());
    const opts = shuffleChoices(spec.answer, max);
    choicesEl.innerHTML = opts.map((n) => `<button class="choice" data-n="${n}">${n}</button>`).join('');
    choicesEl.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      if (answered) return;
      const n = Number(b.dataset.n);
      if (n === spec.answer) {
        answered = true;
        b.classList.add('correct');
        curtain.classList.add('hidden');
        cv.classList.remove('hidden');
        drawNow(spec, true);
        feedback.className = 'feedback good';
        feedback.textContent = `Esatto: ${spec.answer}. ${explain(spec)}`;
        const s = scoreAdd(id, wrongCount === 0);
        scoreEl.textContent = `${s.ok} / ${s.tot} giusti`;
        nextBtn.disabled = false;
        nextBtn.focus({ preventScroll: true });
      } else {
        wrongCount += 1;
        b.classList.add('wrong');
        b.disabled = true;
        if (wrongCount >= 2) {
          answered = true;
          choicesEl.querySelector(`.choice[data-n="${spec.answer}"]`)?.classList.add('correct');
          curtain.classList.add('hidden');
          cv.classList.remove('hidden');
          drawNow(spec, true);
          feedback.className = 'feedback bad';
          feedback.textContent = `Sono ${spec.answer}. ${explain(spec)}`;
          scoreAdd(id, false);
          nextBtn.disabled = false;
        } else {
          feedback.className = 'feedback bad';
          feedback.textContent = 'Non ancora: guarda di nuovo la struttura e riprova.';
        }
      }
    }));
  };

  document.getElementById('again').addEventListener('click', startRound);
  nextBtn.addEventListener('click', () => { i = (i + 1) % list.length; startRound(); });
  const onResize = () => {
    if (!document.body.contains(cv)) { window.removeEventListener('resize', onResize); return; }
    if (!curtain.classList.contains('hidden')) return;
    drawNow(list[i], answered || wrongCount >= 2);
  };
  window.addEventListener('resize', onResize);
  startRound();
}

/* ----------------------------- riddles ---------------------------------- */

function indovinelli(id) {
  const c = course(id);
  if (!c) return home();
  main.innerHTML = `
    <p><a class="crumb" href="#/corso/${id}">← ${esc(c.title)}</a></p>
    <div class="row" style="--accent:${ACCENT[id]}">
      <h1 style="margin:0">Indovinelli</h1>
      <span class="tag">${esc(c.range)}</span>
    </div>
    <p class="lead">Cinque domande. Prima la risposta, poi la struttura che la spiega.</p>
    <div class="grid" id="riddles"></div>`;
  const host = document.getElementById('riddles');
  host.innerHTML = c.riddles.map((r, i) => `
    <article class="card" style="--accent:${ACCENT[id]}">
      <span class="eyebrow">${esc(r.index)}</span>
      <p class="riddle">${esc(r.question)}</p>
      <div class="choices" data-riddle="${i}">
        ${r.choices.map((n) => `<button class="choice" data-n="${n}">${n}</button>`).join('')}
      </div>
      <p class="feedback" data-fb="${i}" role="status" aria-live="polite"></p>
    </article>`).join('');

  host.querySelectorAll('[data-riddle]').forEach((box) => {
    const i = Number(box.dataset.riddle);
    const r = c.riddles[i];
    const fb = host.querySelector(`[data-fb="${i}"]`);
    let done = false;
    box.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      if (done) return;
      const n = Number(b.dataset.n);
      if (n === r.answer) {
        done = true;
        b.classList.add('correct');
        fb.className = 'feedback good';
        fb.textContent = `Esatto: ${r.answer}. ${r.structure}`;
        scoreAdd(id, true);
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        fb.className = 'feedback bad';
        fb.textContent = 'Riprova: pensa ai blocchi, non alle unità.';
      }
    }));
  });
}

/* ------------------------------- clips ---------------------------------- */

function clips() {
  const list = db.clips || [];
  main.innerHTML = `
    <span class="eyebrow">Dai video alle clip</span>
    <h1>I passaggi chiave</h1>
    <p class="lead">Ogni clip è un pezzo dei video, ritagliato dove il passaggio viene spiegato.
      Utile per riprendere un punto preciso, o per mostrarlo alla lavagna.</p>
    <section class="grid clips">
      ${list.map((k) => `
        <article class="card clip">
          <video controls playsinline preload="none" src="${esc(k.file)}"></video>
          <h3>${esc(k.title)}</h3>
          <p>${esc(k.caption || '')}</p>
          <p class="credit">${fmt(k.dur)} · ${esc(k.course || '')}</p>
          <div class="actions"><a class="btn small" href="#/corso/${esc(k.video)}">Apri la lezione</a></div>
        </article>`).join('') || '<p class="note">Le clip non sono ancora state generate.</p>'}
    </section>`;
}

function info() {
  main.innerHTML = `
    <span class="eyebrow">Info</span>
    <h1>Come è fatta questa app</h1>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
      <section class="card">
        <h2>Il metodo</h2>
        <p>Tre lezioni da dieci minuti: 0–20 in Classe Prima, 0–50 e 0–100 in Classe Seconda.
          Ogni lezione ha sei moduli: una situazione concreta, un mediatore fisico, i mediatori
          analogici (collane, cubetti, griglie) e i fatti matematici.</p>
        <p>Il divieto è uno solo: contare le perline una per una. Si leggono le strutture:
          cinquine, decine, mezze decine, tappe al dieci.</p>
      </section>
      <section class="card">
        <h2>I giochi</h2>
        <p><strong>Allena il lampo</strong>: la quantità resta visibile per due secondi (meno, nei video
          per la seconda), poi si risponde. La struttura compare solo dopo la risposta.</p>
        <p><strong>Indovinelli</strong>: le stesse domande della sfida finale dei video.</p>
      </section>
      <section class="card">
        <h2>Offline e installazione</h2>
        <p>L’app funziona senza rete: lezioni, giochi e clip restano nella memoria del dispositivo.
          Dal menu del browser scegli «Installa app» (o «Aggiungi alla schermata Home»).</p>
        <p class="credit">I video completi arrivano in streaming: la prima volta serve la connessione, poi il browser li tiene in cache.</p>
      </section>
      <section class="card">
        <h2>Crediti</h2>
        <p>Musica: brani strumentali di <a href="https://incompetech.com">Kevin MacLeod</a> (incompetech.com),
          licenza Creative Commons BY 4.0. Le tracce sono montate con dissolvenze e abbassate sotto la voce.</p>
        <p class="credit">Voci: sintesi italiana. Grafica: disegnata a codice, nessuna immagine di terzi.</p>
      </section>
    </div>`;
}

/* ------------------------------- router --------------------------------- */

const ROUTES = [
  [/^\/?$/, home],
  [/^\/corso\/(v\d)$/, corso],
  [/^\/gioca\/(v\d)$/, gioca],
  [/^\/indovinelli\/(v\d)$/, indovinelli],
  [/^\/clip\/?$/, clips],
  [/^\/info\/?$/, info],
];

function render() {
  const path = (location.hash || '#/').replace(/^#/, '');
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      current = fn;
      fn(m[1]);
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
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
  render();
  window.addEventListener('hashchange', render);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then((reg) => navigator.serviceWorker.ready.then(() => {
        const urls = (db.clips || []).map((k) => k.file);
        if (urls.length) reg.active?.postMessage({ type: 'PRECACHE', urls });
      }))
      .catch(() => {});
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    const bar = document.createElement('button');
    bar.className = 'btn small';
    bar.textContent = 'Installa l’app';
    bar.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:15';
    bar.addEventListener('click', async () => {
      bar.remove();
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
    });
    document.body.appendChild(bar);
  });
}

boot();
