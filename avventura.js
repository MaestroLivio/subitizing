import { ACHIEVEMENTS, ERROR_HINTS, ITEMS, MASCOTS, MODES, REWARDS, SCAFFOLDS, WORLDS, getWorld } from './avventura-dati.js';
import { advanceRun, blankRun, buyOrEquip, comboTier, createGameStore, dateKey, gameEvents, levelOpen,
  metrics, openChest, rankFor, sessionKey, startRun, submitAnswer, unlockStrategyItem, worldOpen } from './avventura-stato.js';
import { badgeArt, balanceArt, groupsArt, guardianArt, icon, landscape, mascotArt, storyProp } from './avventura-arte.js';
import { move, paintStimulus, renderRound, roundRecap } from './avventura-prove.js';
import { gameAudio } from './avventura-audio.js';
import { trainingRounds } from './avventura-allenamento.js';
import { DIFFICULTIES, EXERCISE_TYPES, VARIANTS, exerciseSeries, missionRounds } from './avventura-difficolta.js';
import { storyContext, storyShots, themedRound } from './avventura-storia.js';
import { ARCADE, arcadeRounds } from './avventura-arcade.js';
import { STRATEGIES, STRATEGY_SCENES, nextStrategyVariant, strategyFor, strategyRounds } from './avventura-strategie.js';
import { labMissionRounds, labProblem, LAB_VERSION, recordLabEvidence, LAB_SKILLS } from './avventura-curricolo.js';
import { labState, labMove, renderLab, bindLab } from './avventura-laboratorio.js';
import { narrativeScene, soffioArt } from './avventura-racconto.js';
import { recordedVoice } from './avventura-voci.js';
import { bindClipCard, clipCardHtml } from './paths.js';
import { esc } from './path-play.js';

let storage;
try { storage = globalThis.localStorage; } catch {}
export const adventureStore = createGameStore(storage);
const audio = gameAudio(() => adventureStore.profile().settings);
const voice = recordedVoice(() => adventureStore.profile().settings, enabled => audio.video(enabled));
let host, catalog, dispose, toastTimer, toastText = '';
const href = (kind = '', id = '', level = '') => `#/avventura${kind ? `/${kind}` : ''}${id ? `/${id}` : ''}${level ? `/${level}` : ''}`;
const current = () => adventureStore.profile();
const link = (label, destination, iconName = '', primary = false) => `<a class="av-button ${primary ? 'av-main' : ''}" href="${destination}">${iconName ? icon(iconName) : ''}${esc(label)}</a>`;
const button = (label, cmd, iconName = '', primary = false, extra = '') => `<button type="button" class="av-button ${primary ? 'av-main' : ''}" data-cmd="${cmd}" ${extra}>${iconName ? icon(iconName) : ''}${esc(label)}</button>`;
const portrait = (mood = 'idle') => mascotArt(current().mascot, mood, current().accessory);
const stars = n => `<span class="av-stars" aria-label="${n} stelle su 3">${[1, 2, 3].map(i => icon('star', i <= n ? 'earned' : '')).join('')}</span>`;
const focusTitle = () => host.querySelector('h1')?.focus({ preventScroll: true });
const difficultyName = id => DIFFICULTIES.find(([key]) => key === id)?.[1] || DIFFICULTIES[0][1];
const difficultySelect = (selected, name = 'difficulty', label = 'Difficoltà') => `<div class="av-difficulty">
  <label for="av-${name}">${label}</label><select id="av-${name}" name="${name}">${DIFFICULTIES.map(([id, title]) =>
    `<option value="${id}" ${id === selected ? 'selected' : ''}>${title}</option>`).join('')}</select></div>`;
function announce(text) {
  const live = document.getElementById('av-announcer');
  live.textContent = '';
  requestAnimationFrame(() => { live.textContent = text; });
}

function sparks(count) {
  const prefs = current().settings;
  if (!prefs.particles || !count || prefs.motion === 'off' || prefs.calm || prefs.quality === 'low') return '';
  const limit = prefs.quality === 'high' ? 12 : 7;
  return `<span class="av-sparks" aria-hidden="true">${Array.from({ length: Math.min(count, limit) }, (_, i) =>
    `<i style="--dx:${(i % 5 - 2) * 1.15}rem;--dy:${-.85 - (i % 4) * .45}rem;--delay:${i * 34}ms">${icon('spark')}</i>`).join('')}</span>`;
}

function refreshPrefs() {
  const prefs = current().settings;
  document.body.dataset.avMotion = prefs.calm ? 'off' : prefs.motion;
  document.body.dataset.avQuality = prefs.calm ? 'low' : prefs.quality === 'auto' &&
    (navigator.hardwareConcurrency || 6) <= 4 ? 'low' : prefs.quality;
  document.body.classList.toggle('av-contrast', prefs.contrast);
  document.body.classList.toggle('av-large', prefs.large);
  document.body.classList.toggle('av-lim', prefs.lim);
  document.body.classList.toggle('av-simple-font', prefs.font === 'system');
}

function layout(body, kind = 'panel') {
  refreshPrefs();
  host.className = `av-root av-${kind}`;
  host.innerHTML = `${body}<p class="av-notice" role="status" ${toastText ? '' : 'hidden'}>${esc(toastText)}</p>`;
}

const sceneEntrance = () => host.classList.add('av-slide');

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
gameEvents.addEventListener('ITEM_UNLOCKED', event => { if (event.detail.strategy) tell(`Decorazione ottenuta: ${event.detail.name}`); });

function header(kicker, title, back = href('mappa'), backLabel = 'Mappa') {
  return `<div class="av-heading"><div><p class="av-kicker">${esc(kicker)}</p><h1 tabindex="-1">${esc(title)}</h1></div>
    ${link(backLabel, back, 'map')}</div>`;
}

function progressHud(profile = current()) {
  const xp = profile.xp % REWARDS.rank;
  return `<div class="av-hud"><span class="av-hud-face">${portrait()}</span>
    <div class="av-rank"><strong>Livello ${rankFor(profile.xp)}</strong><progress value="${xp}" max="${REWARDS.rank}" aria-label="${xp} punti esperienza verso il prossimo livello"></progress></div>
    <span class="av-hud-value">${icon('coin')}<b>${profile.coins}</b><span class="sr-only"> monete</span></span></div>`;
}

