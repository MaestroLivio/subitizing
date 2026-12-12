// Palestra scolastica: sei argomenti, le loro tappe, le schede, la lavagna e le
// piste. Il motore delle prove è lo stesso di sempre (`avventura-prove`,
// `avventura-laboratorio`, `avventura-schede`, …); qui cambia solo la cornice,
// che non racconta più una storia e non usa personaggi, monete o negozi.
import { ACHIEVEMENTS, ERROR_HINTS, REWARDS, SCAFFOLDS, WORLDS, getWorld, mediaOf } from './avventura-dati.js';
import {
  advanceRun, blankRun, comboTier, createGameStore, gameEvents, levelOpen,
  metrics, sessionKey, startRun, submitAnswer, markTapLesson, tapLesson,
} from './avventura-stato.js';
import { icon } from './avventura-arte.js';
import { move, paintStimulus, renderRound } from './avventura-prove.js';
import { gameAudio } from './avventura-audio.js';
import { goo, bindPress } from './avventura-gesti.js';
import { DIFFICULTIES, EXERCISE_TYPES, VARIANTS, exerciseSeries, missionRounds } from './avventura-difficolta.js';
import { ARCADE, arcadeRounds } from './avventura-arcade.js';
import { labMissionRounds, labProblem, LAB_VERSION, recordLabEvidence, LAB_SKILLS } from './avventura-curricolo.js';
import { LAB_LESSONS, lessonExample, lessonFor } from './avventura-lezioni.js';
import { tapRounds } from './avventura-tappe.js';
import { labState, labMove, renderLab, bindLab, answerHint, pieceArt } from './avventura-laboratorio.js';
import { bindLavagna, renderLavagna } from './avventura-lavagna.js';
import { convertCard, catalogGroup, catalogPool, shuffledCards, renderCard, cardMove } from './avventura-schede.js';
import { esc } from './path-play.js';

let storage;
try { storage = globalThis.localStorage; } catch {}
export const adventureStore = createGameStore(storage);
const audio = gameAudio(() => adventureStore.profile().settings);

let host, catalog, dispose, toastTimer, toastText = '';
let bankRequest;
const href = (kind = '', id = '', level = '') =>
  `#/avventura${kind ? `/${kind}` : ''}${id ? `/${id}` : ''}${level ? `/${level}` : ''}`;
const current = () => adventureStore.profile();
// La schermata si può ridurre: resta più spazio per banco, lavagna e pista.
// La preferenza è del dispositivo, non del profilo: vale per tutte le partite.
const WORK_SCREENS = new Set(['play', 'laboratory', 'lavagna']);
let compact = (() => {
  try { return localStorage.getItem('cdd-compact') === '1'; } catch { return false; }
})();
const link = (label, destination, iconName = '', primary = false) =>
  `<a class="av-button ${primary ? 'av-main' : ''}" href="${destination}">${iconName ? icon(iconName) : ''}${esc(label)}</a>`;
const button = (label, cmd, iconName = '', primary = false, extra = '') =>
  `<button type="button" class="av-button ${primary ? 'av-main' : ''}" data-cmd="${cmd}" ${extra}>${iconName ? icon(iconName) : ''}${esc(label)}</button>`;
const stars = n => `<span class="av-stars" aria-label="${n} stelle su 3">${[1, 2, 3].map(i => icon('star', i <= n ? 'earned' : '')).join('')}</span>`;
const focusTitle = () => host.querySelector('h1')?.focus({ preventScroll: true });
const difficultyName = id => DIFFICULTIES.find(([key]) => key === id)?.[1] || DIFFICULTIES[0][1];
const difficultySelect = (selected, name = 'difficulty', label = 'Difficoltà') => `<div class="av-difficulty">
  <label for="av-${name}">${label}</label><select id="av-${name}" name="${name}">${DIFFICULTIES.map(([id, title]) =>
    `<option value="${id}" ${id === selected ? 'selected' : ''}>${title}</option>`).join('')}</select></div>`;
function announce(text) {
  const live = document.getElementById('av-announcer');
  if (!live) return;
  live.textContent = '';
  requestAnimationFrame(() => { live.textContent = text; });
}

function sparks(count) {
  const prefs = current().settings;
  if (!prefs.particles || !count || prefs.motion === 'off' || prefs.calm) return '';
  const limit = 12;
  return `<span class="av-sparks" aria-hidden="true">${Array.from({ length: Math.min(count, limit) }, (_, i) =>
    `<i style="--dx:${(i % 5 - 2) * 1.15}rem;--dy:${-.85 - (i % 4) * .45}rem;--delay:${i * 34}ms">${icon('spark')}</i>`).join('')}</span>`;
}

function refreshPrefs() {
  const prefs = current().settings;
  document.body.dataset.avMotion = prefs.calm ? 'off' : prefs.motion;
  // La grafica è sempre alta: l'opzione non esiste più nel menu.
  document.body.dataset.avQuality = 'high';
  document.body.classList.toggle('av-contrast', prefs.contrast);
  document.body.classList.toggle('av-lim', prefs.lim);
  document.body.classList.toggle('av-simple-font', prefs.font === 'system');
  document.body.classList.toggle('av-caps', Boolean(prefs.caps));
  const scale = Math.min(160, Math.max(85, Number(prefs.textScale) || 100));
  document.documentElement.style.fontSize = `${scale}%`;
}

function layout(body, kind = 'panel') {
  refreshPrefs();
  host.className = `av-root av-${kind}`;
  host.dataset.kind = kind;
  const compactBtn = WORK_SCREENS.has(kind)
    ? `<button type="button" class="av-button av-compact-btn" data-cmd="compact" aria-pressed="false" aria-label="Riduci lo schermo" title="Riduci lo schermo">${icon('shrink')}<span class="av-compact-hide">Riduci</span></button>` : '';
  host.innerHTML = `<nav class="av-map-return" aria-label="Ritorno agli argomenti">
      <a class="av-button" href="${href('mappa')}" aria-label="Torna agli argomenti">${icon('map')}<span class="av-compact-hide">Torna agli argomenti</span></a>${compactBtn}
    </nav>${body}<p class="av-notice" role="status" ${toastText ? '' : 'hidden'}>${esc(toastText)}</p>`;
  applyCompact();
  watchButtonTitles(host);
  host.querySelector('[data-cmd="compact"]')?.addEventListener('click', toggleCompact);
}

// Ogni comando ha una descrizione al passaggio del mouse: quella esplicita
// (`title` o `aria-label`) oppure, se manca, la sua etichetta visibile. Vale
// anche per i pezzi ridisegnati dopo (cassetta della lavagna, banco), perciò
// un osservatore riapplica le descrizioni a ogni cambiamento del DOM.
let titleWatch = null;
function addButtonTitles(scope = host) {
  if (!scope) return;
  for (const control of scope.querySelectorAll('button, a.av-button, summary, [role="button"]')) {
    if (control.title) continue;
    const name = control.getAttribute('aria-label') || control.textContent.replace(/\s+/g, ' ').trim();
    if (name) control.title = name;
  }
}
function watchButtonTitles(root) {
  addButtonTitles(root);
  titleWatch?.disconnect();
  if (typeof MutationObserver === 'undefined') return;
  titleWatch = new MutationObserver(() => addButtonTitles(root));
  titleWatch.observe(root, { childList: true, subtree: true });
}

// Applica (o toglie) la modalità compatta. Non tocca i contenuti didattici:
// nasconde il contorno (intestazioni, barra di avanzamento, letture lunghe) e
// lascia il foglio o il banco a occupare lo schermo.
function applyCompact() {
  const on = compact && WORK_SCREENS.has(host?.dataset.kind || '');
  host?.classList.toggle('av-compact', on);
  const button = host?.querySelector('[data-cmd="compact"]');
  if (button) {
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Espandi lo schermo' : 'Riduci lo schermo');
    button.title = on ? 'Espandi lo schermo' : 'Riduci lo schermo';
    button.innerHTML = `${icon(on ? 'expand' : 'shrink')}<span class="av-compact-hide">${on ? 'Espandi' : 'Riduci'}</span>`;
  }
  // I pannelli si chiudono: la cassetta degli artefatti della lavagna (che ha
  // un titolo cliccabile) e qualunque altro `<details>` pieghevole.
  for (const fold of host?.querySelectorAll('[data-fold]') || []) {
    if (fold.tagName === 'DETAILS') { fold.open = !on; continue; }
    fold.setAttribute('aria-expanded', String(!on));
    fold.closest('.lav-float')?.classList.toggle('folded', on);
  }
}

function toggleCompact() {
  compact = !compact;
  try { localStorage.setItem('cdd-compact', compact ? '1' : '0'); } catch {}
  applyCompact();
  announce(compact ? 'Schermo ridotto: più spazio per lavorare. Tocca di nuovo per espandere.'
    : 'Schermo intero: tornano titoli e letture.');
  host?.querySelector('[data-cmd="compact"]')?.focus({ preventScroll: true });
}

const sceneEntrance = () => host.classList.add('av-slide');

function markAnswerError(root, run) {
  if (!run.answerError || run.waiting) return;
  const selector = run.errorField != null ? `[data-card-field="${run.errorField}"]`
    : ['setup', 'result', 'balance', 'waypoint'].includes(run.errorReason) ? '.lab-table'
      : '.lab-equation, [data-edit], .av-entry, .av-code, .av-choices, .av-round-body';
  const field = root.querySelector(selector === '.lab-equation, [data-edit], .av-entry, .av-code, .av-choices, .av-round-body'
    ? '.lab-equation, [data-edit], .av-entry, .av-code, .av-choices' : selector) || root.querySelector('.av-round-body');
  if (!field) return;
  field.classList.add('av-answer-error');
  if (field.matches('input, select, textarea')) field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', root.querySelector('.lab-feedback') ? 'answer-feedback' : 'round-feedback');
}

function tell(label) {
  const notice = host?.querySelector('.av-notice');
  if (!notice) return;
  toastText = label;
  notice.hidden = false;
  notice.textContent = label;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastText = '';
    host?.querySelector('.av-notice')?.setAttribute('hidden', '');
  }, 2500);
}
gameEvents.addEventListener('SAVE_FAILED', () => tell('Lo spazio di salvataggio non è disponibile. Questa partita resta aperta.'));
gameEvents.addEventListener('ACHIEVEMENT_UNLOCKED', event => tell(`Traguardo: ${event.detail.label} · ${event.detail.value}`));

function header(kicker, title, back = href('mappa'), backLabel = 'Argomenti') {
  return `<div class="av-heading"><div><p class="av-kicker">${esc(kicker)}</p><h1 tabindex="-1">${esc(title)}</h1></div>
    ${back ? link(backLabel, back, 'map') : ''}</div>`;
}

// Quanti passi di un argomento sono già stati affrontati.
function topicProgress(profile, world) {
  const taps = world.taps || [];
  const done = taps.filter(tap => profile.steps[sessionKey(world, tap)]).length;
  const earned = taps.reduce((n, tap) => n + (profile.steps[sessionKey(world, tap)]?.stars || 0), 0);
  return { done, total: taps.length, earned, pct: taps.length ? Math.round(done / taps.length * 100) : 0 };
}

