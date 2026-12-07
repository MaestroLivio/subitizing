// Problemi nuovi, con dati espliciti: nessuna deduzione della consegna dal risultato.
// Il materiale e la situazione cambiano a ogni variante; i numeri restano ancorati
// ad alcuni fatti da ricordare e variano per difficoltà.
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

// Ogni materiale porta con sé il nome delle parti: il testo della storia e il
// disegno del banco devono raccontare la stessa cosa.
const MATERIALS = {
  nido: { tool: 'nido', one: 'uovo', many: 'uova', container: 'nido', colorA: 'arancioni', colorB: 'blu' },
  collana: { tool: 'collana', one: 'perlina', many: 'perline', container: 'collana', colorA: 'arancioni', colorB: 'blu' },
  frame: { tool: 'frame', one: 'tessera', many: 'tessere', container: 'vassoio', colorA: 'arancioni', colorB: 'blu' },
  cristalli: { tool: 'cristalli', one: 'cristallo', many: 'cristalli', container: 'carico', colorA: 'arancioni', colorB: 'blu' },
  cubi_piazza: { tool: 'cubi', one: 'cubetto', many: 'cubetti', container: 'carico', colorA: 'arancioni', colorB: 'blu' },
  abaco: { tool: 'abaco', one: 'gettone', many: 'gettoni', container: 'abaco', colorA: 'arancioni', colorB: 'blu' },
  pietre: { tool: 'pietre', one: 'pietra', many: 'pietre', container: 'ponte', colorA: 'arancioni', colorB: 'blu' },
  cubi_ponti: { tool: 'cubi', one: 'asse', many: 'assi', container: 'passerella', colorA: 'arancioni', colorB: 'blu' },
  linea_ponti: { tool: 'linea', one: 'passo', many: 'passi', container: 'sentiero', colorA: 'arancioni', colorB: 'blu' },
  componenti: { tool: 'componenti', one: 'ingranaggio', many: 'ingranaggi', container: 'vassoio', colorA: 'viola', colorB: 'blu' },
  cubi_officina: { tool: 'cubi', one: 'bullone', many: 'bulloni', container: 'cassetta', colorA: 'viola', colorB: 'blu' },
  linea_officina: { tool: 'linea', one: 'salto', many: 'salti', container: 'binario', colorA: 'viola', colorB: 'blu' },
  monete: { tool: 'monete', one: 'euro', many: 'euro', container: 'cassa', colorA: 'del pagamento', colorB: 'del prezzo' },
  bilancia: { tool: 'bilancia', one: 'pesetto', many: 'pesetti', container: 'bilancia', colorA: 'del carico', colorB: 'di prova' },
};

// La rotazione è deterministica e legata all'indice della variante: la stessa
// missione non mostra sempre uova, cristalli o pietre.
const ARTIFACTS = {
  foresta: ['nido', 'collana', 'frame', 'nido', 'frame', 'collana', 'nido', 'collana', 'frame', 'nido', 'collana', 'frame'],
  piazza: ['cristalli', 'cubi_piazza', 'abaco', 'cristalli', 'abaco', 'cubi_piazza', 'cristalli', 'abaco', 'cubi_piazza', 'cristalli', 'cubi_piazza', 'abaco'],
  ponti: ['pietre', 'cubi_ponti', 'linea_ponti', 'pietre', 'linea_ponti', 'cubi_ponti', 'pietre', 'cubi_ponti', 'linea_ponti', 'pietre', 'linea_ponti', 'cubi_ponti'],
  officina: ['componenti', 'cubi_officina', 'linea_officina', 'componenti', 'linea_officina', 'cubi_officina', 'componenti', 'cubi_officina', 'linea_officina', 'componenti', 'linea_officina', 'cubi_officina'],
  mercato: Array.from({ length: 12 }, () => 'monete'),
  misure: Array.from({ length: 12 }, () => 'bilancia'),
};

export function materialFor(world, variant = 0) {
  const list = ARTIFACTS[world] || ARTIFACTS.foresta;
  const index = ((variant % 12) + 12) % 12;
  return MATERIALS[list[index]];
}
export function artifactFor(world, variant = 0) {
  return materialFor(world, variant).tool;
}