function map(worldId, selected, previous) {
  const profile = current();
  const world = getWorld(worldId || profile.currentWorld) || WORLDS[0];
  if (world.id !== profile.currentWorld) adventureStore.update(player => { player.currentWorld = world.id; });
  const unlocked = worldOpen(profile, world);
  const active = selected || world.levels.find(level => !level.side && levelOpen(profile, world, level) && !profile.steps[sessionKey(world, level)]) ||
    world.levels.find(level => level.boss);
  const completed = world.levels.filter(level => profile.steps[sessionKey(world, level)]).length;
  const pct = Math.round(completed / world.levels.length * 100);
  const accessible = levelOpen(profile, world, active);
  const stage = world.levels.map((level, i) => {
    const complete = profile.steps[sessionKey(world, level)];
    const open = levelOpen(profile, world, level);
    const status = complete ? `${complete.stars} stelle` : open ? 'disponibile' : 'da sbloccare';
    const mark = complete ? 'check' : !open ? 'lock' : level.boss ? 'spark' : level.side ? 'chest' : 'flag';
    return `<button type="button" class="av-map-pin ${active.id === level.id ? 'current' : ''} ${level.boss ? 'guardian' : ''}"
      style="--x:${level.x}%;--y:${level.y}%" data-level="${level.id}" aria-pressed="${active.id === level.id}"
      aria-label="Tappa ${i + 1}: ${esc(level.title)}, ${status}">${icon(mark)}<span>${i + 1}</span></button>`;
  }).join('');
  const boss = world.levels.find(level => level.boss);
  const position = active;
  layout(`<div class="av-map-head">${progressHud()}<div class="av-map-links">${button('Ascolta Milo', 'map-voice', 'sound')}${link('Stanza', href('stanza'), 'room')}${link('Impostazioni', href('opzioni'), 'sliders')}</div></div>
    <div class="av-map-title"><div><p class="av-kicker">Atlante delle Lucciole</p><h1 tabindex="-1">${esc(world.name)}</h1></div>
      <label class="av-world-picker"><span>Mondo</span><select id="av-world">${WORLDS.map(item => `<option value="${item.id}" ${item.id === world.id ? 'selected' : ''}>${esc(item.name)}${worldOpen(profile, item) ? '' : ' · da scoprire'}</option>`).join('')}</select></label></div>
    <div class="av-map-viewport" aria-label="Mappa di ${esc(world.name)}">
      <div class="av-map-stage">${landscape(world, world.levels)}${stage}
        <div class="av-map-character" style="--x:${position.x}%;--y:${position.y}%;--from-x:${previous?.x ?? position.x}%;--from-y:${previous?.y ?? position.y}%">${portrait(previous ? 'walk' : 'idle')}</div>
        <span class="av-map-banner">${icon(world.symbol)} ${esc(world.area)} · <b>${pct}%</b></span>
      </div>
      <div class="av-pan">${button('−', 'zoom-out', '', false, 'aria-label="Riduci mappa"')}${button('+', 'zoom-in', '', false, 'aria-label="Ingrandisci mappa"')}${button('Centra', 'center', 'target')}</div>
    </div>
    <div class="av-map-caption"><div><p class="av-kicker">${active.boss ? 'Sfida del guardiano' : active.side ? 'Sentiero segreto' : 'Missione'}</p><h2>${esc(active.title)}</h2>
      <p>${esc(accessible ? active.scene : unlocked ? 'Completa prima le tappe principali che la precedono.' : 'Completa la sfida finale del mondo precedente.')}</p></div>
      ${accessible ? link(profile.sessions[sessionKey(world, active)] && !profile.sessions[sessionKey(world, active)].finished ? 'Riprendi' : 'Entra', href('missione', world.id, active.id), 'arrow', true) : `<span class="av-locked">${icon('lock')} Da scoprire</span>`}</div>
    <div class="av-map-footer">
      ${profile.steps[sessionKey(world, boss)] && !profile.chests[world.id] ? button(`Forziere: ${REWARDS.chest} monete`, 'chest', 'chest', true) : link('Missioni extra', href('modalita'), 'spark')}
      ${link('Diario', href('diario', world.id), 'video')}${link('Area adulti', href('adulti'), 'grid')}
    </div>`, 'map');
  host.querySelector('#av-world').onchange = event => { location.hash = href('mappa', event.target.value); };
  host.querySelectorAll('[data-level]').forEach(control => {
    control.onclick = () => {
      if (suppressClick) return;
      audio.unlock();
      audio.cue('select');
      map(world.id, world.levels.find(level => level.id === control.dataset.level), active);
      host.querySelector('.av-map-caption').classList.add('av-slide');
      host.querySelector(`[data-level="${control.dataset.level}"]`).focus({ preventScroll: true });
    };
  });
  const viewport = host.querySelector('.av-map-viewport');
  const plane = host.querySelector('.av-map-stage');
  let scale = 1, ox = 0, oy = 0, pinch = 0, suppressClick = false;
  const pointers = new Map();
  function pan() {
    const bleed = Math.max(0, (scale - 1) / 2);
    const maxX = viewport.clientWidth * bleed;
    const maxY = viewport.clientHeight * bleed;
    ox = Math.max(-maxX, Math.min(maxX, ox));
    oy = Math.max(-maxY, Math.min(maxY, oy));
    plane.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
  }
  function center() {
    ox = (50 - active.x) / 100 * viewport.clientWidth * scale;
    oy = (50 - active.y) / 100 * viewport.clientHeight * scale;
    pan();
  }
  function zoom(multiplier) {
    scale = Math.max(1, Math.min(2.2, scale * multiplier));
    pan();
  }
  viewport.addEventListener('pointerdown', event => {
    if (event.target.closest('.av-pan')) return;
    plane.classList.remove('av-pan-ease');
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 1) { suppressClick = false; pinch = 0; }
  });
  viewport.addEventListener('pointermove', event => {
    const old = pointers.get(event.pointerId);
    if (!old) return;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch && distance > 10) zoom(distance / pinch);
      pinch = distance;
      suppressClick = true;
    } else {
      const dx = event.clientX - old[0], dy = event.clientY - old[1];
      if (scale === 1 || (!suppressClick && Math.hypot(dx, dy) < 3)) return;
      suppressClick = true;
      viewport.setPointerCapture(event.pointerId);
      ox += dx;
      oy += dy;
      pan();
    }
  });
  for (const ending of ['pointerup', 'pointercancel', 'pointerleave']) {
    viewport.addEventListener(ending, event => {
      pointers.delete(event.pointerId);
      if (!pointers.size) setTimeout(() => { suppressClick = false; }, 50);
    });
  }
  for (const [command, adjust] of [
    ['zoom-in', () => { zoom(1.25); center(); }],
    ['zoom-out', () => zoom(.8)],
    ['center', center],
  ]) {
    host.querySelector(`[data-cmd="${command}"]`).onclick = () => {
      plane.classList.add('av-pan-ease');
      adjust();
    };
  }
  host.querySelector('[data-cmd="chest"]')?.addEventListener('click', () => chest(world));
  host.querySelector('[data-cmd="map-voice"]')?.addEventListener('click', event => {
    const control = event.currentTarget;
    voice.play('welcome').then(ok => {
      if (!ok && control.isConnected) audio.speak('Ciao, sono Milo. Tocca una missione sulla mappa per cominciare il viaggio.');
    });
  });
  audio.world(world);
}

function chest(world) {
  audio.unlock();
  adventureStore.update(profile => openChest(profile, world));
  layout(`${header(world.name, 'Forziere aperto', href('mappa', world.id))}
    <div class="av-celebrate av-chest">${icon('chest')}${portrait('celebrate')}
      <h2>Hai trovato ${REWARDS.chest} monete!</h2><p>Il trofeo di questo mondo è nella tua stanza.</p>
      ${link('Vai alla stanza', href('stanza'), 'room', true)} ${link('Continua', href('mappa', world.id), 'map')}</div>`);
  focusTitle();
}

let materialRequest;
let bankRequest;
function mediaCatalog() {
  materialRequest ||= fetch('data/materiali-media.json').then(response => {
    if (!response.ok) throw new Error('Filmati non disponibili.');
    return response.json();
  }).catch(error => { materialRequest = null; throw error; });
  return materialRequest;
}

function legacyPracticeArchive(id) {
  layout(`${header('Scegli una prova', 'Allenamento')}<p class="av-loading" role="status">Apro il catalogo…</p>`);
  const marker = host.querySelector('.av-loading');
  bankRequest ||= fetch('data/materiali.json').then(response => {
    if (!response.ok) throw new Error('Allenamenti non disponibili.');
    return response.json();
  }).catch(error => { bankRequest = null; throw error; });
  bankRequest.then(({ items, guides }) => {
    if (!marker.isConnected) return;
    if (id) {
      const item = items.find(entry => entry.id === id);
      if (!item) return practiceArchive();
      const rounds = trainingRounds(item, guides[item.guide]);
      if (!rounds.length) return void (location.hash = `#/materiali/esercizio/${item.id}`);
      const world = getWorld({ numeri: 'piazza', tappa: 'ponti', bilancia: 'misure' }[item.topic]) || WORLDS[0];
      const level = { id: `scheda-${item.id}`, title: item.title, original: item.id,
        scene: 'Usa la figura e risolvi una casella alla volta.', side: true,
        rounds: rounds.map(round => ({ ...round, skillWorld: world.id })) };
      briefing({ ...world, id: 'libero' }, level, 'allenamento');
      focusTitle();
      return;
    }
    layout(`${header('Scegli una prova', 'Allenamento')}
      <p>Ogni scheda è una piccola missione. Le risposte aperte si confrontano con un esempio.</p>
      <div class="av-actions">${link('Serie per tipologia e difficoltà', href('serie'), 'target', true)}</div>
      <div class="av-panel-box"><label>Argomento <select id="av-bank-topic"><option value="">Tutti</option>
        <option value="numeri">Numeri ed euro</option><option value="tappa">Tappa alla decina</option><option value="bilancia">Misura e bilancia</option></select></label></div>
      <p class="av-bank-count" role="status"></p><div class="av-card-grid av-bank-list"></div>${button('Mostra altre prove', 'more')}`);
    const topic = host.querySelector('#av-bank-topic');
    const count = host.querySelector('.av-bank-count');
    const grid = host.querySelector('.av-bank-list');
    const more = host.querySelector('[data-cmd="more"]');
    let limit = 18;
    const draw = () => {
      const matches = items.filter(item => !topic.value || item.topic === topic.value);
      count.textContent = `${matches.length} prove · ${Math.min(limit, matches.length)} visibili`;
      grid.innerHTML = matches.slice(0, limit).map(item => `<article><h2>${esc(item.title)}</h2>
        <p>${esc(item.prompt)}</p>${link('Gioca', href('allenamento', item.id), 'play', true)}</article>`).join('');
      more.hidden = limit >= matches.length;
    };
    topic.onchange = () => { limit = 18; draw(); };
    more.onclick = () => { const previous = limit; limit += 18; draw(); grid.querySelectorAll('a')[previous]?.focus(); };
    draw();
  }).catch(error => { if (marker.isConnected) marker.textContent = error.message; });
}