const KIND_LABEL = { lab: 'Banco', active: 'Strumento', story: 'Prova', boss: 'Verifica' };
const KIND_ICON = { lab: 'grid', active: 'spark', story: 'flag', boss: 'target' };

// Gli intermezzi non sono tappe: non danno stelle e non chiudono il percorso.
// Portano a un video, a una serie graduata o a un percorso guidato e si
// incontrano fra una tappa e l'altra.
const MEDIA_LOOK = { video: ['video', 'Video'], serie: ['target', 'Serie'], percorso: ['map', 'Percorso'] };
function mediaCard(item, next) {
  const [glyph, label] = MEDIA_LOOK[item.kind] || MEDIA_LOOK.video;
  // Il video si guarda qui, senza uscire dal percorso: la card si allarga e
  // compare il lettore. Il collegamento secondario apre i capitoli.
  const film = item.kind === 'video' && item.src
    ? `<details class="av-inline-film">
        <summary class="av-button av-main">${icon('play')} Guarda qui</summary>
        <div class="av-film-slot" data-src="${esc(item.src)}" data-captions="${esc(item.captions || '')}" data-chapter="${item.chapter || ''}"
          data-label="${esc(item.title)}"></div>
        <p class="av-film-error" role="status" hidden>Video non disponibile. Puoi continuare con la prossima prova.</p>
        <p class="av-film-more">${link('Video completo e capitoli', item.href, 'video')}
          ${next ? link(`Prossima prova: ${next.title}`, next.href, 'arrow') : ''}</p>
      </details>`
    : link(item.action, item.href, glyph);
  return `<article class="av-tap-card av-tap-extra av-tap-${item.kind}">
    <p class="av-kicker">${label} · fra le tappe</p>
    <h3>${icon(glyph)} ${esc(item.title)}</h3>
    <p>${esc(item.note)}</p>
    ${film}
  </article>`;
}

// Un solo video per volta, volume dalle impostazioni, didascalie se ci sono.
function bindInlineFilms() {
  const prefs = current().settings;
  const films = () => [...host.querySelectorAll('.av-inline-film video')];
  for (const details of host.querySelectorAll('.av-inline-film')) {
    const slot = details.querySelector('.av-film-slot');
    const build = () => {
      if (slot.querySelector('video')) return null;
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.src = slot.dataset.src;
      video.setAttribute('aria-label', slot.dataset.label || 'Video');
      if (slot.dataset.captions) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.src = slot.dataset.captions;
        track.srclang = 'it';
        track.label = 'Italiano';
        track.default = true;
        video.append(track);
      }
      video.muted = Boolean(prefs.mute);
      video.volume = Math.max(0, Math.min(1, (Number(prefs.master ?? 75)) / 100));
      const chapters = [...(catalog.courses || []), ...(catalog.exerciseVideos || [])]
        .find(item => item.file === slot.dataset.src)?.modules;
      const start = chapters?.find(chapter => chapter.n === Number(slot.dataset.chapter))?.start;
      if (start > 0) video.addEventListener('loadedmetadata', () => { video.currentTime = start; }, { once: true });
      video.addEventListener('error', () => {
        details.querySelector('.av-film-error').hidden = false;
        audio.video(false);
      });
      video.addEventListener('play', () => {
        films().filter(other => other !== video).forEach(other => other.pause());
        audio.video(true);
      });
      video.addEventListener('pause', () => audio.video(false));
      video.addEventListener('ended', () => {
        audio.video(false);
        gameEvents.dispatchEvent(new CustomEvent('VIDEO_COMPLETED', { detail: video.getAttribute('src') }));
      });
      slot.append(video);
      return video;
    };
    details.addEventListener('toggle', () => {
      // La card resta larga finché il lettore è aperto: mettere in pausa per
      // leggere non deve rimpicciolire il video.
      details.closest('article')?.classList.toggle('av-film-open', details.open);
      details.querySelector('summary').innerHTML = details.open ? 'Chiudi video' : `${icon('play')} Guarda qui`;
      if (details.open) {
        build()?.play().catch(() => {});
      } else {
        details.querySelector('video')?.pause();
      }
    });
  }
}

function topics() {
  const profile = current();
  const total = WORLDS.reduce((n, world) => n + (world.taps?.length || 0), 0);
  const done = WORLDS.reduce((n, world) => n + (world.taps || []).filter(tap => profile.steps[sessionKey(world, tap)]).length, 0);
  const resume = WORLDS.flatMap(world => world.taps.map(tap => ({ world, tap }))).find(({ world, tap }) => {
    const run = profile.sessions[sessionKey(world, tap)];
    return run?.started && !run.finished;
  });
  layout(`${header('Scegli un argomento', 'Argomenti', null)}
    <section class="av-panel-box av-home-lead">
      ${resume ? link(`Riprendi: ${resume.tap.title}`, href('missione', resume.world.id, resume.tap.id), 'play', true)
        : '<p>Scegli cosa vuoi allenare.</p>'}
      <p class="av-home-count"><strong>${done}/${total}</strong> tappe affrontate</p>
    </section>
    <div class="av-card-grid av-topic-grid">${WORLDS.map(world => {
      const progress = topicProgress(profile, world);
      return `<article class="av-topic" style="--topic:${world.theme[1]};--topic-soft:${world.theme[2]}">
        <p class="av-kicker">${esc(world.area)}</p>
        <h2>${icon(world.symbol)} ${esc(world.name)}</h2>
        <p>${esc(world.summary)}</p>
        <p class="av-topic-progress"><progress value="${progress.done}" max="${progress.total}" aria-label="${progress.pct}% dell’argomento"></progress>
          <span>${progress.done}/${progress.total} tappe · ${progress.earned} stelle</span></p>
        <div class="av-actions">${link('Allenati qui', href('argomento', world.id), 'arrow', true)}</div>
      </article>`;
    }).join('')}</div>
    <h2>Strumenti</h2>
    <div class="av-card-grid av-tools-grid">
      <article>${icon('room')}<h3>Lavagna libera</h3><p>Gli artefatti del banco su un foglio tutto tuo: trascina e conta.</p>${link('Apri la lavagna', href('lavagna'), 'arrow')}</article>
      <article>${icon('grid')}<h3>Schede</h3><p>243 schede con figure originali, banco ed equazione.</p>${link('Apri le schede', href('allenamento'), 'arrow')}</article>
    </div>
    <div class="av-actions">${link('I miei progressi', href('spazio', 'progressi'), 'target')}${link('Impostazioni', href('spazio', 'impostazioni'), 'sliders')}</div>`);
  audio.world(getWorld('foresta'));
  host.classList.add('av-on-map');
}

const lastTapByTopic = new Map();
const TOPIC_PHASES = {
  foresta: ['Riconosci i gruppi', 'Completa e confronta', 'Usa i gruppi nei problemi'],
  piazza: ['Costruisci con le barre', 'Cambia e ricomponi', 'Completa e verifica fino a 100'],
  ponti: ['Raggiungi la decina', 'Passa dai pezzi ai salti', 'Applica la strategia'],
  officina: ['Togli e apri una barra', 'Scegli un modo per sottrarre', 'Confronta le strategie'],
  mercato: ['Paga e confronta i tagli', 'Costruisci il resto', 'Usa il denaro nei problemi'],
  misure: ['Componi e confronta le masse', 'Trova l’equilibrio', 'Usa la bilancia nei problemi'],
};

function topic(worldId) {
  const profile = current();
  const world = getWorld(worldId) || WORLDS[0];
  const taps = world.taps || [];
  const progress = topicProgress(profile, world);
  const lessonTitle = tap => {
    if (tap.kind === 'active' || tap.kind === 'story') return lessonFor(tap, world).title;
    return LAB_LESSONS[tap.lesson]?.title || lessonFor(tap, world).title;
  };
  const media = mediaOf(world.id);
  const stage = taps.map((tap, i) => {
    const complete = profile.steps[sessionKey(world, tap)];
    const running = profile.sessions[sessionKey(world, tap)]?.started && !complete;
    const status = running ? 'In corso' : complete?.explored ? 'Esplorata' : complete ? 'Completata' : '';
    const phase = i === 0 ? 0 : i === 4 ? 1 : i === 9 ? 2 : -1;
    return `${phase >= 0 ? `<h3 class="av-tap-phase">${TOPIC_PHASES[world.id][phase]}</h3>` : ''}
    <article class="av-tap-card ${complete ? 'done' : ''}" id="tappa-${tap.id}">
      <p class="av-kicker">Tappa ${i + 1} · ${KIND_LABEL[tap.kind] || 'Prova'}</p>
      <h3>${icon(complete ? 'check' : (KIND_ICON[tap.kind] || 'flag'))} ${esc(tap.title)}</h3>
      <p>${esc(lessonTitle(tap))}</p>
      ${status ? `<p class="av-tap-status">${esc(status)}</p>` : ''}
      ${link(running ? 'Riprendi' : complete ? 'Rivedi' : 'Entra', href('missione', world.id, tap.id), 'arrow', true)}
    </article>${media.filter(item => item.after === i + 1).map(item => mediaCard(item, taps[i + 1] && {
      title: taps[i + 1].title, href: href('missione', world.id, taps[i + 1].id),
    })).join('')}`;
  }).join('');
  layout(`${header(world.area, world.name, null)}
    <section class="av-panel-box" style="--topic:${world.theme[1]};--topic-soft:${world.theme[2]}">
      <p class="av-kicker">${icon(world.symbol)} ${esc(world.area)}</p>
      <p>${esc(world.summary)}</p>
      <p class="av-topic-progress"><progress value="${progress.done}" max="${progress.total}" aria-label="${progress.pct}% dell’argomento"></progress>
        <span>${progress.done}/${progress.total} tappe · ${progress.earned} stelle</span></p>
    </section>
    <h2>Le tappe</h2>
    <div class="av-card-grid av-tap-grid">${stage}</div>
    ${world.id === 'piazza' ? `<details class="av-panel-box av-optional-abacus"><summary>Facoltativo · Lo stesso numero sull’abaco</summary>
      <p>Prima costruisci 34 con le barre. Ora confronta: una pallina in D rappresenta una barra intera.</p>
      <div role="img" aria-label="Tre barre da dieci e quattro cubetti, accanto a tre palline in D e quattro in U.">
        ${pieceArt({ value: 34 }, 'cubi')} ${pieceArt({ value: 34 }, 'abaco')}
      </div></details>` : ''}`);
  bindInlineFilms();
  dispose = () => { host.querySelectorAll('.av-inline-film video').forEach(video => video.pause()); };
  audio.world(world);
  const previous = host.querySelector(`#tappa-${lastTapByTopic.get(world.id)}`);
  if (previous) {
    previous.querySelector('a').dataset.avFocus = 'resume-tap';
    previous.scrollIntoView({ block: 'center' });
    previous.querySelector('a').focus({ preventScroll: true });
  } else focusTitle();
}

