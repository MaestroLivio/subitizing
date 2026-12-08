// Problemi nuovi, con dati espliciti: nessuna deduzione della consegna dal risultato.
// Il materiale e la situazione cambiano a ogni variante; i numeri restano ancorati
// ad alcuni fatti da ricordare e variano per difficoltà.
export const LAB_VERSION = 4;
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
  foresta: [[5, 3], [5, 2], [5, 1], [4, 4], [5, 4], [5, 5], [10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [10, 8]],
  piazza: [[10, 5], [20, 10], [20, 4], [12, 6], [21, 6], [32, 5], [31, 7], [24, 13], [36, 13], [42, 15], [33, 24], [50, 50]],
  ponti: [[8, 5], [9, 4], [7, 6], [18, 7], [27, 8], [36, 9], [28, 17], [37, 18], [46, 19], [48, 27], [56, 28], [67, 25]],
  officina: [[15, 5], [18, 6], [19, 7], [32, 8], [43, 7], [54, 9], [47, 29], [62, 29], [74, 38], [100, 50], [80, 40], [60, 30]],
  mercato: [[10, 6], [10, 7], [20, 12], [20, 13], [20, 16], [50, 27], [50, 28], [50, 36], [50, 39], [100, 64], [100, 73], [100, 86]],
  misure: [[10, 5], [21, 6], [32, 4], [38, 7], [46, 8], [57, 6], [68, 17], [71, 18], [82, 16], [17, 0], [42, 0], [64, 0]],
};

// Ogni materiale ha la sua storia: il testo nomina solo cose che possono
// stare davvero in quel contenitore. La linea dei numeri non è un mucchio di
// oggetti: racconta un percorso da un passo al successivo, così i salti e le
// cifre restano leggibili e la situazione ha senso.
// Ogni storia è una funzione (a, b, via) => [battuta del personaggio, risposta di Milo].
const STORIES = {
  nido: (a, b) => [`Nel nido ci sono ${a} uova arancioni.`, `Io ne porto ${b} blu dal prato. Quante uova custodiamo insieme?`],
  collana: (a, b) => [`Sulla collana ho già infilato ${a} perline arancioni.`, `Io aggiungo ${b} perline blu. Quante perline avrà la collana?`],
  frame: (a, b) => [`Nel vassoio ho disposto ${a} tessere arancioni.`, `Io ne metto ${b} blu. Quante tessere formano la figura?`],
  cristalli: (a, b) => [`Per accendere la piazza ho ${a} cristalli arancioni.`, `Io ne porto ${b} blu dalla torre. Quanti cristalli si illuminano?`],
  cubi_piazza: (a, b) => [`Sul carro ho caricato ${a} cubetti arancioni.`, `Io ne aggiungo ${b} blu. Quanti cubetti arrivano in piazza?`],
  abaco: (a, b) => [`Alla biglietteria ho contato ${a} gettoni arancioni.`, `Io ne infilo ${b} blu nell’abaco. Quanti gettoni segna l’abaco?`],
  pietre: (a, b) => [`Nel mucchio arancione ci sono ${a} pietre.`, `Nel mucchio blu ce ne sono ${b}. Quante pietre useremo per il ponte?`],
  cubi_ponti: (a, b) => [`Nel mucchio arancione ci sono ${a} assi.`, `Nel mucchio blu ce ne sono ${b}. Quante assi servono per la passerella?`],
  linea_ponti: (a, b, via) => [`Sono al passo ${a} del sentiero che porta al ponte.`, `Devo ancora percorrere ${b} passi, passando per ${via}. A che passo arrivo?`],
  componenti: (a, b) => [`Nel vassoio ci sono ${a} ingranaggi.`, `Io ne uso ${b} per il motore. Quanti ingranaggi restano?`],
  cubi_officina: (a, b) => [`Nella cassetta ci sono ${a} bulloni.`, `Io ne avvito ${b} sulla macchina. Quanti bulloni restano?`],
  linea_officina: (a, b) => [`Sono al passo ${a} del binario.`, `Torno indietro di ${b} passi per controllare il tratto. A che passo arrivo?`],
};

// Il mercato vende oggetti veri, con prezzi che stanno nei numeri della tappa.
const MARKET_ITEMS = [
  'Il taccuino', 'La lanterna', 'La mappa', 'Il pranzo', 'Il libro', 'Il biglietto del battello',
  'Il posto in carrozza', 'L’attrezzo', 'La gita al faro', 'La lanterna grande', 'La riparazione', 'Il mantello',
];

