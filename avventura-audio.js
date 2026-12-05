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
    utterance.volume = settings().voice * settings().master / 10000;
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
    unlock, cue, speak,
    world(world, silent) { sequence = world?.notes || []; trackWorld = world?.id || 'foresta'; index = 0; relaxed = silent; music(); },
    video(enabled) { playing = enabled; },
    leave() { playing = false; narration = false; sequence = []; relaxed = false; music(); globalThis.speechSynthesis?.cancel(); },
  };
}