// La consegna in una frase, senza personaggi: la stessa che il banco mostra.
const PURPOSES = {
  choice: 'Scegli il cartellino giusto per completare il registro.',
  build: 'Prepara il carico nel vassoio prima della partenza.',
  jump: 'Segna i salti che portano al traguardo.',
  order: 'Ordina i cartellini dal più piccolo al più grande.',
  match: 'Restituisci a ogni carico la sua etichetta.',
  grid: 'Completa il pannello per far passare il segnale.',
  balance: 'Controlla il peso prima di caricarlo.',
  code: 'Ricava il codice per aprire la serratura.',
  sort: 'Riponi le targhe nelle cassette giuste.',
  circuit: 'Rimetti al loro posto i segnali mancanti sul binario.',
  maze: 'Scegli le svolte che portano al prossimo cartello.',
  entry: 'Scrivi il valore mancante sul registro delle consegne.',
  freehop: 'Traccia un itinerario che si possa seguire passo per passo.',
  compare: 'Lascia una nota per chi ripeterà il lavoro.',
};
function goalFor(round, level) {
  return round?.contextGoal || level?.scene || PURPOSES[round?.kind] || 'Completa la consegna con il materiale del banco.';
}

const backFrom = (world, mode, level = null) =>
  mode === 'serie' ? href('argomento', level?.labWorld || world.id)
    : mode === 'arcade' ? href('argomento', level?.arcade?.world || world.id)
      : mode === 'allenamento' ? href('allenamento') : href('argomento', world.id);

function practiceArchive(id) {
  layout(`${header('Tutte le schede, con banco e registro', 'Allenamento laboratoriale')}<p class="av-loading" role="status">Apro le 243 schede…</p>`);
  const marker=host.querySelector('.av-loading');
  bankRequest ||= fetch('data/materiali.json').then(r=>{if(!r.ok)throw Error('Catalogo non disponibile');return r.json();})
    .catch(error=>{bankRequest=null;throw error;});
  bankRequest.then(({items})=>{
    if(!marker.isConnected)return;
    if(id==='progetti'){
      const projects=Object.values(current().catalogJournal||{});
      layout(`${header('Conti e costruzioni che hai consegnato','I progetti delle schede',href('allenamento'),'Allenamenti')}
        <div class="av-card-grid">${projects.map(project=>`<article><p class="av-kicker">${esc(project.type)} · ${esc(project.level)}</p>
          <h2>${esc(project.variantId||project.sourceId)}</h2><p class="lab-equation">${esc(project.equation)}</p>
          <p>${project.openReview?'Spiegazione da confrontare, non valutata automaticamente.':'Costruzione e registro verificati.'}</p>
          ${link('Riapri la scheda di origine',href('allenamento',project.sourceId),'play')}</article>`).join('')||'<p>I progetti completati appariranno qui.</p>'}</div>`);
      focusTitle();return;
    }
    if(id&&items.some(item=>item.id===id)||id?.startsWith('gruppo-'))return catalogPlay(items,id);
    const groups=[...new Set(items.map(catalogGroup))];
    layout(`${header('243 schede: stessi obiettivi, oggetti e relazioni', 'Allenamento laboratoriale')}
      <p>Una partita mescola soltanto schede della stessa tipologia e difficoltà. I dati cambiano tra le partite; una pausa conserva la sequenza e il banco.</p>
      <div class="av-actions">${link('Torna agli argomenti',href('mappa'),'map')}${link('I miei progetti',href('allenamento','progetti'),'grid')}${link('Biblioteca originale','#/materiali','video')}</div>
      <label>Tipologia e difficoltà <select class="catalog-filter"><option value="">Tutte</option>${groups.map(group=>`<option value="${esc(group)}">${esc(group.replace('|',' · '))}</option>`).join('')}</select></label>
      <div class="catalog-random"></div><p class="catalog-count" role="status"></p><div class="av-card-grid catalog-list"></div>`);
    const select=host.querySelector('.catalog-filter');
    const draw=()=>{
      const selected=select.value,list=items.filter(item=>!selected||catalogGroup(item)===selected);
      host.querySelector('.catalog-count').textContent=`${list.length} schede`;
      host.querySelector('.catalog-random').innerHTML=selected?link('Nuova partita con dati mescolati',href('allenamento',`gruppo-${selected.replace('|','--')}`),'play',true):'';
      host.querySelector('.catalog-list').innerHTML=list.map(item=>`<article><p class="av-kicker">${esc(item.type)} · ${esc(item.level)}</p><h2>${esc(item.title)}</h2>
        <p>${esc(item.prompt)}</p>${link('Costruisci questa scheda',href('allenamento',item.id),'play',true)}
        ${link('Mescola questa tipologia',href('allenamento',`gruppo-${catalogGroup(item).replace('|','--')}`),'target')}</article>`).join('');
    };
    select.onchange=draw;draw();focusTitle();
  }).catch(error=>{if(marker.isConnected)marker.textContent=error.message;});
}

function catalogPlay(items,id,action) {
  dispose?.();dispose=null;
  const isGroup=id.startsWith('gruppo-'),requested=items.find(item=>item.id===id);
  const group=isGroup?id.slice(7).replace('--','|'):requested&&catalogGroup(requested);
  const pool=catalogPool(items,group),key=`catalogo/${id}`;
  if(!pool.length)return practiceArchive();
  if(!current().catalogSessions?.[key]){
    adventureStore.update(profile=>{
      const seed=crypto.getRandomValues(new Uint32Array(1))[0];
      (profile.catalogSessions||={})[key]={version:1,seed,
        ids:isGroup?shuffledCards(pool,seed).slice(0,5):[requested.id],index:0,input:{},attempts:0};
    });
  }
  const run=current().catalogSessions[key],item=pool.find(x=>x.id===run.ids[run.index]);
  if(!item){
    layout(`${header('I progetti sono salvati', 'Partita conclusa',href('allenamento'),'Allenamenti')}
      <p>Hai costruito ${run.ids.length} schede. Le spiegazioni aperte restano da confrontare con un adulto o un compagno.</p>
      ${button('Nuova partita, stessa tipologia e difficoltà','catalog-again','play',true)}`);
    host.querySelector('[data-cmd=catalog-again]').onclick=()=>{
      adventureStore.update(profile=>{
        const seed=crypto.getRandomValues(new Uint32Array(1))[0];
        profile.catalogSessions[key]={version:1,seed,ids:shuffledCards(pool,seed,run.ids).slice(0,isGroup?5:1),index:0,input:{},attempts:0};
      });catalogPlay(items,id);
    };return;
  }
  const round=convertCard(item),state=labState(run.input,round);
  layout(`<section class="av-laboratory-arena catalog-arena" data-world="${round.skillWorld}">
    <header class="lab-header"><div class="av-actions">${link('Pausa e allenamenti',href('allenamento'),'pause')}${button('Ascolta il conto','catalog-read','sound')}</div>
      <p class="av-kicker">${esc(item.title)} · Scheda ${run.index+1}/${run.ids.length}</p>
      <h1 tabindex="-1">${esc(round.prompt)}</h1></header>
    ${run.waiting?`<section class="lab-completed"><h2>Progetto registrato</h2><p class="lab-equation">${esc(state.equation)}</p>
      <p>Confronta anche la spiegazione, senza un voto automatico.</p>${button('Prossima scheda','catalog-next','arrow',true)}</section>`:renderCard(round,run.input)}
    <p class="lab-feedback" id="answer-feedback" role="status">${esc(run.feedback||'')}</p></section>`,'laboratory');
  const root=host.querySelector('.catalog-arena');
  markAnswerError(root, run);
  const saveField=(cmd,value)=>adventureStore.update(profile=>{cardMove(round,profile.catalogSessions[key].input,cmd,value);});
  let clear=()=>{};
  const dispatch=commands=>{
    if(commands.at(-1)[0]==='listen-equation')return audio.speak(state.equation);
    let result={};
    adventureStore.update(profile=>{
      const session=profile.catalogSessions[key];
      for(const [cmd,value] of commands)result=cardMove(round,session.input,cmd,value);
      session.feedback=result.message||'';
      if(result.correct===undefined)return;
      session.attempts++;
      session.answerError = !result.correct;
      session.errorField = result.field;
      session.errorReason = result.reason;
      if (!result.correct && session.attempts >= 3) session.feedback += ` Suggerimento: ${answerHint(round)}`;
      if(result.correct){
        session.waiting=true;
        (profile.catalogJournal||={})[`${item.id}-${run.seed}`]={sourceId:item.originalId||item.id,variantId:item.id,type:item.type,level:item.level,
          equation:state.equation,input:JSON.parse(JSON.stringify(session.input)),attempts:session.attempts,openReview:result.openReview||false};
        const progress=(profile.catalogProgress||={})[item.id]||={completed:0};
        progress.completed++;
      }
    });
    clear();dispose=null;catalogPlay(items,id,commands.at(-1));
  };
  if(!run.waiting)clear=bindLab(root,dispatch,(value,start,end)=>{
    saveField('equation',value);saveField('caret',`${start}:${end}`);
  });
  root.querySelectorAll('[data-card-field]').forEach(field=>field.addEventListener('change',()=>{
    saveField('answer',`${field.dataset.cardField}:${field.value}`);
  }));
  root.querySelector('[data-card-hop]')?.addEventListener('input',event=>saveField('hop-draft',event.target.value));
  root.querySelector('[data-cmd=catalog-read]').onclick=()=>audio.speak(state.equation);
  root.querySelector('[data-cmd=catalog-next]')?.addEventListener('click',()=>{
    adventureStore.update(profile=>{const s=profile.catalogSessions[key];s.index++;s.input={};s.waiting=false;s.feedback='';s.attempts=0;s.answerError=false;s.errorField=null;s.errorReason=null;});
    catalogPlay(items,id);
  });
  dispose=()=>{clear();globalThis.speechSynthesis?.cancel();};
  if(action&&['key','erase','keyboard'].includes(action[0])){
    const field=root.querySelector('#lab-equation');root.classList.add('lab-editing');field?.focus({preventScroll:true});
    field?.setSelectionRange(state.caret??state.equation.length,state.selectionEnd??state.equation.length);
  }else if(action&&action[0]!=='submit'){
    const control=[...root.querySelectorAll('[data-lab]')].find(x=>x.dataset.lab===action[0]&&String(x.dataset.value)===String(action[1]));
    (control||root.querySelector('h1'))?.focus({preventScroll:true});
  }else focusTitle();
}


function series(kind) {
  const worldId = LAB_SKILLS[kind] ? kind : EXERCISE_TYPES[kind]?.[1];
  // Le serie non hanno più una pagina propria: vivono dentro il loro argomento.
  if (!worldId) { location.hash = href('mappa'); return; }
  const [, title] = LAB_SKILLS[worldId];
  const world = getWorld(worldId);
  briefing({ ...world, id: 'libero' }, { id: `serie-${kind}`, series: kind, labWorld: worldId, title, scene: 'Prepara il banco, poi scrivi il conto.' }, 'serie');
}

