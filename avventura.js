import { ACHIEVEMENTS, ERROR_HINTS, ITEMS, MASCOTS, MODES, REWARDS, SCAFFOLDS, WORLDS, getWorld } from './avventura-dati.js';
import { advanceRun, blankRun, buyOrEquip, comboTier, createGameStore, dateKey, gameEvents, levelOpen,
  metrics, openChest, rankFor, sessionKey, startRun, submitAnswer, unlockStrategyItem, worldOpen, tapOpen, markTapLesson, tapLesson } from './avventura-stato.js';
import { badgeArt, balanceArt, fiabaArt, groupsArt, guardianArt, icon, landscape, luceArt, mascotArt, storyProp } from './avventura-arte.js';
import { move, paintStimulus, renderRound, roundRecap } from './avventura-prove.js';
import { gameAudio } from './avventura-audio.js';
import { goo, bindPress } from './avventura-gesti.js';
import { trainingRounds } from './avventura-allenamento.js';
import { DIFFICULTIES, EXERCISE_TYPES, VARIANTS, exerciseSeries, missionRounds } from './avventura-difficolta.js';
import { storyContext, storyShots, themedRound } from './avventura-storia.js';
import { ARCADE, arcadeRounds } from './avventura-arcade.js';
import { STRATEGIES, STRATEGY_SCENES, nextStrategyVariant, strategyFor, strategyRounds } from './avventura-strategie.js';
import { labMissionRounds, labProblem, LAB_VERSION, recordLabEvidence, LAB_SKILLS } from './avventura-curricolo.js';
import { LAB_LESSONS, lessonExample, lessonFor } from './avventura-lezioni.js';
import { tapRounds } from './avventura-tappe.js';
import { labState, labMove, renderLab, bindLab, pieceArt, answerHint } from './avventura-laboratorio.js';
import { bindLavagna, renderLavagna } from './avventura-lavagna.js';
import { soffioArt } from './avventura-racconto.js';
import { convertCard, catalogGroup, catalogPool, shuffledCards, renderCard, cardMove } from './avventura-schede.js';
import { dialogueScene, selectStoryBranch, STORY_BRANCHES } from './avventura-dialoghi.js';
import { FIABA, FIABA_CAST, ensureFiaba, fiabaChapter, fiabaChoose, fiabaForWorld, fiabaIndexOf, fiabaMeet, fiabaMet,
  fiabaNextChapter, fiabaPrompt, fiabaUnlocked, firstFiabaChapter, markFiabaSeen } from './avventura-fiaba.js';
import { recordedVoice, voiceCoverage } from './avventura-voci.js';
import { esc } from './path-play.js';

let storage;
try { storage = globalThis.localStorage; } catch {}
export const adventureStore = createGameStore(storage);
const audio = gameAudio(() => adventureStore.profile().settings);
const voice = recordedVoice(() => adventureStore.profile().settings, enabled => audio.video(enabled));
let shownCoins = null;

// Il contatore delle monete sale invece di cambiare di scatto: è l'unico
// numero dell'interfaccia che si anima, e solo quando il saldo cambia.
function animateCoins() {
  const element = host.querySelector('[data-coins]');
  if (!element) return;
  const target = Number(element.dataset.coins) || 0;
  if (shownCoins != null && shownCoins !== target) {
    goo.countTo(element, shownCoins, target, { duration: 420 });
    goo.pop(element.closest('.av-hud-value') || element, { from: .9, peak: 1.05, duration: 260 });
  }
  shownCoins = target;
}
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
  host.innerHTML = `<nav class="av-map-return" aria-label="Ritorno alla mappa">${link('Torna alla mappa', href('mappa'), 'map')}</nav>${body}<p class="av-notice" role="status" ${toastText ? '' : 'hidden'}>${esc(toastText)}</p>`;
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
gameEvents.addEventListener('ITEM_UNLOCKED', event => { if (event.detail.strategy) tell(`Decorazione ottenuta: ${event.detail.name}`); });

function header(kicker, title, back = href('mappa'), backLabel = 'Mappa') {
  return `<div class="av-heading"><div><p class="av-kicker">${esc(kicker)}</p><h1 tabindex="-1">${esc(title)}</h1></div>
    ${link(backLabel, back, 'map')}</div>`;
}

function progressHud(profile = current()) {
  const xp = profile.xp % REWARDS.rank;
  return `<div class="av-hud"><span class="av-hud-face">${portrait()}</span>
    <div class="av-rank"><strong>Livello ${rankFor(profile.xp)}</strong><progress value="${xp}" max="${REWARDS.rank}" aria-label="${xp} punti esperienza verso il prossimo livello"></progress></div>
    <span class="av-hud-value">${icon('coin')}<b data-coins="${profile.coins}">${profile.coins}</b><span class="sr-only"> monete</span></span></div>`;
}

