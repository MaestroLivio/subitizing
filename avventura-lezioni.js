import { labProblem } from './avventura-curricolo.js';

const take = (n, color = 'orange') => ['add', `${color}:${n}`];
const select = id => ['select', id];
const move = (id, zone) => [select(id), ['zone', zone]];
const split = id => [select(id), ['split']];
const write = equation => ['equation', equation];

// Ogni sequenza usa gli stessi comandi del banco delle missioni.
export const LAB_LESSONS = {
  foresta: {
    title: 'Unire due gruppi', example: ['foresta', 4],
    narration: 'Prima osserviamo i due gruppi: cinque arancioni e quattro blu. Poi li spostiamo nel ripiano Insieme, senza aprirli. Una cinquina e altri quattro fanno nove. Usiamo il più perché vogliamo sapere quanti elementi ci sono in tutto.',
    steps: [
      ['Vogliamo sapere quanti elementi abbiamo in tutto. Nel magazzino prendi una cinquina arancione e un gruppo di quattro blu.', take(5), take(4, 'blue')],
      ['Tocca un gruppo, poi il ripiano «Insieme». Fallo con entrambi. Nel ripiano ci sono una cinquina e altri quattro: non serve contare a uno a uno.', ...move(1, 'c'), ...move(2, 'c')],
      ['Scrivi 5 + 4 = 9. Il più unisce i gruppi, l’uguale dice che rappresentano la stessa quantità di nove. Ora premi «Controlliamo insieme».', write('5+4=9')],
    ],
  },
  complemento: {
    title: 'Trovare quanto manca', example: ['foresta', 11],
    narration: 'Una collana intera ha dieci posti. Otto sono già occupati. Qui il totale è già noto. Sul banco partiamo da dieci e separiamo i posti occupati, cinque e tre. Restano due posti liberi. Ecco perché facciamo dieci meno otto.',
    steps: [
      ['La collana intera ha dieci posti. Otto sono già occupati. Per trovare quanto manca, partiamo da tutti i posti: prendi cinque, tre e due. Insieme fanno dieci.', take(5), take(3), take(2)],
      ['Sposta cinque e tre in «Occupati»: rappresentano gli otto posti già pieni. I due posti rimasti liberi indicano quante perline mancano.', ...move(1, 'b'), ...move(2, 'b')],
      ['Scrivi 10 − 8 = 2 e controlla. Stavolta conosciamo già il totale: togliamo i posti occupati dal totale per trovare i posti liberi.', write('10−8=2')],
    ],
  },
  piazza: {
    title: 'Unire decine e unità', example: ['piazza', 4],
    narration: 'Ventuno sono due barre da dieci e un cubetto. Aggiungiamo sei cubetti blu. Ora vediamo due decine e sette unità: ventisette.',
    steps: [
      ['Costruisci ventuno: prendi due barre da dieci e un cubetto arancione.', take(10), take(10), take(1)],
      ['Il secondo carico vale sei. Prendi cinque e uno blu. Porta tutti i gruppi in «Insieme». Osserva le due decine e le sette unità.', take(5, 'blue'), take(1, 'blue'), ...move(1, 'c'), ...move(2, 'c'), ...move(3, 'c'), ...move(4, 'c'), ...move(5, 'c')],
      ['Scrivi 21 + 6 = 27. Le decine e le unità fanno parte dello stesso totale: due decine valgono venti, sette unità valgono sette.', write('21+6=27')],
    ],
  },
  ponti: {
    title: 'Passare per la decina', example: ['ponti', 0, [8, 4]],
    narration: 'Vogliamo sommare otto più quattro facendo una tappa a dieci. Pensiamo al quattro come due e due. Il primo gruppo da due completa la decina. Il secondo si aggiunge dopo. Abbiamo usato tutto il quattro, perciò arriviamo a dodici.',
    steps: [
      ['Sommiamo otto e quattro. Costruisci otto con cinque e tre arancioni. Per il quattro, prendi due gruppi blu da due.', take(5), take(3), take(2, 'blue'), take(2, 'blue')],
      ['Da otto a dieci mancano due. Prima di spostare i gruppi, guarda quale parte del quattro basta per completare la decina.'],
      ['Sposta solo un gruppo blu da due in «Arancioni». Ora lì c’è una decina. L’altro gruppo blu da due è ancora al suo posto.', ...move(3, 'a')],
      ['Del quattro blu restano due da aggiungere. Porta tutti i gruppi in «Insieme»: hai la decina e due unità.', ...move(1, 'c'), ...move(2, 'c'), ...move(3, 'c'), ...move(4, 'c')],
      ['Scrivi 8 + 2 + 2 = 12. Abbiamo usato tutto il quattro: una parte completa la decina, l’altra si aggiunge dopo.', write('8+2+2=12')],
    ],
  },
  officina: {
    title: 'Togliere i pezzi usati', example: ['officina', 2],
    narration: 'Siamo al passo diciannove del binario. Per controllare il tratto torniamo indietro di sette passi. Il sette si scompone in cinque più due: prima il salto da cinque, poi quello da due. Arriviamo al passo dodici. Diciannove meno sette fa dodici.',
    steps: [
      ['Siamo al passo diciannove. Prendi dieci, cinque e quattro: insieme formano la quantità di partenza. Per tornare indietro di sette passi, scrivi il sette come cinque più due.', take(10), take(5), take(4)],
      ['Scomponi il quattro con il pulsante «Scomponi». Sposta in «Usati» il gruppo da cinque e due unità: sono i sette passi all’indietro. La linea dei numeri disegna ogni salto.', ...split(3), ...move(2, 'b'), ...move(4, 'b'), ...move(5, 'b')],
      ['In «Rimangono» vedi una decina e due unità: il passo dodici. Scrivi 19 − 7 = 12: i passi usati si tolgono da quelli iniziali.', write('19−7=12')],
    ],
  },
  mercato: {
    title: 'Calcolare il resto', example: ['mercato', 0, [10, 5]],
    narration: 'Il taccuino costa cinque euro e ne paghiamo dieci. Cambiamo i dieci euro in due banconote da cinque. Il valore resta identico. Una banconota va nel ripiano Prezzo. L’altra è il resto. Per questo la sottrazione è dieci meno cinque.',
    steps: [
      ['Paghiamo il taccuino con dieci euro; costa cinque. Prendi la banconota da dieci.', take(10)],
      ['Con «Scomponi» cambia la banconota da dieci in due banconote da cinque. Cambiano le banconote, ma il pagamento vale sempre dieci euro.', ...split(1)],
      ['Sposta cinque euro nel ripiano «Prezzo». Per pagare altri importi puoi scomporre anche un cinque in due, due e uno. Qui restano cinque euro.', ...move(2, 'b')],
      ['Scrivi 10 − 5 = 5. Il resto è la parte del pagamento che il negozio restituisce.', write('10−5=5')],
    ],
  },
  misure: {
    title: 'Sommare masse in grammi', example: ['misure', 0],
    narration: 'Un carico pesa dieci grammi, l’altro cinque. Spostiamo i due pesetti in Insieme. I pesetti sono due, ma la domanda chiede la massa. Sommiamo i grammi indicati, dieci più cinque. In tutto sono quindici grammi.',
    steps: [
      ['Un carico pesa dieci grammi, l’altro cinque grammi. Nel magazzino prendi un peso da dieci arancione e uno da cinque blu.', take(10), take(5, 'blue')],
      ['Porta i pesetti in «Insieme». Sono due pesetti, ma il gioco chiede la massa: somma i grammi indicati, non il numero dei pesetti.', ...move(1, 'c'), ...move(2, 'c')],
      ['Scrivi 10 + 5 = 15. Il totale vale quindici grammi perché entrambe le masse sono espresse in grammi.', write('10+5=15')],
    ],
  },
  equilibrio: {
    title: 'Scoprire una massa con la bilancia', example: ['misure', 9, [16, 0]],
    narration: 'Appoggiamo il cofanetto sulla bilancia. Se scende il suo piatto, aggiungiamo peso dall’altra parte. Con dieci e poi quindici grammi è ancora troppo pesante. Un grammo in più porta i piatti in equilibrio. Il cofanetto ha la stessa massa dei pesetti: sedici grammi.',
    steps: [
      ['Non conosciamo la massa del cofanetto. Tocca il cofanetto per metterlo sulla bilancia, poi aggiungi un pesetto da dieci grammi. Il piatto del cofanetto scende: è più pesante.', ['chest'], take(10)],
      ['Aggiungi cinque grammi. Su quel piatto ci sono quindici grammi, ma il cofanetto è ancora più pesante: dobbiamo aggiungere peso.', take(5)],
      ['Aggiungi un grammo. Ora i piatti sono alla stessa altezza. Se invece scendesse il piatto dei pesetti, dovresti toglierne.', take(1)],
      ['Scrivi 10 + 5 + 1 = 16. Quando i piatti sono in equilibrio, la somma dei pesetti è la massa del cofanetto: sedici grammi.', write('10+5+1=16')],
    ],
  },
};