function roundsFor(world, level, difficulty) {
  if (level.kind && Array.isArray(level.rounds)) {
    if (level.kind === 'active') return [];
    const saved = current().sessions[sessionKey(world, level)];
    return tapRounds(world.id, level, difficulty === 'auto' ? saved?.labTier || 'base' : difficulty);
  }
  if (level.labWorld) return Array.from({ length: 12 }, (_, i) =>
    labProblem(level.labWorld, i, difficulty === 'auto' ? ['base', 'media', 'alta'][Math.floor(i / 4)] : difficulty, level.id));
  if (world.id !== 'libero' && world.levels?.some(item => item.id === level.id)) {
    const saved = current().sessions[sessionKey(world, level)];
    return labMissionRounds(world, level, difficulty === 'auto' ? saved?.labTier || 'base' : difficulty);
  }
  const original = level.arcade ? arcadeRounds(level.arcade, difficulty) :
    level.series ? exerciseSeries(level.series, difficulty) : missionRounds(world, level, difficulty);
  return original.map((round, index) => {
    const worldId = round.skillWorld || level.arcade?.world || world.id;
    const hash = [...`${level.id}-${round.id}`].reduce((n, c) => n + c.codePointAt(0), 0);
    const saved = current().sessions[sessionKey(world, level)];
    const selected = round.tier || difficulty;
    return labProblem(worldId, hash + index, selected === 'auto' || !selected ? saved?.labTiers?.[worldId] || 'base' : selected, level.id);
  });
}

const arcadeKey = stage => `libero/arcade-${stage.id}`;
// Ogni argomento porta alla sua pista: le piste non sono una fila da aprire in
// ordine, come le tappe.
const arcadeOpen = () => true;
const arcadeOf = worldId => ARCADE.find(stage => stage.world === worldId) || null;

function arcade(id) {
  const profile = current();
  const index = ARCADE.findIndex(stage => stage.id === id);
  if (index >= 0 && arcadeOpen(profile, index)) {
    const stage = ARCADE[index];
    const world = getWorld(stage.world);
    audio.world(world);
    return briefing({ ...world, id: 'libero' }, {
      id: `arcade-${stage.id}`, arcade: stage, title: stage.title, scene: stage.skill,
    }, 'arcade');
  }
  const completed = ARCADE.filter(stage => profile.steps[arcadeKey(stage)]).length;
  layout(`${header('Piste', 'Piste di allenamento', href('mappa'), 'Argomenti')}
    <p>Apri quattro varchi per pista. Ogni mossa matematica fa avanzare il percorso: puoi riprovare al tuo ritmo.</p>
    <p><strong>${completed} piste completate su ${ARCADE.length}</strong></p>
    <div class="av-card-grid av-arcade-grid">${ARCADE.map((stage, i) => {
      const world = getWorld(stage.world);
      const progress = profile.steps[arcadeKey(stage)];
      const running = profile.sessions[arcadeKey(stage)]?.started && !progress;
      return `<article style="--track-glow:${world.theme[3]}">${icon(world.symbol)}
        <p class="av-kicker">Pista ${i + 1} · ${esc(stage.track)}</p><h2>${esc(stage.title)}</h2><p>${esc(stage.skill)}</p>
        ${progress ? `<p>${progress.stars} stelle su 3${progress.best > 1 ? ` · Serie migliore: ${progress.best}` : ''}</p>
          <p>${DIFFICULTIES.filter(([tier]) => progress.tiers?.[tier]).map(([tier, label]) => `${label}: ${progress.tiers[tier]}★`).join(' · ')}</p>` : ''}
        ${arcadeOpen(profile, i) ? link(`${running ? 'Riprendi' : progress ? 'Apri' : 'Gioca'}: ${stage.title}`, href('arcade', stage.id), 'play', true)
          : `<p class="av-locked">${icon('lock')} Completa la pista precedente.</p>`}</article>`;
    }).join('')}</div>
    ${profile.sessions['libero/arcade']?.started ? `<p>${link('Apri la vecchia sfida', href('sfida', 'arcade-classico'), 'flag')}</p>` : ''}`);
}

function arcadeTrack(stage, index, complete, theme) {
  const total = stage.gates.length;
  // Start, four gates and finish are evenly spaced across the track.
  const position = step => 7 + 86 * step / (total + 1);
  return `<div class="av-arcade-track ${index < complete ? 'av-track-advance' : ''}" style="--track-glow:${theme[3]}" aria-hidden="true">
    ${stage.gates.map((_, i) => `<span class="av-arcade-gate ${i < complete ? 'passed' : ''}"
      style="--at:${position(i + 1)}%">${i < complete ? icon('check') : i + 1}</span>`).join('')}
    <span class="av-arcade-finish">${icon('flag')}</span>
    <span class="av-arcade-token" style="--from:${position(index)}%;--at:${position(complete === total ? total + 1 : complete)}%">${icon('spark')}</span>
  </div>`;
}

