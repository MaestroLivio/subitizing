// Catalogo delle 78 tappe (12 + 14 + 14 + 14 + 12 + 12) e motore dei turni.
//
// Questo modulo è autonomo: non importa `avventura-dati.js` (che lo importerà
// per esporre `WORLDS[].taps`) e non tocca il DOM. Ogni funzione è pura e
// deterministica: stessi dati, stesso JSON.
//
// Una tappa si dichiara con una riga compatta:
//   [id, titolo, tipo, lezione, artefatto, prove, sblocco, obiettivo?]
// dove tipo è L (banco, 3 prove), A (attiva), S (storia) o B (boss), e le prove
// sono un elenco di `a+b`, `a−b`, `N` (massa da trovare), `A vs B` (confronto)
// o `A→B` (resto sulla linea). Gli altri campi nascono qui sotto.

import { tapProblem } from './avventura-curricolo.js';

export const TAP_KINDS = { L: 'lab', A: 'active', S: 'story', B: 'boss' };
export const TAP_UNLOCK = { catena: 'chain', ramo: 'branch', storia: 'story', boss: 'boss' };

// Nomi leggibili degli artefatti, usati nelle domande.
const ARTIFACT_NAMES = {
  nido: 'uova nel nido', collana: 'perline della collana', frame: 'tessere del vassoio',
  cristalli: 'cristalli', cubi: 'cubetti', abaco: 'gettoni dell’abaco', pietre: 'pietre del ponte',
  componenti: 'ingranaggi', linea: 'passi sulla linea', monete: 'euro', bilancia: 'pesetti', misto: 'materiali',
};
export const artifactName = id => ARTIFACT_NAMES[id] || 'materiale';

// Fabbrica delle domande: la stessa funzione serve la card della mappa, il
// briefing e il tutorial. Il testo dipende dalla lezione e dai numeri.
export function askFor(tap, round = tap.rounds?.[0]) {
  if (tap.ask) return tap.ask;
  if (!round) return tap.goal || '';
  if (round.kind === 'line') return `Dal prezzo di ${round.from} euro al pagamento di ${round.to} euro: quanti euro di resto?`;
  const a = round.a ?? round.left ?? 0;
  const b = round.b ?? round.right ?? 0;
  const op = round.operation || '+';
  const lesson = tap.lesson;
  if (lesson === 'complement') return `La collana completa ha ${a} posti. ${b} sono occupati. Quante perline mancano?`;
  if (lesson === 'mass-compare') return `Quale carico pesa di più: ${a} g o ${b} g?`;
  if (lesson === 'mass-equil') return `Il cofanetto non ha etichetta. Trova la massa: ${a} g.`;
  if (lesson === 'money-sum') return `Somma ${a} euro e ${b} euro. Quanto si spende in tutto?`;
  if (lesson === 'money-line') return `Dal prezzo di ${b} euro al pagamento di ${a} euro: quanti euro di resto?`;
  if (lesson?.startsWith('money')) return `Costa ${b} euro e paghi con ${a}. Quanto resto ricevi?`;
  if (lesson?.startsWith('mass')) return `Un carico pesa ${a} g, l’altro ${b} g. Quanto pesano insieme?`;
  if (lesson === 'sub' || lesson === 'sub10' || lesson === 'subline' || lesson === 'correction') return `Hai ${a} ${artifactName(tap.artifact)}. Ne togli ${b}. Quanto resta?`;
  return `Hai ${a} ${artifactName(tap.artifact)} e ne aggiungi ${b}. Quanto c’è in tutto?`;
}

// Griglia dei turni: 3 colonne a serpentina, boss in alto a destra.
export function tapLayout(count) {
  const nodes = [];
  const rows = Math.ceil((count - 1) / 3);
  for (let i = 0; i < count - 1; i++) {
    const r = Math.floor(i / 3), c = i % 3;
    const col = r % 2 ? 2 - c : c;
    const x = [12, 42, 72][col];
    const y = rows > 1 ? 82 - r * (58 / (rows - 1)) : 70;
    nodes.push({ x, y });
  }
  if (count > 1) nodes.push({ x: 88, y: 24 });
  return nodes;
}