export function lessonExample(lesson) {
  const [world, variant, numbers] = lesson.example;
  return labProblem(world, variant, 'auto', 'tutorial', numbers);
}

// --- fabbrica dei tutorial per tappa --------------------------------------
// Un tutorial non è il copione di una lezione fissa: si costruisce dalla tappa.
// I comandi del passo «Procedimento» non sono scritti a mano, ma vengono da
// `solutionActions` (lo stesso motore che risolve il banco), così tutorial e
// banco non possono divergere. Il problema mostrato è un *gemello* della prova:
// stessa struttura, numeri diversi (vedi docs §5.3).

import { tapProblem } from './avventura-curricolo.js';
import { tapSpecs } from './avventura-tappe.js';
import { solutionActions } from './avventura-soluzione.js';
import { labMove, labState } from './avventura-laboratorio.js';

const LESSON_TITLES = {
  five: 'Righe da cinque', add: 'Unire due gruppi', complement: 'Trovare quanto manca',
  add10: 'Fare tappa alla decina', double: 'Le doppie', ten: 'Decine e unità',
  units: 'Le unità sciolte', place: 'Il valore delle cifre', hundred: 'Completare il cento',
  exchange: 'Fare un cambio', line10: 'Saltare sulla linea', correction: 'Il numero comodo',
  sub: 'Togliere i pezzi usati', subline: 'Sottrarre sulla linea', sub10: 'Tornare alla decina',
  'money-change': 'Cambiare una banconota', 'money-rest': 'Calcolare il resto',
  'money-sum': 'Sommare importi', 'money-line': 'Il resto sulla linea',
  'mass-sum': 'Sommare le masse', 'mass-compose': 'Comporre una massa',
  'mass-compare': 'Confrontare due carichi', 'mass-equil': 'Trovare la massa in equilibrio',
  mixed: 'Ripassare i procedimenti', story: 'Il ramo della storia',
  'tool-lavagna': 'La lavagna', 'tool-arcade': 'La pista', 'tool-allenamento': 'La scheda',
};