function briefing(world, level, mode = '') {
  const key = sessionKey(world, level);
  if (current().sessions[key] && current().sessions[key].labVersion !== LAB_VERSION) {
    adventureStore.update(profile => {
      const old = profile.sessions[key];
      (profile.legacySessions ||= {})[`${key}@lab-${old.labVersion || 0}`] ||= structuredClone(old);
      profile.sessions[key] = old.finished ? { ...old, labVersion: LAB_VERSION } : blankRun();
    });
  }
  const session = current().sessions[key];
  if (session?.finished || session?.index || session?.started) return continueRun(world, level, mode, session);
  const adjustable = mode === 'serie' || level.arcade;
  const initialDifficulty = current().settings.difficulty;
  const firstRound = roundsFor(world, level, initialDifficulty)[0];
  const firstLesson = LAB_LESSONS[firstRound?.lesson] || (level.kind ? lessonFor(level, world.id) : null) || { title: level.title };
  layout(`${header(level.arcade ? 'Pista' : level.boss ? 'Verifica finale' : world.name, level.title,
    backFrom(world, mode, level))}
    <div class="av-brief">
      <div><p class="av-kicker">${esc(world.area)}</p><h2>${esc(firstLesson.title)}</h2>
      <p>${level.arcade ? 'Il segnalino raggiunge la bandiera quando apri tutti i varchi. Cominciamo con un esempio.' : 'Prima segui l’esempio. Poi sarai tu a costruire la soluzione sul banco.'}</p>
      <p><span class="av-round-count">${roundsFor(world, level, initialDifficulty).length}</span> prove · Nessun cronometro</p>
      ${adjustable ? `${difficultySelect(initialDifficulty)}<p class="av-difficulty-help"></p>` : ''}
        <div class="av-actions">${button('Inizia la prova', 'start', 'arrow', true)}${button('Ascolta la consegna', 'briefing-read', 'sound')}</div>
        ${level.original ? `<p><a href="#/materiali/esercizio/${level.original}">Apri la scheda originale</a></p>` : ''}
      </div></div>`);
  const selector = host.querySelector('.av-difficulty select');
  host.querySelector('[data-cmd=briefing-read]').onclick = () => {
    audio.speak([world.name, level.title, firstLesson.title, 'Prima segui l’esempio, poi prova tu sul banco.'].join('. '));
  };
  if (selector) {
    const showDifficulty = () => {
      host.querySelector('.av-round-count').textContent = roundsFor(world, level, selector.value).length;
      host.querySelector('.av-difficulty-help').textContent = level.arcade && selector.value === 'auto'
        ? 'Parti con due varchi Base, poi affronti un varco Intermedio e uno Avanzato.'
        : DIFFICULTIES.find(([id]) => id === selector.value)[2];
    };
    selector.onchange = showDifficulty;
    showDifficulty();
  }
  host.querySelector('[data-cmd="start"]').onclick = () => {
    audio.unlock();
    dispose?.();
    dispose = null;
    adventureStore.update(profile => {
      const run = startRun(profile, key);
      run.started = true;
      run.labVersion = LAB_VERSION;
      run.difficulty = selector?.value || 'auto';
      const skill = LAB_SKILLS[world.id]?.[0];
      const evidence = Object.values(current().labMastery?.[skill]?.examples || {}).filter(value => value === 'independent').length;
      run.labTier = evidence >= 6 ? 'alta' : evidence >= 3 ? 'media' : 'base';
      run.labTiers = Object.fromEntries(WORLDS.map(item => {
        const n = Object.values(current().labMastery?.[LAB_SKILLS[item.id][0]]?.examples || {}).filter(value => value === 'independent').length;
        return [item.id, n >= 6 ? 'alta' : n >= 3 ? 'media' : 'base'];
      }));
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
}

function laboratoryLesson(id, resume, reviewing = false) {
  const lesson = LAB_LESSONS[id];
  if (!lesson) {
    layout(`${header('Esempi guidati', 'Esempi guidati')}
      <div class="av-card-grid">${Object.entries(LAB_LESSONS).map(([key, item]) =>
        `<article><h2>${esc(item.title)}</h2>${link('Apri l’esempio', href('tutorial', key), 'video', true)}</article>`).join('')}</div>`);
    return;
  }
  lessonScene({ ...lesson, example: lessonExample(lesson), video: id === 'piazza' ? null : id },
    { onDone: resume, standalone: !resume, reviewing });
}

function tapTutorial(world, tap, onDone, reviewing = false) {
  lessonScene(lessonFor(tap, world.id), { onDone, standalone: true, reviewing, tap, world });
}

function lessonScene(lesson, options = {}) {
  const { onDone, standalone, reviewing = false, tap = null, world = null } = options;
  const example = lesson.example || null;
  const demo = lesson.demo || [];
  const steps = lesson.steps || [];
  const skipLabel = tap ? 'Salta il tutorial' : 'Torna alla prova';
  let step = -1;
  let autoNext = null;
  const skip = () => {
    if (tap && world) adventureStore.update(profile => markTapLesson(profile, world.id, tap.id, 'skipped'));
    onDone?.(false);
  };
  // Fine del tutorial: si prosegue da soli verso l'esercizio. Il pulsante
  // resta per chi vuole partire subito, senza aspettare.
  const finish = () => {
    if (autoNext) { clearTimeout(autoNext); autoNext = null; }
    if (tap && world) adventureStore.update(profile => markTapLesson(profile, world.id, tap.id, 'done'));
    onDone?.(true);
  };
  function draw() {
    dispose?.();
    const input = {};
    if (example) {
      for (const [, ...commands] of steps.slice(0, step + 1)) {
        for (const [command, value] of commands) labMove(example, input, command, value);
      }
    }
    const finished = step === steps.length;
    const autoAdvance = finished && Boolean(onDone) && !current().settings.calm;
    const text = finished ? `Il progetto e il calcolo raccontano la stessa cosa.${autoAdvance ? ' La prova comincia tra poco.' : ''}` :
      step < 0 ? (demo.length ? 'Guarda i riquadri: qui impari lo strumento e il gesto giusto.' : 'Guarda come si risolve questo esempio. Poi toccherà a te, con altri dati.') : steps[step][0];
    const result = finished && example && labMove(example, input, 'submit').correct;
    // Un solo posto decide i pulsanti: chi ha un esercizio dopo il tutorial
    // vede «Ora prova tu» anche alla fine, non più «Rivedi l’esempio».
    const actions = [];
    if (step >= 0 && steps.length) actions.push(button('Passo precedente', 'lesson-prev', 'arrow'));
    if (steps.length && !finished) {
      actions.push(button(step < 0 ? 'Mostra il primo passo sul banco' : step === steps.length - 1 ? 'Controlla l’esempio' : 'Mostra il prossimo passo', 'lesson-next', 'arrow', true));
    } else if (finished && onDone) {
      actions.push(button(reviewing ? 'Torna alla prova' : 'Ora prova tu', 'lesson-done', 'arrow', true));
      if (autoAdvance) actions.push(button('Aspetta', 'lesson-wait'));
    } else if (demo.length && !reviewing) {
      actions.push(button('Ho capito, prova tu', 'lesson-done', 'arrow', true));
    } else if (finished && standalone) {
      actions.push(button('Rivedi l’esempio', 'lesson-restart', 'arrow'));
    } else if (reviewing) {
      actions.push(button('Torna alla prova', 'lesson-done', 'arrow', true));
    }
    layout(`<section class="av-laboratory-arena lab-lesson" data-world="${example?.skillWorld || (world?.id || 'foresta')}">
      <header class="lab-header">
        <div class="av-actions av-lesson-skip">${button(skipLabel, 'lesson-skip')}</div>
        <p class="av-kicker">${tap ? `Tutorial della tappa · ${esc(tap.title)}` : `Esempio guidato${step >= 0 && !finished ? ` · Passo ${step + 1} di ${steps.length}` : ''}`}</p>
        <h1 tabindex="-1">${esc(lesson.title)}</h1>
        <p class="lab-lesson-prompt">${esc(example ? example.dialogue.map(turn => turn.text).join(' ') : (demo[0]?.text || tap?.ask || ''))}</p>
      </header>
      ${lesson.video && step < 0 ? `<details class="av-panel-box"><summary>Guarda la missione d’esempio in video</summary>
        <video controls playsinline preload="none" aria-label="${esc(lesson.title)}" src="tutorial/${esc(lesson.video)}.mp4">
          <track kind="captions" src="tutorial/${esc(lesson.video)}.it.vtt" srclang="it" label="Italiano" default>
        </video>
        <details><summary>Leggi la narrazione</summary><p>${esc(lesson.narration)}</p></details>
        <p>Puoi anche seguire gli stessi passaggi sul banco qui sotto.</p></details>` : ''}
      ${demo.length ? `<section class="av-panel-box lab-demo">
        <ol class="lab-demo-list">${demo.map((card, index) => `<li ${step === index ? 'aria-current="step"' : ''}>
          <span class="lab-demo-index">${index + 1}</span><p>${esc(card.text)}</p>
          ${card.options ? `<div class="av-actions">${card.options.map(option => button(option, 'demo-answer', '', false, `data-demo-answer="${esc(option)}"`)).join('')}</div>` : ''}
        </li>`).join('')}</ol>
      </section>` : ''}
      <section class="av-panel-box lab-lesson-instruction">
        <p tabindex="-1" data-lesson-text aria-live="polite">${esc(text)}</p>
        <ol class="sr-only">${steps.map(([label], index) => `<li ${index === step ? 'aria-current="step"' : ''}>${esc(label)}</li>`).join('')}</ol>
        <div class="av-actions">
        ${actions.join('')}
        </div>
      </section>
      ${result ? '<p class="lab-feedback" role="status">Esempio completato: il calcolo è corretto.</p>' : ''}
      ${example ? `<div inert>${renderLab(example, input)}</div>` : ''}
    </section>`, 'laboratory');
    const root = host.querySelector('.lab-lesson');
    const films = [...root.querySelectorAll('video')];
    for (const film of films) {
      film.muted = current().settings.mute;
      film.volume = current().settings.master / 100;
      film.addEventListener('play', () => { films.filter(other => other !== film).forEach(other => other.pause()); audio.video(true); });
      film.addEventListener('pause', () => audio.video(false));
      film.addEventListener('ended', () => {
        audio.video(false);
        gameEvents.dispatchEvent(new CustomEvent('VIDEO_COMPLETED', { detail: film.getAttribute('src') }));
        if (film.getAttribute('src').startsWith('tutorial/')) { step = steps.length; draw(); }
      });
    }
    root.querySelector('[data-cmd=lesson-skip]')?.addEventListener('click', skip);
    root.querySelector('[data-cmd=lesson-next]')?.addEventListener('click', () => { step++; draw(); });
    root.querySelector('[data-cmd=lesson-prev]')?.addEventListener('click', () => { step--; draw(); });
    root.querySelector('[data-cmd=lesson-restart]')?.addEventListener('click', () => { step = -1; draw(); });
    root.querySelector('[data-cmd=lesson-done]')?.addEventListener('click', finish);
    root.querySelector('[data-cmd=lesson-wait]')?.addEventListener('click', event => {
      clearTimeout(autoNext);
      autoNext = null;
      root.querySelector('[data-lesson-text]').textContent = 'Quando sei pronto, scegli «Ora prova tu».';
      root.querySelector('[data-cmd=lesson-done]').focus();
      event.currentTarget.remove();
    });
    root.querySelectorAll('[data-demo-answer]').forEach(control => {
      control.addEventListener('click', () => {
        control.parentElement.querySelectorAll('[data-demo-answer]').forEach(item => item.setAttribute('aria-pressed', String(item === control)));
      });
    });
    root.onkeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); skip(); }
      if (event.key === 'ArrowRight' && step < steps.length) { event.preventDefault(); step++; draw(); }
      if (event.key === 'ArrowLeft' && step > -1) { event.preventDefault(); step--; draw(); }
    };
    dispose = () => { clearTimeout(autoNext); autoNext = null; films.forEach(film => film.pause()); audio.video(false); };
    if (autoAdvance) autoNext = setTimeout(finish, 3800);
    if (step < 0) focusTitle();
    else root.querySelector('[data-lesson-text]').focus({ preventScroll: true });
  }
  draw();
}


function tapActivity(world, tap) {
  const key = sessionKey(world, tap);
  const done = Boolean(current().steps[key]);
  const view = lessonFor(tap, world.id);
  const track = tap.activity === 'arcade' ? arcadeOf(world.id) : null;
  const tool = tap.activity === 'lavagna' ? href('lavagna')
    : tap.activity === 'arcade' ? href('arcade', track?.id || '')
      : href('allenamento');
  const toolName = tap.activity === 'lavagna' ? 'Apri la lavagna'
    : tap.activity === 'arcade' ? (track ? `Apri: ${track.title}` : 'Apri la pista')
      : 'Apri le schede';
  layout(`${header(world.name, tap.title, href('argomento', world.id), 'Argomenti')}
    <section class="av-panel-box av-active-tap">
      <p class="av-kicker">Tappa con lo strumento · ${esc(view.title)}</p>
      <h2>${esc(tap.ask)}</h2>
      <ol class="lab-demo-list">${(view.demo || []).map((card, index) => `<li><span class="lab-demo-index">${index + 1}</span><p>${esc(card.text)}</p></li>`).join('')}</ol>
      <div class="av-actions">${link(toolName, tool, 'grid', true)}${done ? link('Torna all’argomento', href('argomento', world.id), 'map') : button('Segna come esplorata', 'tap-finish', 'check')}</div>
      ${done ? '<p class="lab-feedback" role="status">Tappa già segnata come completata.</p>' : ''}
    </section>`);
  host.querySelector('[data-cmd="tap-finish"]')?.addEventListener('click', () => {
    audio.unlock();
    adventureStore.update(profile => {
      const previous = profile.steps[key];
      profile.steps[key] = { stars: previous?.stars || 0, attempts: (previous?.attempts || 0) + 1, explored: true };
    });
    audio.gesture('sparkle');
    topic(world.id);
  });
  focusTitle();
}