function map(worldId, selected, previous) {
  const profile = current();
  const world = getWorld(worldId || profile.currentWorld) || WORLDS[0];
  if (world.id !== profile.currentWorld) adventureStore.update(player => { player.currentWorld = world.id; });
  const unlocked = worldOpen(profile, world);
  const taps = world.taps || [];
  const available = taps.filter(tap => tapOpen(profile, world.id, tap) && !profile.steps[sessionKey(world, tap)]);
  const branch = STORY_BRANCHES[world.id].find(item => item.id === profile.storyChoices?.[world.id]);
  const preferred = taps[branch?.preferred ?? 1];
  const active = selected || (available.includes(preferred) ? preferred : available[0]) || taps.find(tap => tap.kind === 'boss') || taps[0];
  const completed = taps.filter(tap => profile.steps[sessionKey(world, tap)]).length;
  const pct = taps.length ? Math.round(completed / taps.length * 100) : 0;
  const accessible = active ? tapOpen(profile, world.id, active) : false;
  const lesson = active ? (active.kind === 'active' || active.kind === 'story' ? { title: lessonFor(active, world.id).title } : LAB_LESSONS[active.lesson] || { title: lessonFor(active, world.id).title }) : { title: '' };
  const kindName = tap => tap.kind === 'boss' ? 'Sfida del guardiano' : tap.kind === 'story' ? 'La storia' : tap.kind === 'active' ? 'Strumento' : 'Missione';
  const stage = taps.map((tap, i) => {
    const complete = profile.steps[sessionKey(world, tap)];
    const open = tapOpen(profile, world.id, tap);
    const status = complete ? `${complete.stars} stelle` : open ? 'disponibile' : 'da sbloccare';
    const mark = complete ? 'check' : !open ? 'lock' : tap.kind === 'boss' ? 'spark' : tap.kind === 'active' ? 'grid' : tap.kind === 'story' ? 'leaf' : 'flag';
    return `<button type="button" class="av-map-pin ${active?.id === tap.id ? 'current' : ''} ${tap.kind === 'boss' ? 'guardian' : ''}"
      style="--x:${tap.x}%;--y:${tap.y}%;--i:${i}" data-tap="${tap.id}" data-kind="${tap.kind}" data-activity="${esc(tap.activity || '')}" aria-pressed="${active?.id === tap.id}"
      aria-label="Tappa ${i + 1}: ${esc(tap.title)}, ${status}">${icon(mark)}<span>${i + 1}</span></button>`;
  }).join('');
  const boss = taps.find(tap => tap.kind === 'boss');
  const position = active;
  const storyChapter = firstFiabaChapter(profile);
  const fiaba = ensureFiaba(profile);
  const storyPrompt = Boolean(fiabaPrompt(profile));
  // Avvio automatico, una volta sola per capitolo: se la storia è attiva e il
  // capitolo è nuovo (prologo all'apertura, capitolo successivo dopo il boss).
  if (storyPrompt && profile.settings.story && !fiaba.autoStarted[storyChapter.id]) {
    adventureStore.update(player => { ensureFiaba(player).autoStarted[storyChapter.id] = true; });
    location.hash = href('storia', storyChapter.id);
    return;
  }
  layout(`<div class="av-map-head">${progressHud()}<div class="av-map-links">${button('Ascolta Milo', 'map-voice', 'sound')}${link('Il mio spazio', href('spazio', 'profili'), 'room')}</div></div>
    ${storyPrompt ? `<section class="av-fiaba-invite"><div class="av-fiaba-invite-art" aria-hidden="true">${fiabaArt(storyChapter.art)}</div>
      <div><p class="av-kicker">${storyChapter.id === 'prologo' ? 'La storia comincia qui' : 'La storia continua'}</p>
      <h2>${esc(storyChapter.title)}</h2><p>${esc(storyChapter.summary)}</p></div>
      ${link(storyChapter.id === 'prologo' ? 'Leggi il prologo' : 'Riprendi la storia', href('storia', storyChapter.id), 'spark', true)}</section>` : ''}
    <div class="av-map-title"><div><p class="av-kicker">Atlante delle Lucciole</p><h1 tabindex="-1">${esc(world.name)}</h1></div>
      <label class="av-world-picker"><span>Mondo</span><select id="av-world">${WORLDS.map(item => `<option value="${item.id}" ${item.id === world.id ? 'selected' : ''}>${esc(item.name)}${worldOpen(profile, item) ? '' : ' · da scoprire'}</option>`).join('')}</select></label></div>
    <div class="av-map-viewport" aria-label="Mappa di ${esc(world.name)}">
      <div class="av-map-stage">${landscape(world, taps)}${stage}
        <div class="av-map-character" style="--x:${position.x}%;--y:${position.y}%;--from-x:${previous?.x ?? position.x}%;--from-y:${previous?.y ?? position.y}%">${portrait(previous ? 'walk' : 'idle')}</div>
        <span class="av-map-banner">${icon(world.symbol)} ${esc(world.area)} · <b>${pct}%</b></span>
      </div>
      <div class="av-pan">${button('−', 'zoom-out', '', false, 'aria-label="Riduci mappa"')}${button('+', 'zoom-in', '', false, 'aria-label="Ingrandisci mappa"')}${button('Centra', 'center', 'target')}</div>
    </div>
    <div class="av-map-caption"><div><p class="av-kicker">${active ? kindName(active) : 'Mappa'}</p><h2>${esc(active?.title || world.name)}</h2>
      <p>${esc(accessible ? (active?.ask || lesson.title) : unlocked ? 'Tocca una tappa aperta: ogni tappa ha il suo tutorial e la sua prova.' : 'Completa la sfida finale del mondo precedente.')}</p></div>
      ${active && accessible ? link(profile.sessions[sessionKey(world, active)] && !profile.sessions[sessionKey(world, active)].finished ? 'Riprendi' : 'Entra', href('missione', world.id, active.id), 'arrow', true) : `<span class="av-locked">${icon('lock')} Da scoprire</span>`}</div>
    <div class="av-map-footer">
      ${boss && profile.steps[sessionKey(world, boss)] && !profile.chests[world.id] ? button(`Forziere: ${REWARDS.chest} monete`, 'chest', 'chest', true) : ''}
      ${link('Diario', href('diario', world.id), 'book')}${link('La storia', href('storia'), 'spark')}${link('Il mio spazio', href('spazio'), 'room')}
    </div>`, 'map');
  host.querySelector('#av-world').onchange = event => { location.hash = href('mappa', event.target.value); };
  host.querySelectorAll('[data-tap]').forEach(control => {
    control.onclick = () => {
      if (suppressClick) return;
      audio.unlock();
      audio.cue('select');
      map(world.id, taps.find(tap => tap.id === control.dataset.tap), active);
      host.querySelector('.av-map-caption').classList.add('av-slide');
      host.querySelector(`[data-tap="${control.dataset.tap}"]`).focus({ preventScroll: true });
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
      if (!ok && control.isConnected) tell('Il pacchetto vocale di Milo non è ancora disponibile.');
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
      ${link('Vai alla stanza', href('spazio', 'collezione'), 'room', true)} ${link('Continua', href('mappa', world.id), 'map')}</div>`);
  goo.burstAt(host.querySelector('.av-chest .av-icon'), { count: 14, seed: `chest-${world.id}`, glyph: '●', color: '#ffcd73' });
  audio.gesture('coin');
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
      <div class="av-actions">${link('Serie della campagna',href('serie'),'target')}${link('I miei progetti',href('allenamento','progetti'),'grid')}${link('Biblioteca originale','#/materiali','video')}</div>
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
      <p class="av-kicker">${esc(item.id)} · ${esc(item.type)} · ${esc(item.level)} · ${run.index+1}/${run.ids.length}</p>
      <h1 tabindex="-1">${esc(round.prompt)}</h1></header>
    ${run.waiting?`<section class="lab-completed"><h2>Progetto registrato</h2><p class="lab-equation">${esc(state.equation)}</p>
      <p>Confronta anche la spiegazione, senza un voto automatico.</p>${button('Prossima scheda','catalog-next','arrow',true)}</section>`:renderCard(round,run.input)}
    <p class="lab-feedback" id="answer-feedback" role="status">${esc(run.feedback||'')}</p></section>`,'laboratory');
  const root=host.querySelector('.catalog-arena');
  markAnswerError(root, run);
  const saveField=(cmd,value)=>adventureStore.update(profile=>{cardMove(round,profile.catalogSessions[key].input,cmd,value);});
  let clear=()=>{};
  const dispatch=commands=>{
    if(commands.at(-1)[0]==='listen-equation')return voice.equation(state.equation).then(ok=>{if(!ok)tell('Il conto contiene simboli non ancora presenti nel pacchetto vocale.');});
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
  root.querySelector('[data-cmd=catalog-read]').onclick=()=>voice.equation(state.equation).then(ok=>{if(!ok)tell('Alcuni simboli del conto non hanno ancora una registrazione.');});
  root.querySelector('[data-cmd=catalog-next]')?.addEventListener('click',()=>{
    adventureStore.update(profile=>{const s=profile.catalogSessions[key];s.index++;s.input={};s.waiting=false;s.feedback='';s.attempts=0;s.answerError=false;s.errorField=null;s.errorReason=null;});
    catalogPlay(items,id);
  });
  dispose=()=>{clear();voice.stop();};
  if(action&&['key','erase','keyboard'].includes(action[0])){
    const field=root.querySelector('#lab-equation');root.classList.add('lab-editing');field?.focus({preventScroll:true});
    field?.setSelectionRange(state.caret??state.equation.length,state.selectionEnd??state.equation.length);
  }else if(action&&action[0]!=='submit'){
    const control=[...root.querySelectorAll('[data-lab]')].find(x=>x.dataset.lab===action[0]&&String(x.dataset.value)===String(action[1]));
    (control||root.querySelector('h1'))?.focus({preventScroll:true});
  }else focusTitle();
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
  layout(`${header('Piste Arcade', 'Arcade delle Lucciole', href('mappa'), 'Mappa')}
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
  const scene = dialogueScene(world, level, run.finished, current().storyChoices);
  const between = run.index > 0 && !run.finished;
  const next = !run.finished && roundsFor(world,level,run.difficulty)[run.index];
  const turns = between ? [
    {id:'together',speaker:'Milo',text:'Vuoi provare un’altra strada? Io posso ascoltare il tuo ragionamento.'},
    {id:next.setupKey,speaker:world.guide,text:next.setup},
  ] : scene.turns;
  const choices = between ? [] : scene.choices;
  const dialogueKey=between?`${scene.id}-round-${run.index}`:scene.id;
  let cursor = Math.min(turns.length-1, run.dialogueCursor?.[dialogueKey] || 0);
  layout(`${header('Le sei lanterne · Il vento senza casa', run.finished ? 'Il mondo è cambiato' : 'Il viaggio continua', backFrom(world, mode))}
    <section class="av-story-theatre" style="--story-light:${world.theme?.[3] || '#ffcd73'}">
      <div class="av-story-land" aria-hidden="true">${landscape(world.id === 'libero' ? getWorld(level.strategy?.world || 'foresta') : world, [])}</div>
      <div class="av-story-actors" aria-hidden="true"></div>
      <button class="av-story-hotspot av-button" data-scene-action aria-label="Esplora questo luogo">${icon(scene.prop)}<span>Esplora</span></button>
      <div class="av-dialogue"><p class="av-kicker av-speaker"></p><h2 tabindex="-1"></h2>
        <div class="av-actions">${button('Riascolta', 'scene-read', 'sound')}${button('Altra battuta','scene-next','arrow')}${button('Ferma la voce', 'scene-stop', 'pause')}</div>
        <div class="av-dialogue-choices">${choices.map(branch=>button(branch.label,'story-choice',branch.icon,false,
          `data-branch="${branch.id}" aria-pressed="${scene.selected?.id===branch.id}"`)).join('')}</div>
        <p class="av-story-inventory" role="status">${esc(current().storyInventory?.[scene.place]||'')}</p>
        <div class="av-actions">${button(run.finished ? 'Apri il diario della missione' : 'Prepara il laboratorio', 'story-skip', 'arrow', true)}</div>
        <details><summary>Rileggi il dialogo</summary>${turns.map(turn=>`<p><b>${esc(turn.speaker)}:</b> ${esc(turn.text)}</p>`).join('')}</details>
      </div>
    </section>`);
  const sceneRoot = host.querySelector('.av-story-theatre');
  function show(turn) {
    if(!sceneRoot.isConnected)return;
    sceneRoot.querySelector('.av-speaker').textContent=turn.speaker;
    sceneRoot.querySelector('h2').textContent=turn.text;
    const other=turn.speaker==='Milo'?scene.guide:turn.speaker;
    const actor=MASCOTS.find(item=>item.name===other)?.id||'zefiro';
    sceneRoot.querySelector('.av-story-actors').innerHTML=`<span data-speaking="${turn.speaker==='Milo'}">${mascotArt('milo','greet')}</span><span data-speaking="${turn.speaker!=='Milo'}">${other==='Soffio'?soffioArt():mascotArt(actor,'think')}</span>`;
  }
  async function read(start=0) {
    show(turns[start]);
    const played=await voice.sequence(turns.slice(start).map(turn=>turn.id),i=>{
      cursor=start+i;show(turns[cursor]);
      adventureStore.update(profile=>{(profile.sessions[sessionKey(world,level)].dialogueCursor||={})[dialogueKey]=cursor;});
    });
    if(!played&&sceneRoot.isConnected)sceneRoot.querySelector('.av-story-inventory').textContent='Registrazione in preparazione: puoi leggere il dialogo o continuare.';
  }
  host.querySelector('[data-cmd=scene-read]').onclick = ()=>read(0);
  host.querySelector('[data-cmd=scene-next]').onclick=()=>{
    voice.stop();cursor=(cursor+1)%turns.length;show(turns[cursor]);
    adventureStore.update(profile=>{(profile.sessions[sessionKey(world,level)].dialogueCursor||={})[dialogueKey]=cursor;});
    voice.play(turns[cursor].id);
  };
  host.querySelector('[data-cmd=scene-stop]').onclick = () => { voice.stop(); globalThis.speechSynthesis?.cancel(); };
  host.querySelector('[data-scene-action]').onclick = event => {
    event.currentTarget.classList.toggle('av-prop-open');
    adventureStore.update(profile => { (profile.storyDiscoveries ||= {})[`${scene.id}-${run.finished ? 'end' : 'start'}`] = true; });
    read(turns.length-1);
  };
  host.querySelectorAll('[data-branch]').forEach(control=>{
    control.onfocus=()=>voice.play(`choice-${scene.place}-${control.dataset.branch}`);
    control.onclick=()=>{
      const branch=choices.find(item=>item.id===control.dataset.branch);
      adventureStore.update(profile=>{selectStoryBranch(profile,scene.place,branch.id);});
      sceneRoot.querySelectorAll('[data-branch]').forEach(item=>item.setAttribute('aria-pressed',String(item===control)));
      sceneRoot.querySelector('.av-story-inventory').textContent=branch.item;
      show({speaker:scene.guide,text:branch.reply});
      voice.sequence([`choice-${scene.place}-${branch.id}`,`reply-${scene.place}-${branch.id}`],i=>show({
        speaker:i?scene.guide:'Milo',text:i?branch.reply:branch.label,
      }));
    };
  });
  host.querySelector('[data-cmd=story-skip]').onclick = () => {
    voice.stop(); globalThis.speechSynthesis?.cancel(); dispose = null;
    adventureStore.update(profile => { profile.sessions[sessionKey(world, level)].storyPending = false; });
    if (run.finished) summary(world, level, mode); else play(world, level, mode);
    focusTitle();
  };
  read(cursor);
  dispose = () => { voice.stop(); globalThis.speechSynthesis?.cancel(); };
  focusTitle();
}

const fiabaPortrait = (name, mood = 'greet') => name === 'Luce' ? luceArt()
  : name === 'Soffio' ? soffioArt() : mascotArt(FIABA_CAST[name]?.id || 'milo', mood);

function fiabaNav(profile, active) {
  return `<nav class="av-fiaba-chapters" aria-label="Capitoli della storia">${FIABA.map((chapter, index) => {
    const unlocked = fiabaUnlocked(profile, chapter);
    const seen = ensureFiaba(profile).seen.includes(chapter.id);
    const mark = seen ? 'check' : unlocked ? 'spark' : 'lock';
    const label = `${chapter.kicker}: ${chapter.title}${seen ? ' · già letto' : unlocked ? '' : ' · da sbloccare'}`;
    return unlocked
      ? `<a href="${href('storia', chapter.id)}" class="${chapter.id === active.id ? 'current' : ''}" ${chapter.id === active.id ? 'aria-current="page"' : ''}>${icon(mark)}<span>${index + 1}</span><small>${esc(chapter.kicker)}</small></a>`
      : `<span class="locked" aria-label="${esc(label)}">${icon('lock')}<span>${index + 1}</span><small>${esc(chapter.kicker)}</small></span>`;
  }).join('')}</nav>`;
}

function fiabaScene(id) {
  dispose = () => voice.stop();
  const profile = current();
  const fiaba = ensureFiaba(profile);
  const chapter = id ? fiabaChapter(id) : firstFiabaChapter(profile);
  if (!fiabaUnlocked(profile, chapter)) {
    layout(`${header('La storia dell’Atlante', chapter.title, href('mappa'), 'Mappa')}
      ${fiabaNav(profile, chapter)}
      <section class="av-panel-box av-fiaba-locked"><h2>Questo capitolo non è ancora aperto</h2>
        <p>La storia cammina insieme alle missioni. Completa la sfida del mondo precedente per raggiungere ${esc(chapter.kicker)}.</p>
        ${link('Torna alla mappa', href('mappa'), 'map', true)}${link('Rileggi il prologo', href('storia', 'prologo'), 'spark')}</section>`);
    focusTitle();
    return;
  }
  const index = fiabaIndexOf(chapter.id);
  const beats = chapter.beats;
  const savedChoice = fiaba.choices[chapter.id] ? chapter.choice.options.find(option => option.id === fiaba.choices[chapter.id]) : null;
  let cursor = Math.max(0, Math.min(beats.length - 1, Number(fiaba.cursor?.[chapter.id]) || 0));
  const next = fiabaNextChapter(chapter.id);
  layout(`${header('La storia dell’Atlante', chapter.title, href('mappa'), 'Mappa')}
    <div class="av-actions av-story-skip">${button('Salta il capitolo', 'fiaba-skip', 'arrow')}</div>
    ${fiabaNav(profile, chapter)}
    <section class="av-fiaba" data-art="${esc(chapter.art)}">
      <section class="av-panel-box av-fiaba-film">
        <h2>Guarda il capitolo animato</h2>
        <p>Un fumetto da guardare e ascoltare. Alla fine scegli tu come continuare.
          Il video richiede una connessione; puoi sempre usare le battute qui sotto.</p>
        <video controls playsinline preload="none" aria-label="${esc(chapter.title)} — capitolo animato"
          src="manga/${esc(chapter.id)}.mp4">
          <track kind="captions" src="manga/${esc(chapter.id)}.it.vtt" srclang="it" label="Italiano (bozza)" default>
        </video>
        <p class="av-fiaba-film-status" role="status"></p>
      </section>
      <div class="av-fiaba-stage">
        <div class="av-fiaba-art" aria-hidden="true">${fiabaArt(chapter.art)}</div>
        <div class="av-fiaba-caption"><p class="av-kicker">${esc(chapter.kicker)} · ${index + 1} di ${FIABA.length}</p>
          <h2>${esc(chapter.title)}</h2><p>${esc(chapter.summary)}</p></div>
        <div class="av-fiaba-actors" aria-hidden="true"><span data-fiaba-actor="left"></span><span data-fiaba-actor="right"></span></div>
      </div>
      <section class="av-dialogue av-fiaba-dialogue">
        <p class="av-kicker av-fiaba-speaker"></p>
        <h2 class="av-fiaba-text" tabindex="-1" aria-live="polite"></h2>
        <p class="av-fiaba-progress" role="status"></p>
        <div class="av-actions">${button('Riascolta', 'fiaba-read', 'sound')}${button('Battuta precedente', 'fiaba-prev', 'arrow')}${button('Battuta successiva', 'fiaba-next', 'arrow')}${button('Ferma la voce', 'fiaba-stop', 'pause')}</div>
        <aside class="av-fiaba-card" hidden></aside>
        <p class="av-fiaba-prompt"><b>${esc(chapter.choice.prompt)}</b></p>
        <div class="av-dialogue-choices av-fiaba-choices">${chapter.choice.options.map(option =>
          button(option.label, 'fiaba-option', '', false, `data-option="${esc(option.id)}" aria-pressed="${savedChoice?.id === option.id}"`)).join('')}</div>
        <div class="av-fiaba-reply" ${savedChoice ? '' : 'hidden'}><p><b>${esc(savedChoice?.speaker || '')}:</b> ${esc(savedChoice?.reply || '')}</p></div>
        <p class="av-story-inventory">${esc(current().storyInventory?.[`fiaba-${chapter.id}`] || '')}</p>
        <details class="av-fiaba-recap"><summary>Rileggi le battute già ascoltate</summary><div></div></details>
      </section>
      <section class="av-fiaba-lesson">
        <p class="av-kicker">La matematica del capitolo</p><h2>Che cosa impari qui</h2>
        <p>${esc(chapter.math)}</p>
        <ul>${chapter.explain.map(line => `<li>${esc(line)}</li>`).join('')}</ul>
        <p class="av-fiaba-clue" ${chapter.clue ? '' : 'hidden'}><b>Indizio per il viaggio:</b> ${esc(chapter.clue || '')}</p>
        <div class="av-actions">${next ? (fiabaUnlocked(current(), next)
          ? link(`Capitolo successivo: ${next.title}`, href('storia', next.id), 'arrow', true)
          : `<span class="av-locked">${icon('lock')} Il capitolo successivo si apre completando la sfida di questo mondo.</span>`)
          : link('Torna alla mappa', href('mappa'), 'map', true)}</div>
      </section>
      <section class="av-fiaba-met"><p class="av-kicker">Compagni di viaggio</p><div></div></section>
    </section>`);
  const root = host.querySelector('.av-fiaba');
  const film = root.querySelector('.av-fiaba-film video');
  const filmStatus = root.querySelector('.av-fiaba-film-status');
  film.onplay = () => { voice.stop(); audio.video(true); };
  film.onpause = () => audio.video(false);
  film.onerror = () => { audio.video(false); filmStatus.textContent = 'Video non disponibile. Puoi leggere o ascoltare le battute qui sotto.'; };
  film.onended = () => {
    audio.video(false);
    adventureStore.update(player => {
      beats.forEach(beat => { if (beat.introduces) fiabaMeet(player, beat.introduces); });
      markFiabaSeen(player, chapter.id);
    });
    show(beats.length - 1);
    filmStatus.textContent = 'Ora scegli la tua strada usando i pulsanti sotto le battute.';
    root.querySelector('.av-fiaba-prompt').scrollIntoView({ block: 'center' });
  };
  const speaker = root.querySelector('.av-fiaba-speaker');
  const text = root.querySelector('.av-fiaba-text');
  const progress = root.querySelector('.av-fiaba-progress');
  const card = root.querySelector('.av-fiaba-card');
  const recap = root.querySelector('.av-fiaba-recap div');
  const reply = root.querySelector('.av-fiaba-reply');
  const inventory = root.querySelector('.av-story-inventory');
  const previous = root.querySelector('[data-cmd=fiaba-prev]');
  const advance = root.querySelector('[data-cmd=fiaba-next]');
  function metStrip() {
    const box = root.querySelector('.av-fiaba-met div');
    const met = fiabaMet(current());
    box.innerHTML = met.map(name => `<figure class="av-fiaba-met-card">${fiabaPortrait(name, 'idle')}<figcaption>${esc(name)}<small>${esc(FIABA_CAST[name]?.kind || '')}</small></figcaption></figure>`).join('');
  }
  function show(position) {
    cursor = Math.max(0, Math.min(beats.length - 1, position));
    const beat = beats[cursor];
    adventureStore.update(player => {
      const state = ensureFiaba(player);
      state.cursor[chapter.id] = cursor;
      if (beat.introduces) fiabaMeet(player, beat.introduces);
      if (cursor === beats.length - 1) markFiabaSeen(player, chapter.id);
    });
    speaker.textContent = beat.speaker;
    text.textContent = beat.text;
    progress.textContent = `Battuta ${cursor + 1} di ${beats.length}`;
    previous.disabled = cursor === 0;
    advance.disabled = cursor === beats.length - 1;
    const met = fiabaMet(current());
    const other = beat.speaker === 'Milo' ? met.find(name => name !== 'Milo') : met.includes('Milo') ? 'Milo' : null;
    const left = root.querySelector('[data-fiaba-actor=left]');
    const right = root.querySelector('[data-fiaba-actor=right]');
    left.innerHTML = beat.speaker === 'Milo' ? `<span data-speaking="true">${fiabaPortrait('Milo')}</span>` : other ? `<span data-speaking="false">${fiabaPortrait(other, 'think')}</span>` : '';
    right.innerHTML = beat.speaker !== 'Milo' ? `<span data-speaking="true">${fiabaPortrait(beat.speaker)}</span>` : other ? `<span data-speaking="false">${fiabaPortrait(other, 'think')}</span>` : '';
    const character = beat.introduces ? FIABA_CAST[beat.introduces] : null;
    card.hidden = !character;
    if (character) card.innerHTML = `<div class="av-fiaba-card-art">${fiabaPortrait(beat.introduces)}</div>
      <div><p class="av-kicker">Nuovo incontro</p><h3>${esc(character.name)} · ${esc(character.kind)}</h3>
      <p>${esc(character.role)}</p><p class="av-fiaba-teaches"><b>Con ${esc(character.name)} impari:</b> ${esc(character.teaches)}</p></div>`;
    recap.innerHTML = beats.slice(0, cursor + 1).map(turn => `<p><b>${esc(turn.speaker)}:</b> ${esc(turn.text)}</p>`).join('');
    metStrip();
  }
  async function read(start = 0) {
    film.pause();
    const ok = await voice.sequence(beats.slice(start).map((_, i) => `fiaba-${chapter.id}-${start + i}`), i => show(start + i));
    if (!ok && root.isConnected) tell('Registrazione in preparazione: puoi leggere le battute o continuare.');
  }
  function selected(option, speak = false) {
    film.pause();
    let choice;
    adventureStore.update(player => { choice = fiabaChoose(player, chapter.id, option.id); });
    if (!choice) return;
    root.querySelectorAll('[data-option]').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.option === option.id)));
    reply.hidden = false;
    reply.innerHTML = `<p><b>${esc(option.speaker)}:</b> ${esc(option.reply)}</p>`;
    inventory.textContent = choice.note;
    metStrip();
    if (speak) voice.sequence([`fiaba-choice-${chapter.id}-${option.id}`, `fiaba-reply-${chapter.id}-${option.id}`], i => {
      speaker.textContent = i ? option.speaker : 'Milo';
      text.textContent = i ? option.reply : option.label;
    });
  }
  host.querySelector('[data-cmd=fiaba-skip]').onclick = () => {
    film.pause(); voice.stop();
    adventureStore.update(player => { ensureFiaba(player).skipped[chapter.id] = true; });
    location.hash = href('mappa');
  };
  host.querySelector('[data-cmd=fiaba-read]').onclick = () => read(cursor);
  host.querySelector('[data-cmd=fiaba-stop]').onclick = () => voice.stop();
  host.querySelector('[data-cmd=fiaba-prev]').onclick = () => { film.pause(); voice.stop(); show(cursor - 1); };
  host.querySelector('[data-cmd=fiaba-next]').onclick = () => { film.pause(); voice.stop(); show(cursor + 1); };
  root.querySelectorAll('[data-option]').forEach(control => {
    control.onfocus = () => { film.pause(); voice.play(`fiaba-choice-${chapter.id}-${control.dataset.option}`); };
    control.onclick = () => selected(chapter.choice.options.find(option => option.id === control.dataset.option), true);
  });
  show(cursor);
  if (savedChoice) {
    reply.hidden = false;
    reply.innerHTML = `<p><b>${esc(savedChoice.speaker)}:</b> ${esc(savedChoice.reply)}</p>`;
  }
  dispose = () => { film.pause(); film.removeAttribute('src'); film.load(); voice.stop(); audio.video(false); };
  focusTitle();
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
  const guide = MASCOTS.find(item => item.name === world.guide)?.id || current().mascot;
  const forestCampaign = world.id === 'foresta' && !mode;
  const adjustable = !forestCampaign && (mode === 'serie' || level.arcade || !mode);
  const initialDifficulty = forestCampaign ? 'auto' : current().settings.difficulty;
  const firstRound = roundsFor(world, level, initialDifficulty)[0];
  const firstLesson = LAB_LESSONS[firstRound?.lesson] || (level.kind ? lessonFor(level, world.id) : null) || { title: level.title };
  layout(`${header(level.arcade ? level.arcade.track : level.boss ? 'Guardiano del mondo' : world.name, level.title,
    backFrom(world, mode), level.arcade ? 'Piste Arcade' : mode === 'serie' ? 'Tutte le serie' : undefined)}
    <div class="av-brief"><div class="av-brief-art">${mascotArt(guide, 'greet')}</div>
      <div><p class="av-kicker">${esc(world.guide)} ti affida una missione</p><h2>${esc(firstLesson.title)}</h2>
      <p>${level.arcade ? 'La lucciola raggiunge la bandiera quando apri tutti i varchi. Cominciamo con un esempio.' : 'Prima segui l’esempio. Poi sarai tu a costruire la soluzione sul banco.'}</p>
      <p><span class="av-round-count">${roundsFor(world, level, initialDifficulty).length}</span> prove · Nessun cronometro</p>
      ${adjustable ? `${difficultySelect(initialDifficulty)}<p class="av-difficulty-help"></p>` : ''}
        <div class="av-actions">${button('Inizia la missione', 'start', 'arrow', true)}${button('Ascolta la storia', 'briefing-read', 'sound')}</div>
        ${level.original ? `<p><a href="#/materiali/esercizio/${level.original}">Apri la scheda originale</a></p>` :
          world.path ? `<p><a href="#/percorso/${world.path}">Apri il percorso originale</a></p>` : ''}
      </div></div>`);
  const selector = host.querySelector('.av-difficulty select');
  host.querySelector('[data-cmd=briefing-read]').onclick = event => {
    const control = event.currentTarget;
    const scene = dialogueScene(world, level, false, current().storyChoices);
    voice.sequence(scene.turns.map(turn=>turn.id));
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
      run.storyPending = world.id !== 'libero' && profile.settings.story;
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
}

function laboratoryLesson(id, resume, chapter, reviewing = false) {
  const lesson = LAB_LESSONS[id];
  if (!lesson) {
    layout(`${header('Atlante delle Lucciole', 'Missioni d’esempio')}
      <div class="av-card-grid">${Object.entries(LAB_LESSONS).map(([key, item]) =>
        `<article><h2>${esc(item.title)}</h2>${link('Apri l’esempio', href('tutorial', key), 'video', true)}</article>`).join('')}</div>`);
    return;
  }
  lessonScene({ ...lesson, example: lessonExample(lesson), video: id }, { onDone: resume, standalone: !resume, chapter, reviewing });
}

function tapTutorial(world, tap, onDone, chapter, reviewing = false) {
  lessonScene(lessonFor(tap, world.id), { onDone, standalone: true, chapter, reviewing, tap, world });
}

function lessonScene(lesson, options = {}) {
  const { onDone, standalone, chapter, reviewing = false, tap = null, world = null } = options;
  const example = lesson.example || null;
  const demo = lesson.demo || [];
  const steps = lesson.steps || [];
  const skipLabel = tap ? 'Salta il tutorial' : 'Torna alla prova';
  let step = -1;
  const skip = () => {
    if (tap && world) adventureStore.update(profile => markTapLesson(profile, world.id, tap.id, 'skipped'));
    onDone?.(false);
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
    const text = finished ? 'Il progetto e il calcolo raccontano la stessa cosa.' :
      step < 0 ? (demo.length ? 'Guarda i riquadri: qui impari lo strumento e il gesto giusto.' : 'Guarda come i personaggi risolvono questo esempio. Poi toccherà a te, con altri dati.') : steps[step][0];
    const result = finished && example && labMove(example, input, 'submit').correct;
    layout(`<section class="av-laboratory-arena lab-lesson" data-world="${example?.skillWorld || (world?.id || 'foresta')}">
      <header class="lab-header">
        <div class="av-actions av-lesson-skip">${button(skipLabel, 'lesson-skip')}</div>
        <p class="av-kicker">${tap ? `Tutorial della tappa · ${esc(tap.title)}` : `Missione d’esempio${step >= 0 && !finished ? ` · Passo ${step + 1} di ${steps.length}` : ''}`}</p>
        <h1 tabindex="-1">${esc(lesson.title)}</h1>
        <p class="lab-lesson-prompt">${esc(example ? example.dialogue.map(turn => turn.text).join(' ') : (demo[0]?.text || tap?.ask || ''))}</p>
      </header>
      ${chapter && step < 0 ? `<details class="av-panel-box" open><summary>Prima, la storia: ${esc(chapter.title)}</summary>
        <p>${esc(chapter.summary)}</p>
        <video controls playsinline preload="none" aria-label="${esc(chapter.title)}" src="manga/${esc(chapter.id)}.mp4">
          <track kind="captions" src="manga/${esc(chapter.id)}.it.vtt" srclang="it" label="Italiano" default>
        </video><p>${link('Leggi il capitolo', href('storia', chapter.id), 'leaf')}</p></details>` : ''}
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
        ${step >= 0 && steps.length ? button('Passo precedente', 'lesson-prev', 'arrow') : ''}
        ${steps.length && !finished ? button(step < 0 ? 'Mostra il primo passo sul banco' : step === steps.length - 1 ? 'Controlla l’esempio' : 'Mostra il prossimo passo', 'lesson-next', 'arrow', true) :
          demo.length ? button('Ho capito, prova tu', 'lesson-done', 'arrow', true) :
          standalone ? button('Rivedi l’esempio', 'lesson-restart', 'arrow') : !reviewing ? button('Ora prova tu', 'lesson-done', 'arrow', true) : ''}
        ${reviewing ? button('Torna alla prova', 'lesson-done', 'arrow', true) : ''}
        </div>
      </section>
      ${result ? '<p class="lab-feedback" role="status">Esempio completato: il calcolo è corretto.</p>' : ''}
      ${example ? `<div inert>${renderLab(example, input)}</div>` : ''}
    </section>`, 'laboratory');
    const root = host.querySelector('.lab-lesson');
    const films = [...root.querySelectorAll('video')];
    for (const film of films) {
      film.muted = current().settings.mute;
      film.volume = current().settings.voice * current().settings.master / 10000;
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
    root.querySelector('[data-cmd=lesson-done]')?.addEventListener('click', () => {
      if (tap && world) adventureStore.update(profile => markTapLesson(profile, world.id, tap.id, 'done'));
      onDone?.(true);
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
    dispose = () => { films.forEach(film => film.pause()); audio.video(false); };
    if (step < 0) focusTitle();
    else root.querySelector('[data-lesson-text]').focus({ preventScroll: true });
  }
  draw();
}


function tapActivity(world, tap) {
  const key = sessionKey(world, tap);
  const done = Boolean(current().steps[key]);
  const view = lessonFor(tap, world.id);
  const tool = tap.activity === 'lavagna' ? href('lavagna')
    : tap.activity === 'arcade' ? href('arcade')
      : href('allenamento');
  const toolName = tap.activity === 'lavagna' ? 'Apri la lavagna' : tap.activity === 'arcade' ? 'Apri le piste' : 'Apri le schede';
  layout(`${header(world.name, tap.title, href('mappa', world.id), 'Mappa')}
    <section class="av-panel-box av-active-tap">
      <p class="av-kicker">Tappa con lo strumento · ${esc(view.title)}</p>
      <h2>${esc(tap.ask)}</h2>
      <ol class="lab-demo-list">${(view.demo || []).map((card, index) => `<li><span class="lab-demo-index">${index + 1}</span><p>${esc(card.text)}</p></li>`).join('')}</ol>
      <div class="av-actions">${link(toolName, tool, 'grid', true)}${done ? link('Torna alla mappa', href('mappa', world.id), 'map') : button('Ho finito: segna la tappa', 'tap-finish', 'check', true)}</div>
      ${done ? '<p class="lab-feedback" role="status">Tappa già segnata come completata.</p>' : ''}
    </section>`);
  host.querySelector('[data-cmd="tap-finish"]')?.addEventListener('click', () => {
    audio.unlock();
    adventureStore.update(profile => {
      const previous = profile.steps[key];
      profile.steps[key] = { stars: Math.max(previous?.stars || 0, 1), attempts: (previous?.attempts || 0) + 1 };
      if (!previous) { profile.xp += 10; profile.coins += 2; }
    });
    audio.cue('reward');
    map(world.id);
  });
  focusTitle();
}

function laboratoryPlay(world, level, mode, round, rounds, action) {
  dispose?.(); dispose = null;
  const key = sessionKey(world, level), run = current().sessions[key];
  const state = labState(run.input, round);
  layout(`<section class="av-laboratory-arena" data-world="${round.skillWorld}">
    <header class="lab-header"><div class="av-actions">${button('Pausa', 'lab-pause', 'pause')}
       ${button('Ascolta', 'lab-read', 'sound')}<details class="lab-help"><summary aria-label="Istruzioni">?</summary><p>${esc(round.setup)}</p>${button('Ascolta i gesti', 'lab-instructions', 'sound')}</details></div>
      <p class="av-kicker">${esc(level.title)} · ${run.index + 1}/${rounds.length} · ${esc(round.phase)}</p>
      <p class="lab-lesson-prompt">${esc(round.dialogue[0].text)}</p>
      <h1 tabindex="-1">${esc(round.dialogue[1].text)}</h1>
      ${button('Rivedi l’esempio', 'lab-lesson', 'video')}</header>
    ${run.waiting ? `<section class="lab-completed"><div class="av-mascot-stage">${portrait('happy')}</div>
      <h2>Il progetto e il conto sono nel diario</h2><p class="lab-equation">${esc(state.equation)}</p>
      <p>Hai costruito, controllato e raccontato la situazione.</p>
      ${button(run.last ? 'Concludi la missione' : 'La prossima consegna', 'lab-next', 'arrow', true)}</section>` : renderLab(round, run.input)}
    <p class="lab-feedback" id="answer-feedback" role="status">${esc(run.feedback || '')}</p>
    <dialog class="av-pause lab-pause"><h2>La squadra ti aspetta</h2><p>Il materiale e il conto rimangono qui.</p>
       <div class="av-actions">${button('Riprendi', 'lab-resume', 'play', true)}${link('Torna alla mappa', href('mappa'), 'map')}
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
    laboratoryLesson(round.lesson, () => play(world, level, mode), null, true);
  };
  async function read(id, fallback) {
    if (!await voice.play(id) && root.isConnected) tell('Questa registrazione è ancora in preparazione.');
  }
  const gestureFor = { add: 'pop', select: 'tap', grab: 'tap', zone: 'whoosh', move: 'whoosh',
    split: 'splat', group: 'squish', key: 'clack', erase: 'clack', keyboard: 'tap',
    equation: 'tap', caret: 'tap', chest: 'clack', release: 'tap', return: 'pop' };
  const dispatch = commands => {
    const last = commands.at(-1)[0];
    if (last === 'listen-equation') return voice.equation(state.equation).then(ok=>{if(!ok)tell('Questa espressione non è ancora nel pacchetto vocale.');});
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
    if (result.correct !== undefined) read(result.correct ? 'success' : 'revision', result.message || round.explain);
    if (result.message) announce(result.message);
  };
  const unbind = !run.waiting ? bindLab(root, dispatch, (value,start,end) => {
    adventureStore.update(profile=>{
      labMove(round,profile.sessions[key].input,'equation',value);
      labMove(round,profile.sessions[key].input,'caret',`${start}:${end}`);
    });
  }) : () => {};
  const readProblem=()=>voice.sequence(round.dialogue.map((_,i)=>`problem-${round.voiceKey}-${i}`));
  root.querySelector('[data-cmd=lab-read]').onclick = async () => {
    if (!await readProblem() && root.isConnected) tell('L’audio di questa consegna è in preparazione. Puoi leggerla sul banco.');
  };
  root.querySelector('[data-cmd=lab-instructions]').onclick = () => read(round.setupKey);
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
      session.storyPending = world.id !== 'libero' && profile.settings.story;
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
  const round = themedRound(rounds[session.index], world);
  if (round.kind === 'lab') {
    const learned = tapLesson(profile, world.id, level.id);
    if (!session.waiting && !session.lessons?.[round.lesson] && !learned) {
      const position = (world.taps || world.levels)?.findIndex(item => item.id === level.id);
      const chapterId = position === 0 ? (world.id === 'foresta' ? 'prologo' : world.id) :
        world.id === 'foresta' && round.complement ? 'foresta' : null;
      const chapter = profile.settings.story && session.index === 0 && chapterId ? fiabaChapter(chapterId) : null;
      const finished = started => {
        adventureStore.update(next => { (next.sessions[key].lessons ||= {})[round.lesson] = true; });
        if (!started) adventureStore.update(next => { (next.sessions[key].lessons ||= {})[round.lesson] = true; });
        play(world, level, mode);
      };
      return level.kind
        ? tapTutorial(world, level, finished, chapter)
        : laboratoryLesson(round.lesson, finished, chapter);
    }
    return laboratoryPlay(world, level, mode, round, rounds, action);
  }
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
      <p class="av-response" id="round-feedback" role="status">${esc(session.feedback || (support ? round.hint : ''))}</p>
      <div class="av-support">${session.waiting ? button(session.last ? 'Risultati' : level.arcade ? 'Prossimo varco' : 'Prossima prova', 'next', 'arrow', true) :
        `${button('Aiuto', 'hint', 'spark')}${session.itemHints > 1 && round.guide ? button('Esempio', 'example', 'grid') : ''}${button('Ascolta', 'read', 'sound')}`}</div>
    </div>
    <dialog class="av-pause"><h2>Pausa</h2><p>La missione riprenderà da qui.</p><div class="av-actions">
      ${button('Continua', 'resume', 'play', true)} ${link('Torna alla mappa', href('mappa'), 'map')}</div></dialog>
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
      run.answerError = !result.correct && result.graded !== false;
      run.errorField = null; run.errorReason = result.reason;
      if (run.answerError && run.itemErrors >= 3) {
        run.feedback += ` Suggerimento: ${answerHint(round)}`;
        if (!run.itemHints) { run.itemHints++; run.hints++; }
      }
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
  const remaining = world.taps || world.levels;
  const next = remaining[remaining.indexOf(level) + 1];
  const target = level.boss ? WORLDS[WORLDS.indexOf(world) + 1] : world;
  const nextTrack = level.arcade && ARCADE[ARCADE.indexOf(level.arcade) + 1];
  const epilogue = !mode && world.id === 'misure' && level.boss && current().settings.story;
  const onward = epilogue ? link('Guarda l’epilogo', href('storia', 'epilogo'), 'video', true)
    : nextTrack ? link(`Prossima pista: ${nextTrack.title}`, href('arcade', nextTrack.id), 'arrow', true)
    : level.arcade ? link('Tutte le piste', href('arcade'), 'flag', true)
      : !mode && next ? link('Scegli il prossimo sentiero', href('mappa', world.id), 'arrow', true)
        : link(mode === 'allenamento' ? 'Scegli un’altra prova' : 'Prosegui', mode ? backFrom(world, mode) : href('mappa', target?.id || world.id), 'arrow', true);
  layout(`${header(level.arcade ? 'Pista completata' : level.boss ? 'Guardiano aiutato' : 'Missione compiuta', level.title,
    backFrom(world, mode), level.arcade ? 'Piste Arcade' : mode === 'serie' ? 'Tutte le serie' : undefined)}
    <section class="av-celebrate"><div class="av-mascot-stage">${portrait(mode === 'relax' ? 'idle' : 'celebrate')}${mode !== 'relax' ? sparks(10) : ''}</div>${stars(run.stars)}
      <h2>${esc(level.arcade ? 'Hai aperto tutti i varchi!' : level.boss ? world.guardian : 'Hai completato la missione')}</h2>
      <div class="av-result-coins"><span>${icon('spark')} +${run.xp} XP</span><span>${icon('coin')} +${run.coins} monete</span>
        ${run.best > 1 ? `<span>${icon('star')} Serie migliore: ${run.best}${run.newRecord ? ' · Nuovo record' : ''}</span>` : ''}</div>
      <div class="av-actions">${onward}
        ${button('Riprova', 'retry', 'play')}${link('Ricompense', href('spazio', 'collezione'), 'chest')}${link('Torna alla mappa', href('mappa', world.id === 'libero' ? current().currentWorld : world.id), 'map')}
      </div>${mode === 'serie' || level.arcade || !mode && world.id !== 'foresta' ? difficultySelect(run.difficulty || 'auto', 'retry-difficulty', 'Difficoltà per riprovare') : ''}</section>
    ${practiceSuggestion(level, run, world)}`);
  if (mode !== 'relax') {
    goo.burstAt(host.querySelector('.av-stars') || host.querySelector('.av-celebrate'), { count: 14, seed: `summary-${key}-${run.stars}` });
    audio.gesture('sparkle');
  }
  host.querySelector('[data-cmd="retry"]').onclick = () => {
    const difficulty = host.querySelector('[name="retry-difficulty"]')?.value || run.difficulty || 'auto';
    adventureStore.update(profile => {
      profile.sessions[key] = { ...blankRun(), started: true, rounds: profile.sessions[key].rounds, difficulty,
        labVersion: LAB_VERSION, labTier: run.labTier || 'base', labTiers: run.labTiers,
        storyPending: world.id !== 'libero' && profile.settings.story };
    });
    continueRun(world, level, mode, current().sessions[key]);
    sceneEntrance();
    focusTitle();
  };
}

function modes() {
  layout(`${header('Scegli come giocare', 'Piste e modalità')}<div class="av-actions">${link('Serie per tipologia', href('serie'), 'target', true)}
    ${link('Mappa delle strategie', href('strategie'), 'grid', true)}${link('Missioni d’esempio', href('tutorial'), 'video')}</div>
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

// Un solo ingresso: «Il mio spazio». Le schede riusano le scene esistenti (non
// le riscrivono), ma la pagina ha un solo h1 e una barra di schede sempre
// visibile. Le vecchie rotte ci portano qui.
const SPACE_TABS = [
  ['profili', 'Profili'], ['progressi', 'Progressi'], ['collezione', 'Collezione'],
  ['voci', 'Voci'], ['impostazioni', 'Impostazioni'], ['lim', 'Classe'],
];
function spaceTabs(active) {
  return `<h1 tabindex="-1">Il mio spazio</h1>
    <nav class="av-space-tabs" aria-label="Sezioni del mio spazio">${SPACE_TABS.map(([id, label]) =>
      `<a href="${href('spazio', id)}" class="av-button ${id === active ? 'av-main' : ''}" ${id === active ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>`;
}
function spazio(tab = 'profili') {
  const open = tab || 'profili';
  const scene = open === 'collezione' ? room
    : open === 'impostazioni' ? options
      : open === 'lim' ? () => adults(true)
        : () => adults(false);
  scene();
  const stage = host;
  const back = stage.querySelector('.av-map-return');
  // L'intestazione della scena diventa il titolo della scheda: la pagina ha un
  // solo h1, quello de «Il mio spazio».
  stage.querySelectorAll('h1').forEach(title => {
    const heading = document.createElement('h2');
    heading.innerHTML = title.innerHTML;
    if (title.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    title.replaceWith(heading);
  });
  back?.insertAdjacentHTML('afterend', spaceTabs(open));
  // Le schede non duplicano le scene: portano alla parte giusta della stessa
  // pagina, con il titolo pronto per la tastiera e il lettore di schermo.
  const anchor = { profili: 'av-space-profili', progressi: 'av-space-progressi', voci: 'av-voice-audit' }[open];
  const target = anchor && stage.querySelector(`#${anchor}`);
  const heading = target?.querySelector('h2') || stage.querySelector('.av-panel-box h2, h2');
  if (heading) {
    if (target) target.scrollIntoView({ block: 'start' });
    heading.setAttribute('tabindex', '-1');
    heading.dataset.avFocus = '';
  } else {
    stage.querySelector('.av-space-tabs .av-main')?.setAttribute('data-av-focus', '');
  }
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
    <section class="av-panel-box"><h2>Gli oggetti che hai portato a casa</h2>
      ${Object.entries(profile.storyInventory||{}).filter(([place])=>!place.startsWith('fiaba-')).map(([place,item])=>{
        const branch=STORY_BRANCHES[place]?.find(b=>b.id===profile.storyChoices?.[place]);
        return `<article><h3>${esc(item)}</h3><p>${esc(branch?.recall||'')}</p>
          ${button('Parliamone','room-story','sound',false,`data-place="${esc(place)}"`)}
          </article>`;
      }).join('')||'<p>I personaggi ti affideranno oggetti durante il viaggio.</p>'}
      ${Object.entries(ensureFiaba(profile).choices).length ? `<h3>Le scelte della storia</h3><ul class="av-fiaba-picks">${Object.entries(ensureFiaba(profile).choices).map(([chapterId,optionId])=>{
        const chapter=fiabaChapter(chapterId),option=chapter.choice.options.find(item=>item.id===optionId);
        return `<li>${link(chapter.kicker+': '+chapter.title,href('storia',chapterId),'spark')}<span>${esc(option?.note||'')}</span></li>`;
      }).join('')}</ul>` : ''}</section>
    <section class="av-panel-box av-room-story"><div><p class="av-kicker">La storia dell’Atlante</p><h2>Il libro delle lucciole</h2>
      <p>La storia spiega perché i mondi si sono spenti e chi stai incontrando. Le tue scelte restano nel diario.</p>
      <div class="av-fiaba-met">${fiabaMet(profile).map(name=>`<figure class="av-fiaba-met-card">${fiabaPortrait(name,'idle')}<figcaption>${esc(name)}<small>${esc(FIABA_CAST[name]?.kind||'')}</small></figcaption></figure>`).join('')}</div></div>
      ${link('Apri il libro',href('storia'),'spark',true)}${link('Lavagna libera',href('lavagna'),'grid')}</section>
    <h2>Mascotte e accessori</h2><div class="av-card-grid">${cards}</div><h2>Traguardi</h2><ul class="av-achievements">${goals}</ul>`);
  host.querySelectorAll('[data-cmd=room-story]').forEach(control=>control.onclick=()=>{
    const place=control.dataset.place,branch=profile.storyChoices?.[place];
    if(branch)voice.play(`recall-${place}-${branch}`);
  });
  dispose=()=>voice.stop();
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
    <section class="av-panel-box"><h2>Le 243 schede senza rete</h2><p>Scarica i dati e tutte le figure originali. Le nuove varianti numeriche sono costruite sul dispositivo. Questo pacchetto non aggiunge le voci delle consegne delle schede.</p>
      ${button('Scarica le 243 schede per offline','cards-download','grid')}<p class="av-cards-status" role="status"></p></section>
    <section class="av-panel-box"><h2>Ricomincia da capo</h2>
      <p>Azzera missioni, storia, monete, premi e allenamenti di ${esc(current().name)}. Nome e preferenze restano; gli altri giocatori non cambiano.</p>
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
    voice.stop(); audio.video(false);
    adventureStore.resetProgress();
    resetDialog.close();
    location.hash = href('mappa');
  };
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
      const response = await fetch('data/avventura-voci-v2.json', { signal: controller.signal });
      if (!response.ok) throw new Error('Manifest vocale non disponibile');
      const manifest = await response.json();
      const coverage = voiceCoverage(manifest);
      if (!coverage.complete) throw new Error(`Pacchetto in preparazione: ${coverage.available}/${coverage.expected} registrazioni disponibili.`);
      const files = ['data/avventura-voci-v2.json', ...Object.values(manifest.lines).map(line => line.file),
        'assets/musica/carefree.mp3', 'assets/musica/life-of-riley.mp3', 'assets/musica/monkeys.mp3'];
      const cache = await caches.open('colpo-occhio-v35');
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
  host.querySelector('[data-cmd=cards-download]').onclick=async event=>{
    const control=event.currentTarget,status=host.querySelector('.av-cards-status'),controller=new AbortController();
    control.disabled=true;const cancel=()=>controller.abort();dispose=cancel;
    try {
      const response=await fetch('data/materiali.json',{signal:controller.signal});
      if(!response.ok)throw Error('Catalogo non disponibile');
      const data=await response.json();if(data.items.length!==243)throw Error('Catalogo non completo');
      const cache=await caches.open('colpo-occhio-v35');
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

function adults(lim = false) {
  const profile = current();
  const stats = metrics(profile);
  const skills = Object.entries(profile.skills);
  const skillName = { choice: 'Scelta ragionata', build: 'Composizione', jump: 'Salti', order: 'Ordine', match: 'Abbinamento', grid: 'Raggruppamento', balance: 'Bilancia', code: 'Codice numerico',
    sort: 'Classificazione', circuit: 'Sequenze e regolarità', maze: 'Scelta dei passaggi', entry: 'Comprensione numerica', lab: 'Laboratorio ed equazione' };
  layout(`${header(lim ? 'Gioca insieme' : 'Progressi su questo dispositivo', lim ? 'Modalità LIM' : 'I tuoi progressi')}
    <section class="av-panel-box" id="av-space-profili"><h2>Profili locali</h2><label>Giocatore attivo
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
        <p>L’assegnazione rende disponibile il primo livello di quel mondo.</p>${link('Accessibilità e livelli di stimolo', href('spazio', 'impostazioni'), 'sliders')}</section>
      <section class="av-panel-box" id="av-space-progressi"><h2>Padronanza e fluidità</h2><p>La fluidità non è una gara di velocità. Si osservano problemi diversi risolti con artefatti ed equazione, senza penalizzare le revisioni durante il lavoro.</p>
        ${Object.entries(profile.labMastery || {}).map(([skill, evidence]) => `<p><b>${esc(skill)}</b>: ${esc(evidence.stage)} · ${Object.values(evidence.examples).filter(value => value === 'independent').length} situazioni autonome differenti</p>`).join('') || '<p>Le evidenze compariranno dopo i primi laboratori.</p>'}
      </section>
      <section class="av-panel-box" id="av-voice-audit"><h2>Ascolto e accenti delle voci</h2><p>Profili sintetici adolescenziali, lingua italiana. Ascolta i campioni: un controllo automatico non certifica accenti o recitazione.</p><div class="av-voice-samples">Apro i campioni disponibili…</div></section>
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
  const samples=host.querySelector('.av-voice-samples');
  if(samples)voice.load().then(manifest=>{
    if(!samples.isConnected)return;
    if(!manifest){samples.textContent='Il nuovo pacchetto vocale è ancora in preparazione.';return;}
    const speakers=[...new Set(Object.values(manifest.lines).map(line=>line.speaker))];
    samples.innerHTML=speakers.map(speaker=>{
      const [id,line]=Object.entries(manifest.lines).find(([id,line])=>line.speaker===speaker&&id.startsWith('dialog-'))||[];
      if(!line)return '';
      return `<article><h3>${esc(speaker)}</h3><p>${esc(line.text)}</p><audio controls preload="none" lang="it" src="${esc(line.file)}"></audio>
        <div class="av-actions"><button class="av-button" data-voice-check="ok" data-id="${id}">Questo campione è corretto</button>
        <button class="av-button" data-voice-check="review" data-id="${id}">Accento o pronuncia da rivedere</button></div><p class="av-voice-check-result" role="status"></p></article>`;
    }).join('');
    samples.querySelectorAll('[data-voice-check]').forEach(control=>control.onclick=()=>{
      const id=control.dataset.id,line=manifest.lines[id];
      adventureStore.update(profile=>{(profile.voiceChecks||={})[id]={hash:line.hash,result:control.dataset.voiceCheck};});
      control.closest('article').querySelector('.av-voice-check-result').textContent='Valutazione del campione salvata solo su questo dispositivo.';
    });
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
  const taught = new Set();
  function draw(focus) {
    dispose?.(); dispose = null;
    const round = rounds[index];
    if (round && !taught.has(round.lesson)) return laboratoryLesson(round.lesson, () => {
      taught.add(round.lesson);
      draw();
    });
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
        if (cmd === 'listen-equation') { voice.equation(labState(input).equation); return; }
        result = labMove(round, input, cmd, value);
      }
      reasoning = result.correct === true;
      feedback = result.message || '';
      draw({ lab: commands.at(-1)[0], value: commands.at(-1)[1] });
      if (result.correct !== undefined) voice.play(result.correct ? 'success' : 'revision');
    },(value,start,end)=>{labMove(round,input,'equation',value);labMove(round,input,'caret',`${start}:${end}`);});
    panel.onclick = event => {
      const control = event.target.closest('button[data-cmd]');
      if (!control) return;
      const { cmd, value } = control.dataset;
      if (cmd === 'team-read') { voice.sequence(round.dialogue.map((_,i)=>`problem-${round.voiceKey}-${i}`)); return; }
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
    const selector = focus && !focus.lab && `[data-cmd="${focus.cmd}"][data-value="${CSS.escape(focus.value || '')}"]`;
    const eq=panel.querySelector('.lab-equation');
    if(eq&&focus?.lab&&['key','erase','keyboard'].includes(focus.lab)){
      eq.focus({preventScroll:true});eq.setSelectionRange(labState(input).caret??eq.value.length,labState(input).selectionEnd??eq.value.length);
    }else (selector && panel.querySelector(selector) || panel.querySelector('h2')).focus({ preventScroll: true });
  }
  draw();
}

function lavagna() {
  layout(`${header('Senza obiettivi e senza risposte giuste', 'Lavagna libera', href('mappa'), 'Mappa')}
    <p class="av-kicker">Gli artefatti del banco su un foglio tutto tuo: trascina, duplica, ruota, ingrandisci e conta.</p>
    ${renderLavagna()}`);
  dispose = bindLavagna(host.querySelector('.lav'), { tell, sound: name => audio.gesture(name) });
}

function creative() {
  let amount = 0, weight = 100, load = 100;
  layout(`${header('Senza obiettivi e senza timer', 'Laboratorio creativo')}
    <div class="av-actions">${link('Apri la lavagna libera', href('lavagna'), 'grid', true)}</div>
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
    ['La storia dell’Atlante', href('storia')],
    ...(world.path ? [['Percorso guidato', `#/percorso/${world.path}`]] : []),
    ...(world.course ? [['Video e capitoli', `#/${world.course.startsWith('x') ? 'eserciziario' : 'corso'}/${world.course}`]] : []),
    ...(world.material ? [['Approfondimento', `#/materiali/video/${world.material}`], ['Esercizi del mondo', `#/materiali/esercizi/${world.material}`]] : []),
    ['Biblioteca completa', '#/biblioteca'], ['Materiali ed esercizi', '#/materiali'], ['Archivio delle clip', '#/clip'],
  ];
  layout(`${header(world.name, 'Diario di viaggio', href('mappa', world.id))}
    <p>Rivedi una scoperta o fai pratica. Puoi usare la biblioteca anche senza sbloccare i mondi.</p>
    <div class="av-actions">${links.map(([label, url]) => link(label, url, 'video')).join('')}</div>
    <section class="av-panel-box"><h2>Gli oggetti della tua storia</h2>${Object.entries(current().storyInventory||{}).filter(([place])=>!place.startsWith('fiaba-')).map(([place,item])=>
      `<p>${esc(item)} · ${link('Ritrova il personaggio', href('mappa', place), 'leaf')}</p>`).join('')||'<p>Scegli un sentiero parlando con i personaggi.</p>'}
      ${link('Torna alla mappa', href('mappa', world.id), 'leaf')}</section>
    <section class="av-panel-box"><h2>I tuoi progetti</h2>${Object.values(current().labJournal || {}).filter(item => item.skill === LAB_SKILLS[world.id]?.[0]).map(item =>
      `<article><h3>${esc(item.title)}</h3><p>${esc(item.prompt)}</p>
        ${item.pieces?`<div class="lab-saved-project" aria-label="Materiale del progetto consegnato">${['a','b','c'].map(zone=>`<div>${item.pieces.filter(p=>p.zone===zone).map(p=>`<span style="--piece-color:${p.color==='blue'?'#0284C7':world.id==='officina'?'#8B5CF6':'#F97316'}" role="img" aria-label="${p.value} ${p.color==='blue'?'blu':'primo carico'}">${pieceArt(p,item.tool)}</span>`).join('')}</div>`).join('')}</div>`:''}
        <p class="lab-equation">${esc(item.equation)}</p>${button('Ascolta il conto','journal-equation','sound',false,`data-equation="${esc(item.equation)}"`)}</article>`).join('') || '<p>Ogni conto consegnato resterà qui.</p>'}</section>`);
  host.querySelectorAll('[data-cmd=journal-equation]').forEach(control=>control.onclick=()=>voice.equation(control.dataset.equation));
  dispose=()=>voice.stop();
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
  bindPress(host, { sound: name => audio.gesture(name) });
  if (route === 'missione') {
    const world = getWorld(id);
    const level = (world?.taps || world?.levels || []).find(item => item.id === levelId);
    if (!level || !levelOpen(current(), world, level)) return map(id);
    audio.world(world);
    if (level.kind === 'active') tapActivity(world, level);
    else briefing(world, level);
  } else if (route === 'modalita') { location.hash = href('mappa'); return; }
  else if (route === 'esplora') { location.hash = href('mappa', id || current().currentWorld); return; }
  else if (route === 'storia') fiabaScene(id);
  else if (route === 'tutorial') laboratoryLesson(id);
  else if (route === 'spazio') spazio(id || 'profili');
  else if (route === 'stanza') { location.hash = href('spazio', 'collezione'); return; }
  else if (route === 'opzioni') { location.hash = href('spazio', 'impostazioni'); return; }
  else if (route === 'lim' && id && levelId) teamLIM(id, levelId);
  else if (route === 'lim') { location.hash = href('spazio', 'lim'); return; }
  else if (route === 'adulti') { location.hash = href('spazio', 'progressi'); return; }
  else if (route === 'crea') creative();
  else if (route === 'lavagna') lavagna();
  else if (route === 'diario') journal(id);
  else if (route === 'allenamento') practiceArchive(id);
  else if (route === 'serie') series(id);
  else if (route === 'strategie') strategies(id, levelId);
  else if (route === 'arcade' || (route === 'sfida' && id === 'arcade')) arcade(route === 'arcade' ? id : undefined);
  else if (route === 'sfida') freeMode(id === 'arcade-classico' ? 'arcade' : id);
  else map(id);
  sceneEntrance();
  goo.enterScene(host);
  animateCoins();
  audio.gesture('page');
}
