// Soluzione di un problema del banco, espressa con i gesti che farebbe un
// bambino. Vive qui, non in `srv/tools`, perché la usano il tutorial della
// tappa, il collaudo puro e il collaudo browser: così le tre cose non possono
// divergere. Nessuna dipendenza da Node: gira anche nella PWA.
import { labState, labMove, validateLab } from './avventura-laboratorio.js';

const fail = message => { throw new Error(message); };

export function solutionActions(round) {
  const actions = [], input = {}, state = labState(input);
  const move = (cmd, value) => { actions.push([cmd, value]); return labMove(round, input, cmd, value); };
  // Il taglio deve esistere davvero nel magazzino dello strumento (la linea ha
  // solo 1, 2, 3, 4, 5, 10: una banconota da 50 non esiste sul suo banco).
  const tool = round.artifact || round.tools?.[0] || 'nido';
  const values = tool === 'monete' ? [100, 50, 20, 10, 5, 2, 1]
    : tool === 'bilancia' ? [100, 10, 5, 1] : [10, 5, 4, 3, 2, 1];
  function amount(n, zone, color = 'orange') {
    for (const value of values) {
      while (n >= value) {
        const before = state.pieces.length;
        move('add', `${color}:${value}`);
        if (state.pieces.length === before) break; // taglio non disponibile
        n -= value;
      }
    }
    if (n !== 0) fail(`Impossibile comporre ${n} con i pezzi disponibili.`);
  }
  if (round.weigh) {
    move('chest'); amount(round.target, 'c');
  } else {
    amount(round.a, 'a');
    if (round.operation === '+') amount(round.b, 'b', 'blue');
    if (round.operation === '+') {
      if (round.via) {
        let need = round.via - round.a;
        // Per la tappa apriamo solo i gruppi necessari, non tutti i pezzi.
        while (need > 0) {
          let piece = state.pieces.find(p => p.zone === 'b' && p.value <= need);
          if (!piece) {
            piece = state.pieces.find(p => p.zone === 'b' && p.value > 1);
            if (!piece) fail('Nessun gruppo da scomporre per la tappa alla decina.');
            move('grab', piece.id); move('split'); continue;
          }
          move('grab', piece.id); move('move', 'a'); need -= piece.value;
        }
      }
      if (round.exchange) {
        const units = state.pieces.filter(piece => piece.zone === 'a' && piece.value < 10);
        move('group');
        for (const piece of units) move('select', piece.id);
        move('group');
      }
      for (const p of [...state.pieces]) { move('grab', p.id); move('move', 'c'); }
    } else {
      const lengths = round.via ? [round.a - round.via, round.via - round.target] : [round.b];
      for (let need of lengths) {
        while (need > 0) {
          let p = state.pieces.find(p => p.zone === 'a' && p.value <= need);
          if (!p) {
            p = state.pieces.find(p => p.zone === 'a' && p.value > 1);
            if (!p) fail('Nessun gruppo da scomporre per la sottrazione.');
            move('grab', p.id); move('split'); continue;
          }
          move('grab', p.id); move('move', 'b'); need -= p.value;
        }
      }
    }
  }
  const equation = round.weigh ? `${state.pieces.filter(p => p.zone === 'c').map(p => p.value).join('+')}=${round.target}`
    : `${round.a}${round.operation}${round.b}=${round.target}`;
  move('equation', equation);
  return { actions, input, result: validateLab(round, state) };
}
