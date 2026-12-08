import { dialogueVoiceLines, TEEN_CAST, ATLAS_CAST } from './avventura-dialoghi.js';
import { fiabaVoiceLines } from './avventura-fiaba.js';
import { labProblem } from './avventura-curricolo.js';
import { tapRounds } from './avventura-tappe.js';
import { WORLDS } from './avventura-dati.js';

// Evita il prestito inglese "file": nei testi didattici significa righe.
export const italianSpeech = text => String(text).normalize('NFC').replace(/\bfile\b/gi, 'righe');

// Forme approvate nell’ascolto OmniVoice. La grafia del dialogo resta in `text`.
export const italianPronunciation = text => italianSpeech(text)
  .replace(/(?<![\p{L}\p{N}])I(?=\s+\p{L})/gu, 'Ì')
  .replace(/\blucciol([ae])\b/gi, (word, ending) => `${word[0] === 'L' ? 'L' : 'l'}ùcciol${ending}`)
  .replace(/\bMilo\b/g, 'Mìlo')
  .replace(/\bLuce\b/g, 'Lùce');

export function atlasVoiceLines() {
  const lines = [...dialogueVoiceLines(WORLDS), ...fiabaVoiceLines()];
  for (const world of WORLDS) {
    for (const tier of ['auto', 'base', 'media', 'alta']) for (let i = 0; i < 12; i++) {
      const round = labProblem(world.id, i, tier);
      lines.push(...round.dialogue.map((turn, n) => ({
        id: `problem-${round.voiceKey}-${n}`, ...turn, voice: TEEN_CAST[turn.speaker],
      })));
      lines.push({ id: round.setupKey,
        speaker: world.guide, text: round.setup, voice: TEEN_CAST[world.guide] });
    }
  }
  // Le 78 tappe hanno prove con numeri propri: le loro consegne e i loro turni
  // vanno letti come quelli delle missioni d'esempio, altrimenti «Ascolta» non
  // avrebbe la registrazione della domanda appena mostrata.
  const tapLine = (round, guide) => {
    if (!round || round.kind !== 'lab') return;
    round.dialogue.forEach((turn, n) => lines.push({
      id: `problem-${round.voiceKey}-${n}`, ...turn, voice: TEEN_CAST[turn.speaker],
    }));
    lines.push({ id: round.setupKey, speaker: guide, text: round.setup, voice: TEEN_CAST[guide] });
  };
  for (const world of WORLDS) for (const tap of world.taps || []) {
    for (const round of tapRounds(world.id, tap, 'base')) tapLine(round, world.guide);
  }
  const common = {
    welcome: 'Ciao, sono Milo! Vuoi esplorare l’Atlante con me? Scegli una missione: possiamo decidere insieme quale strada seguire.',
    register: 'Scrivi qui il conto. Io tengo il materiale sul banco: puoi cambiarlo quando vuoi.',
    work: 'Possiamo lavorare subito. Prendi il materiale e unisci o separa i carichi. Per cancellare, riporta un pezzo in magazzino.',
    revision: 'Confrontiamo il progetto con i dati e con il conto. Possiamo cambiare idea: io resto qui con te.',
    success: 'Il tuo progetto e il conto raccontano la stessa cosa. Andiamo a mostrarli alla squadra!',
    together: 'Vuoi provare un’altra strada? Io posso ascoltare il tuo ragionamento.',
    split: 'Vuoi aprire un gruppo? Toccalo e poi scegli il simbolo con le frecce che si separano.',
    group: 'Vuoi formare una decina? Tocca i pezzi dello stesso colore e scegli il simbolo del gruppo.',
    warehouse: 'Il magazzino è qui. Puoi riportarci un pezzo trascinandolo, oppure toccare il pezzo e poi questo ripiano.',
    pause: 'Ti aspetto qui. Il tuo progetto rimane sul banco.',
    'eq-plus': 'più', 'eq-minus': 'meno', 'eq-equal': 'uguale',
    'eq-less': 'minore di', 'eq-greater': 'maggiore di',
  };
  for (const [id, text] of Object.entries(common)) lines.push({ id, text, speaker: 'Milo', voice: TEEN_CAST.Milo });
  // Dominio dei problemi attivi. Fuori dominio non si inventano registrazioni.
  for (let n = 0; n <= 350; n++) lines.push({ id: `number-${n}`, text: String(n), speaker: 'Milo', voice: TEEN_CAST.Milo });
  return [...new Map(lines.map(line => {
    const cast = ATLAS_CAST[line.speaker] || ATLAS_CAST.Milo;
    return [line.id, { ...line, voice: cast.voice, seed: cast.seed,
      spokenText: italianSpeech(line.text), language: 'it' }];
  })).values()];
}
