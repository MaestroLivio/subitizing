// Le registrazioni VoiceStudio hanno priorità; nessuna generazione in rete nel gioco.
export function recordedVoice(settings, duck = () => {}) {
  let manifest, pending, player, token = 0;
  async function load() {
    pending ||= fetch('data/avventura-voci.json').then(response => {
      if (!response.ok) throw new Error('Pacchetto vocale non disponibile');
      return response.json();
    }).then(data => manifest = data).catch(() => null);
    return manifest || pending;
  }
  function stop() {
    token++; player?.pause(); player = null; duck(false);
  }
  async function play(id) {
    stop();
    const request = token, prefs = settings();
    if (prefs.mute || prefs.voice === 0) return false;
    const data = await load();
    if (request !== token || !data?.lines[id]) return false;
    const entry = data.lines[id];
    player = new Audio(entry.file);
    player.volume = Math.min(1, prefs.master * prefs.voice / 10000);
    player.onended = player.onerror = () => { if (request === token) duck(false); };
    duck(true);
    try { await player.play(); return true; } catch { duck(false); return false; }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { play, stop, load };
}
