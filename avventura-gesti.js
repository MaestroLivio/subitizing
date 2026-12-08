// I gesti dell'Atlante: comparsa gommosa, scomparsa con esplosione, spostamento
// elastico, conteggi animati e pressione dei pulsanti.
//
// Tutto è deterministico: le particelle usano un PRNG con seed derivato dal
// pezzo o dall'evento, mai Math.random(). Con `motion: off` o
// `prefers-reduced-motion` le funzioni impostano lo stato finale e non creano
// nodi. Con `quality: low` (o `calm`) si riducono o si spengono le particelle.
//
// Il modulo non conosce i suoni: chi lo chiama decide quale gesto sonoro
// accompagnare. `bindPress` aggiunge la pressione al primo tocco dei pulsanti.

const prefersReduced = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
const bodyData = () => (typeof document !== 'undefined' && document.body?.dataset) || {};
export const motionOff = () => bodyData().avMotion === 'off' || prefersReduced();
export const lowQuality = () => bodyData().avQuality === 'low' || bodyData().avMotion === 'off';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  const value = String(text ?? 'atlante');
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Contatore innocuo: i collaudi possono verificare che i gesti partano davvero.
function tick() {
  globalThis.__avGestures = (globalThis.__avGestures || 0) + 1;
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// --- particelle -------------------------------------------------------------
const MAX_NODES = 28;
let liveNodes = 0;

function spawn(x, y, count, seed, options = {}) {
  if (motionOff() || count <= 0) return 0;
  if (lowQuality() && !options.force) count = Math.min(count, 4);
  const tier = document.body.dataset.avQuality === 'high' ? 14 : 9;
  count = Math.min(count, tier);
  const layer = document.createElement('span');
  layer.className = 'av-fx';
  layer.setAttribute('aria-hidden', 'true');
  const random = mulberry32(hashSeed(seed));
  const units = [];
  let added = 0;
  for (let i = 0; i < count && liveNodes + added < MAX_NODES; i++) {
    const angle = (random() * Math.PI * 2);
    const distance = 28 + random() * 54;
    const icon = document.createElement('i');
    icon.textContent = options.glyph || ['✦', '●', '✧', '◆'][i % 4];
    icon.style.left = `${x}px`;
    icon.style.top = `${y}px`;
    icon.style.setProperty('--fx-x', `${Math.cos(angle) * distance}px`);
    icon.style.setProperty('--fx-y', `${Math.sin(angle) * distance - 26}px`);
    icon.style.setProperty('--fx-rot', `${Math.round(random() * 240 - 120)}deg`);
    icon.style.setProperty('--fx-delay', `${Math.round(random() * 90)}ms`);
    icon.style.setProperty('--fx-color', options.color || ['#ffcd73', '#c9eea9', '#9fd8f5', '#f4badc'][i % 4]);
    layer.append(icon);
    units.push(icon);
    added++;
  }
  if (!added) return 0;
  liveNodes += added;
  document.body.append(layer);
  globalThis.setTimeout(() => {
    layer.remove();
    liveNodes = Math.max(0, liveNodes - added);
  }, 760);
  return added;
}

export function burstAt(el, options = {}) {
  if (!el) return 0;
  tick();
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width * (options.edge === 'left' ? .08 : options.edge === 'right' ? .92 : .5);
  const y = rect.top + rect.height * (options.edge ? .5 : .14);
  return spawn(x, y, options.count ?? 10, options.seed ?? el.className, options);
}

export function burstAtPoint(x, y, options = {}) {
  tick();
  return spawn(x, y, options.count ?? 10, options.seed ?? `${x},${y}`, options);
}

// --- gesti sugli elementi ---------------------------------------------------
function animate(el, keyframes, options) {
  if (!el) return null;
  tick();
  if (motionOff()) return null;
  try { return el.animate(keyframes, options); } catch { return null; }
}

// Comparsa: schiacciata, rimbalzo, assestamento. Usa la proprietà `scale` per
// non azzerare la trasformazione che posiziona il pezzo.
export function pop(el, options = {}) {
  const from = options.from ?? .8;
  const peak = options.peak ?? 1.07;
  const animation = animate(el, [
    { scale: `${from}`, opacity: .35, offset: 0 },
    { scale: `${peak}`, opacity: 1, offset: .68 },
    { scale: '1', opacity: 1, offset: 1 },
  ], {
    duration: options.duration ?? 300,
    delay: options.delay ?? 0,
    easing: 'cubic-bezier(.2, 1.7, .35, 1)',
    fill: 'both',
  });
  return animation?.finished?.catch?.(() => {}) ?? Promise.resolve();
}

// Sparizione: compressione e sgonfiata. Chi chiama decide se rimuovere il nodo.
export function puff(el, options = {}) {
  const animation = animate(el, [
    { scale: '1', opacity: 1, offset: 0 },
    { scale: '1.12', opacity: .9, offset: .32 },
    { scale: '.35', opacity: 0, offset: 1 },
  ], {
    duration: options.duration ?? 260,
    easing: 'cubic-bezier(.3, .8, .4, 1.2)',
    fill: 'both',
  });
  return animation?.finished?.catch?.(() => {}) ?? Promise.resolve();
}

export function wobble(el, options = {}) {
  return animate(el, [
    { rotate: '0deg' }, { rotate: `${options.angle ?? 2.6}deg` },
    { rotate: `${-(options.angle ?? 2.6)}deg` }, { rotate: '0deg' },
  ], { duration: options.duration ?? 340, easing: 'ease-in-out' });
}

export function press(el) {
  if (!el) return;
  tick();
  if (motionOff()) return;
  try {
    el.animate([{ scale: '.94' }, { scale: '1' }], {
      duration: 170, easing: 'cubic-bezier(.3, 1.6, .4, 1)',
    });
  } catch {}
}

// FLIP: anima l'elemento dalla posizione che aveva a quella nuova.
export function move(el, fromRect, options = {}) {
  if (!el || !fromRect) return;
  const to = el.getBoundingClientRect();
  const dx = fromRect.left - to.left, dy = fromRect.top - to.top;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
  const stretch = options.squash === false ? '1' : '1.06';
  animate(el, [
    { translate: `${dx}px ${dy}px`, scale: `${stretch}` },
    { translate: '0 0', scale: '1' },
  ], { duration: options.duration ?? 230, easing: 'cubic-bezier(.2, .9, .3, 1)' });
}

export function springTilt(el, degrees) {
  animate(el, [
    { rotate: '0deg' }, { rotate: `${degrees * 1.22}deg` },
    { rotate: `${degrees * .92}deg` }, { rotate: `${degrees}deg` },
  ], { duration: 520, easing: 'ease-out' });
}

// Conteggio animato: il numero sale o scende invece di cambiare di scatto.
export function countTo(el, from, to, options = {}) {
  if (!el) return Promise.resolve();
  const start = Number(from) || 0, end = Number(to) || 0;
  const format = options.format || (value => String(Math.round(value)));
  tick();
  if (motionOff() || start === end) { el.textContent = format(end); return Promise.resolve(); }
  const duration = options.duration ?? 360;
  return new Promise(resolve => {
    const began = performance.now();
    const step = now => {
      const t = clamp((now - began) / duration, 0, 1);
      const eased = 1 - (1 - t) ** 2;
      el.textContent = format(start + (end - start) * eased);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export function enterScene(root) {
  if (!root) return;
  tick();
  if (motionOff()) return;
  const first = root.querySelector('h1');
  if (first) pop(first, { from: .94, peak: 1.02, duration: 260, delay: 30 });
}

// Pressione gommosa su ogni pulsante, con delega unica. Il suono è fornito da
// chi chiama, così il modulo resta indipendente dall'audio.
export function bindPress(root, { sound, selector } = {}) {
  if (!root || root.dataset.gesti === 'on') return () => {};
  root.dataset.gesti = 'on';
  const targets = selector || 'button, a.av-button, .lav-item, .lav-color, .lav-tab, .lav-piece';
  const down = event => {
    if (event.button > 0) return;
    if (!root.classList?.contains('av-root') && !root.dataset.gestiAlways) return;
    const control = event.target.closest?.(targets);
    if (!control || control.disabled) return;
    press(control);
    sound?.('tap');
  };
  root.addEventListener('pointerdown', down, { passive: true });
  return () => {
    root.removeEventListener('pointerdown', down);
    delete root.dataset.gesti;
  };
}

export const goo = {
  pop, puff, wobble, press, move, springTilt, countTo, burstAt, burstAtPoint,
  enterScene, bindPress, motionOff, lowQuality, mulberry32, hashSeed,
};