const ARTIFACT_WORDS = {
  nido: ['uovo', 'uova', 'nido'], collana: ['perlina', 'perline', 'collana'],
  frame: ['tessera', 'tessere', 'vassoio'], cristalli: ['cristallo', 'cristalli', 'cassetta'],
  cubi: ['cubetto', 'cubetti', 'cassa'], abaco: ['gettone', 'gettoni', 'abaco'],
  pietre: ['pietra', 'pietre', 'ponte'], componenti: ['ingranaggio', 'ingranaggi', 'cassetta'],
  linea: ['passo', 'passi', 'linea'], monete: ['euro', 'euro', 'cassa'],
  bilancia: ['pesetto', 'pesetti', 'bilancia'], misto: ['pezzo', 'pezzi', 'banco'],
};
const words = tap => ARTIFACT_WORDS[tap.artifact] || ARTIFACT_WORDS.misto;

// Gemello deterministico della prima prova. Se una regola non si applica, il
// tutorial usa la prova stessa: meglio un tutorial corretto che uno «diverso».
export function siblingSpec(tap) {
  const spec = tap.rounds?.[0];
  if (!spec) return null;
  if (spec.kind === 'compare') return { ...spec, left: spec.left + 4, right: spec.right + 4 };
  if (spec.kind === 'weigh') return { ...spec, target: spec.target + 1 };
  if (spec.kind === 'line') return { ...spec, from: spec.from, to: spec.to + 2 };
  if (spec.kind !== 'sum') return spec;
  if (tap.lesson === 'complement') return { ...spec, b: spec.b > 1 ? spec.b - 1 : spec.b + 1 };
  if (tap.lesson === 'add10' || tap.lesson === 'line10') return { ...spec, b: spec.b > 1 ? spec.b - 1 : spec.b + 1 };
  if (tap.lesson?.startsWith('money') && spec.operation !== '+') {
    const pays = [10, 20, 50, 100].find(value => value > spec.a);
    return { ...spec, a: pays ?? spec.a + 10 };
  }
  if (spec.operation === '−') return { ...spec, a: spec.a + 1 };
  return { ...spec, a: spec.a + 1 };
}

export function tapExample(world, tap) {
  const spec = siblingSpec(tap);
  if (!spec) return null;
  // Il gemello passa dalla stessa conversione dei turni reali: cosi una linea
  // resta una linea e una pesata resta una pesata.
  const converted = tapSpecs({ ...tap, rounds: [spec] })[0];
  if (!converted || converted.kind === 'choice') return null;
  return tapProblem(world, tap, converted, 0);
}

