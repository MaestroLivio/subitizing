// Scene di raccordo: una rivelazione per missione, non una schermata di complimenti.
export const CAST = {
  Milo: '180a4065', Olmo: '58f5ec68', Bit: '73b3fbed', Fiamma: '4505a6dd',
  Nova: '1bb460c7', Cora: '3cfc7322', Pico: '57f9a4e6', Soffio: 'be742360', Zefiro: '6c1be859',
};
export function soffioArt() {
  return `<svg class="av-mascot av-soffio" viewBox="0 0 180 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M28 105C-2 91 15 54 43 58C42 23 90 12 106 40C135 18 174 47 157 74C191 92 167 130 134 117C112 146 65 137 57 115C46 121 34 117 28 105Z" fill="#c6e7df" stroke="#437b80" stroke-width="5"/>
    <path d="M25 87H3M36 108H12M149 52H174M153 99H178" stroke="#bce9dd" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="70" cy="73" rx="6" ry="9" fill="#19384e"/><ellipse cx="112" cy="73" rx="6" ry="9" fill="#19384e"/>
    <path d="M77 98Q91 109 105 98" fill="none" stroke="#437b80" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}
const beats = {
  foresta: [
    ['Olmo', 'Il vento ha sparso i collegamenti dell’Atlante. I nidi sono al sicuro, ma le lucciole non trovano più il sentiero.', 'Solleva la foglia', 'Milo', 'Una piuma luminosa! La portiamo con noi: forse ci mostrerà chi è passato di qui.'],
    ['Milo', 'Il piccolo drago guarda due nidi diversi. Olmo dice che una quantità può avere più di una forma.', 'Avvicina il nido', 'Olmo', 'Ora si fida di noi. Anche un gruppo disposto in un altro modo può raccontare la stessa quantità.'],
    ['Olmo', 'Sotto il muschio c’è un lucernario. Qualcuno ha cercato di far passare la luce fra le radici.', 'Scosta il muschio', 'Milo', 'Non sembra un furto. Chi ha aperto questa finestra voleva aiutare qualcuno.'],
    ['Milo', 'L’albero-lanterna aspetta il nostro progetto. Prepariamo il carico e registriamo i passaggi.', 'Orienta la lanterna', 'Olmo', 'La luce arriva alla Piazza. Il tram è fermo: Bit avrà bisogno di noi.'],
  ],
  piazza: [
    ['Bit', 'Ho cristalli, cofanetti e lampioni spenti. Il vento ha mescolato i carichi, ma non ha portato via nulla.', 'Apri il deposito', 'Milo', 'Allora possiamo ricostruire i gruppi. Le cose possono cambiare posto senza cambiare quantità.'],
    ['Bit', 'Il tram aspetta. Ho trovato una traccia di vento sul finestrino: va verso il fiume.', 'Apri il finestrino', 'Milo', 'Una lucciola disegnata sulla polvere! Forse il vento sta cercando proprio lei.'],
    ['Bit', 'Questo pannello può proiettare un’immagine dalla torre. Prima dobbiamo organizzare i carichi.', 'Apri il pannello', 'Milo', 'Si vede una piccola luce sull’altra riva. Non è il vento a essere perduto: è una lucciola.'],
    ['Milo', 'La torre può collegare le due rive. Prepariamo il segnale con il nostro laboratorio.', 'Ruota il segnale', 'Bit', 'Ho visto il vento spostare una tavola. Sembrava costruire qualcosa, non distruggerlo.'],
  ],
  ponti: [
    ['Fiamma', 'Vorrei saltare fino all’altra riva, ma questo ponte ha bisogno di tappe. Costruiamo prima il nostro progetto.', 'Apri il progetto', 'Milo', 'La tavola spostata dal vento protegge un nido dall’acqua. Forse ci siamo sbagliati su di lui.'],
    ['Fiamma', 'Il fiume divide i sentieri. Possiamo fare una sosta e continuare senza perdere i nostri gruppi.', 'Avvicina la zattera', 'Milo', 'Il vento ci indica una pietra asciutta. Possiamo ascoltarlo invece di inseguirlo.'],
    ['Milo', 'Una porta protegge il vecchio passaggio. Il progetto è bagnato: ricostruiamolo con gli oggetti.', 'Distendi il progetto', 'Soffio', 'Io non volevo spegnere niente. Cercavo una strada per lei, la piccola lucciola.'],
    ['Fiamma', 'Costruiamo il ponte insieme. Ci possono essere strade diverse per arrivare nello stesso luogo.', 'Porgi la piuma', 'Soffio', 'Grazie. La macchina di Zefiro mi ha trascinato qui. Non sapevo come farmi capire.'],
  ],
  officina: [
    ['Nova', 'I componenti ci sono tutti. Devo capire come sono stati spostati, senza perderne nessuno.', 'Apri il motore', 'Milo', 'Sul disegno c’è il nome di Zefiro. La macchina doveva illuminare i sentieri lontani.'],
    ['Nova', 'Il carrello è andato oltre il deposito. Possiamo tornare indietro e correggere il percorso.', 'Libera la rotaia', 'Nova', 'Anch’io ho sbagliato una regolazione. Posso controllarla e cambiarla, proprio come facciamo sul banco.'],
    ['Bit', 'Io avevo preparato una sola strada. Fiamma ne ha immaginata un’altra. Confrontiamole.', 'Sposta lo scambio', 'Milo', 'Due percorsi possono essere validi. Il registro ci aiuta a capire che cosa abbiamo fatto.'],
    ['Nova', 'Adesso so perché Soffio era spaventato. Ripariamo la macchina senza rinchiuderlo di nuovo.', 'Apri il passaggio', 'Soffio', 'Posso portarvi al porto. Da lì vedremo il sentiero della lucciola.'],
  ],
  mercato: [
    ['Cora', 'Gli abitanti vogliono aiutarci. Al banco servono cambi che conservino il valore, non soltanto tanti pezzi.', 'Apri il portamonete', 'Milo', 'Tutti hanno portato qualcosa per il viaggio. Non siamo più soli.'],
    ['Cora', 'Un biglietto, un pagamento e il resto: teniamoli distinti sul tavolo e scriviamo il conto.', 'Porgi il biglietto', 'Soffio', 'La lucciola aspetta oltre il molo. Di notte guarda i fari, ma nessuno punta verso casa sua.'],
    ['Milo', 'La ricevuta racconterà che cosa abbiamo preparato. Possiamo controllare i nostri passaggi.', 'Posa la ricevuta', 'Cora', 'Il battello è pronto. Il vostro progetto resterà nel diario per il prossimo viaggio.'],
    ['Cora', 'Prepariamo l’ultimo carico. C’è posto anche per Soffio: non ha bisogno di un biglietto di vento.', 'Sciogli la cima', 'Milo', 'Dall’acqua si vede una città con due piatti enormi. Pico sta aspettando la lanterna.'],
  ],
  misure: [
    ['Pico', 'La lanterna viaggerà sul montacarichi. Prima impariamo a comporre e confrontare le masse.', 'Apri il banco', 'Milo', 'I piatti ci raccontano ciò che succede. Possiamo provare ancora, anche dopo aver trovato l’equilibrio.'],
    ['Pico', 'I pesetti possono essere riuniti in modi diversi. Il loro valore non cambia quando li spostiamo.', 'Avvicina i pesetti', 'Soffio', 'La piccola luce è proprio là, dietro il monte. Non la lasceremo fuori dalla mappa.'],
    ['Pico', 'Il carico va preparato con cura. Scegli tu i pesetti e lascia che il registro racconti il progetto.', 'Apri il cofanetto', 'Milo', 'Non dobbiamo essere veloci. Dobbiamo capire come far viaggiare la luce.'],
    ['Zefiro', 'Volevo allargare l’Atlante, ma non avevo ascoltato Soffio. Questa volta costruiamo il collegamento insieme.', 'Posa il nuovo sentiero', 'Soffio', 'La lucciola vede casa! L’Atlante non è finito: adesso sappiamo come fare spazio a un nuovo sentiero.'],
  ],
};
export function narrativeScene(world, level, finished = false) {
  const index = Math.max(0, world.levels?.findIndex(item => item.id === level.id) ?? 0);
  const beat = beats[world.id]?.[index] || beats.foresta[0];
  return { id: `${world.id}-${index}`, speaker: finished ? beat[3] : beat[0],
    text: finished ? beat[4] : beat[1], action: beat[2],
    reply: beat[4], replySpeaker: beat[3], prop: ['foresta', 'piazza'].includes(world.id) ? 'leaf' : world.symbol || 'spark' };
}
export function allNarrativeLines(worlds) {
  return worlds.flatMap(world => world.levels.flatMap(level => [false, true].map(end => {
    const scene = narrativeScene(world, level, end);
    return { id: `scene-${scene.id}-${end ? 'end' : 'start'}`, text: scene.text, voice: CAST[scene.speaker] };
  })));
}