function practiceArchive(id) {
  if (LAB_SKILLS[id]) return series(id);
  layout(`${header('Costruisci la storia sul tuo banco', 'Allenamento laboratoriale')}
    <p>Scegli un’abilità. Ogni problema parte dai dati narrati: prepari tu il materiale, lavori sui gruppi e scrivi il conto.</p>
    <div class="av-card-grid">${WORLDS.map(world => `<article>${icon(world.symbol)}<h2>${esc(LAB_SKILLS[world.id][1])}</h2>
      ${link('Apri il laboratorio', href('serie', world.id), 'play', true)}</article>`).join('')}</div>
    <section class="av-panel-box"><h2>Biblioteca precedente</h2><p>Le 243 schede originali restano consultabili nella biblioteca. Non sono presentate come nuovi laboratori.</p>
      ${link('Apri le schede originali', '#/materiali', 'video')}${id && !LAB_SKILLS[id] ? link('Apri la scheda richiesta', `#/materiali/esercizio/${encodeURIComponent(id)}`, 'video') : ''}</section>`);
}

function backFrom(world, mode) {
  return mode === 'strategie' ? href('strategie') : mode === 'arcade' ? href('arcade') : mode === 'serie' ? href('serie') :
    mode === 'allenamento' ? href('allenamento') : mode ? href('modalita') : href('mappa', world.id);
}

function strategyMap(profile) {
  return `<div class="av-card-grid av-strategy-grid">${STRATEGIES.map(strategy => {
    const records = Object.values(profile.strategyEvidence?.[strategy.id] || {});
    const independent = records.filter(record => record === 'independent').length;
    return `<article>${icon(strategy.icon)}<h2>${esc(strategy.title)}</h2>
      <p>${records.length} scene completate su ${strategy.values.length} · ${independent} senza aiuto</p>
      <p>${independent >= 2 ? `Decorazione ottenuta: ${esc(strategy.badge)}` : `Premio: ${esc(strategy.badge)}, dopo due scene diverse senza aiuto.`}</p>
      <div class="av-actions">${strategy.values.map((_, i) => link(STRATEGY_SCENES[i], href('strategie', strategy.id, i + 1), 'play')).join('')}</div>
    </article>`;
  }).join('')}</div>`;
}

function strategies(id, scene) {
  const strategy = STRATEGIES.find(item => item.id === id);
  if (!strategy) {
    layout(`${header('Oggetti, schemi e simboli', 'Mappa delle strategie')}
      <p>Usa la stessa idea in tre forme, poi confronta i ragionamenti. Cambia scena per provare con dati nuovi.</p>${strategyMap(current())}`);
    return;
  }
  const variant = /^[1-3]$/.test(scene) ? Number(scene) - 1 : nextStrategyVariant(current(), strategy);
  const world = getWorld(strategy.world);
  audio.world(world);
  briefing({ ...world, id: 'libero' }, {
    id: `strategia-${strategy.id}-${variant}`, strategy, variant, title: strategy.title,
    scene: `${STRATEGY_SCENES[variant]} · Dai pezzi all’equazione`, rounds: strategyRounds(strategy, variant),
  }, 'strategie');
}

function practiceSuggestion(level, run, world) {
  const issue = run.practiceIssue;
  const strategy = issue?.reason && issue.reason !== 'result' ? strategyFor(issue.world, issue.reason) :
    level.strategy || strategyFor(run.practiceWorld || world.id);
  const variant = nextStrategyVariant(current(), strategy, level.strategy?.id === strategy.id ? level.variant : -1);
  const why = issue ? ERROR_HINTS[issue.reason] : '';
  return `<aside class="av-panel-box av-suggestion"><h3>${why ? 'Una mossa da rivedere' : 'Prova la strategia altrove'}</h3>
    ${why ? `<p>${esc(why)}</p>` : ''}
    ${link(`${strategy.title} · ${STRATEGY_SCENES[variant]}`, href('strategie', strategy.id, variant + 1), 'target')}</aside>`;
}

function series(kind) {
  const worldId = LAB_SKILLS[kind] ? kind : EXERCISE_TYPES[kind]?.[1];
  if (!worldId) {
    layout(`${header('Palestra dell’Atlante', 'Serie per tipologia')}
      <p>Scegli un’abilità. Nelle serie graduate costruisci ogni scena: prima gruppi semplici, poi collegamenti e trasferimento. La fluidità nasce dalla pratica, non da un cronometro.</p>
      <div class="av-panel-box">${difficultySelect(current().settings.difficulty)}</div>
      <div class="av-card-grid av-series-grid">${Object.entries(LAB_SKILLS).map(([id, [, title]]) =>
        `<article>${icon('target')}<h2>${esc(title)}</h2><p>12 problemi graduati · artefatti ed equazioni</p>${link(`Gioca: ${title}`, href('serie', id), 'play', true)}</article>`).join('')}</div>`);
    host.querySelector('.av-difficulty select').onchange = event => {
      adventureStore.update(profile => { profile.settings.difficulty = event.target.value; });
      tell('Difficoltà salvata.');
    };
    return;
  }
  const [, title] = LAB_SKILLS[worldId];
  const world = getWorld(worldId);
  briefing({ ...world, id: 'libero' }, { id: `serie-${kind}`, series: kind, labWorld: worldId, title, scene: 'Ascolta la storia e prepara tu il banco, poi scrivi il conto.' }, 'serie');
}

function roundsFor(world, level, difficulty) {
  if (level.labWorld) return Array.from({ length: 12 }, (_, i) =>
    labProblem(level.labWorld, i, difficulty === 'auto' ? ['base', 'media', 'alta'][Math.floor(i / 4)] : difficulty, level.id));
  if (world.id !== 'libero' && world.levels?.some(item => item.id === level.id)) {
    const saved = current().sessions[sessionKey(world, level)];
    return labMissionRounds(world, level, difficulty === 'auto' ? saved?.labTier || 'base' : difficulty);
  }
  const original = level.arcade ? arcadeRounds(level.arcade, difficulty) :
    level.series ? exerciseSeries(level.series, difficulty) : missionRounds(world, level, difficulty);
  return original.map((round, index) => {
    const worldId = round.skillWorld || level.arcade?.world || level.strategy?.world || world.id;
    const hash = [...`${level.id}-${round.id}`].reduce((n, c) => n + c.codePointAt(0), 0);
    const saved = current().sessions[sessionKey(world, level)];
    const selected = round.tier || difficulty;
    return labProblem(worldId, hash + index, selected === 'auto' || !selected ? saved?.labTiers?.[worldId] || 'base' : selected, level.id);
  });
}

const arcadeKey = stage => `libero/arcade-${stage.id}`;
const arcadeOpen = (profile, index) => index === 0 || Boolean(profile.steps[arcadeKey(ARCADE[index - 1])]);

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
  layout(`${header('Missioni extra', 'Arcade delle Lucciole', href('modalita'), 'Missioni extra')}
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
    ${profile.sessions['libero/arcade']?.started ? `<p>${link('Apri la vecchia sfida Arcade', href('sfida', 'arcade-classico'), 'flag')}</p>` : ''}`);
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

function legacyStoryScene(world, level, mode, run) {
  const rounds = roundsFor(world, level, run.difficulty);
  const [first, second] = storyShots(world, level, rounds, run.index);
  const chapter = storyContext(world, level, rounds[run.index], run.index);
  const guide = MASCOTS.find(item => item.name === world.guide)?.id;
  const duration = 10;
  layout(`${header(chapter.title, run.finished ? 'Epilogo' : 'Diario di viaggio', backFrom(world, mode),
    mode === 'serie' ? 'Tutte le serie' : undefined)}
    <figure class="av-story" style="--story-light:${world.theme[3]}">
      <div class="av-story-image" aria-hidden="true">
        ${landscape(world, [])}<span class="av-story-hero">${mascotArt('milo', 'walk')}</span>
        <span class="av-story-guide">${mascotArt(guide, 'think')}</span>
        <span class="av-story-prop">${storyProp(world.symbol)}</span><span class="av-story-lantern">${icon('spark')}</span>
      </div>
      <figcaption class="av-story-caption"><h2>${esc(first.title)}</h2><p>${esc(first.text)}</p></figcaption>
      <div class="av-story-controls">
        ${button('Riproduci', 'story-play', 'play')}
        <label for="av-story-time">Posizione del filmato</label>
        <input id="av-story-time" type="range" min="0" max="${duration}" step="1" value="0">
        <output for="av-story-time" aria-hidden="true">0 / ${duration} s</output>
      </div>
      <div class="av-actions">${button(run.finished ? 'Vai ai risultati' : 'Vai alla prova', 'story-skip', 'arrow', true)}</div>
      <details><summary>Leggi la scena</summary><p>Milo si avvicina al punto di ritrovo lungo il sentiero.</p>
        <p><b>${esc(first.title)}.</b> ${esc(first.text)}</p><p><b>${esc(second.title)}.</b> ${esc(second.text)}</p>
      </details>
    </figure>`);
  const image = host.querySelector('.av-story-image');
  const caption = host.querySelector('.av-story-caption');
  const player = host.querySelector('[data-cmd="story-play"]');
  const slider = host.querySelector('#av-story-time');
  const clock = host.querySelector('.av-story output');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let time = 0, origin, frame = 0, shot;
  function show() {
    const later = time >= duration / 2;
    if (shot !== later) {
      shot = later;
      const { title, text } = later ? second : first;
      caption.querySelector('h2').textContent = title;
      caption.querySelector('p').textContent = text;
      image.classList.toggle('av-story-arrived', later);
    }
    if (reduced.matches || document.body.dataset.avMotion === 'off') image.style.removeProperty('--story-travel');
    else image.style.setProperty('--story-travel', `${18 + time * 3.2}%`);
    slider.value = Math.floor(time);
    slider.setAttribute('aria-valuetext', `${Math.floor(time)} secondi su ${duration}`);
    clock.textContent = `${Math.floor(time)} / ${duration} s`;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    player.innerHTML = `${icon('play')}${time >= duration ? 'Rivedi' : 'Riproduci'}`;
  }
  function tick(now) {
    time = Math.min(duration, (now - origin) / 1000);
    show();
    if (time < duration) frame = requestAnimationFrame(tick);
    else stop();
  }
  player.onclick = () => {
    if (frame) return stop();
    if (time >= duration) time = 0;
    origin = performance.now() - time * 1000;
    player.innerHTML = `${icon('pause')}Pausa`;
    frame = requestAnimationFrame(tick);
  };
  slider.oninput = () => {
    time = Number(slider.value);
    stop();
    show();
    announce(caption.querySelector('p').textContent);
  };
  show();
  dispose = stop;
  host.querySelector('[data-cmd="story-skip"]').onclick = () => {
    stop();
    dispose = null;
    adventureStore.update(profile => { profile.sessions[sessionKey(world, level)].storyPending = false; });
    if (run.finished) summary(world, level, mode);
    else play(world, level, mode);
    sceneEntrance();
    focusTitle();
  };
  focusTitle();
}

function continueRun(world, level, mode, run) {
  if (run.storyPending && current().settings.story) storyScene(world, level, mode, run);
  else if (run.finished) summary(world, level, mode);
  else play(world, level, mode);
}

function storyScene(world, level, mode, run) {
  const scene = narrativeScene(world, level, run.finished);
  const between = run.index > 0 && !run.finished;
  const speaker = between ? 'Milo' : scene.speaker;
  const text = between ? 'La squadra prepara una nuova consegna. Scegli tu il materiale e costruisci la scena prima di lavorare sui gruppi.' : scene.text;
  const line = between ? 'work' : `scene-${scene.id}-${run.finished ? 'end' : 'start'}`;
  const actor = MASCOTS.find(item => item.name === (speaker === 'Milo' ? world.guide : speaker))?.id || 'zefiro';
  layout(`${header('Le sei lanterne · Il vento senza casa', run.finished ? 'Il mondo è cambiato' : 'Il viaggio continua', backFrom(world, mode))}
    <section class="av-story-theatre" style="--story-light:${world.theme?.[3] || '#ffcd73'}">
      <div class="av-story-land" aria-hidden="true">${landscape(world.id === 'libero' ? getWorld(level.strategy?.world || 'foresta') : world, [])}</div>
      <div class="av-story-actors" aria-hidden="true">${mascotArt('milo', 'greet')}${speaker === 'Soffio' ? soffioArt() : mascotArt(actor, 'think')}</div>
      <button class="av-story-hotspot av-button" data-scene-action aria-label="${esc(scene.action)}">${icon(scene.prop)}<span>${esc(scene.action)}</span></button>
      <div class="av-dialogue"><p class="av-kicker">${esc(speaker)}</p><h2 tabindex="-1">${esc(text)}</h2>
        <div class="av-actions">${button('Riascolta', 'scene-read', 'sound')}${button('Ferma la voce', 'scene-stop', 'pause')}</div>
        <p class="av-scene-result" role="status"></p>
        <div class="av-actions">${button(run.finished ? 'Apri il diario della missione' : 'Prepara il laboratorio', 'story-skip', 'arrow', true)}</div>
      </div>
    </section>`);
  const sceneRoot = host.querySelector('.av-story-theatre');
  const read = () => voice.play(line).then(ok => { if (!ok && sceneRoot.isConnected) audio.speak(text); });
  host.querySelector('[data-cmd=scene-read]').onclick = read;
  host.querySelector('[data-cmd=scene-stop]').onclick = () => { voice.stop(); globalThis.speechSynthesis?.cancel(); };
  host.querySelector('[data-scene-action]').onclick = event => {
    event.currentTarget.classList.toggle('av-prop-open');
    const result = run.finished ? 'Il collegamento è nel diario. Puoi tornare a esplorare il mondo.' : 'Hai aperto il luogo di lavoro. Ora prepara tu gli oggetti della storia.';
    host.querySelector('.av-scene-result').textContent = result;
    adventureStore.update(profile => { (profile.storyDiscoveries ||= {})[`${scene.id}-${run.finished ? 'end' : 'start'}`] = true; });
    audio.speak(result);
  };
  host.querySelector('[data-cmd=story-skip]').onclick = () => {
    voice.stop(); globalThis.speechSynthesis?.cancel(); dispose = null;
    adventureStore.update(profile => { profile.sessions[sessionKey(world, level)].storyPending = false; });
    if (run.finished) summary(world, level, mode); else play(world, level, mode);
    focusTitle();
  };
  read();
  dispose = () => { voice.stop(); globalThis.speechSynthesis?.cancel(); };
  focusTitle();
}

function briefing(world, level, mode = '') {
  const key = sessionKey(world, level);
  if (current().sessions[key] && current().sessions[key].labVersion !== LAB_VERSION) {
    adventureStore.update(profile => {
      (profile.legacySessions ||= {})[key] ||= profile.sessions[key];
      profile.sessions[key] = { ...blankRun(), labVersion: LAB_VERSION };
    });
  }
  const session = current().sessions[key];
  if (session?.finished || session?.index || session?.started) return continueRun(world, level, mode, session);
  const isClip = Boolean(level.clip || level.materialClip);
  const guide = MASCOTS.find(item => item.name === world.guide)?.id || current().mascot;
  const adjustable = mode === 'serie' || level.arcade || !mode;
  const initialDifficulty = current().settings.difficulty;
  layout(`${header(level.arcade ? level.arcade.track : level.boss ? 'Guardiano del mondo' : world.name, level.title,
    backFrom(world, mode), level.arcade ? 'Piste Arcade' : mode === 'serie' ? 'Tutte le serie' : undefined)}
    <div class="av-brief"><div class="av-brief-art">${mascotArt(guide, 'greet')}</div>
      <div><p class="av-kicker">${esc(world.guide)} ti affida una missione</p><h2>${esc(level.scene)}</h2>
      <p>${level.arcade ? 'La lucciola raggiunge la bandiera quando apri tutti i varchi.' : esc(storyContext(world, level).setup)}</p>
      <p><span class="av-round-count">${roundsFor(world, level, initialDifficulty).length}</span> prove · Nessun cronometro</p>
      ${adjustable ? `${difficultySelect(initialDifficulty)}<p class="av-difficulty-help"></p>` : ''}
        <div class="av-actions">${button(level.arcade ? 'Parti' : 'Inizia la missione', 'start', 'arrow', true)}${button('Ascolta la missione', 'briefing-read', 'sound')}
        ${isClip ? button('Guarda il briefing', 'video', 'video') : ''}</div>
        ${level.original ? `<p><a href="#/materiali/esercizio/${level.original}">Apri la scheda originale</a></p>` :
          world.path ? `<p><a href="#/percorso/${world.path}">Apri il percorso originale</a></p>` : ''}
      </div></div><div class="av-brief-media"></div>`);
  const selector = host.querySelector('.av-difficulty select');
  host.querySelector('[data-cmd=briefing-read]').onclick = event => {
    const control = event.currentTarget;
    const scene = narrativeScene(world, level);
    voice.play(`scene-${scene.id}-start`).then(ok => { if (!ok && control.isConnected) audio.speak(scene.text); });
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
      run.storyPending = !level.arcade && !level.strategy && profile.settings.story;
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
  host.querySelector('[data-cmd="video"]')?.addEventListener('click', async event => {
    const open = event.currentTarget;
    open.disabled = true;
    const box = host.querySelector('.av-brief-media');
    try {
      const clip = level.clip ? catalog.clips.find(item => item.id === level.clip) :
        (await mediaCatalog()).clips.find(item => item.id === level.materialClip);
      if (!clip || !box.isConnected) return;
      const card = level.clip ? clipCardHtml(clip, level.clip) : null;
      box.innerHTML = `<section class="av-video"><h2>Il messaggio di ${esc(world.guide)}</h2>
        ${clip.question ? `<p>${esc(clip.question)} Prima pensa a come risponderesti.</p>` : ''}
        <p>Guarda come si fa: ti servirà per la missione.</p>
        ${card?.html || `<video aria-label="${esc(clip.title)}" playsinline controls preload="metadata" src="${esc(clip.file)}" ${
          current().settings.mute ? 'muted' : ''}>
          ${clip.captions ? `<track kind="captions" srclang="it" label="Italiano" src="${esc(clip.captions)}">` : ''}
        </video>`}<p class="av-video-result" role="status"></p></section>`;
      if (card) bindClipCard(box, 0, {}, () => {});
      const video = box.querySelector('video');
      video.setAttribute('aria-label', clip.title);
      video.muted = current().settings.mute;
      video.volume = current().settings.voice * current().settings.master / 10000;
      dispose = () => { video.pause(); audio.video(false); };
      video.addEventListener('play', () => audio.video(true));
      video.addEventListener('pause', () => audio.video(false));
      video.addEventListener('ended', () => {
        audio.video(false);
        gameEvents.dispatchEvent(new CustomEvent('VIDEO_COMPLETED', { detail: clip.id }));
        box.querySelector('.av-video-result').textContent = 'Hai ricevuto il messaggio. Ora prova tu nella missione.';
        host.querySelector('[data-cmd="start"]').classList.add('av-ready');
      });
      const target = card ? box.querySelector('.clip-play') : video;
      target.focus({ preventScroll: true });
      const staticView = document.body.dataset.avMotion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ block: 'nearest', behavior: staticView ? 'instant' : 'smooth' });
    } catch { if (box.isConnected) box.textContent = 'Il video non è disponibile. Puoi iniziare lo stesso.'; }
    finally { open.disabled = false; }
  });
}

