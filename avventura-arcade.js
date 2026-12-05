import { exerciseSeries, numericOptions } from './avventura-difficolta.js';

// Ogni riga è un varco: meccanica, scopo della mossa, variante della serie.
export const ARCADE = [
  { id: 'nidi', world: 'foresta', title: 'Raccolta lampo', track: 'Sentiero dei nidi',
    skill: 'Riconosci cinquine e completa gruppi entro il 20.', gates: [
      ['choice', 'Riconosci il carico prima di partire.', 1],
      ['build', 'Scegli il blocco che completa il nido.', 0],
      ['grid', 'Accendi il pannello completando lo schieramento.', 2],
      ['order', 'Apri l’uscita mettendo in ordine i cartellini.', 1],
    ] },
  { id: 'tram', world: 'piazza', title: 'Tram dei cristalli', track: 'Rotaia delle decine',
    skill: 'Passa fra decine e unità: quantità, etichette e griglia.', gates: [
      ['match', 'Assegna ogni carico al binario con la sua targa.', 0],
      ['sort', 'Smista le targhe prima della partenza.', 2],
      ['grid', 'Completa il quadro della stazione.', 0],
      ['choice', 'Controlla la quantità finale per aprire il deposito.', 2],
    ] },
  { id: 'ponte', world: 'ponti', title: 'Staffetta sul fiume', track: 'Passerella di pietra',
    skill: 'Misura le distanze e usa le decine come tappe.', gates: [
      ['choice', 'Leggi sulla mappa la distanza prima di partire.', 1],
      ['jump', 'Scegli la traiettoria che rispetta le soste.', 1],
      ['jump', 'Supera il secondo tratto senza perdere le tappe.', 3],
      ['code', 'Trasforma l’ultimo dislivello nel codice d’uscita.', 0],
    ] },
  { id: 'motore', world: 'officina', title: 'Motore in retromarcia', track: 'Convoglio dell’officina',
    skill: 'Sottrai, cambia verso e riconosci la regola di una sequenza.', gates: [
      ['circuit', 'Ricollega i segnali sulle piattaforme.', 1],
      ['jump', 'Riporta il convoglio al punto di carico.', 2],
      ['entry', 'Imposta lo spostamento sul quadro comandi.', 3],
      ['code', 'Calcola il codice per il freno di parcheggio.', 1],
    ] },
  { id: 'porto', world: 'mercato', title: 'Molo a incastri', track: 'Rotta del battello',
    skill: 'Usa tagli reali, calcola il resto e interpreta le differenze.', gates: [
      ['build', 'Componi il pagamento al banco dei biglietti.', 0],
      ['choice', 'Controlla il resto prima di passare il tornello.', 1],
      ['jump', 'Raggiungi il prezzo sulla linea degli euro.', 2],
      ['maze', 'Segui i cartelli per raggiungere il battello.', 0],
    ] },
  { id: 'bilancia', world: 'misure', title: 'Carico in equilibrio', track: 'Montacarichi dei cofanetti',
    skill: 'Confronta le masse e usa i limiti per trovare il peso.', gates: [
      ['order', 'Metti in fila i colli dal più leggero al più pesante.', 0],
      ['match', 'Abbina i pesi alle etichette del montacarichi.', 1],
      ['balance', 'Usa l’inclinazione dei piatti per restringere l’intervallo.', 2],
      ['balance', 'Verifica l’ultimo carico prima di aprire l’uscita.', 3],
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
