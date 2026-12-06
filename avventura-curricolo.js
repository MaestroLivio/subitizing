// Problemi nuovi, con dati espliciti: nessuna deduzione della consegna dal risultato.
export const LAB_VERSION = 2;
export const LAB_SKILLS = {
  foresta: ['cinquine', 'Comporre e riconoscere gruppi'],
  piazza: ['decine', 'Decine, unità e cambi'],
  ponti: ['tappa', 'Passare per la decina'],
  officina: ['sottrazione', 'Togliere e correggere'],
  mercato: ['euro', 'Pagamento e resto'],
  misure: ['massa', 'Comporre e confrontare masse'],
};
export const LAB_TOOLS = {
  nido: 'Nido e uova', cubi: 'Cubetti e barre', monete: 'Monete e banconote', bilancia: 'Bilancia e pesetti',
  collana: 'Collana', frame: 'Schieramento', abaco: 'Abaco', linea: 'Linea dei numeri',
  cristalli: 'Cristalli', pietre: 'Pietre del ponte', componenti: 'Componenti',
};
export function artifactFor(world, tier = 'base', phase = 0) {
  const stage = tier === 'alta' ? 2 : tier === 'media' ? 1 : tier === 'auto' ? Math.min(2, Math.floor(phase / 4)) : 0;
  return {
    foresta: ['nido', 'collana', 'frame'], piazza: ['cristalli', 'cubi', 'abaco'],
    ponti: ['pietre', 'cubi', 'linea'], officina: ['componenti', 'cubi', 'linea'],
    mercato: ['monete', 'monete', 'monete'], misure: ['bilancia', 'bilancia', 'bilancia'],
  }[world]?.[stage] || 'nido';
}
const sets = {
  foresta: [[5, 3], [5, 4], [6, 3], [7, 5], [8, 5], [9, 6], [7, 8], [8, 7], [9, 8], [6, 9], [8, 6], [9, 7]],
  piazza: [[12, 4], [21, 6], [32, 5], [18, 7], [26, 8], [37, 6], [28, 16], [36, 17], [47, 15], [38, 24], [46, 28], [57, 26]],
  ponti: [[8, 5], [7, 6], [9, 4], [18, 7], [27, 8], [36, 9], [28, 17], [37, 18], [46, 19], [48, 27], [56, 28], [67, 25]],
  officina: [[15, 5], [18, 6], [19, 7], [32, 8], [43, 7], [54, 9], [47, 29], [62, 29], [74, 38], [83, 47], [91, 56], [72, 39]],
  mercato: [[10, 6], [10, 7], [20, 12], [20, 13], [20, 16], [50, 27], [50, 28], [50, 36], [50, 39], [100, 64], [100, 73], [100, 86]],
  misure: [[12, 5], [21, 6], [32, 4], [38, 7], [46, 8], [57, 6], [68, 17], [76, 18], [85, 16], [142, 0], [168, 0], [204, 0]],
};
export function labProblem(world, variant = 0, tier = 'auto', scope = 'campagna') {
  world = LAB_SKILLS[world] ? world : 'foresta';
  const index = ((variant % 12) + 12) % 12;
  const shifted = tier === 'base' ? index % 3 : tier === 'media' ? 3 + index % 6 : tier === 'alta' ? 6 + index % 6 : index;
  const [a, b] = sets[world][shifted];
  const subtract = ['officina', 'mercato'].includes(world);
  const weigh = world === 'misure' && b === 0;
  const op = subtract ? '−' : '+';
  const [skill, label] = LAB_SKILLS[world];
  const people = { foresta: 'Olmo', piazza: 'Bit', ponti: 'Fiamma', officina: 'Nova', mercato: 'Cora', misure: 'Pico' };
  const first = world === 'foresta' ? `Ho ${a} uova arancioni nel mio nido.`
    : world === 'piazza' ? `Ho ${a} cristalli arancioni per il tram.`
    : world === 'ponti' ? `Ho ${a} pietre arancioni per il ponte.`
    : world === 'officina' ? `Ho ${a} componenti. Me ne servono ${b} per il motore.`
    : world === 'mercato' ? `Pago con ${a} euro. Il biglietto costa ${b} euro.`
    : weigh ? 'Ho un cofanetto. Non conosco ancora la sua massa.'
    : `Ho un carico di ${a} grammi e un altro di ${b} grammi.`;
  const second = world === 'foresta' ? `Io porto ${b} uova blu. Riuniamole: quante sono insieme?`
    : world === 'piazza' ? `Io porto ${b} cristalli blu. Quanti ne carichiamo insieme?`
    : world === 'ponti' ? `Io porto ${b} pietre blu. Passiamo per la prossima decina: quante pietre abbiamo insieme?`
    : world === 'officina' ? 'Ti aiuto a separare i componenti usati. Quanti ne rimangono?'
    : world === 'mercato' ? 'Ti aiuto a separare il prezzo. Quanto resta del pagamento?'
    : weigh ? 'Mettiamolo sulla bilancia. Posso scegliere io i pesetti e scrivere il conto?'
    : 'Li riunisco io. Qual è la massa complessiva?';
  const dialogue = [{ speaker: people[world], text: first }, { speaker: 'Milo', text: second }];
  const story = dialogue.map(turn => `${turn.speaker}: «${turn.text}»`).join(' ');
  const setup = world === 'mercato'
    ? 'Prendi il pagamento dal magazzino. Trascina il prezzo nel ripiano dei pezzi usati. Per cancellare, riporta il materiale in magazzino.'
    : weigh ? 'Tocca il cofanetto e i pesetti nel magazzino: vanno sui loro piatti. Puoi restituire un pezzo trascinandolo nel magazzino.'
    : subtract ? 'Prendi i componenti viola dal magazzino. Sposta quelli usati nel secondo ripiano. Per cancellare, riporta il materiale in magazzino.'
    : 'Tocca il materiale arancione o blu: va nel proprio carico. Puoi unirlo subito trascinandolo. Le barre rappresentano le decine, i pezzi sciolti le unità. Per cancellare, trascina nel magazzino.';
  return {
    id: `lab-${scope}-${world}-${index}-${tier}`, kind: 'lab', labVersion: LAB_VERSION,
    skillWorld: world, skill, label, a, b, operation: op, weigh,
    target: weigh ? a : subtract ? a - b : a + b,
    via: world === 'ponti' ? Math.ceil(a / 10) * 10 : null,
    tier, prompt: story, setup, dialogue,
    artifact: artifactFor(world, tier, index),
    tools: [artifactFor(world, tier, index)],
    hint: 'Confronta i dati della storia con i gruppi che hai preparato. Puoi cambiare idea, spostare troppo e tornare indietro.',
    explain: 'Il progetto e l’equazione raccontano la stessa storia. Il materiale rimane nel tuo diario.',
    voiceKey: `${world}-${shifted}`,
    phase: ['Scoperta', 'Consolidamento', 'Trasferimento'][index % 3],
  };
}
export function labMissionRounds(world, level, tier = 'auto') {
  const position = Math.max(0, world.levels?.findIndex(item => item.id === level.id) ?? 0);
  return Array.from({ length: 3 }, (_, i) => labProblem(world.id, position * 3 + i, tier));
}
// Distinte evidenze per dati e contesto, mai padronanza ottenuta ripetendo un ID.
export function recordLabEvidence(profile, round, supported) {
  const evidence = (profile.labMastery ||= {})[round.skill] ||= { examples: {} };
  const fingerprint = `${round.a}|${round.operation}|${round.b}|${round.weigh ? 'ignota' : round.phase}`;
  if (!supported || !evidence.examples[fingerprint]) evidence.examples[fingerprint] = supported ? 'guided' : 'independent';
  const independent = Object.values(evidence.examples).filter(value => value === 'independent').length;
  evidence.stage = independent >= 6 ? 'Padronanza in consolidamento' : independent >= 3 ? 'Sempre più autonomo' : 'Esplorazione';
  return evidence;
}