// Fatti ancora da ricordare: compaiono in ogni fascia di difficoltà.
// Le altre varianti cambiano, così il calcolo non diventa una filastrocca.
const ANCHORS = {
  foresta: ['5+3', '4+4', '5+5'],
  piazza: ['10+5', '20+10', '25+25', '28+16', '36+17', '50+50'],
  ponti: ['8+5', '9+4', '7+6', '18+7', '27+8', '36+9'],
  officina: ['15-5', '18-6', '19-7', '100-50', '80-40', '60-30'],
  mercato: ['10-6', '10-7', '20-12', '50-27', '20-15', '10-8'],
  misure: ['12+5', '21+6', '32+4', '68+17', '76+18', '85+16'],
};

const SETS = {
  foresta: [[5, 3], [4, 4], [5, 5], [6, 3], [7, 5], [8, 4], [9, 6], [6, 7], [8, 7], [9, 8], [7, 9], [10, 5]],
  piazza: [[10, 5], [20, 10], [25, 25], [12, 8], [21, 6], [32, 5], [18, 7], [28, 16], [36, 17], [47, 15], [38, 24], [50, 50]],
  ponti: [[8, 5], [9, 4], [7, 6], [18, 7], [27, 8], [36, 9], [28, 17], [37, 18], [46, 19], [48, 27], [56, 28], [67, 25]],
  officina: [[15, 5], [18, 6], [19, 7], [32, 8], [43, 7], [54, 9], [47, 29], [62, 29], [74, 38], [100, 50], [80, 40], [60, 30]],
  mercato: [[10, 6], [10, 7], [20, 12], [20, 13], [20, 16], [50, 27], [50, 28], [50, 36], [50, 39], [100, 64], [100, 73], [100, 86]],
  misure: [[12, 5], [21, 6], [32, 4], [38, 7], [46, 8], [57, 6], [68, 17], [76, 18], [85, 16], [142, 0], [168, 0], [204, 0]],
};

