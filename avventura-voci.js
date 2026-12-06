// Voce italiana registrata: coda cancellabile, un solo personaggio alla volta.
import { atlasVoiceLines } from './avventura-voce-testi.js';
export const VOICE_MANIFEST = 'data/avventura-voci-v2.json';
export function voiceCoverage(manifest) {
  const expected = atlasVoiceLines();
  const missing = expected.filter(line => {
    const recorded = manifest?.lines?.[line.id];
    return !recorded || recorded.spokenText !== line.spokenText || recorded.voice !== line.voice || recorded.language !== 'it';
  }).map(line => line.id);
  return { complete: missing.length === 0, expected: expected.length, available: expected.length-missing.length, missing };
}
export function recordedVoice(settings, duck = () => {}) {
  let manifest, pending, player, token=0, finish;
  async function load() {
    pending ||= fetch(VOICE_MANIFEST).then(r=>{if(!r.ok)throw new Error('Pacchetto vocale non disponibile');return r.json();})
      .then(data=>manifest=data).catch(()=>{pending=null;return null;});
    return manifest||pending;
  }
  function stop() {
    token++; player?.pause(); player=null;
    finish?.(true);finish=null;duck(false);
  }
  async function sequence(ids,onTurn=()=>{}) {
    stop();const request=token,prefs=settings();
    if(prefs.mute||prefs.voice===0)return true;
    let data=await load();
    if(request!==token)return true;
    if(data&&ids.some(id=>!data.lines[id])&&!ids.some(id=>/^number-(\d+)$/.test(id)&&Number(id.slice(7))>350)){
      manifest=null;pending=null;data=await load();
    }
    if(request!==token)return true;
    if(!data||ids.some(id=>!data.lines[id]))return false;
    duck(true);
    for(let i=0;i<ids.length;i++){
      if(request!==token)return true;
      const entry=data.lines[ids[i]];
      onTurn(i,entry);
      player=new Audio(entry.file);player.volume=Math.min(1,prefs.master*prefs.voice/10000);
      const played=await new Promise(resolve=>{
        finish=resolve;
        player.onended=()=>resolve(true);player.onerror=()=>resolve(false);
        player.play().catch(()=>resolve(false));
      });
      if(request!==token)return true;
      finish=null;
      if(!played){duck(false);return false;}
    }
    if(request===token)duck(false);
    return true;
  }
  function equation(text) {
    if(!/^[\d\s+−\-=<>]+$/.test(text))return Promise.resolve(false);
    const symbols={'+':'eq-plus','−':'eq-minus','-':'eq-minus','=':'eq-equal','<':'eq-less','>':'eq-greater'};
    const ids=(text.match(/\d+|[+−\-=<>]/g)||[]).map(word=>symbols[word]||`number-${Number(word)}`);
    return ids.length?sequence(ids):Promise.resolve(false);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {play:id=>sequence([id]),sequence,equation,stop,load};
}