function laboratoryPlay(world, level, mode, round, rounds, action) {
  dispose?.(); dispose = null;
  const key = sessionKey(world, level), run = current().sessions[key];
  const state = labState(run.input);
  const tier = round.tier === 'base' ? 'Scoperta e consolidamento' : round.tier === 'media' ? 'Collegamenti e strategie' : 'Trasferimento e fluidità';
  layout(`<section class="av-laboratory-arena" data-world="${round.skillWorld}">
    <header class="lab-header"><div class="av-actions">${button('Pausa', 'lab-pause', 'pause')}
      ${button('Ascolta la storia', 'lab-read', 'sound')}${button('Come preparo il banco?', 'lab-instructions', 'sound')}</div>
      <p class="av-kicker">${esc(level.title)} · ${run.index + 1}/${rounds.length} · ${esc(round.phase)} · ${esc(tier)}</p>
      <h1 tabindex="-1">${esc(round.prompt)}</h1></header>
    ${run.waiting ? `<section class="lab-completed"><div class="av-mascot-stage">${portrait('happy')}</div>
      <h2>Il progetto e il conto sono nel diario</h2><p class="lab-equation">${esc(state.equation)}</p>
      <p>Hai costruito, controllato e raccontato la situazione.</p>
      ${button(run.last ? 'Concludi la missione' : 'La prossima consegna', 'lab-next', 'arrow', true)}</section>` : renderLab(round, run.input)}
    <p class="lab-feedback" role="status">${esc(run.feedback || '')}</p>
    <dialog class="av-pause lab-pause"><h2>La squadra ti aspetta</h2><p>Il materiale e il conto rimangono qui.</p>
      <div class="av-actions">${button('Riprendi', 'lab-resume', 'play', true)}${link('Torna alla mappa', backFrom(world, mode), 'map')}</div></dialog>
    <footer class="lab-footer"><span>Nessun cronometro · puoi provare e correggere</span>
      ${button(current().settings.soundtrack ? 'Musica: attiva' : 'Musica: spenta', 'lab-music', 'sound')}
      ${button('Ferma la voce', 'lab-stop', 'pause')}</footer>
    </section>`, 'laboratory');
  const root = host.querySelector('.av-laboratory-arena');
  async function read(id, fallback) {
    if (!await voice.play(id) && root.isConnected) audio.speak(fallback);
  }
  const dispatch = commands => {
    const last = commands.at(-1)[0];
    if (last === 'listen-equation') return audio.speak(state.equation || 'Il cartellino è ancora vuoto.');
    let result = {};
    adventureStore.update(profile => {
      const session = profile.sessions[key];
      for (const [cmd, value] of commands) result = labMove(round, session.input, cmd, value);
      session.feedback = result.message || '';
      if (result.correct === undefined) return;
      const events = submitAnswer(profile, key, session, { correct: result.correct, world: round.skillWorld, round,
        final: session.index === rounds.length - 1, review: mode === 'ripasso', combo: false, reason: result.reason });
      if (result.correct) {
        recordLabEvidence(profile, round, session.itemErrors > 0 || session.itemHints > 0);
        const archive = profile.labJournal ||= {};
        archive[round.id] = { title: level.title, prompt: round.prompt, equation: state.equation,
          tool: state.tool, skill: round.skill, a: round.a, b: round.b };
      }
      return events;
    });
    const selected = root.querySelector(`[data-lab="${last}"]`);
    const focus = selected?.getAttribute('data-lab');
    dispose?.(); dispose = null;
    laboratoryPlay(world, level, mode, round, rounds, { cmd: focus, value: commands.at(-1)[1] });
    if (result.correct !== undefined) read(result.correct ? 'success' : 'revision', result.message || round.explain);
    else if (last === 'register') read('register', 'Scrivi il conto del tuo lavoro.');
    else if (last === 'start') read('work', 'Ora lavora sui tuoi gruppi.');
    else if (last === 'tool') read(`setup-${round.skillWorld}-${round.weigh ? 'unknown' : 'known'}`, round.setup);
    if (result.message) announce(result.message);
  };
  const unbind = !run.waiting ? bindLab(root, dispatch) : () => {};
  root.querySelector('[data-cmd=lab-read]').onclick = () => read(`problem-${round.voiceKey}`, round.prompt);
  root.querySelector('[data-cmd=lab-instructions]').onclick = () => read(`setup-${round.skillWorld}-${round.weigh ? 'unknown' : 'known'}`, round.setup);
  root.querySelector('[data-cmd=lab-stop]').onclick = () => { voice.stop(); globalThis.speechSynthesis?.cancel(); };
  root.querySelector('[data-cmd=lab-music]').onclick = () => {
    adventureStore.update(profile => { profile.settings.soundtrack = !profile.settings.soundtrack; });
    audio.world(getWorld(round.skillWorld)); audio.unlock();
    laboratoryPlay(world, level, mode, round, rounds, { cmd: 'music' });
  };
  root.querySelector('[data-cmd=lab-pause]').onclick = () => {
    voice.stop(); globalThis.speechSynthesis?.cancel(); audio.video(true);
    root.querySelector('dialog').showModal();
  };
  root.querySelector('[data-cmd=lab-resume]').onclick = () => { audio.video(false); root.querySelector('dialog').close(); };
  root.querySelector('[data-cmd=lab-next]')?.addEventListener('click', () => {
    dispose?.(); dispose = null;
    adventureStore.update(profile => {
      const session = profile.sessions[key];
      const events = advanceRun(profile, key, session);
      session.storyPending = !level.arcade && !level.strategy && profile.settings.story;
      return events;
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
  dispose = () => { unbind(); voice.stop(); globalThis.speechSynthesis?.cancel(); };
  if (!action) {
    audio.world(getWorld(round.skillWorld));
    read(`problem-${round.voiceKey}`, round.prompt);
    focusTitle();
  } else {
    const control = [...root.querySelectorAll('[data-lab]')].find(item => item.dataset.lab === action.cmd && String(item.dataset.value) === String(action.value));
    (control || root.querySelector('h1'))?.focus({ preventScroll: true });
  }
}

function play(world, level, mode = '', action) {
  const key = sessionKey(world, level);
  const profile = current();
  const session = profile.sessions[key];
  if (!session || session.finished) return briefing(world, level, mode);
  const rounds = roundsFor(world, level, session.difficulty);
  const round = themedRound(rounds[session.index], world);
  if (round.kind === 'lab') return laboratoryPlay(world, level, mode, round, rounds, action);
  const context = storyContext(world, level, rounds[session.index], session.index);
  const combo = profile.settings.combo && mode !== 'relax' && !profile.settings.calm;
  const support = profile.settings.support === 'guided' &&
    !session.waiting && !session.feedback;
  const reflection = ['freehop', 'compare'].includes(round.kind);
  const mood = session.waiting && !reflection ? (comboTier(session.combo) ? 'dance' : 'happy') : session.itemErrors || reflection ? 'think' : 'idle';
  const stage = world.theme || WORLDS[0].theme;
  layout(`<section class="av-arena" style="--arena:${stage[0]};--glow:${stage[2]}">
    <header class="av-round-top"><div>${button('Pausa', 'pause', 'pause')}<strong>${session.index + 1}/${rounds.length}</strong></div>
      <span class="av-round-title">${esc(level.title)}</span><div class="av-round-score">
      ${combo && session.combo >= 2 ? `<span class="av-combo">${icon('spark')} ${session.combo} <small>${esc(comboTier(session.combo)?.[1] || '')}</small></span>` : ''}
      <span>${icon('star')} ${session.xp} XP</span></div></header>
    <div class="av-round-progress">
      <progress ${level.arcade ? 'class="sr-only"' : ''} aria-label="${level.arcade ? 'Varchi superati' : 'Prove completate'}" value="${session.index + Number(session.waiting)}" max="${rounds.length}"></progress>
      ${level.arcade ? arcadeTrack(level.arcade, session.index, session.index + Number(session.waiting), stage) : ''}
      ${level.boss ? guardianArt(world, rounds.length, session.index + Number(session.waiting)) : ''}</div>
    <div class="av-round-heading"><div class="av-mascot-stage">${portrait(mood)}${mode !== 'relax' && session.waiting && !reflection ? sparks(3 + 2 * (comboTier(session.combo)?.[2] || 0)) : ''}</div><div><p class="av-kicker">${round.representation || (level.arcade ? `Varco ${session.index + 1}` : level.boss ? 'Prova del guardiano' : 'La tua mossa')}${round.tier ? ` · ${difficultyName(round.tier)}` : ''}</p>
      <p id="av-story-goal" class="av-story-goal">${esc(context.goal)}</p>
      <h1 tabindex="-1" aria-describedby="av-story-goal">${esc(round.prompt)}</h1>${round.sub ? `<p class="av-model-caption">Trova: ${esc(round.sub)}</p>` : ''}</div></div>
    <div class="av-round-body">${renderRound(round, session.input, session.waiting, session.toolOutput)}</div>
    <div class="av-round-bottom">
      <p class="av-response">${esc(session.feedback || (support ? round.hint : ''))}</p>
      <div class="av-support">${session.waiting ? button(session.last ? 'Risultati' : level.arcade ? 'Prossimo varco' : 'Prossima prova', 'next', 'arrow', true) :
        `${button('Aiuto', 'hint', 'spark')}${session.itemHints > 1 && round.guide ? button('Esempio', 'example', 'grid') : ''}${button('Ascolta', 'read', 'sound')}`}</div>
    </div>
    <dialog class="av-pause"><h2>Pausa</h2><p>La missione riprenderà da qui.</p><div class="av-actions">
      ${button('Continua', 'resume', 'play', true)} ${link(mode ? 'Esci dalla prova' : 'Torna alla mappa', backFrom(world, mode), 'map')}</div></dialog>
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
      if (!audio.speak([context.goal, round.prompt, round.sub].filter(Boolean).join(' '))) {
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
        run.storyPending = !level.arcade && !level.strategy && player.settings.story;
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
      if (result.twoWays) {
        run.feedback = 'Hai trovato due vie valide!';
        events.push(...unlockStrategyItem(player, 'strategia-due-vie'));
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
  const remaining = world.levels.filter(item => !item.side);
  const next = remaining[remaining.indexOf(level) + 1];
  const target = level.boss ? WORLDS[WORLDS.indexOf(world) + 1] : world;
  const nextTrack = level.arcade && ARCADE[ARCADE.indexOf(level.arcade) + 1];
  const onward = nextTrack ? link(`Prossima pista: ${nextTrack.title}`, href('arcade', nextTrack.id), 'arrow', true)
    : level.arcade ? link('Tutte le piste', href('arcade'), 'flag', true)
      : !mode && !level.side && next ? link('Prosegui', href('missione', world.id, next.id), 'arrow', true)
        : link(mode === 'allenamento' ? 'Scegli un’altra prova' : 'Prosegui', mode ? backFrom(world, mode) : href('mappa', target?.id || world.id), 'arrow', true);
  layout(`${header(level.arcade ? 'Pista completata' : level.boss ? 'Guardiano aiutato' : 'Missione compiuta', level.title,
    backFrom(world, mode), level.arcade ? 'Piste Arcade' : mode === 'serie' ? 'Tutte le serie' : undefined)}
    <section class="av-celebrate"><div class="av-mascot-stage">${portrait(mode === 'relax' ? 'idle' : 'celebrate')}${mode !== 'relax' ? sparks(10) : ''}</div>${stars(run.stars)}
      <h2>${esc(level.arcade ? 'Hai aperto tutti i varchi!' : level.boss ? world.guardian : 'Hai completato la missione')}</h2>
      <div class="av-result-coins"><span>${icon('spark')} +${run.xp} XP</span><span>${icon('coin')} +${run.coins} monete</span>
        ${run.best > 1 ? `<span>${icon('star')} Serie migliore: ${run.best}${run.newRecord ? ' · Nuovo record' : ''}</span>` : ''}</div>
      <div class="av-actions">${onward}
        ${button('Riprova', 'retry', 'play')}${link('Ricompense', href('stanza'), 'chest')}${link('Torna alla mappa', href('mappa', world.id === 'libero' ? current().currentWorld : world.id), 'map')}
      </div>${mode === 'serie' || level.arcade || !mode ? difficultySelect(run.difficulty || 'auto', 'retry-difficulty', 'Difficoltà per riprovare') : ''}</section>
    ${practiceSuggestion(level, run, world)}`);
  host.querySelector('[data-cmd="retry"]').onclick = () => {
    const difficulty = host.querySelector('[name="retry-difficulty"]')?.value || run.difficulty || 'auto';
    adventureStore.update(profile => {
      profile.sessions[key] = { ...blankRun(), started: true, rounds: profile.sessions[key].rounds, difficulty,
        labVersion: LAB_VERSION, labTier: run.labTier || 'base', labTiers: run.labTiers,
        storyPending: !level.arcade && !level.strategy && profile.settings.story };
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
}

function modes() {
  layout(`${header('Scegli come giocare', 'Missioni extra')}<div class="av-actions">${link('Serie per tipologia', href('serie'), 'target', true)}
    ${link('Mappa delle strategie', href('strategie'), 'grid', true)}</div>
    <div class="av-card-grid">${MODES.map(([, title, description, url, symbol]) =>
    `<article>${icon(symbol)}<h2>${esc(title)}</h2><p>${esc(description)}</p>${link(`Apri ${title}`, url, 'arrow')}</article>`).join('')}</div>
    <h2>Piccoli traguardi facoltativi</h2>${rotations()}`);
}

function rotations() {
  const dates = current().progress.dates;
  const now = new Date();
  const today = dates[dateKey(now)] || {};
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    return dates[dateKey(date)]?.stars || 0;
  }).reduce((a, b) => a + b, 0);
  return `<div class="av-card-grid av-compact">
    <article>${icon('flag')}<h3>Oggi: completa una missione</h3><p>${Math.min(1, today.missions || 0)}/1. Puoi farla quando vuoi.</p></article>
    <article>${icon('star')}<h3>Questa settimana: trova tre stelle</h3><p>${Math.min(week, 3)}/3 negli ultimi sette giorni. Le stelle ottenute restano tue.</p></article>
  </div>`;
}

function freeMode(mode) {
  if (!['arcade', 'ripasso', 'record', 'maratona', 'relax'].includes(mode)) return modes();
  const profile = current();
  const basic = WORLDS.filter(world => worldOpen(profile, world));
  let rounds = basic.flatMap(world => world.levels.filter(level => levelOpen(profile, world, level))
    .flatMap(level => level.rounds.map(round => ({ world: world.id, round }))));
  if (mode === 'ripasso') {
    const score = item => {
      const skill = profile.skills[`${item.world}/lab`];
      const examples = profile.labMastery?.[LAB_SKILLS[item.world][0]]?.examples || {};
      const independent = Object.values(examples).filter(value => value === 'independent').length;
      return (skill ? skill.errors + skill.support : 0) + Math.max(0, 6 - independent);
    };
    rounds.sort((a, b) => score(b) - score(a));
  }
  const size = mode === 'record' ? 20 : mode === 'maratona' ? 12 : 4;
  const world = { ...getWorld(profile.currentWorld), id: 'libero' };
  const definition = MODES.find(([id]) => id === mode);
  const key = `libero/${mode}`;
  if (!profile.sessions[key]?.rounds) {
    const selected = Array.from({ length: size }, (_, i) => {
      const { world: skillWorld, round } = rounds[i % rounds.length];
      return { ...round, skillWorld };
    });
    adventureStore.update(player => { startRun(player, key).rounds = selected; });
  }
  const level = { id: mode, title: definition[1], scene: definition[2], side: true, rounds: profile.sessions[key].rounds };
  audio.world(world, mode === 'relax');
  briefing(world, level, mode);
}

function room() {
  const profile = current();
  const cards = [...MASCOTS.map(item => ({ ...item, mascot: true })), ...ITEMS].map(item => {
    const owned = profile.inventory.includes(item.id);
    const active = item.mascot ? profile.mascot === item.id : profile.accessory === item.id || profile.decor.includes(item.id);
    return `<article>${item.mascot ? mascotArt(item.id) : icon(item.icon)}
      <h3>${esc(item.name)}</h3><p>${esc(item.kind)}${item.trait ? ` · ${esc(item.trait)}` : ''}</p>
      ${!owned && item.strategy ? '<p>Si ottiene giocando nelle Strategie.</p>' :
        button(active ? item.mascot ? 'Con te' : 'Togli' : owned ? 'Usa' : `Prendi · ${item.cost} monete`, 'item', '',
          false, `data-id="${item.id}" ${(active && item.mascot) || (!owned && profile.coins < item.cost) ? 'disabled' : ''}`)}</article>`;
  }).join('');
  const goals = ACHIEVEMENTS.map(goal => `<li class="${profile.achievements[goal.id] ? 'won' : ''}">${badgeArt(goal)} <span>${esc(goal.label)} · ${goal.value}</span>
    <small>${profile.achievements[goal.id] ? 'Ottenuto' : 'Da ottenere'}</small></li>`).join('');
  layout(`${header('Collezione e personalizzazione', 'La tua stanza')}<div class="av-room-scene">${portrait('greet')}
    <div><h2>${esc(profile.name)}</h2><p>${icon('coin')} ${profile.coins} monete</p>
    <div class="av-trophies">${WORLDS.filter(world => profile.chests[world.id]).map(world => `<span title="${esc(world.name)}">${icon(world.symbol)}<span class="sr-only">${esc(world.name)}</span></span>`).join('')}
    ${profile.decor.map(id => icon(ITEMS.find(item => item.id === id)?.icon)).join('')}</div></div></div>
    <h2>Mascotte e accessori</h2><div class="av-card-grid">${cards}</div><h2>Traguardi</h2><ul class="av-achievements">${goals}</ul>`);
  host.querySelectorAll('[data-id]').forEach(control => { control.onclick = () => {
    audio.unlock();
    adventureStore.update(player => buyOrEquip(player, control.dataset.id));
    room();
    host.querySelector(`[data-id="${control.dataset.id}"]:not(:disabled)`)?.focus();
  }; });
}

const toggles = [
  ['calm', 'Bassa stimolazione'], ['combo', 'Serie e combo'], ['contrast', 'Contrasto elevato'], ['large', 'Testo più grande'],
  ['mute', 'Silenzioso'], ['soundtrack', 'Musica dei mondi'], ['haptics', 'Vibrazione discreta'], ['lim', 'Comandi per LIM'],
];
const sliders = [['master', 'Volume generale'], ['music', 'Musica'], ['effects', 'Effetti'], ['voice', 'Voce e video']];
function options() {
  const prefs = current().settings;
  const choice = (key, label, values) => `<label>${label}<select name="${key}">${values.map(([id, value]) =>
    `<option value="${id}" ${id === prefs[key] ? 'selected' : ''}>${value}</option>`).join('')}</select></label>`;
  layout(`${header('Come vuoi giocare?', 'Impostazioni')}<form class="av-settings">
    <fieldset><legend>Vista e comandi</legend>${toggles.slice(0, 4).map(([id, label]) => toggle(id, label, prefs)).join('')}
      ${difficultySelect(prefs.difficulty, 'difficulty', 'Difficoltà predefinita')}
      ${toggle('story', 'Filmati della storia', prefs)}
      ${toggle('lim', 'Comandi per LIM', prefs)}${toggle('particles', 'Scintille e particelle', prefs)}
      ${choice('motion', 'Animazioni', [['auto', 'Come il dispositivo'], ['off', 'Ridotte']])}
      ${choice('quality', 'Grafica', [['auto', 'Automatica'], ['low', 'Bassa'], ['medium', 'Media'], ['high', 'Alta']])}
      ${choice('font', 'Carattere', [['rounded', 'Arrotondato'], ['system', 'Lineare']])}
    </fieldset><fieldset><legend>Suoni e vibrazione</legend>
    ${toggles.slice(4, 7).map(([id, label]) => toggle(id, label, prefs)).join('')}
    ${sliders.map(([id, title]) => `<label>${title}<input type="range" min="0" max="100" name="${id}" value="${prefs[id]}"></label>`).join('')}
    <p>La musica parte solo se la attivi. Video e lettura delle consegne abbassano gli effetti.</p>
    ${choice('musicTrack', 'Colonna sonora allegra', [['world', 'Cambia con il mondo'], ['carefree', 'Carefree · ukulele'], ['life-of-riley', 'Life of Riley · allegra'], ['monkeys', 'Monkeys Spinning Monkeys · vivace']])}
    <p>Musiche di Kevin MacLeod (incompetech.com), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Normalizzazione audio e ripetizione per il gioco.</p>
    </fieldset></form>
    <section class="av-panel-box"><h2>Voci e musica senza rete</h2><p>Le registrazioni ascoltate vengono conservate dal browser. Per avere tutte le voci VoiceStudio anche al primo ingresso in un capitolo, scarica il pacchetto completo.</p>
      ${button('Scarica voci e musica per offline', 'voice-download', 'sound')}
      <p class="av-voice-status" role="status"></p></section>
    ${document.fullscreenEnabled ? `<div class="av-actions">${button(document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero', 'fullscreen', 'map')}</div>` : ''}`);
  host.querySelector('form').onchange = event => {
    const control = event.target;
    adventureStore.update(profile => { profile.settings[control.name] = control.type === 'checkbox' ? control.checked :
      control.type === 'range' ? Number(control.value) : control.value; });
    refreshPrefs();
    audio.world(getWorld(current().currentWorld)); audio.unlock();
    tell('Preferenza salvata.');
  };
  host.querySelector('[data-cmd=voice-download]').onclick = async event => {
    const control = event.currentTarget, status = host.querySelector('.av-voice-status');
    control.disabled = true;
    const controller = new AbortController();
    const cancelDownload = () => controller.abort();
    dispose = cancelDownload;
    try {
      const response = await fetch('data/avventura-voci.json', { signal: controller.signal });
      if (!response.ok) throw new Error('Manifest vocale non disponibile');
      const manifest = await response.json();
      const files = ['data/avventura-voci.json', ...Object.values(manifest.lines).map(line => line.file),
        'assets/musica/carefree.mp3', 'assets/musica/life-of-riley.mp3', 'assets/musica/monkeys.mp3'];
      const cache = await caches.open('colpo-occhio-v32');
      let done = 0;
      for (const file of files) {
        const url = new URL(file, location.href);
        if (url.origin !== location.origin) throw new Error('Origine non ammessa');
        const resource = await fetch(url, { signal: controller.signal });
        if (!resource.ok) throw new Error(`File non disponibile: ${file}`);
        await cache.put(url, resource);
        status.textContent = `${++done}/${files.length} file salvati`;
      }
      status.textContent = 'Voci e musica disponibili offline su questo browser. I progressi restano separati dai media.';
    } catch (error) { if (status.isConnected) status.textContent = error.name === 'AbortError' ? 'Download interrotto.' : `Download incompleto: ${error.message}`; }
    finally { if (control.isConnected) control.disabled = false; if (dispose === cancelDownload) dispose = null; }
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

function adults(lim = false) {
  const profile = current();
  const stats = metrics(profile);
  const skills = Object.entries(profile.skills);
  const skillName = { choice: 'Scelta ragionata', build: 'Composizione', jump: 'Salti', order: 'Ordine', match: 'Abbinamento', grid: 'Raggruppamento', balance: 'Bilancia', code: 'Codice numerico',
    sort: 'Classificazione', circuit: 'Sequenze e regolarità', maze: 'Scelta dei passaggi', entry: 'Comprensione numerica', lab: 'Laboratorio ed equazione' };
  layout(`${header(lim ? 'Gioca insieme' : 'Progressi su questo dispositivo', lim ? 'Modalità LIM' : 'Area adulti')}
    <section class="av-panel-box"><h2>Profili locali</h2><label>Giocatore attivo
      <select id="av-profile">${adventureStore.profiles().map(item => `<option value="${item.id}" ${item.id === profile.id ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}</select></label>
      <form class="av-profile-form"><label>Nuovo soprannome <input name="name" maxlength="24" required autocomplete="off"></label>
      <button class="av-button av-main">Crea profilo</button></form>
      <p>Usa un soprannome. I dati restano su questo dispositivo.</p></section>
    ${lim ? `<section class="av-panel-box"><h2>Due squadre, una strategia</h2><p>Una squadra sceglie la mossa. L’altra spiega perché funziona, anche a voce. Poi si scambiano i ruoli.</p>
        ${link('Avvia i turni di squadra', href('lim', 'squadre'), 'play', true)}</section>
      <section class="av-panel-box"><h2>Avvia la mappa con comandi grandi</h2><p>Cambia profilo fra un turno e l’altro.</p>${button('Avvia LIM', 'lim', 'map', true)}</section>` :
      `<section class="av-panel-box"><h2>Assegna un mondo</h2>
        <label>Mondo assegnato <select id="av-assign"><option value="">Segui la progressione</option>
        ${WORLDS.map(world => `<option value="${world.id}" ${world.id === profile.assignment ? 'selected' : ''}>${esc(world.name)}</option>`).join('')}</select></label>
        <label>Aiuti durante le missioni <select id="av-support">
          <option value="auto" ${profile.settings.support === 'auto' ? 'selected' : ''}>Su richiesta</option>
          <option value="guided" ${profile.settings.support === 'guided' ? 'selected' : ''}>Primo indizio subito visibile</option></select></label>
        <p>L’assegnazione rende disponibile il primo livello di quel mondo.</p>${link('Accessibilità e livelli di stimolo', href('opzioni'), 'sliders')}</section>
      <section class="av-panel-box"><h2>Padronanza e fluidità</h2><p>La fluidità non è una gara di velocità. Si osservano problemi diversi risolti con artefatti ed equazione, senza penalizzare le revisioni durante il lavoro.</p>
        ${Object.entries(profile.labMastery || {}).map(([skill, evidence]) => `<p><b>${esc(skill)}</b>: ${esc(evidence.stage)} · ${Object.values(evidence.examples).filter(value => value === 'independent').length} situazioni autonome differenti</p>`).join('') || '<p>Le evidenze compariranno dopo i primi laboratori.</p>'}
      </section>
      <section class="av-panel-box"><h2>Competenze osservate</h2><p>${stats.steps} missioni · ${stats.stars} stelle. Il livello del personaggio è separato dagli apprendimenti.</p>
        ${skills.length ? `<div class="av-skill-list">${skills.map(([key, data]) => {
          const [world, kind] = key.split('/');
          return `<article><h3>${esc(getWorld(world)?.name || 'Modi di gioco')} · ${esc(skillName[kind] || kind)}</h3>
            <p>${data.first}/${data.solved} senza aiuto · ${data.errors} tentativi da rivedere · ${data.support} aiuti</p>
            ${Object.entries(data.reasons || {}).map(([reason, count]) => `<p>${count} · ${esc(ERROR_HINTS[reason])}</p>`).join('')}</article>`;
        }).join('')}</div>` : '<p>La mappa mostrerà i progressi dopo le prime prove.</p>'}
        ${link('Proponi un ripasso', href('sfida', 'ripasso'), 'grid')}</section>`}`);
  host.querySelector('#av-profile').onchange = event => {
    adventureStore.switchTo(event.target.value);
    adults(lim);
    host.querySelector('#av-profile').focus();
  };
  host.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (!adventureStore.create(new FormData(event.currentTarget).get('name'))) { tell('Scegli un soprannome o usa un profilo esistente.'); return; }
    adults(lim);
    host.querySelector('#av-profile').focus();
  };
  host.querySelector('#av-assign')?.addEventListener('change', event => {
    adventureStore.update(player => { player.assignment = event.target.value; });
    tell('Assegnazione salvata.');
  });
  host.querySelector('#av-support')?.addEventListener('change', event => {
    adventureStore.update(player => { player.settings.support = event.target.value; });
    tell('Preferenza salvata.');
  });
  host.querySelector('[data-cmd="lim"]')?.addEventListener('click', () => {
    adventureStore.update(player => { player.settings.lim = true; });
    location.hash = href('mappa');
  });
}

function teamLIM(id, scene) {
  const strategy = STRATEGIES.find(item => item.id === id);
  if (!strategy) {
    layout(`${header('Modalità LIM', 'Turni di squadra', href('lim'), 'Modalità LIM')}
      <p>Scegli una strategia. La prima squadra propone una mossa, la seconda spiega a voce; poi i ruoli si invertono.</p>
      <div class="av-card-grid">${STRATEGIES.map(item => `<article><h2>${esc(item.title)}</h2>
        <div class="av-actions">${STRATEGY_SCENES.map((title, i) => link(title, href('lim', item.id, i + 1), 'play')).join('')}</div></article>`).join('')}</div>`);
    host.classList.add('av-lim');
    return;
  }
  const world = getWorld(strategy.world);
  const variant = /^[1-3]$/.test(scene) ? Number(scene) - 1 : 0;
  const rounds = Array.from({ length: 3 }, (_, i) => labProblem(world.id, variant * 3 + i, 'auto', `lim-${strategy.id}`));
  let index = 0, input = {}, reasoning = false, feedback = '';
  function draw(focus) {
    dispose?.(); dispose = null;
    const round = rounds[index];
    const team = index % 2 ? ['B', 'A'] : ['A', 'B'];
    layout(`${header(`LIM · ${strategy.title}`, round ? `Turno ${index + 1} di ${rounds.length}` : 'Sfida condivisa completata',
      href('lim', 'squadre'), 'Turni di squadra')}
      ${round ? `<section class="av-panel-box av-team">
        <h2 tabindex="-1">${reasoning ? `Squadra ${team[1]}: spiegate la mossa` : `Squadra ${team[0]}: scegliete la mossa`}</h2>
        <p>${reasoning ? 'Raccontate a voce quali gruppi, salti o limiti vi hanno aiutato. Poi passate il turno.'
          : `La squadra ${team[1]} ascolta e si prepara a spiegare.`}</p>
        <h3>${esc(round.prompt)}</h3>${reasoning ? `<p class="lab-equation">${esc(labState(input).equation)}</p><p>Raccontate come avete preparato e trasformato i vostri gruppi.</p>` : renderLab(round, input)}
        <p class="av-response" role="status">${esc(feedback)}</p>
        <div class="av-actions">${reasoning ? button(index + 1 < rounds.length ? 'Scambia i ruoli' : 'Concludi insieme', 'team-next', 'arrow', true) :
          `${button('Indizio', 'team-hint', 'spark')}${button('Ascolta', 'team-read', 'sound')}`}</div></section>` :
        `<section class="av-panel-box"><h2>Tre progetti, tre spiegazioni</h2><p>Avete preparato gli oggetti e scritto le equazioni. Quale strategia vi ha aiutato di più?</p>
          ${link('Scegli un’altra sfida', href('lim', 'squadre'), 'play', true)}</section>`}`);
    host.classList.add('av-lim');
    if (!round) { focusTitle(); return; }
    const panel = host.querySelector('.av-team');
    if (!reasoning) dispose = bindLab(panel, commands => {
      let result = {};
      for (const [cmd, value] of commands) {
        if (cmd === 'listen-equation') { audio.speak(labState(input).equation || 'Cartellino vuoto'); return; }
        result = labMove(round, input, cmd, value);
      }
      reasoning = result.correct === true;
      feedback = result.message || '';
      draw({ cmd: 'team-read', value: '' });
      if (result.correct !== undefined) voice.play(result.correct ? 'success' : 'revision');
    });
    panel.onclick = event => {
      const control = event.target.closest('button[data-cmd]');
      if (!control) return;
      const { cmd, value } = control.dataset;
      if (cmd === 'team-read') { voice.play(`problem-${round.voiceKey}`).then(ok => { if (!ok) audio.speak(round.prompt); }); return; }
      if (cmd === 'team-next') { index++; reasoning = false; input = {}; feedback = ''; }
      else if (cmd === 'team-hint') feedback = round.hint;
      else {
        const result = move(round, input, cmd, ['symbol', 'value'].includes(cmd) ? value : Number(value));
        reasoning = result.correct === true;
        feedback = reasoning ? '' : result.message || (result.correct === false ? ERROR_HINTS[result.reason] || round.hint : '');
      }
      draw(reasoning || cmd === 'team-next' ? null : control.dataset);
      if (feedback) announce(feedback);
    };
    const selector = focus && `[data-cmd="${focus.cmd}"][data-value="${CSS.escape(focus.value || '')}"]`;
    (selector && panel.querySelector(selector) || panel.querySelector('h2')).focus({ preventScroll: true });
  }
  draw();
}

function creative() {
  let amount = 0, weight = 100, load = 100;
  layout(`${header('Senza obiettivi e senza timer', 'Laboratorio creativo')}
    <div class="av-card-grid"><article><h2>Costruisci con le decine</h2><div class="av-free-grid"></div>
      <div class="av-actions">${button('Togli una decina', 'less')}${button('Aggiungi una decina', 'more')}</div></article>
      <article><h2>Prova i due piatti</h2><div class="av-free-balance"></div>
      <label>Oggetto <input type="range" min="70" max="150" step="5" value="100" id="av-load"></label>
      <label>Pesetti <input type="range" min="70" max="150" step="5" value="100" id="av-weight"></label></article></div>`);
  function draw() {
    host.querySelector('.av-free-grid').innerHTML = groupsArt(amount, 100);
    host.querySelector('.av-free-balance').innerHTML = balanceArt(`${load} g`, weight < load ? 'low' : weight > load ? 'high' : 'equal', weight, esc);
  }
  host.querySelector('[data-cmd="less"]').onclick = () => { amount = Math.max(0, amount - 10); draw(); };
  host.querySelector('[data-cmd="more"]').onclick = () => { amount = Math.min(100, amount + 10); draw(); };
  host.querySelector('#av-load').oninput = event => { load = Number(event.target.value); draw(); };
  host.querySelector('#av-weight').oninput = event => { weight = Number(event.target.value); draw(); };
  draw();
}

function journal(id) {
  const world = getWorld(id || current().currentWorld) || WORLDS[0];
  const links = [
    ...(world.path ? [['Percorso guidato', `#/percorso/${world.path}`]] : []),
    ...(world.course ? [['Video e capitoli', `#/${world.course.startsWith('x') ? 'eserciziario' : 'corso'}/${world.course}`]] : []),
    ...(world.material ? [['Approfondimento', `#/materiali/video/${world.material}`], ['Esercizi del mondo', `#/materiali/esercizi/${world.material}`]] : []),
    ['Biblioteca completa', '#/biblioteca'], ['Materiali ed esercizi', '#/materiali'], ['Archivio delle clip', '#/clip'],
  ];
  layout(`${header(world.name, 'Diario di viaggio', href('mappa', world.id))}
    <p>Rivedi una scoperta o fai pratica. Puoi usare la biblioteca anche senza sbloccare i mondi.</p>
    <div class="av-actions">${links.map(([label, url]) => link(label, url, 'video')).join('')}</div>
    <section class="av-panel-box"><h2>I tuoi progetti</h2>${Object.values(current().labJournal || {}).filter(item => item.skill === LAB_SKILLS[world.id]?.[0]).map(item =>
      `<article><h3>${esc(item.title)}</h3><p>${esc(item.prompt)}</p><p class="lab-equation">${esc(item.equation)}</p></article>`).join('') || '<p>Ogni conto consegnato resterà qui.</p>'}</section>`);
}

export function leaveAdventure() {
  if (!host) return;
  dispose?.();
  dispose = null;
  clearTimeout(toastTimer);
  toastText = '';
  audio.leave();
  voice.stop();
  host.className = '';
  document.body.classList.remove('av-active', 'av-contrast', 'av-large', 'av-lim', 'av-simple-font');
  delete document.body.dataset.avMotion;
  delete document.body.dataset.avQuality;
  host = null;
}

export function renderAdventure(main, db, route = 'mappa', id, levelId) {
  host = main;
  catalog = db;
  document.body.classList.add('av-active');
  if (route === 'missione') {
    const world = getWorld(id);
    const level = world?.levels.find(item => item.id === levelId);
    if (!level || !levelOpen(current(), world, level)) return map(id);
    audio.world(world);
    briefing(world, level);
  } else if (route === 'modalita') modes();
  else if (route === 'stanza') room();
  else if (route === 'opzioni') options();
  else if (route === 'lim' && id) teamLIM(id, levelId);
  else if (route === 'adulti' || route === 'lim') adults(route === 'lim');
  else if (route === 'crea') creative();
  else if (route === 'diario') journal(id);
  else if (route === 'allenamento') practiceArchive(id);
  else if (route === 'serie') series(id);
  else if (route === 'strategie') strategies(id, levelId);
  else if (route === 'arcade' || (route === 'sfida' && id === 'arcade')) arcade(route === 'arcade' ? id : undefined);
  else if (route === 'sfida') freeMode(id === 'arcade-classico' ? 'arcade' : id);
  else map(id);
  sceneEntrance();
}
