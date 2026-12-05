// Le battute descrivono lo scopo della mossa, mai il numero da trovare.
export const chapters = {
  foresta: { title: 'Il vento nel bosco', end: 'L’albero-lanterna si riaccende. Fra i rami compare il sentiero per la Piazza.',
    scenes: {
      semi: ['Il vento ha spento la mappa di Milo. Olmo custodisce un nido di drago: il suo tepore può riaccendere il primo segno.', 'Prepara le file del nido prima che si raffreddino.', 'Registra il contenuto del nido sul cartellino di Olmo.'],
      creatura: ['Un piccolo drago segue il calore delle uova, ma ha paura di avvicinarsi.', 'Prepara un secondo nido uguale a quello di Olmo.', 'Controlla il cartellino prima di spostare il nido.'],
      muschi: ['Milo trova un lucernario in mezzo al muschio.', 'Chiudi i vuoti del mosaico: così la luce raggiungerà il sentiero.'],
      lanterna: ['L’ultimo ramo è al buio. Il drago porta un nido ai piedi dell’albero.', 'Controlla le uova da portare all’albero.', 'Metti in fila i cartellini per aprire i ganci dal più basso al più alto.', 'Ricrea il nido sul ripiano del ramo.'],
    } },
  piazza: { title: 'La città senza finestre accese', end: 'La torre ritrova la luce e segnala a Milo il passaggio per la Valle.',
    scenes: {
      barre: ['Bit trova spenti i lampioni. Una barra carica può dare loro corrente.', 'Completa il gruppo e scambialo con una barra luminosa.', 'Verifica quanti cristalli sono già arrivati nei cofanetti.'],
      binari: ['Il tram dei cristalli è fermo al deposito.', 'Scegli i salti per portare il carico alla fermata.', 'Abbina le targhe ai carichi prima di aprire le porte.'],
      facciata: ['Dietro la torre c’è un pannello di riserva.', 'Smista le targhe per trovare l’attacco di ciascuna.', 'Completa le file di cristalli per dare corrente al pannello.'],
      torre: ['Il tram arriva ai piedi della torre spenta.', 'Leggi quante finestre sono già pronte.', 'Controlla i cofanetti in arrivo prima di portarli in cima.', 'Chiudi i vuoti rimasti nella facciata di cristallo.'],
    } },
  ponti: { title: 'Il fiume ha cancellato le tappe', end: 'Il ponte regge. Milo vede fumare l’Officina sull’altra riva.',
    scenes: {
      arcata: ['Fiamma scopre un arco incompleto e due ceste di pietre.', 'Sposta dal gruppo blu il blocco che chiude il primo arco.', 'Segna sul progetto quanti posti mancano per chiudere la fila.'],
      fiume: ['La corrente è troppo forte per attraversare senza una sosta.', 'Guida Milo sulla pietra di sosta prima dell’ultimo salto.', 'Indica la prima decina sulla mappa di Fiamma.'],
      codice: ['Una porta trattiene asciutto il sentiero sotto l’acqua.', 'Trova il codice della serratura con la tappa alla decina.', 'Prova il percorso di ritorno sulla linea.'],
      sospeso: ['Il ponte grande è l’unica via per l’Officina.', 'Prepara il sostegno spostando il blocco giusto.', 'Sblocca il fermo prima di far salire Milo.', 'Guida Milo oltre il fiume passando dalla pietra di sosta.'],
    } },
  officina: { title: 'La macchina che gira al contrario', end: 'La macchina gira nel verso giusto. I segnali del porto tornano visibili.',
    scenes: {
      motore: ['Nova apre il motore: i componenti sono integri ma nei vassoi sbagliati.', 'Sposta i componenti senza cambiarne il totale.', 'Registra quanti pezzi restano da aggiungere dopo lo spostamento.'],
      rotaie: ['Il carrello ha oltrepassato il segnale di sicurezza.', 'Riporta il carrello verso il deposito con un salto comodo.', 'Imposta la correzione sul quadro di Nova.'],
      'altra-via': ['Dietro il banco c’è una rotaia di riserva senza targhe.', 'Rimetti le targhe mancanti sulle piattaforme.', 'Prova la rotaia con una corsa all’indietro.', 'Segna la fermata finale dopo la correzione.'],
      macchina: ['Restano da avviare gli ingranaggi che danno corrente al porto.', 'Prepara la regolazione del primo ingranaggio.', 'Riporta indietro il carrello dei componenti.', 'Inserisci il codice che mette in moto la macchina.'],
    } },
  mercato: { title: 'L’ultima barca per la Città', end: 'Il battello salpa. Sul molo opposto, Pico aspetta la lanterna con la sua bilancia.',
    scenes: {
      banco: ['Cora trova il battello pronto ma la cassa dei biglietti non ha cambio.', 'Prepara il cambio con un solo tipo di taglio.', 'Verifica l’incasso prima di chiudere il cassetto.'],
      resto: ['Prima di lasciare il banco, il negoziante deve dare il resto.', 'Usa la linea per risalire dal prezzo al pagamento.', 'Controlla il resto per il prossimo cliente.'],
      ricevuta: ['Un foglio sventola fuori dalla bottega: è la ricevuta per il molo.', 'Componi l’importo della ricevuta.', 'Trova il resto prima di attraversare il mercato.', 'Segui i cartelli dei vicoli fino al molo.'],
      battello: ['I passeggeri si radunano sul molo. Serve chiudere gli ultimi conti.', 'Prepara le banconote per il cambio del battello.', 'Controlla quanto manca per il prossimo acquisto.', 'Verifica l’ultima differenza prima di sciogliere le cime.'],
    } },
  misure: { title: 'Il peso della luce', end: 'Pico calibra la bilancia. Le sei lanterne accendono l’Atlante e tutte le lucciole ritrovano la strada di casa.',
    scenes: {
      sacca: ['Pico non conosce il peso del primo cofanetto di diamanti.', 'Equilibra il cofanetto con i pesetti da laboratorio.'],
      pesetti: ['L’apprendista ha confuso le targhe dei pesi di riferimento.', 'Abbina le targhe ai gruppi di pesetti.', 'Usa i pesetti per calibrare il secondo cofanetto.'],
      'misure-in-fila': ['Il ripiano storto regge meglio se le cassette sono sistemate in ordine.', 'Prepara la fila delle masse dalla più leggera alla più pesante.'],
      calibra: ['La lanterna è arrivata. Solo una bilancia calibrata può custodirla.', 'Controlla il primo cofanetto di riferimento.', 'Usa il movimento dei piatti per capire quale lato è più pesante.', 'Verifica il peso dell’ultimo cofanetto prima di accendere la lanterna.'],
    } },
};

