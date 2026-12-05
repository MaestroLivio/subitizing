// Adatta una scheda in mosse e risposte, senza duplicarne i dati.
export function trainingRounds(item, guide) {
  const { interaction } = item;
  const hint = item.hint || 'Rileggi i dati. Scegli un gruppo intero, poi guarda ciò che resta.';
  const common = { prompt: item.prompt, hint, guide };

  if (item.simulator) {
    const { name, target, weights } = item.simulator;
    return [{ ...common, id: `${item.id}-bilancia`, kind: 'balance', name, target, weights,
      hint: 'Usa il peso più alto che era troppo poco e quello più basso che era troppo.',
      explain: `I piatti sono in equilibrio con ${target} g.` }];
  }
  const handsOn = [];
  if (interaction?.kind === 'grid') {
    const { capacity, amount, columns } = interaction;
    handsOn.push({ ...common, id: `${item.id}-griglia`, kind: 'grid', filled: 0, capacity, goal: amount,
      moves: [columns, ...Array.from({ length: columns - 1 }, (_, i) => i + 1)],
      sub: 'Segna il prezzo. Usa le file intere quando puoi.', explain: `Hai segnato il prezzo: ${amount} €. Ora usa le caselle bianche per il resto.` });
  }
  if (interaction?.kind === 'line') {
    handsOn.push({ ...common, id: `${item.id}-linea`, kind: 'freehop', spec: interaction,
      sub: 'Traccia i tuoi salti, poi confrontali con la consegna.', explain: 'Ripercorri i salti. Ora usa i tuoi passaggi per trovare le risposte.' });
  }
  const rounds = item.fields.map((field, index) => {
    const properties = { ...common, id: `${item.id}-${index}`, sub: field.label, figure: interaction ? null : item.figure,
      explain: `${field.label}: ${field.answer}.` };
    if (field.mode === 'choice') return { ...properties, kind: 'choice', answer: field.answer, choices: field.choices };
    if (field.mode === 'number') {
      return { ...properties, kind: 'entry', field,
        signed: /[+−-]/.test(field.answer), decimal: /[,.]/.test(field.answer) };
    }
    return { ...properties, kind: 'compare', model: field.answer, explain: `Una risposta possibile: ${field.answer}` };
  });
  return [...handsOn, ...rounds];
}
