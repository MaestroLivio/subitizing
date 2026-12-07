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
    narration: 'L’abaco segna ventuno: due gettoni sull’asta delle decine e uno su quella delle unità. Aggiungiamo sei gettoni blu. Ora sull’abaco ci sono due decine e sette unità: ventisette.',
    steps: [
      ['Alla biglietteria l’abaco segna ventuno. Prendi due gruppi da dieci e un gettone arancione: sono due decine e un’unità.', take(10), take(10), take(1)],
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