// Una massa piccola ma credibile per ogni tappa: sacchetti, pacchetti, scatole.
const MEASURE_STORIES = [
  (a, b) => [`Un sacchetto di semi pesa ${a} grammi.`, `Io ho un sacchetto di sale da ${b} grammi. Quanto pesano insieme?`],
  (a, b) => [`Il pacchetto di spezie pesa ${a} grammi.`, `Il pacchetto di tè ne pesa ${b}. Quanto pesano insieme?`],
  (a, b) => [`Ho ${a} grammi di sabbia.`, `Io ho ${b} grammi di semi. Quanto pesa il sacchetto completo?`],
  (a, b) => [`Il pacco grande pesa ${a} grammi.`, `Quello piccolo ne pesa ${b}. Quanto segna la bilancia con tutti e due?`],
  (a, b) => [`La boccetta vuota pesa ${a} grammi.`, `Il liquido che ci verso ne aggiunge ${b}. Quanto pesa la boccetta piena?`],
  (a, b) => [`Ho pesato ${a} grammi di farina.`, `Io ne peso ${b} di zucchero. Quanto pesa il composto?`],
  (a, b) => [`Il sacco di farina pesa ${a} grammi.`, `Io aggiungo ${b} grammi di zucchero. Quanto pesa il composto?`],
  (a, b) => [`La scatola di latta pesa ${a} grammi.`, `Il contenuto ne pesa ${b}. Quanto pesa la scatola chiusa?`],
  (a, b) => [`Ho ${a} grammi di sabbia.`, `Io ne aggiungo ${b} di ghiaia. Quanto pesa il mucchio?`],
  null, null, null,
];

function storyFor(artifact, a, b, via, index) {
  if (artifact === 'monete') return [`${MARKET_ITEMS[index]} costa ${b} euro.`, `Pago con ${a} euro. Quanto resto devo ricevere?`];
  if (artifact === 'bilancia') return MEASURE_STORIES[index](a, b);
  return STORIES[artifact](a, b, via);
}

function hash(text) {
  let value = 2166136261;
  for (const char of String(text)) value = Math.imul(value ^ char.codePointAt(0), 16777619);
  return (value >>> 0).toString(36);
}
function setupFor(world, material, weigh, subtract, complement) {
  if (world === 'mercato') return 'Prendi il pagamento. Scomponi la banconota se serve. Sposta nel ripiano «Prezzo» una parte che abbia il valore del biglietto.';
  if (weigh) return 'Tocca il cofanetto e i pesetti nel magazzino: vanno sui loro piatti. Puoi restituire un pezzo trascinandolo nel magazzino.';
  if (complement) return 'Prendi tanti posti quanti ne ha la collana intera. Sposta nel ripiano «Occupati» un posto per ogni perlina già presente. Quanti posti restano liberi?';
  if (material.tool === 'linea') return 'La linea dei numeri segna il passo di partenza. Prendi i gruppi dal magazzino e spostali nel ripiano giusto: la linea disegna ogni salto, con i numeri ben leggibili.';
  if (subtract) return 'Prendi la quantità iniziale. Sposta i pezzi usati nel secondo ripiano. Per annullare una presa, riporta il materiale nel magazzino.';
  if (world === 'ponti') return 'Prepara le due quantità. Seleziona un gruppo blu e usa «Scomponi» se serve. Sposta solo la parte che porta gli arancioni alla decina indicata. Poi riunisci tutto.';
  return 'Prendi le due quantità nel magazzino. Tocca un gruppo, poi tocca «Insieme» per spostarlo. Ripeti per ogni gruppo. Scrivi il calcolo e premi «Controlliamo insieme».';
}
function explainFor(world, material) {
  if (world === 'mercato') return 'Il pagamento, il prezzo e il resto raccontano la stessa storia. Il materiale rimane nel tuo diario.';
  if (world === 'misure') return 'La bilancia e i pesetti raccontano la stessa massa. Il progetto rimane nel tuo diario.';
  if (world === 'officina') return 'Il progetto e il conto raccontano la stessa sottrazione. Il materiale rimane nel tuo diario.';
  if (material.tool === 'linea') return 'Il percorso e il conto raccontano la stessa storia. I salti restano nel tuo diario.';
  return `Il progetto e il conto raccontano la stessa storia. ${material.many.charAt(0).toUpperCase() + material.many.slice(1)} e gruppi rimangono nel tuo diario.`;
}