// Quattro o sei motivi per mondo, combinati con i materiali in rotazione.
// Ogni motivo è una funzione (a, b, materiale) => [battuta del personaggio, risposta di Milo].
const MOTIVES = {
  foresta: [
    (a, b, m) => [`Sto preparando i nidi per la notte. Ho ${a} ${m.many} ${m.colorA} nel mio ${m.container}.`, `Io porto ${b} ${m.many} ${m.colorB}. Quante ne custodiamo insieme?`],
    (a, b, m) => [`La ${m.container} del sentiero ha ${a} ${m.many} ${m.colorA}.`, `Io ne ho ${b} ${m.colorB}. Quante ne servono per completare la ${m.container}?`],
    (a, b, m) => [`Per la festa del bosco ho disposto ${a} ${m.many} ${m.colorA}.`, `Io aggiungo ${b} ${m.many} ${m.colorB}. Quante saranno in tutto?`],
    (a, b, m) => [`Il piccolo drago ha fame: nel ${m.container} ci sono ${a} ${m.many} ${m.colorA}.`, `Io porto ${b} ${m.many} ${m.colorB}. Quante ne avrà la sua famiglia?`],
    (a, b, m) => [`Ho contato ${a} ${m.many} ${m.colorA} vicino al muschio.`, `Dall'altra parte del sentiero ne ho trovate ${b} ${m.colorB}. Quante sono in tutto?`],
    (a, b, m) => [`Per la mappa delle lucciole ho ${a} ${m.many} ${m.colorA}.`, `Io porto ${b} ${m.many} ${m.colorB}. Quante ne useremo per il nuovo sentiero?`],
  ],
  piazza: [
    (a, b, m) => [`Ho ${a} ${m.many} ${m.colorA} per il tram.`, `Io carico ${b} ${m.many} ${m.colorB}. Quanti ne portiamo alla fermata?`],
    (a, b, m) => [`Nel deposito ci sono ${a} ${m.many} ${m.colorA}.`, `Io ho trovato ${b} ${m.many} ${m.colorB} nella torre. Quanti ne abbiamo in tutto?`],
    (a, b, m) => [`La torre ha bisogno di ${a} ${m.many} ${m.colorA}.`, `Io ne preparo altri ${b}, ${m.colorB}. Quanti saranno?`],
    (a, b, m) => [`Ho sistemato ${a} ${m.many} ${m.colorA} sul carrello.`, `Io aggiungo ${b} ${m.many} ${m.colorB}. Quanti pezzi partono con noi?`],
    (a, b, m) => [`Per i lampioni nuovi ho ${a} ${m.many} ${m.colorA}.`, `Bit ne ha ${b} ${m.colorB}. Quanti lampioni possiamo accendere?`],
    (a, b, m) => [`La facciata ha già ${a} ${m.many} ${m.colorA}.`, `Io porto ${b} ${m.many} ${m.colorB}. Quanti posti riempiamo?`],
  ],
  ponti: [
    (a, b, m) => [`Ho ${a} ${m.many} ${m.colorA} per il primo arco.`, `Io porto ${b} ${m.many} ${m.colorB}. Quante ne servono per arrivare alla prossima decina?`],
    (a, b, m) => [`La ${m.container} ha ${a} ${m.many} ${m.colorA}.`, `Io ne ho ${b} ${m.colorB}. Quante ne avremo dopo la sosta?`],
    (a, b, m) => [`Per attraversare il fiume ho preparato ${a} ${m.many} ${m.colorA}.`, `Fiamma ne aggiunge ${b} ${m.colorB}. Quante ne porteremo sull'altra riva?`],
    (a, b, m) => [`Il ponte vecchio ha ${a} ${m.many} ${m.colorA}.`, `Io ne trovo ${b} ${m.colorB} vicino alla porta. Quante ne possiamo riusare?`],
    (a, b, m) => [`Ho disposto ${a} ${m.many} ${m.colorA} sulla riva.`, `Io porto ${b} ${m.many} ${m.colorB}. Quante tappe avremo prima della decina?`],
    (a, b, m) => [`La zattera parte con ${a} ${m.many} ${m.colorA}.`, `Io aggiungo ${b} ${m.many} ${m.colorB}. Quante ne caricheremo insieme?`],
  ],
  officina: [
    (a, b, m) => [`Ho ${a} ${m.many} sul banco. Ne uso ${b} per il motore.`, `Quanti ${m.many} restano nel ${m.container}?`],
    (a, b, m) => [`La ${m.container} contiene ${a} ${m.many}. Nova ne toglie ${b} per la riparazione.`, `Quanti ne rimangono?`],
    (a, b, m) => [`Ho preparato ${a} ${m.many} per il carrello. Ne partono ${b} verso le rotaie.`, `Quanti restano al deposito?`],
    (a, b, m) => [`Il motore aveva ${a} ${m.many}. Io ne sposto ${b} nel vassoio dei pezzi usati.`, `Quanti ne restano da controllare?`],
    (a, b, m) => [`Sul binario ci sono ${a} ${m.many} da sistemare. Ne sistemo ${b}.`, `Quanti ne mancano ancora?`],
    (a, b, m) => [`Ho ${a} ${m.many} nella cassetta. Ne tolgo ${b} per la galleria.`, `Quanti ne tornano nel ${m.container}?`],
  ],
  mercato: [
    (a, b, m) => [`Pago con ${a} euro. Il biglietto costa ${b} euro.`, `Quanto resto ricevo?`],
    (a, b, m) => [`Ho ${a} euro nel portamonete. La mappa costa ${b} euro.`, `Quanto mi resta?`],
    (a, b, m) => [`La spesa è di ${b} euro. Porgo ${a} euro al banco.`, `Quanto resto devo ricevere?`],
    (a, b, m) => [`Per il pane ho ${a} euro. Il pane costa ${b} euro.`, `Quanto denaro resta nel mio portamonete?`],
    (a, b, m) => [`Il quaderno costa ${b} euro. Io pago con ${a} euro.`, `Quanto resto mi spetta?`],
    (a, b, m) => [`Ho ${a} euro per il battello. Il posto costa ${b} euro.`, `Quanto mi rimane per il viaggio?`],
  ],
  misure: [
    (a, b, m) => [`Ho un carico di ${a} grammi e un altro di ${b} grammi.`, `Qual è la massa complessiva?`],
    (a, b, m) => [`La cassetta pesa ${a} grammi. Il coperchio ne pesa ${b}.`, `Quanto pesano insieme?`],
    (a, b, m) => [`Ho ${a} grammi di sabbia e ${b} grammi di semi.`, `Quanto pesa il sacchetto completo?`],
    (a, b, m) => [`Il pacco grande pesa ${a} grammi. Quello piccolo ${b} grammi.`, `Quanto segna la bilancia con tutti e due?`],
    (a, b, m) => [`La tanica vuota pesa ${a} grammi. Il liquido ne aggiunge ${b}.`, `Quanto pesa la tanica piena?`],
    (a, b, m) => [`Ho pesato ${a} grammi di farina e ${b} grammi di zucchero.`, `Quanto pesa il composto?`],
  ],
};