const purposes = {
  choice: 'Scegli il cartellino giusto per completare il registro.',
  build: 'Prepara il carico nel vassoio prima della partenza.',
  jump: 'Segna sulla mappa i salti che può fare il carrello.',
  order: 'Ordina i cartellini prima di sistemarli sul ripiano.',
  match: 'Restituisci a ogni carico la sua etichetta.',
  grid: 'Completa il pannello per far passare il segnale della lanterna.',
  balance: 'Controlla il peso del cofanetto prima di caricarlo.',
  code: 'Ricava il codice per aprire la serratura del deposito.',
  sort: 'Riponi le targhe nelle cassette giuste per ritrovarle al buio.',
  circuit: 'Rimetti al loro posto i segnali mancanti sul binario.',
  maze: 'Scegli le svolte che portano al prossimo cartello del porto.',
  entry: 'Scrivi il valore mancante sul registro delle consegne.',
  freehop: 'Traccia un itinerario che la prossima squadra possa seguire.',
  compare: 'Lascia una nota nel Diario per chi ripeterà il viaggio.',
};
const outcomes = {
  build: 'Il carico è al suo posto.', jump: 'La squadra passa al segnale successivo.', order: 'I cartellini sono in ordine.',
  match: 'Ogni carico ha la sua etichetta.', grid: 'La luce attraversa il pannello.', balance: 'I due piatti sono in equilibrio.',
  code: 'La serratura scatta.', sort: 'Le targhe ora si trovano al buio.', circuit: 'Il binario è di nuovo segnalato.',
  maze: 'La squadra raggiunge il molo.', freehop: 'La squadra ha una mappa da consultare.', compare: 'Una nuova nota entra nel Diario.',
};

export function storyContext(world, level, round, index) {
  const chapter = chapters[round?.skillWorld] || chapters[world.id];
  const scene = chapters[world.id]?.scenes[level.id];
  const original = round?.id === level.rounds?.[index]?.id;
  return {
    title: chapter?.title || 'Le consegne delle lucciole',
    setup: scene?.[0] || 'La squadra delle lucciole sta preparando scorte, percorsi e registri per la prossima spedizione.',
    goal: round?.contextGoal || (original && scene?.[index + 1]) || purposes[round?.kind] || level.scene,
  };
}

export function storyShots(world, level, rounds, index) {
  const finished = index >= rounds.length;
  const next = storyContext(world, level, rounds[index], index);
  const last = rounds[index - 1];
  const closing = level.boss ? chapters[world.id]?.end : 'Milo chiude il registro della missione. La squadra può ripartire.';
  return [
    { title: index ? 'La strada si apre' : 'Il viaggio continua',
      text: last ? `${outcomes[last.kind] || 'Il registro è aggiornato.'} ${finished ? 'Una lucciola raggiunge la lanterna.' : 'Milo riprende il sentiero.'}` : next.setup },
    { title: finished ? 'Fine della missione' : 'La prossima mossa', text: finished ? closing : next.goal },
  ];
}

export function themedRound(round, world) {
  const place = round.skillWorld || world.id;
  if (!round.figure && (place === 'foresta' || place === 'piazza')) {
    const theme = place === 'foresta' ? 'dragon' : 'crystal';
    const prompt = theme === 'dragon' ? round.prompt
      .replace('Una fila ha cinque semi', 'Nel nido una fila ha cinque uova di drago')
      .replace('Cinque palline e altre quattro', 'Cinque uova di drago e altre quattro')
      .replace('Un cartone ha due file piene da cinque. Quante uova?', 'Il nido ha due file piene da cinque. Quante uova di drago?')
      : round.prompt.replaceAll('cartoni', 'cofanetti')
        .replace('altre sei uova', 'altri sei cristalli')
        .replace('quante uova', 'quanti cristalli');
    return { ...round, theme, prompt };
  }
  if (round.kind === 'balance') {
    const prefix = 'Trova la massa: ';
    if (round.prompt.startsWith(prefix)) return { ...round, theme: 'chest', name: 'Cofanetto',
      prompt: 'Trova la massa del cofanetto di diamanti. Scegli un peso da provare.' };
    if (round.name === 'cofanetto' || round.name === 'cassetta') return { ...round, theme: 'chest' };
  }
  return round;
}