function laboratoryPlay(world, level, mode, round, rounds, action) {
  dispose?.(); dispose = null;
  const key = sessionKey(world, level), run = current().sessions[key];
  const state = labState(run.input, round);
  layout(`<section class="av-laboratory-arena" data-world="${round.skillWorld}">
    <header class="lab-header"><div class="av-actions">${button('Pausa', 'lab-pause', 'pause')}
       ${button('Ascolta', 'lab-read', 'sound')}<details class="lab-help"><summary aria-label="Istruzioni">?</summary><p>${esc(round.setup)}</p>${button('Ascolta i gesti', 'lab-instructions', 'sound')}</details>
       ${button('Rivedi l’esempio', 'lab-lesson', 'video')}</div>
      <p class="av-kicker">${esc(level.title)} · ${run.index + 1}/${rounds.length} · ${esc(round.phase)}</p>
      <p class="lab-lesson-prompt">${esc(round.dialogue[0].text)}</p>
      <h1 tabindex="-1">${esc(round.dialogue[1].text)}</h1></header>
    ${run.waiting ? `<section class="lab-completed">
      <h2>La costruzione e il conto</h2>
      ${renderLab(round, run.input, { readOnly: true })}
      ${round.exchange ? '<p>Hai riunito dieci unità in una barra: la quantità è rimasta la stessa.</p>' : ''}
      ${button(run.last ? 'Concludi la prova' : 'La prossima consegna', 'lab-next', 'arrow', true)}</section>` : renderLab(round, run.input)}
    <p class="lab-feedback" id="answer-feedback" role="status">${esc(run.feedback || '')}</p>
    <dialog class="av-pause lab-pause"><h2>Pausa</h2><p>Il materiale e il conto rimangono qui.</p>
       <div class="av-actions">${button('Riprendi', 'lab-resume', 'play', true)}${link('Torna agli argomenti', href('mappa'), 'map')}
      ${button(current().settings.soundtrack ? 'Musica: attiva' : 'Musica: spenta', 'lab-music', 'sound')}
      ${button('Ferma la voce', 'lab-stop', 'pause')}</div></dialog>
    </section>`, 'laboratory');
  const root = host.querySelector('.av-laboratory-arena');
  markAnswerError(root, run);
  if (action) {
    if (action.result === true) {
      goo.pop(root.querySelector('.lab-completed'));
      goo.burstAt(root.querySelector('.lab-completed, .lab-register') || root, { count: 12, seed: `lab-ok-${round.id}` });
    } else if (action.result === false) {
      goo.wobble(root.querySelector('.lab-table') || root);
    } else if (action.cmd === 'add') {
      const pieces = [...root.querySelectorAll('[data-piece-id]')];
      goo.pop(pieces.at(-1), { seed: pieces.at(-1)?.dataset.pieceId });
    } else if (action.cmd === 'split' || action.cmd === 'group') {
      goo.burstAt(root.querySelector('.lab-mini-tools') || root, { count: 9, seed: `${action.cmd}-${round.id}` });
    } else if (action.cmd === 'zone' || action.cmd === 'move') {
      const zone = [...root.querySelectorAll('[data-drop-zone]')].find(item => item.dataset.dropZone === action.value);
      goo.pop(zone?.querySelector('.lab-items') || zone, { from: .92, peak: 1.03 });
    }
  }
  root.querySelector('[data-cmd=lab-lesson]').onclick = () => {
    dispose?.(); dispose = null;
    laboratoryLesson(round.lesson, () => play(world, level, mode), true);
  };
  const gestureFor = { add: 'pop', select: 'tap', grab: 'tap', zone: 'whoosh', move: 'whoosh',
    split: 'splat', group: 'squish', key: 'clack', erase: 'clack', keyboard: 'tap',
    equation: 'tap', caret: 'tap', chest: 'clack', release: 'tap', return: 'pop' };
  const dispatch = commands => {
    const last = commands.at(-1)[0];
    if (last === 'listen-equation') return audio.speak(state.equation);
    let result = {};
    adventureStore.update(profile => {
      const session = profile.sessions[key];
      for (const [cmd, value] of commands) result = labMove(round, session.input, cmd, value);
      session.feedback = result.message || '';
      if (result.correct === undefined) return;
      session.answerError = !result.correct;
      session.errorField = null;
      session.errorReason = result.reason;
      const events = submitAnswer(profile, key, session, { correct: result.correct, world: round.skillWorld, round,
        final: session.index === rounds.length - 1, review: mode === 'ripasso', combo: false, reason: result.reason });
      if (!result.correct && session.itemErrors >= 3) {
        session.feedback += ` Suggerimento: ${answerHint(round)}`;
        if (!session.itemHints) { session.itemHints++; session.hints++; }
      }
      if (result.correct) {
        recordLabEvidence(profile, round, session.itemErrors > 0 || session.itemHints > 0);
        const archive = profile.labJournal ||= {};
        archive[`${round.id}@${LAB_VERSION}`] = { title: level.title, prompt: round.prompt, equation: state.equation,
          tool: state.tool, skill: round.skill, a: round.a, b: round.b,
          pieces: state.pieces.map(p => ({ ...p })), chest: state.chest || false };
      }
      return events;
    });
    const selected = root.querySelector(`[data-lab="${last}"]`);
    const focus = selected?.getAttribute('data-lab');
    audio.gesture(result.correct === undefined ? gestureFor[last] || 'tap' : result.correct ? 'chime' : 'boing');
    // Smonta i gesti, non il parlato: si può lavorare ascoltando la consegna.
    unbind(); dispose = null;
    laboratoryPlay(world, level, mode, round, rounds, { cmd: focus, value: commands.at(-1)[1], result: result.correct });
    if (result.correct !== undefined) audio.speak(result.correct ? 'Bene, il conto torna.' : (result.message || round.explain));
    if (result.message) announce(result.message);
  };
  const unbind = !run.waiting ? bindLab(root, dispatch, (value,start,end) => {
    adventureStore.update(profile=>{
      labMove(round,profile.sessions[key].input,'equation',value);
      labMove(round,profile.sessions[key].input,'caret',`${start}:${end}`);
    });
  }) : () => {};
  const readProblem=()=>audio.speak(round.dialogue.map(turn => turn.text).join(' '));
  root.querySelector('[data-cmd=lab-read]').onclick = () => { readProblem(); };
  root.querySelector('[data-cmd=lab-instructions]').onclick = () => { audio.speak(round.setup); };
  root.querySelector('[data-cmd=lab-stop]').onclick = () => { globalThis.speechSynthesis?.cancel(); };
  root.querySelector('[data-cmd=lab-music]').onclick = () => {
    adventureStore.update(profile => { profile.settings.soundtrack = !profile.settings.soundtrack; });
    audio.world(getWorld(round.skillWorld)); audio.unlock();
    laboratoryPlay(world, level, mode, round, rounds, { cmd: 'music' });
  };
  root.querySelector('[data-cmd=lab-pause]').onclick = () => {
    globalThis.speechSynthesis?.cancel(); audio.video(true);
    root.querySelector('dialog').showModal();
  };
  root.querySelector('[data-cmd=lab-resume]').onclick = () => { audio.video(false); root.querySelector('dialog').close(); };
  root.querySelector('[data-cmd=lab-next]')?.addEventListener('click', () => {
    dispose?.(); dispose = null;
    adventureStore.update(profile => {
      const session = profile.sessions[key];
      return advanceRun(profile, key, session);
    });
    continueRun(world, level, mode, current().sessions[key]); focusTitle();
  });
  root.querySelector('dialog').addEventListener('cancel', () => audio.video(false));
  const eq = root.querySelector('.lab-equation');
  root.onkeydown = event => {
    if (!eq || run.waiting || event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (/^[0-9+=]$/.test(event.key) || event.key === '-') {
      event.preventDefault(); dispatch([['key', event.key === '-' ? '−' : event.key]]);
    } else if (event.key === 'Backspace') { event.preventDefault(); dispatch([['erase']]); }
  };
  dispose = () => { unbind(); globalThis.speechSynthesis?.cancel(); };
  if (!action) {
    audio.world(getWorld(round.skillWorld));
    readProblem();
    focusTitle();
  } else {
    if(['key','erase','keyboard','equation'].includes(action.cmd)){
      const field=root.querySelector('.lab-equation');
      root.classList.add('lab-editing');field?.focus({preventScroll:true});
      field?.setSelectionRange(state.caret??state.equation.length,state.selectionEnd??state.equation.length);
    }else{
      const control = [...root.querySelectorAll('[data-lab]')].find(item => item.dataset.lab === action.cmd && String(item.dataset.value) === String(action.value));
      (control || root.querySelector('h1'))?.focus({ preventScroll: true });
    }
  }
}

function play(world, level, mode = '', action) {
  const key = sessionKey(world, level);
  const profile = current();
  const session = profile.sessions[key];
  if (!session || session.finished) return briefing(world, level, mode);
  const rounds = roundsFor(world, level, session.difficulty);
  const round = rounds[session.index];
  if (round.kind === 'lab') {
    const learned = tapLesson(profile, world.id, level.id);
    if (!session.waiting && !session.lessons?.[round.lesson] && !learned) {
      const finished = started => {
        adventureStore.update(next => { (next.sessions[key].lessons ||= {})[round.lesson] = true; });
        if (!started) adventureStore.update(next => { (next.sessions[key].lessons ||= {})[round.lesson] = true; });
        play(world, level, mode);
      };
      return level.kind
        ? tapTutorial(world, level, finished)
        : laboratoryLesson(round.lesson, finished);
    }
    return laboratoryPlay(world, level, mode, round, rounds, action);
  }
  const goal = goalFor(rounds[session.index], level);
  const combo = profile.settings.combo && mode !== 'relax' && !profile.settings.calm;
  const support = profile.settings.support === 'guided' &&
    !session.waiting && !session.feedback;
  const reflection = ['freehop', 'compare'].includes(round.kind);
  const stage = world.theme || WORLDS[0].theme;
  layout(`<section class="av-arena" style="--arena:${stage[0]};--glow:${stage[2]}">
    <header class="av-round-top"><div>${button('Pausa', 'pause', 'pause')}<strong>${session.index + 1}/${rounds.length}</strong></div>
      <span class="av-round-title">${esc(level.title)}</span><div class="av-round-score">
      ${combo && session.combo >= 2 ? `<span class="av-combo">${icon('spark')} ${session.combo} <small>${esc(comboTier(session.combo)?.[1] || '')}</small></span>` : ''}
      <span>${icon('star')} ${session.xp} XP</span></div></header>
    <div class="av-round-progress">
      <progress ${level.arcade ? 'class="sr-only"' : ''} aria-label="${level.arcade ? 'Varchi superati' : 'Prove completate'}" value="${session.index + Number(session.waiting)}" max="${rounds.length}"></progress>
      ${level.arcade ? arcadeTrack(level.arcade, session.index, session.index + Number(session.waiting), stage) : ''}</div>
    <div class="av-round-heading"><div><p class="av-kicker">${round.representation || (level.arcade ? `Varco ${session.index + 1}` : level.boss ? 'Verifica' : 'La tua mossa')}${round.tier ? ` · ${difficultyName(round.tier)}` : ''}</p>
      <p id="av-story-goal" class="av-story-goal">${esc(goal)}</p>
      <h1 tabindex="-1" aria-describedby="av-story-goal">${esc(round.prompt)}</h1>${round.sub ? `<p class="av-model-caption">Trova: ${esc(round.sub)}</p>` : ''}</div></div>
    <div class="av-round-body">${renderRound(round, session.input, session.waiting, session.toolOutput)}</div>
    <div class="av-round-bottom">
      <p class="av-response" id="round-feedback" role="status">${esc(session.feedback || (support ? round.hint : ''))}</p>
      <div class="av-support">${session.waiting ? button(session.last ? 'Risultati' : level.arcade ? 'Prossimo varco' : 'Prossima prova', 'next', 'arrow', true) :
        `${button('Aiuto', 'hint', 'spark')}${session.itemHints > 1 && round.guide ? button('Esempio', 'example', 'grid') : ''}${button('Ascolta', 'read', 'sound')}`}</div>
    </div>
    <dialog class="av-pause"><h2>Pausa</h2><p>La prova riprenderà da qui.</p><div class="av-actions">
      ${button('Continua', 'resume', 'play', true)} ${link('Torna agli argomenti', href('mappa'), 'map')}</div></dialog>
    ${round.guide ? `<dialog class="av-example av-pause"><h2>Un esempio con altri dati</h2><p>${esc(round.guide.prompt)}</p>
      ${round.guide.figure ? `<img src="${esc(round.guide.figure.file)}" alt="${esc(round.guide.figure.alt)}" loading="lazy">` : ''}
      <p>${esc(round.guide.explanation)}</p>${button('Torna alla prova', 'close-example', 'arrow', true)}</dialog>` : ''}
    </section>`, 'play');
  paintStimulus(host, round);
  const cv = host.querySelector('.av-stimulus');
  if (cv && typeof ResizeObserver !== 'undefined') {
    let width, height;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (w !== width || h !== height) { width = w; height = h; paintStimulus(host, round); }
    });
    observer.observe(cv);
    dispose = () => observer.disconnect();
  }
  const arena = host.querySelector('.av-arena');
  markAnswerError(arena, session);
  arena.oninput = event => {
    const { edit } = event.target.dataset;
    if (!edit) return;
    adventureStore.update(player => { player.sessions[key].input[edit] = event.target.value; });
  };
  arena.onkeydown = event => {
    if (event.key === 'Enter' && event.target.dataset.edit === 'landing') {
      event.preventDefault();
      arena.querySelector('[data-cmd="land"]').click();
    }
  };
  arena.onclick = event => {
    const control = event.target.closest('button[data-cmd]');
    if (!control) return;
    audio.unlock();
    const cmd = control.dataset.cmd;
    if (cmd === 'read') {
      if (!audio.speak([goal, round.prompt, round.sub].filter(Boolean).join(' '))) {
        tell('La lettura vocale non è disponibile con queste impostazioni.');
      }
      return;
    }
    if (cmd === 'pause' || cmd === 'resume') {
      const dialog = arena.querySelector('.av-pause:not(.av-example)');
      if (cmd === 'pause') { audio.cue('pause'); dialog.showModal(); }
      else dialog.close();
      return;
    }
    if (cmd === 'example' || cmd === 'close-example') {
      const dialog = arena.querySelector('.av-example');
      if (cmd === 'example') {
        adventureStore.update(player => { player.sessions[key].itemHints++; player.sessions[key].hints++; });
        dialog.showModal();
      } else dialog.close();
      return;
    }
    adventureStore.update(player => {
      const run = player.sessions[key];
      if (cmd === 'next') {
        return advanceRun(player, key, run);
      }
      if (cmd === 'hint') {
        run.hints++;
        run.itemHints++;
        const [step, example] = SCAFFOLDS[round.kind] || [
          'Scomponi il numero in gruppi e controlla quale passaggio ti viene chiesto.',
          'Prova un caso più piccolo con la stessa regola. Poi torna ai dati della domanda.',
        ];
        run.feedback = run.itemHints === 1 ? round.hint : run.itemHints === 2 ? step : example;
        return;
      }
      const value = ['symbol', 'value'].includes(cmd) ? control.dataset.value : Number(control.dataset.value);
      const result = move(round, run.input, cmd, value);
      if (result.correct === undefined) {
        run.feedback = result.message || '';
        audio.cue('select');
        return;
      }
      if (player.settings.support === 'guided' && !run.itemHints) {
        run.itemHints++;
        run.hints++;
      }
      if (result.correct && round.kind === 'grid' && round.goal != null) {
        run.toolOutput = { kind: 'grid', count: round.goal, capacity: round.capacity };
      }
      if (result.correct && round.kind === 'freehop') {
        run.toolOutput = { kind: 'freehop', hops: [round.spec.start, ...run.input.hops] };
      }
      const help = result.reason && result.reason !== 'result' ? ERROR_HINTS[result.reason] : round.hint;
      run.feedback = result.graded === false ? 'Confronta il ragionamento.' :
        result.correct ? (level.arcade ? 'Varco aperto!' : run.itemErrors ? 'Hai trovato la soluzione!' : 'Funziona!') : `Riprova. ${help}`;
      const events = submitAnswer(player, key, run, { correct: result.correct, world: round.skillWorld || world.id, round,
        final: run.index === rounds.length - 1, review: mode === 'ripasso', combo, graded: result.graded, reason: result.reason });
      run.answerError = !result.correct && result.graded !== false;
      run.errorField = null; run.errorReason = result.reason;
      if (run.answerError && run.itemErrors >= 3) {
        run.feedback += ` Suggerimento: ${answerHint(round)}`;
        if (!run.itemHints) { run.itemHints++; run.hints++; }
      }
      if (result.twoWays) {
        run.feedback = 'Hai trovato due vie valide!';
      }
      return events;
    });
    dispose?.();
    dispose = null;
    const updated = current().sessions[key];
    if (cmd === 'next') {
      continueRun(world, level, mode, updated);
      sceneEntrance();
      focusTitle();
      return;
    }
    play(world, level, mode, { cmd, value: control.dataset.value });
    if (updated.waiting || ['weigh', 'land', 'hop', 'turn', 'match', 'grid', 'piece', 'bin', 'track', 'exchange'].includes(cmd)) {
      host.classList.add('av-move-feedback');
    }
    if (updated.feedback) announce(updated.feedback);
  };
  if (round.kind === 'build' && !session.waiting) {
    const tray = arena.querySelector('.av-model');
    arena.querySelectorAll('[data-cmd="piece"]').forEach(piece => {
      piece.draggable = true;
      piece.ondragstart = event => event.dataTransfer.setData('application/x-atlas-piece', piece.dataset.value);
    });
    tray.ondragover = event => event.preventDefault();
    tray.ondrop = event => {
      event.preventDefault();
      const piece = event.dataTransfer.getData('application/x-atlas-piece');
      if (piece && round.spec.source.includes(Number(piece))) arena.querySelector(`[data-cmd="piece"][data-value="${Number(piece)}"]`)?.click();
    };
  }
  if (round.kind === 'sort' && !session.waiting) {
    arena.querySelectorAll('[data-cmd="sort"]').forEach(piece => {
      piece.draggable = true;
      piece.setAttribute('aria-pressed', String(session.input.selected === Number(piece.dataset.value)));
      piece.ondragstart = event => event.dataTransfer.setData('application/x-atlas-tag', piece.dataset.value);
    });
    arena.querySelectorAll('[data-cmd="bin"]').forEach(bin => {
      bin.ondragover = event => event.preventDefault();
      bin.ondrop = event => {
        event.preventDefault();
        const index = event.dataTransfer.getData('application/x-atlas-tag');
        if (!/^[0-9]+$/.test(index)) return;
        const tag = arena.querySelector(`[data-cmd="sort"][data-value="${index}"]`);
        if (!tag) return;
        tag.click();
        host.querySelector(`[data-cmd="bin"][data-value="${bin.dataset.value}"]`)?.click();
      };
    });
  }
  if (action?.cmd === 'next') focusTitle();
  else if (action) {
    const exact = action.value === undefined ? '' : `[data-value="${CSS.escape(action.value)}"]`;
    const selector = session.waiting ? '[data-cmd="next"]' : `[data-cmd="${action.cmd}"]`;
    (arena.querySelector(selector + (session.waiting ? '' : exact)) || arena.querySelector(selector) ||
      arena.querySelector('.av-move') || arena.querySelector('h1')).focus({ preventScroll: true });
  }
}

