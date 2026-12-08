import { ACHIEVEMENTS, COMBOS, DEFAULT_SETTINGS, ITEMS, MASCOTS, REWARDS, WORLDS } from './avventura-dati.js';
import { TAPS, tapOpen } from './avventura-tappe.js';
import { LAB_VERSION } from './avventura-curricolo.js';

const KEY = 'cdd-avventura-v1';
export const TAP_VERSION = 2;

// Vecchi id delle missioni (4 per mondo) verso le tappe nuove, quando esiste un
// equivalente. Un id senza equivalente resta un passo storico e non sblocca
// nulla: i progressi non si perdono comunque.
const LEGACY_TAPS = {
  foresta: { semi: 'cesto', creatura: 'fila', muschi: 'muschi', lanterna: 'albero' },
  piazza: { barre: 'chiave', binari: 'tram', facciata: 'facciata', torre: 'grande-torre' },
  ponti: { arcata: 'arcata', fiume: 'fiume', codice: 'sosta', sospeso: 'sospeso' },
  officina: { motore: 'motore', rotaie: 'rotaie', 'altra-via': 'comodo', macchina: 'grande-macchina' },
  mercato: { banco: 'banco', resto: 'resto', ricevuta: 'ricevuta', battello: 'grande-battello' },
  misure: { sacca: 'sacca', pesetti: 'pesetti', 'misure-in-fila': 'confronta', calibra: 'grande-bilancia' },
};

export function migrateTaps(profile) {
  if ((profile.tapVersion || 0) >= TAP_VERSION) return false;
  const move = (source, from, to) => {
    if (!source || !source[from] || source[to]) return;
    source[to] = source[from];
    delete source[from];
  };
  for (const [worldId, map] of Object.entries(LEGACY_TAPS)) {
    for (const [oldId, newId] of Object.entries(map)) {
      if (!TAPS[worldId]?.some(tap => tap.id === newId)) continue;
      move(profile.steps, `${worldId}/${oldId}`, `${worldId}/${newId}`);
      move(profile.sessions, `${worldId}/${oldId}`, `${worldId}/${newId}`);
    }
  }
  // Le lezioni erano per lezione condivisa: ora si registrano per tappa. Le
  // vecchie evidenze restano, la nuova chiave parte vuota.
  profile.lessons ||= {};
  profile.tapVersion = TAP_VERSION;
  return true;
}
export const gameEvents = new EventTarget();
const defaultProfile = (id, name) => ({
  id, name, mascot: 'milo', accessory: '', decor: [], xp: 0, coins: 0, record: 0,
  steps: {}, earned: {}, sessions: {}, skills: {}, inventory: ['milo'], chests: {},
  progress: { recovered: 0, improved: 0, reviews: 0, dates: {} }, achievements: {},
  settings: { ...DEFAULT_SETTINGS }, assignment: '', currentWorld: WORLDS[0].id,
  tapVersion: TAP_VERSION, lessons: {},
});
const initial = () => ({ active: 'base', profiles: [defaultProfile('base', 'Esploratore')] });