// Trasforma una stringa di prove in turni normalizzati.
export function parseRounds(text) {
  return String(text).split(',').map(part => part.trim()).filter(Boolean).map(part => {
    const compare = /^(\d+)\s*vs\s*(\d+)$/i.exec(part);
    if (compare) return { kind: 'compare', left: Number(compare[1]), right: Number(compare[2]) };
    const line = /^(\d+)\s*→\s*(\d+)$/.exec(part);
    if (line) return { kind: 'line', from: Number(line[1]), to: Number(line[2]) };
    const bare = /^(\d+)$/.exec(part);
    if (bare) return { kind: 'weigh', target: Number(bare[1]) };
    const sum = /^(\d+)\s*([+−-])\s*(\d+)$/.exec(part);
    if (sum) return {
      kind: 'sum', a: Number(sum[1]), operation: sum[2] === '-' || sum[2] === '−' ? '−' : '+', b: Number(sum[3]),
    };
    return { kind: 'text', text: part };
  });
}

const pick = text => {
  const round = parseRounds(text).find(item => item.kind !== 'text');
  return round || null;
};

const ROWS = {
  foresta: [
    ['cesto', 'Il cesto dei semi', 'L', 'five', 'nido', '5+1, 5+2, 5+3', 'catena'],
    ['fila', 'La fila piena', 'L', 'five', 'frame', '4+4, 5+4, 5+5', 'catena'],
    ['tana', 'La tana di Olmo', 'L', 'add', 'nido', '6+3, 7+3, 8+3', 'catena'],
    ['collana', 'La collana di Luce', 'L', 'complement', 'collana', '10−2, 10−3, 10−4', 'catena'],
    ['lavagna-cinque', 'La lavagna delle cinquine', 'A', 'tool-lavagna', 'lavagna', 'Componi 13 con il minor numero di pezzi', 'ramo'],
    ['muschi', 'I posti liberi', 'L', 'complement', 'collana', '10−5, 10−6, 10−7', 'catena'],
    ['sentiero', 'Il sentiero delle cinque', 'L', 'add10', 'nido', '8+5, 9+4, 7+6', 'catena'],
    ['lucciole', 'Le lucciole in fila', 'A', 'tool-arcade', 'arcade', 'Pista «Le cinquine» (4 varchi)', 'ramo'],
    ['doppie', 'I rami gemelli', 'L', 'double', 'frame', '5+5, 6+6, 7+7', 'catena'],
    ['voce', 'La voce del bosco', 'S', 'story', 'nido', 'Scegli il ramo + 1 prova (9+4)', 'storia'],
    ['grande', 'Il nido grande', 'L', 'add', 'nido', '10+3, 10+5, 10+7', 'catena'],
    ['albero', 'L’albero-lanterna', 'B', 'mixed', 'misto', '8+5, 10−6, 10+4', 'boss'],
  ],
  piazza: [
    ['chiave', 'La chiave da dieci', 'L', 'ten', 'cristalli', '10+5, 12+6, 14+6', 'catena'],
    ['tram', 'Il tram delle decine', 'L', 'units', 'abaco', '21+6, 32+5, 24+13', 'catena'],
    ['targhe', 'Le targhe del deposito', 'L', 'place', 'cubi', '20+4, 30+7, 42+8', 'catena'],
    ['facciata', 'La facciata a cento', 'L', 'hundred', 'abaco', '56+4, 64+36, 76+24', 'catena'],
    ['lavagna-cento', 'La lavagna del cento', 'A', 'tool-lavagna', 'lavagna', 'Ricostruisci 56 sulla griglia', 'ramo'],
    ['cambio', 'Il cambio dei lampioni', 'L', 'exchange', 'cubi', '36+13, 28+12, 47+13', 'catena'],
    ['torre', 'La torre spenta', 'L', 'ten', 'cristalli', '31+7, 42+15, 48+12', 'catena'],
    ['schede-decine', 'Tre schede del gruppo decine', 'A', 'tool-allenamento', 'schede', '3 schede con figura', 'ramo'],
    ['carichi', 'I carichi del tram', 'L', 'units', 'abaco', '33+24, 45+35, 50+50', 'catena'],
    ['pannello', 'Il pannello di riserva', 'L', 'hundred', 'cubi', '82+18, 64+36, 90+10', 'catena'],
    ['binari', 'I binari del centinaio', 'A', 'tool-arcade', 'arcade', 'Pista «Le righe» (4 varchi)', 'ramo'],
    ['ricevuta-cento', 'La ricevuta della torre', 'S', 'story', 'abaco', 'Scegli il ramo + 1 prova (47+13)', 'storia'],
    ['segnale', 'Il segnale della torre', 'L', 'mixed', 'abaco', '58+42, 65+35, 74+26', 'catena'],
    ['grande-torre', 'La torre ritrovata', 'B', 'mixed', 'misto', '42+15, 50+50, 76+24', 'boss'],
  ],
  ponti: [
    ['arcata', 'Il primo arco', 'L', 'add10', 'pietre', '8+5, 9+4, 7+6', 'catena'],
    ['assi', 'Gli assi della passerella', 'L', 'add10', 'cubi', '9+4, 8+5, 7+6', 'catena'],
    ['fiume', 'Il fiume delle tappe', 'L', 'line10', 'linea', '8+5, 9+4, 7+6', 'catena'],
    ['pietre', 'Le pietre del ponte', 'L', 'add10', 'pietre', '18+7, 27+8, 36+9', 'catena'],
    ['lavagna-tappa', 'La lavagna dei salti', 'A', 'tool-lavagna', 'lavagna', 'Traccia 37→40→45', 'ramo'],
    ['trave', 'La trave lunga', 'L', 'line10', 'linea', '38+12, 47+13, 56+14', 'catena'],
    ['corrente', 'La corrente del fiume', 'L', 'correction', 'cubi', '48+27, 56+28, 67+25', 'catena'],
    ['arcade-salti', 'La pista dei salti', 'A', 'tool-arcade', 'arcade', 'Pista «Un salto per volta»', 'ramo'],
    ['sosta', 'La pietra di sosta', 'L', 'add10', 'pietre', '58+7, 69+5, 77+6', 'catena'],
    ['ritorno', 'Il ponte all’indietro', 'L', 'sub10', 'linea', '37+8, 43−8, 52−38', 'catena'],
    ['schede-tappa', 'Tre schede della tappa', 'A', 'tool-allenamento', 'schede', '3 schede con linea', 'ramo'],
    ['zattera', 'La zattera di Fiamma', 'S', 'story', 'pietre', 'Scegli il ramo + 1 prova (46+19)', 'storia'],
    ['sospeso', 'Il ponte sospeso', 'L', 'mixed', 'linea', '37+8, 46+19, 56+28', 'catena'],
    ['grande-ponte', 'Il ponte ritrovato', 'B', 'mixed', 'misto', '8+5, 28+17, 67+25', 'boss'],
  ],
  officina: [
    ['motore', 'Il motore dei cubi', 'L', 'sub', 'componenti', '15−5, 16−5, 17−6', 'catena'],
    ['bulloni', 'I bulloni della cassetta', 'L', 'sub', 'cubi', '18−6, 19−7, 23−8', 'catena'],
    ['rotaie', 'Le rotaie di ritorno', 'L', 'subline', 'linea', '32−8, 43−7, 54−9', 'catena'],
    ['freno', 'Il freno del carrello', 'L', 'sub10', 'componenti', '62−9, 72−8, 83−6', 'catena'],
    ['lavagna-sottrai', 'La lavagna della sottrazione', 'A', 'tool-lavagna', 'lavagna', 'Togli 29 da 62', 'ramo'],
    ['comodo', 'Il numero comodo', 'L', 'correction', 'linea', '62−29, 71−28, 82−39', 'catena'],
    ['scambio', 'Lo scambio dei vagoni', 'L', 'sub', 'cubi', '47−29, 56−28, 68−39', 'catena'],
    ['schede-sottrai', 'Tre schede della sottrazione', 'A', 'tool-allenamento', 'schede', '3 schede con linea', 'ramo'],
    ['correggi', 'Correggi il salto', 'A', 'tool-arcade', 'arcade', 'Pista «Togli e correggi»', 'ramo'],
    ['galleria', 'La galleria dei salti', 'L', 'correction', 'linea', '74−38, 85−37, 96−48', 'catena'],
    ['ritorno-decina', 'Il ritorno alla decina', 'L', 'sub10', 'linea', '43−8, 52−18, 63−27', 'catena'],
    ['scatola', 'La scatola di Nova', 'S', 'story', 'componenti', 'Scegli il ramo + 1 prova (54−9)', 'storia'],
    ['macchina', 'La macchina dei salti', 'L', 'mixed', 'componenti', '62−29, 74−38, 83−6', 'catena'],
    ['grande-macchina', 'La macchina ritrovata', 'B', 'mixed', 'misto', '19−7, 62−29, 54−9', 'boss'],
  ],
  mercato: [
    ['banco', 'Il banco dei biglietti', 'L', 'money-change', 'monete', '10−6, 10−7, 20−12', 'catena'],
    ['resto', 'Il resto del viaggio', 'L', 'money-rest', 'monete', '20−13, 20−16, 50−27', 'catena'],
    ['ricevuta', 'La ricevuta del porto', 'L', 'money-rest', 'monete', '50−28, 50−36, 50−39', 'catena'],
    ['conto', 'Il conto della gita', 'L', 'money-sum', 'monete', '12+7, 18+6, 24+8', 'catena'],
    ['lavagna-resto', 'La lavagna del resto', 'A', 'tool-lavagna', 'lavagna', 'Paga 10 e componi il resto', 'ramo'],
    ['linea-resto', 'La linea del resto', 'L', 'money-line', 'linea', '15→60, 17→20, 24→32', 'catena'],
    ['cassa', 'La cassa grande', 'L', 'money-change', 'monete', '100−64, 100−73, 100−86', 'catena'],
    ['vicoli', 'I vicoli del mercato', 'A', 'tool-arcade', 'arcade', 'Pista «Il resto giusto»', 'ramo'],
    ['ultimo-conto', 'L’ultimo conto', 'L', 'money-rest', 'monete', '50−27, 45−28, 36−19', 'catena'],
    ['spesa', 'La spesa del battello', 'L', 'money-sum', 'monete', '19+6, 28+7, 37+8', 'catena'],
    ['battello', 'Il battello delle maree', 'S', 'story', 'monete', 'Scegli il ramo + 1 prova (50−36)', 'storia'],
    ['grande-battello', 'Il battello ritrovato', 'B', 'mixed', 'misto', '10−6, 50−39, 100−73', 'boss'],
  ],
  misure: [
    ['sacca', 'La sacca di Pico', 'L', 'mass-sum', 'bilancia', '10+5, 21+6, 32+4', 'catena'],
    ['pesetti', 'Il banco dei pesetti', 'L', 'mass-sum', 'bilancia', '38+7, 46+8, 57+6', 'catena'],
    ['componi', 'Comporre una massa', 'L', 'mass-compose', 'bilancia', '68+17, 71+18, 82+16', 'catena'],
    ['confronta', 'Due carichi vicini', 'L', 'mass-compare', 'bilancia', '76 vs 80, 108 vs 112, 142 vs 140', 'catena'],
    ['lavagna-bilancia', 'La lavagna dei due piatti', 'A', 'tool-lavagna', 'lavagna', 'Equilibra 142 g', 'ramo'],
    ['equilibrio', 'Il cofanetto sigillato', 'L', 'mass-equil', 'bilancia', '17, 42, 64', 'catena'],
    ['calibra', 'La grande bilancia', 'L', 'mass-equil', 'bilancia', '108, 142, 168', 'catena'],
    ['schede-misura', 'Tre schede di misura', 'A', 'tool-allenamento', 'schede', '3 schede di massa', 'ramo'],
    ['rifornimento', 'Il rifornimento', 'L', 'mass-sum', 'bilancia', '12+5, 24+6, 35+7', 'catena'],
    ['carico', 'Il carico pesante', 'L', 'mass-sum', 'bilancia', '85+16, 64+28, 73+19', 'catena'],
    ['lanterna', 'La lanterna di Pico', 'S', 'story', 'bilancia', 'Scegli il ramo + 1 prova (46+8)', 'storia'],
    ['grande-bilancia', 'La bilancia ritrovata', 'B', 'mixed', 'misto', '10+5, 32+4, 108', 'boss'],
  ],
};

