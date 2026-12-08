import { exerciseSeries, numericOptions } from './avventura-difficolta.js';

// Ogni riga è un varco: meccanica, scopo della mossa, variante della serie.
export const ARCADE = [
  { id: 'nidi', world: 'foresta', title: 'Pista delle cinquine', track: 'Cinquine',
    skill: 'Riconosci cinquine e completa gruppi entro il 20.', gates: [
      ['choice', 'Riconosci la quantità prima di partire.', 1],
      ['build', 'Scegli il blocco che completa il gruppo.', 0],
      ['grid', 'Completa lo schieramento.', 2],
      ['order', 'Metti in ordine i cartellini.', 1],
    ] },
  { id: 'tram', world: 'piazza', title: 'Pista delle decine', track: 'Decine e unità',
    skill: 'Passa fra decine e unità: quantità, etichette e griglia.', gates: [
      ['match', 'Assegna ogni carico alla targa giusta.', 0],
      ['sort', 'Smista le targhe.', 2],
      ['grid', 'Completa il quadro.', 0],
      ['choice', 'Controlla la quantità finale.', 2],
    ] },
  { id: 'ponte', world: 'ponti', title: 'Pista dei salti', track: 'Tappe sulla linea',
    skill: 'Misura le distanze e usa le decine come tappe.', gates: [
      ['choice', 'Leggi la distanza prima di partire.', 1],
      ['jump', 'Scegli il salto che rispetta le soste.', 1],
      ['jump', 'Supera il secondo tratto senza perdere le tappe.', 3],
      ['code', 'Trova il codice d’uscita.', 0],
    ] },
  { id: 'motore', world: 'officina', title: 'Pista delle sottrazioni', track: 'Calcolo',
    skill: 'Sottrai, cambia verso e riconosci la regola di una sequenza.', gates: [
      ['circuit', 'Completa i segnali sulle piattaforme.', 1],
      ['jump', 'Torna al punto di partenza.', 2],
      ['entry', 'Imposta lo spostamento.', 3],
      ['code', 'Calcola il codice finale.', 1],
    ] },
  { id: 'porto', world: 'mercato', title: 'Pista del denaro', track: 'Euro e resto',
    skill: 'Usa tagli reali, calcola il resto e interpreta le differenze.', gates: [
      ['build', 'Componi il pagamento.', 0],
      ['choice', 'Controlla il resto.', 1],
      ['jump', 'Raggiungi il prezzo sulla linea degli euro.', 2],
      ['maze', 'Segui i cartelli dei prezzi.', 0],
    ] },
  { id: 'bilancia', world: 'misure', title: 'Pista della bilancia', track: 'Massa',
    skill: 'Confronta le masse e usa i limiti per trovare il peso.', gates: [
      ['order', 'Metti in fila i colli dal più leggero al più pesante.', 0],
      ['match', 'Abbina i pesi alle etichette.', 1],
      ['balance', 'Usa i piatti per restringere l’intervallo.', 2],
      ['balance', 'Verifica l’ultimo carico.', 3],
    ] },
];

export function arcadeRounds(level, difficulty) {
  const ramp = ['base', 'base', 'media', 'alta'];
  return level.gates.map(([kind, goal, variant], index) => {
    const tier = difficulty && difficulty !== 'auto' ? difficulty : ramp[index];
    const round = exerciseSeries(kind, tier, level.world)[variant];
    if (kind === 'choice' && ['foresta', 'piazza'].includes(level.world)) {
      const step = ['base', 'media', 'alta'].indexOf(tier);
      const forest = level.world === 'foresta';
      const answer = (forest ? [5, 10, 15] : [20, 40, 70])[step] + variant;
      const visual = forest ? { kind: 'dots', n: answer, layout: 'frame' } : { kind: 'eggq', n: answer };
      return { ...round, id: `arcade-${level.id}-${index + 1}-${round.id}`, contextGoal: goal,
        prompt: forest ? 'Quante uova ci sono nei nidi?' : 'Quanti cristalli ci sono nei cofanetti?',
        hint: forest ? 'Riconosci le cinquine intere, poi guarda ciò che rimane.' : 'Riconosci i cofanetti pieni, poi guarda l’ultimo.',
        visual, answer, choices: numericOptions(answer, variant + step, { high: forest ? 20 : 100, tight: step === 2 }),
        explain: `Gruppi completi e unità sciolte danno ${answer} ${forest ? 'uova' : 'cristalli'}.` };
    }
    return { ...round, id: `arcade-${level.id}-${index + 1}-${round.id}`, contextGoal: goal };
  });
}