export function labProblem(world, variant = 0, tier = 'auto', scope = 'campagna', example) {
  world = LAB_SKILLS[world] ? world : 'foresta';
  const index = ((variant % 12) + 12) % 12;
  const complement = world === 'foresta' && index >= 6;
  const weigh = world === 'misure' && index >= 9;
  let shifted = tier === 'base' ? index % 3 : tier === 'media' ? 3 + index % 6 : tier === 'alta' ? 6 + index % 6 : index;
  if (world === 'foresta') shifted = (complement ? 6 : 0) + index % 3 + (tier === 'media' || tier === 'alta' || tier === 'auto' && index % 6 >= 3 ? 3 : 0);
  if (world === 'misure') shifted = weigh ? index : Math.min(shifted, 8);
  const [a, b] = example ?? SETS[world][shifted];
  const artifact = (ARTIFACTS[world] || ARTIFACTS.foresta)[index];
  const material = complement ? MATERIALS.collana : MATERIALS[artifact];
  const subtract = complement || ['officina', 'mercato'].includes(world);
  const via = world === 'ponti' ? Math.ceil(a / 10) * 10 : null;
  const op = subtract ? '−' : '+';
  const [skill, label] = complement ? ['complemento', 'Trovare quanto manca'] : weigh ? ['equilibrio', 'Pesare per equilibrio'] : LAB_SKILLS[world];
  const lesson = complement ? 'complemento' : weigh ? 'equilibrio' : world;
  const people = { foresta: 'Olmo', piazza: 'Bit', ponti: 'Fiamma', officina: 'Nova', mercato: 'Cora', misure: 'Pico' };
  let [first, second] = weigh ? ['', ''] : storyFor(artifact, a, b, via, index);
  if (complement) {
    first = `La collana completa ha ${a} posti. Ho già infilato ${b} perline.`;
    second = 'Quante perline mancano per riempire i posti liberi?';
  } else if (weigh) {
    first = 'Ho un cofanetto sigillato e non conosco la sua massa.';
    second = 'Quanti grammi servono per portare i due piatti in equilibrio?';
  } else if (via && artifact !== 'linea_ponti') {
    // La tappa alla decina è la strategia della storia: va detta, ma il
    // materiale resta quello che il banco disegna davvero.
    second = `${second.replace(/\?$/, '')}, portando prima gli arancioni a ${via} nel ripiano «Arancioni»?`;
  }
  const dialogue = [{ speaker: people[world], text: first }, { speaker: 'Milo', text: second }];
  const story = dialogue.map(turn => `${turn.speaker}: «${turn.text}»`).join(' ');
  const setup = setupFor(world, material, weigh, subtract, complement);
  const fact = `${a}${subtract ? '-' : '+'}${b}`;
  const hint = material.tool === 'linea'
    ? `Guarda la linea dei numeri: parte dal passo ${a} e mostra ogni salto. ${subtract ? 'Torna indietro' : 'Avanza'} solo della quantità indicata.`
    : 'Confronta i dati della storia con il materiale e i gruppi che hai preparato. Puoi scomporre, ricomporre e cambiare idea.';
  return {
    id: `lab-${scope}-${world}-${index}-${shifted}-${tier}`, kind: 'lab', labVersion: LAB_VERSION,
    skillWorld: world, skill, label, lesson, a, b, operation: op, weigh, complement,
    target: weigh ? a : subtract ? a - b : a + b,
    via,
    tier, prompt: story, setup, dialogue, material: material.tool,
    anchor: ANCHORS[world].includes(fact),
    artifact: material.tool,
    tools: [material.tool],
    line: material.tool === 'linea' ? { start: a, direction: subtract ? -1 : 1, via } : null,
    hint,
    explain: explainFor(world, material),
    voiceKey: `${world}-${hash(story)}`,
    setupKey: `setup-${world}-${hash(setup)}`,
    phase: ['Scoperta', 'Consolidamento', 'Trasferimento'][index % 3],
  };
}
// --- tappe ---------------------------------------------------------------
// Un turno di tappa: stessa macchina del banco, ma numeri espliciti e una
// domanda che nomina l'artefatto della tappa. Non deduce nulla dal risultato.

function materialKeyFor(world, artifact) {
  if (artifact === 'cubi') return { piazza: 'cubi_piazza', ponti: 'cubi_ponti', officina: 'cubi_officina' }[world] || 'cubi_piazza';
  if (artifact === 'linea') return { ponti: 'linea_ponti', officina: 'linea_officina', mercato: 'linea_ponti' }[world] || 'linea_ponti';
  if (artifact === 'misto' || artifact === 'lavagna' || artifact === 'arcade' || artifact === 'schede') return 'nido';
  return MATERIALS[artifact] ? artifact : 'nido';
}

const TAP_GUIDES = { foresta: 'Olmo', piazza: 'Bit', ponti: 'Fiamma', officina: 'Nova', mercato: 'Cora', misure: 'Pico' };