// Una tappa completa, costruita dalla riga compatta.
function buildTap(world, row, index, rows) {
  const [id, title, letter, lesson, artifact, prove, unlock, goal] = row;
  const kind = TAP_KINDS[letter];
  let rounds = parseRounds(prove).filter(item => item.kind !== 'text');
  if (kind === 'active') rounds = [];
  if (kind === 'story' && !rounds.length) rounds = [{ kind: 'sum', a: 5, operation: '+', b: 3 }];
  if (kind === 'story') rounds = rounds.slice(0, 1);
  if (kind === 'lab' || kind === 'boss') rounds = rounds.slice(0, 3);
  const tap = {
    id, title, kind, lesson, artifact,
    rounds,
    unlock: TAP_UNLOCK[unlock] || 'chain',
    index, world,
    // Campi che la mappa e il vecchio motore leggono gia: una tappa e una
    // "livello" con la stessa interfaccia, cosi briefing/play non cambiano.
    boss: kind === 'boss',
    side: kind === 'story',
    arcade: kind === 'active' && lesson === 'tool-arcade'
      ? { track: title, stage: id } : undefined,
    goal: goal || (kind === 'active' ? prove : ''),
    activity: kind === 'active'
      ? (lesson === 'tool-lavagna' ? 'lavagna' : lesson === 'tool-arcade' ? 'arcade' : 'allenamento')
      : undefined,
  };
  tap.ask = kind === 'active' ? tap.goal : askFor(tap, rounds[0]);
  tap.clip = null;
  return tap;
}

