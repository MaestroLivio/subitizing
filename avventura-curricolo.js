// Problemi nuovi, con dati espliciti: nessuna deduzione della consegna dal risultato.
export const LAB_VERSION = 1;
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
};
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
  const story = world === 'foresta' ? `Olmo custodisce ${a} uova arancioni. Milo porta ${b} uova blu. Riunisci le uova nel nido del viaggio. Quante sono insieme?`
    : world === 'piazza' ? `Il tram di Bit trasporta ${a} cristalli arancioni. Al deposito arrivano ${b} cristalli blu. Prepara il carico riunito. Quanti cristalli partono?`
    : world === 'ponti' ? `Fiamma ha ${a} pietre arancioni e riceve ${b} pietre blu. Prepara il carico passando per la prossima decina. Quante pietre ha in tutto?`
    : world === 'officina' ? `Nova ha ${a} componenti. Ne usa ${b} per il motore. Metti da parte quelli usati. Quanti componenti rimangono?`
    : world === 'mercato' ? `Cora paga con ${a} euro. Il biglietto costa ${b} euro. Separa il prezzo dal denaro consegnato. Quanto resta?`
    : weigh ? 'Pico ha un cofanetto di massa sconosciuta. Mettilo sulla bilancia e componi i pesetti sull’altro piatto. Trova la massa e scrivi la somma dei pesetti.'
    : `Pico prepara due carichi: ${a} grammi e ${b} grammi. Componi i carichi e riuniscili. Qual è la massa complessiva?`;
  const setup = world === 'mercato'
    ? 'Scegli il banco delle monete. Prepara il denaro del pagamento nel primo ripiano; durante il lavoro sposta il prezzo nel ripiano dei pezzi usati.'
    : weigh ? 'Scegli la bilancia. Prendi il cofanetto e appoggialo sul piatto sinistro; prepara tu i pesetti sul piatto destro.'
    : subtract ? 'Scegli un artefatto. Rappresenta il carico iniziale nel ripiano arancione. Durante il lavoro sposta nel ripiano dei pezzi usati ciò che serve al motore.'
    : 'Scegli un artefatto. Rappresenta il primo carico in arancione e il secondo in blu. Con i cubetti usa barre per le decine e cubetti per le unità, mantenendo il colore di ogni carico. Poi lavora sui tuoi gruppi.';
  return {
    id: `lab-${scope}-${world}-${index}-${tier}`, kind: 'lab', labVersion: LAB_VERSION,
    skillWorld: world, skill, label, a, b, operation: op, weigh,
    target: weigh ? a : subtract ? a - b : a + b,
    via: world === 'ponti' ? Math.ceil(a / 10) * 10 : null,
    tier, prompt: story, setup,
    tools: world === 'mercato' ? ['monete'] : world === 'misure' ? ['bilancia'] : world === 'foresta' ? ['nido', 'cubi'] : ['cubi'],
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