export function tapProblem(world, tap, spec, index = 0, tier = 'auto') {
  world = LAB_SKILLS[world] ? world : 'foresta';
  const native = { foresta: 'nido', piazza: 'cubi_piazza', ponti: 'pietre', officina: 'componenti', mercato: 'monete', misure: 'bilancia' }[world];
  const artifact = tap.artifact === 'misto' ? native : tap.artifact;
  const key = materialKeyFor(world, artifact);
  const material = MATERIALS[key] || MATERIALS.nido;
  const complement = tap.lesson === 'complement';
  const weigh = Boolean(spec.weigh) || tap.lesson === 'mass-equil';
  const line = Boolean(spec.line) || material.tool === 'linea';
  const subtract = complement || spec.operation === '−' || ['officina', 'mercato'].includes(world) && spec.operation !== '+';
  const a = Number(spec.a) || 0;
  const b = Number(spec.b) || 0;
  const operation = subtract ? '−' : '+';
  const target = weigh ? a : subtract ? a - b : a + b;
  const nextTen = Math.ceil(a / 10) * 10;
  const via = !weigh && operation === '+' && (tap.lesson === 'add10' || tap.lesson === 'line10') &&
    nextTen > a && nextTen < target ? nextTen : null;
  const guide = TAP_GUIDES[world] || 'Milo';
  let first, second;
  if (complement) {
    first = `La collana completa ha ${a} posti. ${b} sono già occupati.`;
    second = 'Quante perline mancano per riempire i posti liberi?';
  } else if (weigh) {
    first = 'Il cofanetto è sigillato: non conosciamo la sua massa.';
    second = `Quanti grammi servono per portare i due piatti in equilibrio?`;
  } else if (world === 'mercato') {
    const market = ['Il taccuino', 'La lanterna', 'La mappa', 'Il pranzo', 'Il libro', 'Il biglietto del battello',
      'Il posto in carrozza', 'L’attrezzo', 'La gita al faro', 'La lanterna grande', 'La riparazione', 'Il mantello'];
    if (operation === '+') {
      first = `Il conto è di ${a} euro, poi aggiungo ${b} euro di merce.`;
      second = 'Quanti euro si spendono in tutto?';
    } else {
      first = `${market[index % market.length]} costa ${b} euro.`;
      second = `Pago con ${a} euro. Quanto resto devo ricevere?`;
    }
  } else if (line) {
    first = `Sono al passo ${a} ${material.container}.`;
    second = subtract ? `Torno indietro di ${b} passi. A che passo arrivo?` : `Devo percorrere ${b} passi. A che passo arrivo?`;
  } else if (operation === '−') {
    first = `${guide} ha ${a} ${material.many} nel ${material.container}.`;
    second = `Ne servono ${b} per il lavoro. Quanti ${material.many} restano?`;
  } else {
    first = `${guide} ha disposto ${a} ${material.many} arancioni.`;
    second = `Ne arrivano ${b} blu. Quanti ${material.many} ci sono in tutto?`;
  }
  const dialogue = [{ speaker: guide, text: first }, { speaker: 'Milo', text: second }];
  const setup = setupFor(world, material, weigh, subtract, complement);
  const hint = material.tool === 'linea'
    ? `Guarda la linea dei numeri: parte dal passo ${a}. ${subtract ? 'Torna indietro' : 'Avanza'} solo della quantità indicata.`
    : 'Confronta i dati della domanda con il materiale e i gruppi che hai preparato. Puoi scomporre, ricomporre e cambiare idea.';
  const fact = `${a}${subtract ? '-' : '+'}${b}`;
  return {
    id: `lab-tap-${world}-${tap.id}-${index}`, kind: 'lab', labVersion: LAB_VERSION,
    skillWorld: world, skill: LAB_SKILLS[world][0], label: LAB_SKILLS[world][1], lesson: tap.lesson,
    a, b, operation, weigh, complement, target, via, tier,
    prompt: dialogue.map(turn => `${turn.speaker}: «${turn.text}»`).join(' '),
    setup, dialogue, material: material.tool,
    anchor: ANCHORS[world].includes(fact),
    artifact: material.tool,
    tools: [material.tool],
    line: material.tool === 'linea' ? { start: a, direction: subtract ? -1 : 1, via } : null,
    hint, explain: explainFor(world, material),
    voiceKey: `${world}-${hash(current_voice_seed(first + second))}`,
    setupKey: `setup-${world}-${hash(current_voice_seed(setup))}`,
    phase: ['Scoperta', 'Consolidamento', 'Trasferimento'][index % 3],
    tapId: tap.id,
  };
}

// `hash` è già definita sopra; questa indirezione rende esplicito che la
// chiave vocale dipende solo dal testo, non dall'id della tappa.
function current_voice_seed(text) { return text; }

export function labMissionRounds(world, level, tier = 'auto') {
  const position = Math.max(0, world.levels?.findIndex(item => item.id === level.id) ?? 0);
  if (world.id === 'foresta') tier = 'auto';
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