export const TAPS = Object.fromEntries(Object.entries(ROWS).map(([world, rows]) => {
  const layout = tapLayout(rows.length);
  return [world, rows.map((row, index) => ({ ...buildTap(world, row, index, rows), ...layout[index] }))];
}));

export function worldTaps(worldId) { return TAPS[worldId] || TAPS.foresta; }

export function tapById(worldId, id) {
  return worldTaps(worldId).find(tap => tap.id === id) || null;
}

export function tapAt(worldId, index) { return worldTaps(worldId)[index] || null; }

// Regole di sblocco (§3.2). `steps` è il profilo (chiavi `mondo/tappa`).
export function tapOpen(profile, worldId, tap) {
  const taps = worldTaps(worldId);
  const done = item => Boolean(profile.steps?.[`${worldId}/${item.id}`]);
  const started = item => Boolean(profile.sessions?.[`${worldId}/${item.id}`]?.started);
  if (!taps.length) return false;
  if (tap.index === 0) return true;
  if (done(tap) || started(tap)) return true;
  const labs = taps.filter(item => item.kind === 'lab');
  if (tap.kind === 'boss') return labs.every(done);
  if (tap.unlock === 'branch') return done(taps[1]) || started(taps[1]);
  if (tap.unlock === 'story') return done(taps[2]) || started(taps[2]);
  return done(taps[tap.index - 1]) || started(taps[tap.index - 1]);
}

