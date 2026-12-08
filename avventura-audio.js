import { gameEvents } from './avventura-stato.js';

const melodies = {
  ANSWER_CORRECT: [69, 76], ANSWER_INCORRECT: [60, 62], COMBO_COMPLETED: [60, 67, 72, 76],
  MISSION_COMPLETED: [60, 64, 67, 72], CHEST_OPENED: [67, 71, 74, 79],
  ITEM_UNLOCKED: [64, 71, 76], PERSONAL_RECORD: [67, 72, 79], LEVEL_UP: [62, 67, 74],
  select: [72], navigate: [62, 69], pause: [67], open: [64, 72],
};

export function gameAudio(settings) {
  let context;
  let playing = false;
  let lastEffect = 0;
  let lastGesture = 0;
  let musicClock;
  let sequence = [];
  let index = 0;
  let narration = false;
  let track;
  let trackWorld = 'foresta';
let relaxed = false;
  let pending;
  const priority = ['ANSWER_INCORRECT', 'ANSWER_CORRECT', 'ITEM_UNLOCKED', 'LEVEL_UP', 'COMBO_COMPLETED', 'PERSONAL_RECORD', 'MISSION_COMPLETED', 'CHEST_OPENED'];

  function unlock() {
    const prefs = settings();
    if (prefs.mute || prefs.calm || relaxed) return;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    context ||= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    music();
  }

  function notes(melody, volume, length = .15, offset = 0, tone = 'sine') {
    if (context?.state !== 'running' || volume <= 0) return;
    const start = context.currentTime + .012;
    melody.forEach((value, i) => {
      const time = start + length * .53 * i;
      const note = context.createOscillator();
      const gain = context.createGain();
      note.type = tone;
      note.frequency.value = 440 * 2 ** ((value + offset - 69) / 12);
      gain.gain.setValueAtTime(.0001, time);
      gain.gain.exponentialRampToValueAtTime(volume, time + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, time + length);
      note.connect(gain).connect(context.destination);
      note.onended = () => { note.disconnect(); gain.disconnect(); };
      note.start(time);
      note.stop(time + length + .01);
    });
  }

  // I gesti dell'interfaccia: suoni brevissimi (40–180 ms) sintetizzati qui,
  // nessun file nuovo. Stanno sotto la voce e si assottigliano se i gesti si
  // susseguono (rate limit adattivo, non solo fisso).
  const GESTURE_GAP = 80;

  function ensure() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    context ||= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }

  function blip(frequency, length, tone = 'sine', volume = .08, slide) {
    const start = context.currentTime + .008;
    const note = context.createOscillator();
    const gain = context.createGain();
    note.type = tone;
    note.frequency.setValueAtTime(frequency, start);
    if (slide) note.frequency.exponentialRampToValueAtTime(Math.max(40, slide), start + length);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(.02, length * .3));
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    note.connect(gain).connect(context.destination);
    note.onended = () => { note.disconnect(); gain.disconnect(); };
    note.start(start);
    note.stop(start + length + .012);
  }

  function breath(length, volume, { type = 'lowpass', frequency = 700, sweep, q = 1 } = {}) {
    const rate = context.sampleRate, frames = Math.max(1, Math.floor(rate * length));
    const buffer = context.createBuffer(1, frames, rate);
    const data = buffer.getChannelData(0);
    let seed = 0x9e3779b9;
    for (let i = 0; i < frames; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296 * 2 - 1) * (1 - i / frames);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(frequency, context.currentTime);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(Math.max(80, sweep), context.currentTime + length);
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + length);
    source.connect(filter).connect(gain).connect(context.destination);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start();
  }

  function gesture(name) {
    const prefs = settings();
    if (prefs.mute || prefs.calm || relaxed || document.hidden) return;
    const now = performance.now();
    if (now - lastGesture < GESTURE_GAP) return;
    if (!ensure() || context.state !== 'running') return;
    lastGesture = now;
    const volume = Math.min(.18, .17 * prefs.master * prefs.effects / 10000) *
      (playing || narration ? .35 : 1);
    if (volume <= .001) return;
    switch (name) {
      case 'tap': blip(880, .045, 'triangle', volume * .55); break;
      case 'pop': blip(520, .09, 'sine', volume, 760); break;
      case 'squish': breath(.07, volume * .6, { frequency: 620 }); blip(180, .08, 'sine', volume * .5, 120); break;
      case 'splat': blip(330, .09, 'triangle', volume, 180); blip(200, .12, 'triangle', volume * .7, 120); breath(.08, volume * .35); break;
      case 'clack': blip(1100, .03, 'square', volume * .35); breath(.03, volume * .3, { type: 'highpass', frequency: 2200 }); break;
      case 'coin': blip(988, .06, 'triangle', volume * .8); blip(1320, .12, 'triangle', volume * .8); break;
      case 'whoosh': breath(.14, volume * .5, { frequency: 300, sweep: 1400, type: 'bandpass', q: .8 }); break;
      case 'boing': blip(220, .16, 'triangle', volume * .8, 420); break;
      case 'chime': blip(784, .1, 'sine', volume * .8); blip(1175, .2, 'sine', volume * .6); break;
      case 'poof': breath(.1, volume * .5, { frequency: 900, sweep: 180 }); blip(400, .12, 'sine', volume * .5, 90); break;
      case 'page': breath(.09, volume * .45, { type: 'highpass', frequency: 1800 }); break;
      case 'sparkle': blip(1047, .07, 'sine', volume * .6); blip(1319, .08, 'sine', volume * .55); blip(1568, .16, 'sine', volume * .5); break;
      default: blip(660, .05, 'triangle', volume * .5);
    }
  }

  function cue(type, offset = 0) {
    const prefs = settings();
    const now = performance.now();
    if (prefs.mute || prefs.calm || relaxed || document.hidden || now - lastEffect < 130) return;
    if (!melodies[type]) return;
    lastEffect = now;
    notes(melodies[type], .17 * prefs.master * prefs.effects / 10000 * (playing || narration ? .25 : 1), .16, offset, 'triangle');
  }

  function music() {
    clearInterval(musicClock);
    const wanted = settings().musicTrack || 'world';
    const file = wanted === 'world' ? (['piazza', 'mercato'].includes(trackWorld) ? 'life-of-riley' : 'carefree') : wanted;
    if (!track || !track.src.endsWith(`/${file}.mp3`)) {
      track?.pause();
      track = new Audio(`assets/musica/${['carefree', 'life-of-riley', 'monkeys'].includes(file) ? file : 'carefree'}.mp3`);
      track.loop = true; track.preload = 'none';
    }
    const update = () => {
      const prefs = settings();
      if (prefs.mute || prefs.calm || relaxed || !prefs.soundtrack || document.hidden || !sequence.length) { track.pause(); return; }
      track.volume = Math.min(1, prefs.master * prefs.music / 10000 * (playing || narration ? .12 : .55));
      if (track.paused) track.play().catch(() => {});
    };
    update();
    musicClock = setInterval(update, 350);
  }

  function speak(text) {
    if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance || settings().mute) return false;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    utterance.rate = .91;
    utterance.volume = Math.min(1, (settings().voice ?? 100) * (settings().master ?? 75) / 10000);
    narration = true;
    utterance.onend = utterance.onerror = () => { narration = false; };
    speechSynthesis.speak(utterance);
    return true;
  }

  for (const type of Object.keys(melodies).filter(key => /^[A-Z]/.test(key))) {
    gameEvents.addEventListener(type, event => {
      if (!pending) queueMicrotask(() => {
        cue(pending.type, pending.offset);
        pending = null;
      });
      if (!pending || priority.indexOf(type) > priority.indexOf(pending.type)) {
        pending = { type, offset: type === 'COMBO_COMPLETED' ? event.detail.tier[2] : 0 };
      }
      if (type === 'ANSWER_CORRECT' && settings().haptics && !settings().calm && !relaxed) navigator.vibrate?.(16);
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) context?.suspend().catch(() => {});
    else if (context) unlock();
    music();
  });
  return {
    unlock, cue, gesture, speak,
    world(world, silent) { sequence = world?.notes || []; trackWorld = world?.id || 'foresta'; index = 0; relaxed = silent; music(); },
    video(enabled) { playing = enabled; },
    leave() { playing = false; narration = false; sequence = []; relaxed = false; music(); globalThis.speechSynthesis?.cancel(); },
  };
}