// Raggruppa i gesti per intenzione: prendere, spostare, scrivere il conto.
function groupActions(actions) {
  const take = [], shift = [], write = [];
  for (const [cmd, value] of actions) {
    if (cmd === 'add') take.push([cmd, value]);
    else if (cmd === 'equation') write.push([cmd, value]);
    else shift.push([cmd, value]);
  }
  return { take, shift, write };
}

function stepText(kind, example, tap, actions) {
  const [one, many, container] = words(tap);
  if (kind === 'take') {
    return `Nel magazzino prendi i gruppi che servono: ${actions.map(([, value]) => String(value).split(':')[1]).join(', ')}. I gruppi si prendono interi, non a uno a uno.`;
  }
  if (kind === 'shift') {
    if (example.weigh) return 'Tocca il cofanetto per appoggiarlo sul piatto, poi aggiungi i pesetti finché i due piatti sono alla stessa altezza.';
    return `Sposta i gruppi nei ripiani «${container}», «Occupati» o «Insieme» con un tocco. Puoi sempre scomporre un gruppo e ricomporlo.`;
  }
  const equation = actions[0]?.[1] || '';
  return `Scrivi il conto ${equation} e premi «Controlliamo insieme». Il conto racconta ciò che hai fatto con i ${many}.`;
}

// La lezione di una tappa. Restituisce la stessa forma usata dal vecchio
// `laboratoryLesson`, più `demo` per le tappe che non hanno un banco.
export function lessonFor(tap, world = tap.world) {
  const title = LESSON_TITLES[tap.lesson] || tap.title;
  if (tap.kind === 'active' || tap.lesson === 'story' || tap.lesson?.startsWith('tool-') ||
      tap.rounds?.[0]?.kind === 'compare') {
    const isStory = tap.lesson === 'story';
    return {
      title: isStory ? tap.title : title,
      narration: isStory
        ? `La storia apre la tappa: ${tap.ask}`
        : `Questa tappa usa lo strumento «${title}». Si tocca, si prova e si controlla: sbagliare non toglie stelle.`,
      demo: isStory
        ? [{ text: tap.ask }, { text: 'Scegli il ramo della storia e poi affronta la prova della tappa.' }]
        : [
            { text: tap.goal || tap.ask },
            { text: 'Apri lo strumento, prova i gesti e torna qui: la tappa si chiude quando hai finito.' },
          ],
      steps: [], skippable: true, activity: tap.activity || 'story',
    };
  }
  const example = tapExample(world, tap);
  if (!example) {
    return { title, narration: tap.ask, demo: [{ text: tap.ask }], steps: [], skippable: true };
  }
  const { actions } = solutionActions(example);
  const { take, shift, write } = groupActions(actions);
  const steps = [];
  if (take.length) steps.push([stepText('take', example, tap, take), ...take]);
  if (example.via && example.operation === '+') {
    const crossing = shift.findLastIndex(([cmd, value]) => cmd === 'move' && value === 'a');
    steps.push([`Quanto manca a ${example.via}? Cerca quella parte nel gruppo da aggiungere.`]);
    steps.push([`Sposta ${example.via - example.a} per arrivare a ${example.via}.`, ...shift.slice(0, crossing + 1)]);
    steps.push([`Ne restano ${example.target - example.via} da aggiungere. ${example.exchange ? 'Forma la barra nuova, poi riunisci tutto.' : 'Ora riunisci tutto.'}`, ...shift.slice(crossing + 1)]);
  } else if (example.via) {
    const preview = {};
    for (const [command, value] of take) labMove(example, preview, command, value);
    const crossing = shift.findIndex(([command, value]) => {
      labMove(example, preview, command, value);
      return labState(preview).visited.includes(example.via);
    });
    steps.push([`Quanto devi togliere per scendere a ${example.via}?`]);
    steps.push([`Togli ${example.a - example.via} per arrivare a ${example.via}.`, ...shift.slice(0, crossing + 1)]);
    steps.push([`Apri una barra se serve e togli ancora ${example.via - example.target}.`, ...shift.slice(crossing + 1)]);
  } else if (shift.length) steps.push([stepText('shift', example, tap, shift), ...shift]);
  if (write.length) steps.push([stepText('write', example, tap, write), ...write]);
  const [one, many] = words(tap);
  return {
    title,
    example,
    steps,
    narration: `Guarda il problema gemello: ${example.dialogue.map(turn => `${turn.speaker} dice «${turn.text}»`).join(' ')} Segui i gesti sul banco, poi tocca a te con i numeri della tappa.`,
    skippable: true,
  };
}