// I turni della singola tappa, già pronti per il banco o per la scelta.
export function tapSpecs(tap) {
  return tap.rounds.map(round => {
    if (round.kind === 'compare') {
      const high = Math.max(round.left, round.right);
      const low = Math.min(round.left, round.right);
      return {
        kind: 'choice',
        left: round.left, right: round.right,
        prompt: `Quale carico pesa di più: ${round.left} g o ${round.right} g?`,
        answer: `${high} g`,
        choices: [`${high} g`, `${low} g`],
        hint: 'Guarda i numeri dei due piatti: quello che scende è il più pesante.',
        explain: `${high} g pesa più di ${low} g.`,
      };
    }
    if (round.kind === 'weigh') return { kind: 'sum', a: round.target, operation: '+', b: 0, weigh: true, target: round.target };
    if (round.kind === 'line') return { kind: 'sum', a: round.to, operation: '−', b: round.from, line: { from: round.from, to: round.to } };
    if (round.kind === 'sum') return { ...round };
    return null;
  }).filter(Boolean);
}


// I turni giocabili della tappa: problemi del banco pronti, oppure domande a
// scelta per i confronti di massa. Deterministico: nessun numero casuale.
export function tapRounds(worldId, tap, tier = 'auto') {
  return tapSpecs(tap).map((spec, index) => {
    if (spec.kind === 'choice') {
      const high = Math.max(spec.left, spec.right), low = Math.min(spec.left, spec.right);
      return {
        id: `choice-tap-${worldId}-${tap.id}-${index}`, kind: 'choice', unit: 'grammi',
        prompt: spec.prompt, answer: spec.answer, choices: spec.choices,
        hint: spec.hint, explain: spec.explain, skillWorld: 'misure', tapId: tap.id,
      };
    }
    return tapProblem(worldId, tap, spec, index, tier);
  });
}
