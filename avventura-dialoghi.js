// Battute in prima persona. Il narratore non sostituisce mai i personaggi.
// Timbri ascoltati e scelti nell'audizione OmniVoice (scelte-voci.json):
// il seed ripete la variante approvata, la voce ne fissa il timbro.
export const ATLAS_CAST = {
  Milo: { voice: '932a5934', seed: 7 },
  Luce: { voice: 'd2ea86f8', seed: 7 },
  Olmo: { voice: '1c2dae0b', seed: 42 },
  Bit: { voice: '7a8a937b', seed: 7 },
  Fiamma: { voice: 'd2ea86f8', seed: 42 },
  Nova: { voice: 'f6929cc9', seed: 42 },
  Cora: { voice: 'd2ea86f8', seed: 42 },
  Pico: { voice: '1c2dae0b', seed: 42 },
  Soffio: { voice: '7a8a937b', seed: 7 },
  Zefiro: { voice: '932a5934', seed: 42 },
  Narratore: { voice: '472c6ad0', seed: 42 },
};
export const TEEN_CAST = Object.fromEntries(
  Object.entries(ATLAS_CAST).map(([name, cast]) => [name, cast.voice]));
const script = {
  foresta: [
    ['Olmo, perché il sentiero non brilla?', 'Il vento ha sparso i collegamenti. Mi aiuti a preparare i nidi per il viaggio?', 'Ora il nido è al sicuro. Ti affido questa piuma luminosa.', 'La terrò con me. Voglio capire chi è passato di qui.'],
    ['Questo piccolo drago non vuole uscire. Come possiamo aiutarlo?', 'Prepariamo un nido accogliente. Puoi disporre gli stessi oggetti in modi diversi.', 'Guarda, si avvicina! Il tuo progetto gli ha dato fiducia.', 'Vieni con noi, piccolo. Andiamo a cercare la luce.'],
    ['Senti anche tu quel rumore sotto il muschio?', 'Sì. Apriamo il lucernario: qualcuno ha cercato di illuminare le radici.', 'Ora vedo il passaggio. Chi lo ha aperto voleva proteggere il bosco.', 'Allora ascolterò il vento prima di giudicarlo.'],
    ['Olmo, possiamo raggiungere la Piazza da questo albero?', 'Sì, se prepariamo il collegamento. Costruiamo e controlliamo il progetto insieme.', 'La lanterna è accesa. Dalla Piazza ci risponde un segnale!', 'Bit ci sta chiamando. Il viaggio continua!'],
  ],
  piazza: [
    ['Bit, hai perso i cristalli?', 'No, sono tutti qui. Voglio ricostruire i carichi senza cambiare la quantità.', 'I lampioni rispondono. Ho ritrovato il segnale del deposito.', 'Allora possiamo andare a prendere il tram.'],
    ['Che cosa hai visto sul finestrino?', 'Una lucciola disegnata nella polvere. Credo che il vento la stia cercando.', 'Il carico è pronto. Possiamo partire senza lasciare cristalli al deposito.', 'Tengo gli occhi aperti. Voglio trovare quella lucciola.'],
    ['Posso aprire questo pannello?', 'Certo. Mi aiuterai a proiettare un’immagine dalla torre.', 'Vedo una piccola luce sull’altra riva del fiume.', 'Forse non abbiamo davanti un ladro, ma qualcuno che cerca aiuto.'],
    ['Bit, verso quale riva orientiamo il segnale?', 'Prepariamo il progetto e proveremo il collegamento. Io controllerò i lampioni.', 'Ho visto il vento spostare una tavola. Sembrava costruire un riparo.', 'Andiamo al fiume. Fiamma saprà mostrarci la strada.'],
  ],
  ponti: [
    ['Fiamma, vuoi davvero saltare fino all’altra riva?', 'Vorrei, ma ho bisogno di una tappa. Costruiamo prima il nostro passaggio.', 'Ora vedo il nido che il vento ha protetto con quella tavola.', 'Ha salvato qualcuno. Voglio parlare con lui.'],
    ['Dove possiamo fermarci durante la traversata?', 'Proviamo a costruire una sosta comoda. Poi continueremo con ciò che rimane.', 'Il passaggio regge. Ti aspetto sulla pietra asciutta.', 'Arrivo! Questa volta non abbiamo perso nessun gruppo.'],
    ['Soffio, sei tu dietro la porta?', 'Sì. Non volevo spegnere niente. Cercavo una strada per una piccola lucciola.', 'Grazie per avermi ascoltato. Ora riesco a vedere l’altra riva.', 'Ti aiuteremo a ritrovare la sua casa.'],
    ['Fiamma, possiamo costruire più di una strada?', 'Certo. Proviamo e raccontiamo i passaggi con i nostri conti.', 'La macchina di Zefiro mi aveva trascinato qui. Non sapevo farmi capire.', 'Adesso sei con noi, Soffio. Insieme troveremo una soluzione.'],
  ],
  officina: [
    ['Nova, il motore è rotto?', 'I componenti sono integri. Voglio capire come sono stati spostati.', 'Ho ritrovato il disegno di Zefiro: voleva illuminare i sentieri lontani.', 'Quindi possiamo riparare il progetto, non soltanto la macchina.'],
    ['Il carrello è andato troppo avanti. Che facciamo?', 'Possiamo tornare indietro e correggere il percorso. Non dobbiamo buttare via tutto.', 'Anch’io avevo sbagliato una regolazione. Mi hai aiutata a controllarla.', 'Cambiare idea ci ha fatto trovare una strada migliore.'],
    ['Bit, vuoi confrontare il tuo percorso con il mio?', 'Sì. Avevo pensato a una sola strada, ma voglio capire anche la tua.', 'I due progetti funzionano. Posso scegliere quello che capisco meglio.', 'Scriviamo entrambi nel diario: potranno aiutare un’altra squadra.'],
    ['Nova, come facciamo a non spaventare ancora Soffio?', 'Riparerò la macchina lasciandogli un passaggio libero. Mi aiutate con i carichi?', 'Ora posso guidarvi al porto. Nessuno deve più rinchiudermi.', 'Vieni, Soffio. Cora ci aspetta al mercato.'],
  ],
  mercato: [
    ['Cora, chi ha portato tutto questo materiale?', 'I nostri amici! Voglio preparare cambi che mantengano lo stesso valore.', 'Il banco è pronto. Posso aiutare tutti a partire.', 'Quanti amici abbiamo incontrato! Il viaggio è anche loro.'],
    ['Dove mettiamo il prezzo e il resto?', 'Teniamoli distinti sul banco. Poi confronteremo il denaro e il conto.', 'La lucciola aspetta oltre il molo. I fari non puntano verso casa sua.', 'Allora cambieremo la mappa, non la sua casa.'],
    ['Posso compilare io la ricevuta?', 'Certo. Userai il materiale e il conto per raccontare la consegna.', 'Ho ricevuto il progetto. Vi tengo un posto sul battello.', 'Porto la ricevuta nel diario. Potremo rivederla durante il viaggio.'],
    ['Cora, c’è posto anche per un piccolo vento?', 'Certo! Prima prepariamo il carico, poi scioglieremo insieme la cima.', 'Dall’acqua vedo la città di Pico. La lanterna è quasi arrivata.', 'Allora resto qui vicino a voi. Voglio vedere il nuovo sentiero.'],
  ],
  misure: [
    ['Pico, perché ci serve una bilancia?', 'Voglio trasportare la lanterna sul montacarichi. Prima confronteremo i carichi.', 'Hai osservato i piatti e provato le tue idee senza fretta.', 'Mi piace poter cambiare il progetto prima di consegnarlo.'],
    ['Posso riunire questi pesetti in un altro modo?', 'Sì. Cambia la disposizione, ma controlla che la massa rimanga la stessa.', 'La piccola luce è dietro il monte. Io riesco a sentirla.', 'Ti seguiremo, Soffio. Non la lasceremo fuori dalla mappa.'],
    ['Pico, scelgo io i pesetti?', 'Certo. Prova, confronta e raccontami il tuo ragionamento con il conto.', 'Il montacarichi è pronto per il tuo progetto.', 'Non dovevamo essere veloci. Dovevamo capire come far viaggiare la luce.'],
    ['Zefiro, vuoi costruire l’ultimo collegamento con noi?', 'Sì. Volevo allargare l’Atlante, ma non avevo ascoltato Soffio. Ora lavorerò con voi.', 'La lucciola vede casa! Il sentiero arriva proprio da lei.', 'L’Atlante può crescere ancora. Torneremo a esplorarlo insieme.'],
  ],
};
const guides = { foresta: 'Olmo', piazza: 'Bit', ponti: 'Fiamma', officina: 'Nova', mercato: 'Cora', misure: 'Pico' };
export const STORY_BRANCHES = {
  foresta: [
    { id: 'piume', label: 'Seguiamo le piume', icon: 'leaf', reply: 'Seguirò la traccia fra i rami. Ti affido una piuma da tenere nel diario.', recall: 'Ho ancora la tua piuma. Posso usarla per indicare il passaggio fra gli alberi.', item: 'Piuma luminosa', preferred: 1 },
    { id: 'ascolto', label: 'Ascoltiamo il vento', icon: 'sound', reply: 'Ci fermeremo ad ascoltare vicino al muschio. Ti affido il campanello del bosco.', recall: 'Sento il campanello che abbiamo scelto. Voglio controllare prima il passaggio sotto il muschio.', item: 'Campanello del bosco', preferred: 2 },
  ],
  piazza: [
    { id: 'tram', label: 'Partiamo con il tram', icon: 'flag', reply: 'Controllerò il tram con te. Porta il mio biglietto di prova.', recall: 'Ho il biglietto del tram. Possiamo cominciare dai binari.', item: 'Biglietto di Bit', preferred: 1 },
    { id: 'torre', label: 'Osserviamo la torre', icon: 'grid', reply: 'Ti presto il visore. Guarderemo il segnale dalla facciata.', recall: 'Con il visore che mi hai prestato vedo meglio la facciata.', item: 'Visore dei segnali', preferred: 2 },
  ],
  ponti: [
    { id: 'zattera', label: 'Proviamo la zattera', icon: 'bridge', reply: 'Porterò la zattera al fiume. Tieni questa corda per il nostro approdo.', recall: 'Ho portato la corda. Voglio preparare prima la sosta sul fiume.', item: 'Corda della zattera', preferred: 1 },
    { id: 'porta', label: 'Cerchiamo la porta', icon: 'flag', reply: 'Ti presto la mia lanterna. Cercheremo il sentiero riparato.', recall: 'La tua lanterna illumina la porta. Possiamo esplorare quel passaggio per primo.', item: 'Lanterna del passaggio', preferred: 2 },
  ],
  officina: [
    { id: 'rotaia', label: 'Controlliamo le rotaie', icon: 'bridge', reply: 'Ti affido la chiave dello scambio. Proveremo il percorso di ritorno.', recall: 'Ho la chiave dello scambio. Voglio ricontrollare prima le rotaie.', item: 'Chiave dello scambio', preferred: 1 },
    { id: 'progetto', label: 'Confrontiamo i progetti', icon: 'grid', reply: 'Porta questo taccuino a Bit. Potremo confrontare le due strade.', recall: 'Nel taccuino ho lasciato spazio per due progetti. Cerchiamo prima Bit.', item: 'Taccuino di Nova', preferred: 2 },
  ],
  mercato: [
    { id: 'clienti', label: 'Aiutiamo al banco', icon: 'coin', reply: 'Ti affido il portamonete. Insieme daremo il resto ai viaggiatori.', recall: 'Ho il portamonete. Posso aiutare prima al banco del resto.', item: 'Portamonete del molo', preferred: 1 },
    { id: 'ricevuta', label: 'Prepariamo la ricevuta', icon: 'flag', reply: 'Ti presto il timbro del porto. Prepariamo il registro delle consegne.', recall: 'Ho tenuto il timbro. Preferisco compilare prima la ricevuta.', item: 'Timbro del porto', preferred: 2 },
  ],
  misure: [
    { id: 'confronta', label: 'Confrontiamo i pesetti', icon: 'balance', reply: 'Porta il mio pesetto di riferimento. Lo confronteremo con gli altri.', recall: 'Ho il riferimento di Pico. Voglio confrontare prima i pesetti.', item: 'Pesetto di riferimento', preferred: 1 },
    { id: 'trasporto', label: 'Studiamo il trasporto', icon: 'grid', reply: 'Ti affido il progetto del montacarichi. Controlleremo l’ordine dei carichi.', recall: 'Ho studiato il montacarichi. Posso cominciare dalle cassette da trasportare.', item: 'Progetto del montacarichi', preferred: 2 },
  ],
};
export function dialogueScene(world, level, finished = false, choices = {}) {
  const place = script[world.id] ? world.id : level.labWorld || level.strategy?.world || 'foresta';
  const index = Math.max(0, world.levels?.findIndex(item => item.id === level.id) ?? 0);
  const words = script[place][index];
  const guide = place === 'ponti' && index === 2 ? 'Soffio' : place === 'misure' && index === 3 ? 'Zefiro' : place === 'officina' && index === 2 ? 'Bit' : guides[place];
  const closingGuide = place === 'ponti' && index === 3 || place === 'officina' && index === 3 || place === 'misure' && [1,3].includes(index) ? 'Soffio' : guide;
  const base = `dialog-${place}-${index}-${finished ? 'end' : 'start'}`;
  const selected = STORY_BRANCHES[place].find(branch => branch.id === choices[place]);
  const turns = finished ? [
    { id: `${base}-0`, speaker: closingGuide, text: words[2] },
    { id: `${base}-1`, speaker: 'Milo', text: words[3] },
  ] : [
    ...(selected && index > 0 ? [{ id: `recall-${place}-${selected.id}`, speaker: 'Milo', text: selected.recall }] : []),
    { id: `${base}-0`, speaker: 'Milo', text: words[0] },
    { id: `${base}-1`, speaker: guide, text: words[1] },
  ];
  return { id: `${place}-${index}-${finished ? 'end' : 'start'}`, place, index, turns, guide,
    choices: index === 0 && !finished ? STORY_BRANCHES[place] : [],
    selected, prop: world.symbol || 'leaf' };
}
export function selectStoryBranch(profile, world, branchId) {
  const branch = STORY_BRANCHES[world]?.find(item => item.id === branchId);
  if (!branch) return false;
  (profile.storyChoices ||= {})[world] = branch.id;
  (profile.storyInventory ||= {})[world] = branch.item;
  return true;
}
export function dialogueVoiceLines(worlds) {
  const lines = [];
  for (const world of worlds) {
    for (const level of world.levels) for (const end of [false, true]) {
      lines.push(...dialogueScene(world, level, end).turns.map(turn => ({ ...turn, voice: TEEN_CAST[turn.speaker] })));
    }
    for (const branch of STORY_BRANCHES[world.id]) {
      lines.push({ id: `choice-${world.id}-${branch.id}`, speaker: 'Milo', text: branch.label, voice: TEEN_CAST.Milo });
      lines.push({ id: `reply-${world.id}-${branch.id}`, speaker: world.guide, text: branch.reply, voice: TEEN_CAST[world.guide] });
      lines.push({ id: `recall-${world.id}-${branch.id}`, speaker: 'Milo', text: branch.recall, voice: TEEN_CAST.Milo });
    }
  }
  return lines;
}