function summary(world, level, mode) {
  const key = sessionKey(world, level);
  const run = current().sessions[key];
  const remaining = world.taps || world.levels;
  const next = remaining[remaining.indexOf(level) + 1];
  const onward = level.arcade ? link('Torna all’argomento', href('argomento', level.arcade.world), 'arrow', true)
      : !mode && next ? link('Torna all’argomento', href('argomento', world.id), 'arrow', true)
        : link(mode === 'allenamento' ? 'Scegli un’altra prova' : 'Prosegui', mode ? backFrom(world, mode) : href('mappa'), 'arrow', true);
  layout(`${header(level.arcade ? 'Pista completata' : level.boss ? 'Verifica completata' : 'Prova completata', level.title,
    backFrom(world, mode, level))}
    <section class="av-celebrate">${mode !== 'relax' ? sparks(10) : ''}${stars(run.stars)}
      <h2>${esc(level.arcade ? 'Hai aperto tutti i varchi!' : level.boss ? 'Verifica completata' : 'Hai completato la prova')}</h2>
      <div class="av-result-coins"><span>${icon('spark')} +${run.xp} XP</span>
        ${run.best > 1 ? `<span>${icon('star')} Serie migliore: ${run.best}${run.newRecord ? ' · Nuovo record' : ''}</span>` : ''}</div>
      <div class="av-actions">${onward}
        ${button('Riprova', 'retry', 'play')}${link('I miei progressi', href('spazio', 'progressi'), 'target')}${link('Torna agli argomenti', href('mappa'), 'map')}
      </div>${mode === 'serie' || level.arcade ? difficultySelect(run.difficulty || 'auto', 'retry-difficulty', 'Difficoltà per riprovare') : ''}</section>`);
  if (mode !== 'relax') {
    goo.burstAt(host.querySelector('.av-stars') || host.querySelector('.av-celebrate'), { count: 14, seed: `summary-${key}-${run.stars}` });
    audio.gesture('sparkle');
  }
  host.querySelector('[data-cmd="retry"]').onclick = () => {
    const difficulty = host.querySelector('[name="retry-difficulty"]')?.value || run.difficulty || 'auto';
    adventureStore.update(profile => {
      profile.sessions[key] = { ...blankRun(), started: true, rounds: profile.sessions[key].rounds, difficulty,
        labVersion: LAB_VERSION, labTier: run.labTier || 'base', labTiers: run.labTiers };
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
}

const toggles = [
  ['calm', 'Bassa stimolazione'], ['combo', 'Serie e combo'], ['contrast', 'Contrasto elevato'],
  ['mute', 'Silenzioso'], ['soundtrack', 'Musica di sottofondo'], ['haptics', 'Vibrazione discreta'], ['lim', 'Comandi grandi'],
];
const sliders = [['master', 'Volume generale'], ['music', 'Musica'], ['effects', 'Effetti'], ['voice', 'Voce (lettura)']];
function options() {
  const prefs = current().settings;
  const choice = (key, label, values) => `<label>${label}<select name="${key}">${values.map(([id, value]) =>
    `<option value="${id}" ${id === prefs[key] ? 'selected' : ''}>${value}</option>`).join('')}</select></label>`;
  layout(`${header('Come vuoi giocare?', 'Impostazioni')}<form class="av-settings">
    <fieldset><legend>Vista e comandi</legend>${toggles.slice(0, 3).map(([id, label]) => toggle(id, label, prefs)).join('')}
      <label class="av-range">Dimensione del testo <output data-text-scale-output>${prefs.textScale}%</output>
        <input type="range" min="85" max="150" step="5" name="textScale" value="${prefs.textScale}"></label>
      ${difficultySelect(prefs.difficulty, 'difficulty', 'Difficoltà predefinita')}
      ${toggle('lim', 'Comandi grandi', prefs)}${toggle('particles', 'Scintille e particelle', prefs)}
      ${toggle('caps', 'Tutte maiuscole', prefs)}
      ${choice('motion', 'Animazioni', [['auto', 'Come il dispositivo'], ['off', 'Ridotte']])}
      ${choice('font', 'Carattere', [['rounded', 'Arrotondato'], ['system', 'Lineare']])}
    </fieldset><fieldset><legend>Suoni e vibrazione</legend>
    ${toggles.slice(3).map(([id, label]) => toggle(id, label, prefs)).join('')}
    ${sliders.map(([id, title]) => `<label>${title}<input type="range" min="0" max="100" name="${id}" value="${prefs[id]}"></label>`).join('')}
    <p>La musica di sottofondo è attiva per impostazione predefinita; qui puoi spegnerla. Video e lettura delle consegne abbassano gli effetti.</p>
    <p>Musiche di Kevin MacLeod (incompetech.com), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Normalizzazione audio e ripetizione per il gioco.</p>
    </fieldset></form>
    <section class="av-panel-box"><h2>Le 243 schede senza rete</h2><p>Scarica i dati e tutte le figure originali. Le nuove varianti numeriche sono costruite sul dispositivo.</p>
      ${button('Scarica le 243 schede per offline','cards-download','grid')}<p class="av-cards-status" role="status"></p></section>
    <section class="av-panel-box"><h2>Ricomincia da capo</h2>
      <p>Azzera tappe, stelle, premi e allenamenti di ${esc(current().name)}. Nome e preferenze restano; gli altri profili non cambiano.</p>
      ${button('Azzera i miei progressi', 'reset-progress', 'undo')}
      <dialog class="av-pause av-reset"><h2>Azzerare i progressi di ${esc(current().name)}?</h2>
        <p>Ripartirai dalla prima missione. Questa operazione elimina i progressi del profilo attivo e non si può annullare.</p>
        <div class="av-actions">${button('Annulla', 'reset-cancel', 'arrow', true)}${button('Sì, ricomincia da capo', 'reset-confirm', 'undo')}</div>
      </dialog></section>
    ${document.fullscreenEnabled ? `<div class="av-actions">${button(document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero', 'fullscreen', 'map')}</div>` : ''}`);
  const resetDialog = host.querySelector('.av-reset');
  host.querySelector('[data-cmd=reset-progress]').onclick = () => resetDialog.showModal();
  host.querySelector('[data-cmd=reset-cancel]').onclick = () => resetDialog.close();
  host.querySelector('[data-cmd=reset-confirm]').onclick = () => {
    globalThis.speechSynthesis?.cancel(); audio.video(false);
    adventureStore.resetProgress();
    resetDialog.close();
    location.hash = href('mappa');
  };
  host.querySelector('form').onchange = event => {
    const control = event.target;
    adventureStore.update(profile => { profile.settings[control.name] = control.type === 'checkbox' ? control.checked :
      control.type === 'range' ? Number(control.value) : control.value; });
    refreshPrefs();
    audio.world(getWorld('foresta')); audio.unlock();
    tell('Preferenza salvata.');
  };
  host.querySelector('[name="textScale"]')?.addEventListener('input', event => {
    const scale = Number(event.target.value) || 100;
    document.documentElement.style.fontSize = `${scale}%`;
    const output = host.querySelector('[data-text-scale-output]');
    if (output) output.textContent = `${scale}%`;
  });
  host.querySelector('[data-cmd=cards-download]').onclick=async event=>{
    const control=event.currentTarget,status=host.querySelector('.av-cards-status'),controller=new AbortController();
    control.disabled=true;const cancel=()=>controller.abort();dispose=cancel;
    try {
      const response=await fetch('data/materiali.json',{signal:controller.signal});
      if(!response.ok)throw Error('Catalogo non disponibile');
      const data=await response.json();if(data.items.length!==243)throw Error('Catalogo non completo');
      const cache=await caches.open('colpo-occhio-schede');
      const files=['data/materiali.json',...new Set(data.items.map(item=>item.figure?.file).filter(Boolean))];
      let done=0;
      for(const file of files){
        const url=new URL(file,location.href);if(url.origin!==location.origin)throw Error('Origine non ammessa');
        const resource=await fetch(url,{signal:controller.signal});
        if(!resource.ok||file.endsWith('.png')&&!resource.headers.get('content-type')?.startsWith('image/'))throw Error(`File non disponibile: ${file}`);
        await cache.put(url,resource);status.textContent=`${++done}/${files.length} file salvati`;
      }
      status.textContent='Tutte le 243 schede e le loro figure sono disponibili offline. I progressi restano separati.';
    }catch(error){if(status.isConnected)status.textContent=error.name==='AbortError'?'Download interrotto.':`Download incompleto: ${error.message}`;}
    finally{if(control.isConnected)control.disabled=false;if(dispose===cancel)dispose=null;}
  };
  host.querySelector('[data-cmd="fullscreen"]')?.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      options();
      host.querySelector('[data-cmd="fullscreen"]')?.focus();
    } catch { tell('Lo schermo intero non è disponibile in questo browser.'); }
  });
}

function toggle(id, label, prefs) {
  return `<label class="av-toggle"><input type="checkbox" name="${id}" ${prefs[id] ? 'checked' : ''}> <span>${label}</span></label>`;
}

const SPACE_TABS = [['profili', 'Profili'], ['progressi', 'Progressi'], ['impostazioni', 'Impostazioni']];
function spaceTabs(active) {
  return `<h1 tabindex="-1">Il mio spazio</h1>
    <nav class="av-space-tabs" aria-label="Sezioni del mio spazio">${SPACE_TABS.map(([id, label]) =>
      `<a href="${href('spazio', id)}" class="av-button ${id === active ? 'av-main' : ''}" ${id === active ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>`;
}
function spazio(tab = 'profili') {
  const open = tab || 'profili';
  if (open === 'impostazioni') options();
  else adults(open);
  const stage = host;
  const back = stage.querySelector('.av-map-return');
  stage.querySelectorAll('h1').forEach(title => {
    const heading = document.createElement('h2');
    heading.innerHTML = title.innerHTML;
    if (title.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    title.replaceWith(heading);
  });
  back?.insertAdjacentHTML('afterend', spaceTabs(open));
  const target = stage.querySelector(`#av-space-${open}`);
  const heading = target?.querySelector('h2') || stage.querySelector('.av-panel-box h2, h2');
  if (heading) {
    if (target) target.scrollIntoView({ block: 'start' });
    heading.setAttribute('tabindex', '-1');
    heading.dataset.avFocus = '';
  } else {
    stage.querySelector('.av-space-tabs .av-main')?.setAttribute('data-av-focus', '');
  }
}

function adults(tab = 'profili') {
  const profile = current();
  const stats = metrics(profile);
  const skills = Object.entries(profile.skills);
  const skillName = { choice: 'Scelta ragionata', build: 'Composizione', jump: 'Salti', order: 'Ordine', match: 'Abbinamento', grid: 'Raggruppamento', balance: 'Bilancia', code: 'Codice numerico',
    sort: 'Classificazione', circuit: 'Sequenze e regolarità', maze: 'Scelta dei passaggi', entry: 'Comprensione numerica', lab: 'Laboratorio ed equazione' };
  const profiles = `<section class="av-panel-box" id="av-space-profili"><h2>Profili locali</h2><label>Profilo attivo
      <select id="av-profile">${adventureStore.profiles().map(item => `<option value="${item.id}" ${item.id === profile.id ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}</select></label>
      <form class="av-profile-form"><label>Nuovo nome <input name="name" maxlength="24" required autocomplete="off"></label>
      <button class="av-button av-main">Crea profilo</button></form>
      <p>Usa un nome o un soprannome. I dati restano su questo dispositivo.</p></section>`;
  const progress = `<section class="av-panel-box" id="av-space-progressi"><h2>Progressi</h2>
      <p>${stats.steps} tappe · ${stats.stars} stelle · ${stats.perfect} prove da tre stelle.</p>
      <p>La fluidità non è una gara di velocità: contano problemi diversi risolti con materiale ed equazione.</p>
      ${Object.entries(profile.labMastery || {}).map(([skill, evidence]) => `<p><b>${esc(skill)}</b>: ${esc(evidence.stage)} · ${Object.values(evidence.examples).filter(value => value === 'independent').length} situazioni autonome differenti</p>`).join('') || '<p>Le evidenze compariranno dopo i primi laboratori.</p>'}
      <h3>Competenze osservate</h3>
      ${skills.length ? `<div class="av-skill-list">${skills.map(([key, data]) => {
        const [world, kind] = key.split('/');
        return `<article><h3>${esc(getWorld(world)?.name || 'Allenamento')} · ${esc(skillName[kind] || kind)}</h3>
          <p>${data.first}/${data.solved} senza aiuto · ${data.errors} tentativi da rivedere · ${data.support} aiuti</p>
          ${Object.entries(data.reasons || {}).map(([reason, count]) => `<p>${count} · ${esc(ERROR_HINTS[reason])}</p>`).join('')}</article>`;
      }).join('')}</div>` : '<p>I progressi compariranno dopo le prime prove.</p>'}
      ${link('Impostazioni', href('spazio', 'impostazioni'), 'sliders')}</section>`;
  layout(`${header('Su questo dispositivo', tab === 'progressi' ? 'I tuoi progressi' : 'Profili')}
    ${tab === 'progressi' ? progress : profiles}`);
  host.querySelector('#av-profile').onchange = event => {
    adventureStore.switchTo(event.target.value);
    adults(tab);
    host.querySelector('#av-profile').focus();
  };
  host.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (!adventureStore.create(new FormData(event.currentTarget).get('name'))) { tell('Scegli un nome diverso da quelli esistenti.'); return; }
    adults(tab);
    host.querySelector('#av-profile').focus();
  };
}

function lavagna() {
  layout(`${header('Senza obiettivi e senza risposte giuste', 'Lavagna libera', href('mappa'), 'Argomenti')}
    <p class="av-kicker">Gli artefatti del banco su un foglio tutto tuo: trascina, duplica, ruota, ingrandisci e conta.</p>
    ${renderLavagna()}`, 'lavagna');
  dispose = bindLavagna(host.querySelector('.lav'), { tell, sound: name => audio.gesture(name) });
}

function continueRun(world, level, mode, run) {
  if (run.finished) summary(world, level, mode);
  else play(world, level, mode);
}

export function leaveAdventure() {
  if (!host) return;
  titleWatch?.disconnect();
  titleWatch = null;
  dispose?.();
  dispose = null;
  clearTimeout(toastTimer);
  toastText = '';
  audio.leave();
  globalThis.speechSynthesis?.cancel();
  host.className = '';
  document.body.classList.remove('av-active', 'av-contrast', 'av-large', 'av-lim', 'av-simple-font');
  document.documentElement.style.fontSize = '';
  delete document.body.dataset.avMotion;
  delete document.body.dataset.avQuality;
  host = null;
}

export function renderAdventure(main, db, route = 'mappa', id, levelId) {
  host = main;
  catalog = db;
  document.body.classList.add('av-active');
  bindPress(host, { sound: name => audio.gesture(name) });
  if (route === 'missione') {
    const world = getWorld(id);
    const level = (world?.taps || world?.levels || []).find(item => item.id === levelId);
    if (!level || !levelOpen(current(), world, level)) return topic(id);
    lastTapByTopic.set(world.id, level.id);
    audio.world(world);
    if (level.kind === 'active') tapActivity(world, level);
    else briefing(world, level);
  } else if (route === 'argomento') topic(id);
  else if (route === 'tutorial') laboratoryLesson(id);
  else if (route === 'spazio') spazio(['profili', 'progressi', 'impostazioni'].includes(id) ? id : 'profili');
  else if (route === 'opzioni' || route === 'adulti') { location.hash = href('spazio', route === 'adulti' ? 'progressi' : 'impostazioni'); return; }
  else if (route === 'stanza') { location.hash = href('spazio', 'progressi'); return; }
  else if (route === 'lavagna') lavagna();
  else if (route === 'allenamento') practiceArchive(id);
  else if (route === 'serie') series(id);
  else if (route === 'arcade' || (route === 'sfida' && id === 'arcade')) arcade(route === 'arcade' ? id : undefined);
  else if (route === 'mappa') id ? topic(id) : topics();
  else topics();
  sceneEntrance();
  goo.enterScene(host);
  audio.gesture('page');
}