export function createGameStore(storage) {
  let state = initial();
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (saved?.profiles?.some(profile => profile.id === saved.active)) {
      state = saved;
      for (const profile of state.profiles) {
        profile.settings = { ...DEFAULT_SETTINGS, ...profile.settings };
        migrateTaps(profile);
      }
    }
  } catch {}

  const active = () => state.profiles.find(profile => profile.id === state.active);
  const commit = events => {
    try { storage.setItem(KEY, JSON.stringify(state)); }
    catch { gameEvents.dispatchEvent(new CustomEvent('SAVE_FAILED')); }
    for (const [type, detail] of events || []) gameEvents.dispatchEvent(new CustomEvent(type, { detail }));
  };
  const legacyKey = key => state.active === 'base' ? key : `cdd-profilo-${state.active}:${key}`;
  return {
    profile: active,
    profiles: () => state.profiles,
    update(fn) {
      const profile = active();
      const events = fn(profile) || [];
      const found = metrics(profile);
      for (const goal of ACHIEVEMENTS) {
        if (!profile.achievements[goal.id] && found[goal.metric] >= goal.value) {
          profile.achievements[goal.id] = true;
          events.push(['ACHIEVEMENT_UNLOCKED', goal]);
        }
      }
      commit(events);
    },
    create(name) {
      const clean = name.trim().slice(0, 24);
      if (!clean || state.profiles.length >= 12) return false;
      const id = globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${state.profiles.length}`;
      state.profiles.push(defaultProfile(id, clean));
      state.active = id;
      commit();
      return true;
    },
    switchTo(id) {
      if (!state.profiles.some(profile => profile.id === id)) return;
      state.active = id;
      commit();
    },
    oldRead(key) { try { return JSON.parse(storage.getItem(legacyKey(key))); } catch { return null; } },
    resetProgress() {
      const profile = active();
      const fresh = defaultProfile(profile.id, profile.name);
      fresh.settings = { ...profile.settings };
      state.profiles[state.profiles.indexOf(profile)] = fresh;
      commit();
    },
    oldWrite(key, value) { try { storage.setItem(legacyKey(key), JSON.stringify(value)); } catch {} },
    oldRemove(key) { try { storage.removeItem(legacyKey(key)); } catch {} },
  };
}

export const sessionKey = (world, level) => `${world.id}/${level.id}`;
const caps = world => world.taps?.length ? world.taps : world.levels;
const finalTap = world => caps(world).find(item => item.kind === 'boss' || item.boss);
const bossesOf = world => [finalTap(world), ...(world.levels || []).filter(item => item.boss)].filter(Boolean);
const bossDone = (profile, world) => bossesOf(world).some(item => profile.steps?.[sessionKey(world, item)]);

export function worldOpen(profile, world) {
  const index = WORLDS.indexOf(world);
  return index < 1 || profile.assignment === world.id ||
    bossDone(profile, WORLDS[index - 1]);
}
export function levelOpen(profile, world, level) {
  if (!worldOpen(profile, world)) return false;
  if (level.kind) return tapOpen(profile, world.id, level);
  if(profile.steps[sessionKey(world,level)]||profile.sessions[sessionKey(world,level)]?.started)return true;
  const levels = level.kind ? caps(world) : (world.levels.includes(level) ? world.levels : caps(world));
  const index=levels.indexOf(level);
  const prerequisites=index===0?[]:level.boss?levels.slice(1,-1):[levels[0]];
  return prerequisites.every(item => profile.steps[sessionKey(world, item)]);
}

export const rankFor = xp => 1 + Math.floor(xp / REWARDS.rank);
export const starsFor = (first, count, assisted) => first === count && !assisted ? 3 : first / count >= .5 ? 2 : 1;
export const comboTier = count => COMBOS.findLast(([threshold]) => count >= threshold);
export const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const blankRun = () => ({ index: 0, first: 0, errors: 0, hints: 0, combo: 0, best: 0,
  itemErrors: 0, itemHints: 0, xp: 0, coins: 0, input: {}, feedback: '', waiting: false, newRecord: false,
  labVersion: LAB_VERSION, tapVersion: TAP_VERSION, lessonsDone: {} });

// Per la mappa: la tappa è aperta? Il tutorial fatto/saltato?
export const tapLesson = (profile, worldId, tapId) => profile.lessons?.[`${worldId}/${tapId}`] || '';
export function markTapLesson(profile, worldId, tapId, state = 'done') {
  (profile.lessons ||= {})[`${worldId}/${tapId}`] = state;
}
export { tapOpen };

export function startRun(profile, key) {
  return profile.sessions[key] ||= blankRun();
}

// Gli errori e gli aiuti modificano la stima di padronanza, non tolgono premi.
export function submitAnswer(profile, key, session, { correct, world, round, final, review, combo, graded = true, reason = 'result' }) {
  if (session.waiting || session.finished) return [];
  if (!graded) {
    session.ungraded = (session.ungraded || 0) + 1;
    session.waiting = true;
    session.review = review;
    session.last = final;
    return [['PRACTICE_REVIEWED', { world, round: round.id }]];
  }
  const learning = profile.skills[`${world}/${round.kind}`] ||= { first: 0, solved: 0, errors: 0, support: 0 };
  if (!correct) {
    learning.errors++;
    learning.reasons ||= {};
    learning.reasons[reason] = (learning.reasons[reason] || 0) + 1;
    session.errors++;
    session.itemErrors++;
    if (reason !== 'result' || !session.practiceIssue) session.practiceIssue = { world, reason };
    const hadCombo = session.combo;
    session.combo = 0;
    return [['ANSWER_INCORRECT'], ...(hadCombo ? [['COMBO_ENDED']] : [])];
  }
  learning.solved++;
  session.practiceWorld = world;
  learning.support += session.itemHints;
  const independent = !session.itemErrors && !session.itemHints;
  if (independent) {
    session.first++;
    learning.first++;
  }
  const events = [['ANSWER_CORRECT', { recovered: !independent }]];
  const tierBefore = comboTier(profile.record);
  if (combo && independent) {
    session.combo++;
    session.best = Math.max(session.best, session.combo);
    if (session.combo > 1) events.push(['COMBO_INCREASED', session.combo]);
    const milestone = COMBOS.find(([threshold]) => threshold === session.combo);
    if (milestone) events.push(['COMBO_COMPLETED', { tier: milestone, count: session.combo }]);
    if (session.combo > profile.record) {
      profile.record = session.combo;
      if (session.combo > 1) {
        session.newRecord = true;
        if (comboTier(profile.record) !== tierBefore) events.push(['PERSONAL_RECORD', session.combo]);
      }
    }
  } else {
    session.combo = 0;
  }
  const flag = `${key}#${key.startsWith('libero/serie-') ? round.id : session.index}`;
  const past = profile.earned[flag];
  const recovered = session.itemErrors > 0;
  if (recovered && !past) profile.progress.recovered++;
  if (!past || (independent && past === 'supported')) {
    const xp = (!past ? REWARDS.answer : REWARDS.recovered) + (recovered ? REWARDS.recovered : 0) +
      (comboTier(session.combo)?.[2] || 0);
    award(profile, session, xp, 0, events);
    profile.earned[flag] = independent ? 'first' : 'supported';
    if (past) events.push(['MASTERY_IMPROVED', world]);
  }
  session.waiting = true;
  session.review = review;
  session.last = final;
  return events;
}

export function unlockStrategyItem(profile, id) {
  const item = ITEMS.find(entry => entry.id === id && entry.strategy);
  if (!item || profile.inventory.includes(id)) return [];
  profile.inventory.push(id);
  return [['ITEM_UNLOCKED', item]];
}

function award(profile, session, xp, coins, events) {
  const rank = rankFor(profile.xp);
  profile.xp += xp;
  profile.coins += coins;
  session.xp += xp;
  session.coins += coins;
  if (xp) events.push(['XP_GAINED', xp]);
  if (coins) events.push(['COIN_EARNED', coins]);
  if (rankFor(profile.xp) > rank) events.push(['LEVEL_UP', rankFor(profile.xp)]);
}

export function advanceRun(profile, key, session) {
  if (!session.waiting || session.finished) return [];
  session.waiting = false;
  session.feedback = '';
  session.input = {};
  session.answerError = false; session.errorReason = null; session.errorField = null;
  session.itemErrors = 0;
  session.itemHints = 0;
  session.index++;
  if (!session.last) return [];
  const previous = profile.steps[key];
  const assessed = session.index - (session.ungraded || 0);
  const stars = assessed ? starsFor(session.first, assessed, session.hints) : 1;
  const added = Math.max(0, stars - (previous?.stars || 0));
  const events = [['MISSION_COMPLETED', { key, stars }]];
  if (!previous) {
    const [worldId, levelId] = key.split('/');
    const index = WORLDS.findIndex(world => world.id === worldId);
    const next = index >= 0 && WORLDS[index + 1];
    if (next && WORLDS[index].levels.some(level => level.boss && level.id === levelId)) {
      events.push(['WORLD_UNLOCKED', next.id]);
    }
  }
  if (added) events.push(['STAR_EARNED', added]);
  if (previous && added) profile.progress.improved++;
  profile.steps[key] = { stars: Math.max(previous?.stars || 0, stars), attempts: (previous?.attempts || 0) + 1 };
  if (key.startsWith('libero/arcade-')) {
    const tier = session.difficulty || 'auto';
    const tiers = previous?.tiers || {};
    profile.steps[key].tiers = { ...tiers, [tier]: Math.max(tiers[tier] || 0, stars) };
    profile.steps[key].best = Math.max(previous?.best || 0, session.best);
  }
  const strategy = /^libero\/strategia-([a-z]+)-([0-2])$/.exec(key);
  if (strategy) {
    const [, id, variant] = strategy;
    const evidence = (profile.strategyEvidence ||= {})[id] ||= {};
    if (evidence[variant] !== 'independent') evidence[variant] = stars === 3 ? 'independent' : 'guided';
    if (Object.values(evidence).filter(value => value === 'independent').length >= 2) {
      events.push(...unlockStrategyItem(profile, `strategia-${id}`));
    }
  }
  if (session.review) profile.progress.reviews++;
  const date = profile.progress.dates[dateKey()] ||= { missions: 0, reviews: 0, stars: 0 };
  date.missions++;
  date.reviews += Number(Boolean(session.review));
  date.stars += added;
  if (assessed) award(profile, session, (previous ? 0 : REWARDS.mission) + added * 2, added * REWARDS.star, events);
  session.finished = true;
  session.stars = stars;
  return events;
}

export function openChest(profile, world) {
  if (!bossDone(profile, world) || profile.chests[world.id]) return [];
  profile.chests[world.id] = true;
  profile.coins += REWARDS.chest;
  return [['ITEM_UNLOCKED', { id: world.id }], ['COIN_EARNED', REWARDS.chest], ['CHEST_OPENED', world.id]];
}

export function buyOrEquip(profile, id) {
  const mascot = MASCOTS.find(item => item.id === id);
  const item = mascot || ITEMS.find(entry => entry.id === id);
  if (!item) return [];
  const owned = profile.inventory.includes(id);
  if (!owned && (item.strategy || profile.coins < item.cost)) return [];
  if (!owned) {
    profile.coins -= item.cost;
    profile.inventory.push(id);
  }
  if (mascot) profile.mascot = id;
  else if (item.kind === 'accessory') profile.accessory = profile.accessory === id ? '' : id;
  else profile.decor = profile.decor.includes(id) ? profile.decor.filter(entry => entry !== id) : [...profile.decor, id];
  return owned ? [] : [['ITEM_UNLOCKED', item]];
}

export function metrics(profile) {
  const steps = Object.entries(profile.steps).filter(([id]) => !id.startsWith('libero/'));
  const bosses = WORLDS.filter(world => world.levels.some(level => level.boss && profile.steps[sessionKey(world, level)])).length;
  return {
    steps: steps.length, stars: steps.reduce((total, [, step]) => total + step.stars, 0),
    perfect: steps.filter(([, step]) => step.stars === 3).length,
    record: profile.record, improved: profile.progress.improved, reviews: profile.progress.reviews,
    bosses, items: profile.inventory.length - 1, worlds: bosses, recovered: profile.progress.recovered,
  };
}