function hash(text) {
  let value = 2166136261;
  for (const char of String(text)) value = Math.imul(value ^ char.codePointAt(0), 16777619);
  return (value >>> 0).toString(36);
}
function setupFor(world, material, weigh, subtract) {
  if (world === 'mercato') return 'Prendi il pagamento dal magazzino. Trascina il prezzo nel ripiano dei pezzi usati. Per cancellare, riporta il materiale in magazzino.';
  if (weigh) return 'Tocca il cofanetto e i pesetti nel magazzino: vanno sui loro piatti. Puoi restituire un pezzo trascinandolo nel magazzino.';
  if (subtract) return `Prendi ${material.many} ${material.colorA} dal magazzino. Sposta quelli usati nel secondo ripiano. Per cancellare, riporta il materiale in magazzino.`;
  return `Tocca ${material.many} ${material.colorA} o ${material.colorB}: ognuno va nel proprio carico. Puoi unirli subito trascinandoli. Le barre rappresentano le decine, i pezzi sciolti le unità. Per cancellare, trascina nel magazzino.`;
}
function explainFor(world, material) {
  if (world === 'mercato') return 'Il pagamento, il prezzo e il resto raccontano la stessa storia. Il materiale rimane nel tuo diario.';
  if (world === 'misure') return 'La bilancia e i pesetti raccontano la stessa massa. Il progetto rimane nel tuo diario.';
  if (world === 'officina') return 'Il progetto e il conto raccontano la stessa sottrazione. Il materiale rimane nel tuo diario.';
  return `Il progetto e il conto raccontano la stessa storia. ${material.many.charAt(0).toUpperCase() + material.many.slice(1)} e gruppi rimangono nel tuo diario.`;
}

export function labProblem(world, variant = 0, tier = 'auto', scope = 'campagna') {
  world = LAB_SKILLS[world] ? world : 'foresta';
  const index = ((variant % 12) + 12) % 12;
  const shifted = tier === 'base' ? index % 3 : tier === 'media' ? 3 + index % 6 : tier === 'alta' ? 6 + index % 6 : index;
  const [a, b] = SETS[world][shifted];
  const material = materialFor(world, index);
  const subtract = ['officina', 'mercato'].includes(world);
  const weigh = world === 'misure' && b === 0;
  const op = subtract ? '−' : '+';
  const [skill, label] = LAB_SKILLS[world];
  const people = { foresta: 'Olmo', piazza: 'Bit', ponti: 'Fiamma', officina: 'Nova', mercato: 'Cora', misure: 'Pico' };
  const motive = MOTIVES[world][index % MOTIVES[world].length];
  const [first, second] = weigh
    ? ['Ho un cofanetto. Non conosco ancora la sua massa.', 'Mettiamolo sulla bilancia. Posso scegliere io i pesetti e scrivere il conto?']
    : motive(a, b, material);
  const dialogue = [{ speaker: people[world], text: first }, { speaker: 'Milo', text: second }];
  const story = dialogue.map(turn => `${turn.speaker}: «${turn.text}»`).join(' ');
  const setup = setupFor(world, material, weigh, subtract);
  const fact = `${a}${subtract ? '-' : '+'}${b}`;
  return {
    id: `lab-${scope}-${world}-${index}-${shifted}-${tier}`, kind: 'lab', labVersion: LAB_VERSION,
    skillWorld: world, skill, label, a, b, operation: op, weigh,
    target: weigh ? a : subtract ? a - b : a + b,
    via: world === 'ponti' ? Math.ceil(a / 10) * 10 : null,
    tier, prompt: story, setup, dialogue, material: material.tool,
    anchor: ANCHORS[world].includes(fact),
    artifact: material.tool,
    tools: [material.tool],
    hint: `Confronta i dati della storia con ${material.many} e i gruppi che hai preparato. Puoi scomporre, ricomporre e cambiare idea.`,
    explain: explainFor(world, material),
    voiceKey: `${world}-${hash(story)}`,
    setupKey: `setup-${world}-${hash(setup)}`,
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
