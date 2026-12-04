// Lezioni, clip e allenamenti individuali: non espone documenti di verifica.
import { bindManipulation, bindSimulator } from './materiali-gioco.js';

const TOPICS = {
  verifica: { title: 'Preparati con gli esempi', description: 'Quantità, calcolo, euro e misura: guarda una spiegazione, poi prova un esercizio.' },
  tappa: { title: 'Tappa alla decina', description: 'Aggiungi, togli e trova quanto manca con una decina come tappa.' },
  bilancia: { title: 'Misura e bilancia', description: 'Confronta i piatti, leggi i grammi e trova una misura per tentativi.' },
};
const CLIP_TOPICS = {
  numeri: ['gruppi', 'decine', 'somma', 'cambio', 'money_grid', 'money'],
  tappa: ['tappa', 'complemento', 'cento', 'sub', 'add', 'consolidamento'],
  bilancia: ['lunghezza', 'bilancia', 'intervallo', 'pesetti', 'componi_pesetti', 'tentativi'],
};
const LEVELS = { nuovo: 'Dai nuovi video', standard: 'Allenamento', guidato: 'Guidato' };
const PAGE = 24;
const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const href = (kind = '', id = '') => `#/materiali${kind ? `/${kind}` : ''}${id ? `/${id}` : ''}`;
let pending;
let sequence = [];
let currentFilter;

function fetchJSON(url) {
  return fetch(url).then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  });
}

function load() {
  if (!pending) pending = Promise.all([
    fetchJSON('data/materiali.json'),
    fetchJSON('data/materiali-media.json').catch(() => ({ videos: [], clips: [] })),
  ]).then(([bank, media]) => ({ ...bank, ...media })).catch(error => {
    pending = null;
    throw error;
  });
  return pending;
}

function nav(title, back = href(), label = 'Materiali') {
  return `<p class="journey-back"><a href="${back}">← ${label}</a></p><h1 id="journey-step-title" tabindex="-1">${escape(title)}</h1>`;
}

function areaCards() {
  return Object.entries(TOPICS).map(([id, topic]) => `
    <article class="card material-topic">
      <h3>${escape(topic.title)}</h3><p>${escape(topic.description)}</p>
      <a class="btn" href="${href(id)}">Apri ${id === 'verifica' ? 'gli esempi' : 'l’area'}</a>
    </article>`).join('');
}

export function materialiPreview() {
  return `<section class="material-section" aria-labelledby="materiali-titolo">
    <h2 id="materiali-titolo">Video e allenamenti</h2>
    <div class="grid courses">${areaCards()}</div>
  </section>`;
}

function start(host) {
  host.innerHTML = `${nav('Materiali', '#/', 'Percorsi')}
    <p class="lead">Scegli un argomento: trovi video con sottotitoli, clip brevi ed esercizi da fare nell’app.</p>
    <div class="grid courses">${areaCards()}</div>
    <p><a class="btn" href="#/clip">Apri anche l’archivio delle clip dei percorsi</a></p>`;
}

function clipCards(clips) {
  return clips.map(clip => `<article class="card material-topic">
    <p class="meta">Clip · ${clock(clip.duration)}</p>
    <h3>${escape(clip.title)}</h3><p>${escape(clip.description)}</p>
    <a class="btn" href="${href('clip', clip.id)}" aria-label="Guarda: ${escape(clip.title)}">Guarda la clip</a>
  </article>`).join('');
}

function topic(host, id, catalog) {
  const info = TOPICS[id];
  const film = catalog.videos.find(video => video.id === id);
  const sets = id === 'verifica' ? Object.entries(CLIP_TOPICS) : [[id, CLIP_TOPICS[id]]];
  const headings = { numeri: 'Quantità, calcolo ed euro', tappa: 'Decine e strategie', bilancia: 'Misura e peso' };
  host.innerHTML = `${nav(info.title)}<p class="lead">${escape(info.description)}</p>
    <section class="card material-feature">
      <h2>Guarda e prova</h2>
      ${film ? `<p>${escape(film.title)} · ${clock(film.duration)} · sottotitoli italiani</p>` : ''}
      <div class="actions">
        ${film ? `<a class="btn" href="${href('video', id)}">Guarda il video</a>` : ''}
        <a class="btn primary" href="${href('esercizi', id)}">Fai gli esercizi interattivi</a>
      </div>
    </section>
    ${sets.map(([key, ids]) => {
      const clips = catalog.clips.filter(clip => ids.includes(clip.type));
      return clips.length ? `<section class="material-section"><h2>${headings[key]} · clip</h2>
        <div class="grid courses">${clipCards(clips)}</div></section>` : '';
    }).join('')}`;
}

function watch(host, kind, id, catalog) {
  const video = catalog[kind === 'video' ? 'videos' : 'clips'].find(entry => entry.id === id);
  if (!video) {
    host.innerHTML = `${nav('Video non disponibile')}<p class="note">Riapri l’elenco per vedere i video disponibili.</p>`;
    return;
  }
  const related = kind === 'video' ? id : CLIP_TOPICS.tappa.includes(video.type) ? 'tappa'
    : CLIP_TOPICS.bilancia.includes(video.type) ? 'bilancia' : 'verifica';
  host.innerHTML = `${nav(video.title, href(related), 'Torna all’area')}
    <p class="lead">${escape(video.description)}</p>
    <div class="player">
      <video controls playsinline preload="metadata" aria-label="${escape(video.title)}">
        <source src="${escape(video.file)}" type="video/mp4">
        <track kind="captions" src="${escape(video.captions)}" srclang="it" label="Italiano">
      </video>
    </div>
    <p class="material-media-error note" role="status" hidden></p>
    ${video.chapters?.length ? `<section class="material-section"><h2>Vai a un capitolo</h2><ol class="material-chapters">
      ${video.chapters.map(({ title, at }) => `<li><button class="btn" type="button" data-seek="${at}"><strong>${clock(at)}</strong> ${escape(title)}</button></li>`).join('')}
    </ol></section>` : ''}
    <p><a class="btn primary" href="${href('esercizi', related)}">Prova gli esercizi di questo argomento</a></p>`;
  const player = host.querySelector('video');
  const unavailable = () => {
    const note = host.querySelector('.material-media-error');
    note.textContent = 'Non riesco a caricare il video. Controlla la rete; gli esercizi restano disponibili.';
    note.hidden = false;
  };
  player.addEventListener('error', unavailable);
  player.querySelector('source').addEventListener('error', unavailable);
  host.querySelectorAll('[data-seek]').forEach(button => button.addEventListener('click', () => {
    const seek = () => { player.currentTime = Number(button.dataset.seek); };
    if (player.readyState) seek();
    else player.addEventListener('loadedmetadata', seek, { once: true });
    player.focus({ preventScroll: true });
  }));
}

function exerciseGallery(host, area, catalog) {
  const all = catalog.items.filter(item => area === 'verifica' || item.topic === area)
    .sort((a, b) => Number(b.level === 'nuovo') - Number(a.level === 'nuovo'));
  const prior = currentFilter?.area === area ? currentFilter : { topic: '', level: '', type: '', limit: PAGE };
  host.innerHTML = `${nav('Esercizi interattivi', href(area), TOPICS[area].title)}
    <p class="lead">Scegli un quesito, prova a rispondere e poi controlla il procedimento.</p>
    <div class="material-filters">
      ${area === 'verifica' ? `<label>Argomento <select name="topic">
        <option value="">Tutti</option><option value="numeri">Quantità, calcolo ed euro</option>
        <option value="tappa">Tappa e strategie</option><option value="bilancia">Misura e peso</option>
      </select></label>` : ''}
      <label>Tipo di allenamento <select name="level"><option value="">Tutti</option>
        ${Object.entries(LEVELS).map(([id, text]) => `<option value="${id}">${text}</option>`).join('')}
      </select></label>
      <label>Obiettivo <select name="type"></select></label>
    </div>
    <p class="meta" role="status" id="material-total"></p>
    <div class="grid courses material-list"></div>
    <button class="btn" type="button" id="material-more">Mostra altri esercizi</button>`;
  const filterTopic = host.querySelector('[name="topic"]');
  const filterLevel = host.querySelector('[name="level"]');
  const filterType = host.querySelector('[name="type"]');
  if (filterTopic) filterTopic.value = prior.topic;
  filterLevel.value = prior.level;
  let limit = prior.limit;

  function show(selectedType = filterType.value) {
    const byArea = all.filter(item => (!filterTopic?.value || item.topic === filterTopic.value)
      && (!filterLevel.value || item.level === filterLevel.value));
    const types = [...new Map(byArea.map(item => [item.type, item.title]))];
    filterType.replaceChildren(new Option('Tutti gli obiettivi', ''), ...types.map(([type, title]) => new Option(title, type)));
    if (types.some(([type]) => type === selectedType)) filterType.value = selectedType;
    sequence = byArea.filter(item => !filterType.value || item.type === filterType.value);
    currentFilter = { area, topic: filterTopic?.value || '', level: filterLevel.value, type: filterType.value, limit };
    host.querySelector('#material-total').textContent = `${sequence.length} esercizi · ${Math.min(limit, sequence.length)} visibili`;
    host.querySelector('.material-list').innerHTML = sequence.slice(0, limit).map(item => `
      <article class="card material-item">
        <span class="badge">${LEVELS[item.level]}</span>
        <h3>${escape(item.title)}</h3><p>${escape(item.prompt)}</p>
        <a class="btn" href="${href('esercizio', item.id)}" aria-label="Inizia: ${escape(item.prompt)}">Inizia</a>
      </article>`).join('');
    host.querySelector('#material-more').hidden = limit >= sequence.length;
  }
  show(prior.type);
  host.querySelectorAll('select').forEach(select => select.addEventListener('change', () => { limit = PAGE; show(); }));
  host.querySelector('#material-more').addEventListener('click', () => {
    limit += PAGE;
    show();
    const firstNew = host.querySelectorAll('.material-item a')[limit - PAGE];
    firstNew?.focus();
  });
}

function figure(model) {
  return model ? `<figure class="material-figure"><img src="${escape(model.file)}" alt="${escape(model.alt)}" loading="lazy"></figure>` : '';
}

function compact(value) {
  return value.trim().toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function numeric(value) {
  const match = /^([+−-]?\d+(?:[,.]\d+)?)(?:\s*(kg|cm|g|€))?\.?$/i.exec(value.trim());
  return match && { value: Number(match[1].replace('−', '-').replace(',', '.')), unit: match[2]?.toLowerCase() };
}

function matches(field, entry) {
  if (field.mode === 'choice') return compact(entry) === compact(field.answer);
  const expected = numeric(field.answer);
  const actual = numeric(entry);
  if (field.label.includes('con segno') && !/^[+−-]/.test(entry.trim())) return false;
  return Boolean(actual && expected && actual.value === expected.value && (!actual.unit || actual.unit === expected.unit));
}

function responseField(field, index) {
  if (field.mode === 'choice') {
    return `<fieldset><legend>${escape(field.label)}</legend><div class="material-choices">
      ${field.choices.map(choice => `<label><input required type="radio" name="answer-${index}" value="${escape(choice)}">
        <span>${escape(choice)}</span></label>`).join('')}
    </div></fieldset>`;
  }
  return `<label for="answer-${index}">${escape(field.label)}<input required maxlength="200" name="answer-${index}"
    id="answer-${index}" ${field.mode === 'number' && !/[+−-]|kg|cm|g|€/.test(field.answer) ? 'inputmode="decimal"' : ''}></label>`;
}

function attempt(host, id, catalog) {
  const item = catalog.items.find(entry => entry.id === id);
  if (!item) {
    host.innerHTML = `${nav('Esercizio non disponibile')}<a class="btn" href="${href('esercizi', 'verifica')}">Scegli un altro esercizio</a>`;
    return;
  }
  const area = sequence.some(entry => entry.id === id) ? currentFilter.area : item.topic === 'numeri' ? 'verifica' : item.topic;
  const queue = sequence.some(entry => entry.id === id) ? sequence :
    catalog.items.filter(entry => entry.topic === item.topic && entry.level === item.level);
  const next = queue[queue.findIndex(entry => entry.id === id) + 1];
  const guide = catalog.guides[item.guide];
  host.innerHTML = `${nav(item.title, href('esercizi', area), 'Tutti gli esercizi')}
    <section class="card material-practice">
      <p class="lead">${escape(item.prompt)}</p>
      ${figure(item.figure)}
      ${item.hint ? `<details><summary>Vuoi un aiuto?</summary><p>${escape(item.hint)}</p></details>` : ''}
      ${guide ? `<details><summary>Guarda un esempio diverso già svolto</summary><p>${escape(guide.prompt)}</p>
        ${figure(guide.figure)}<p>${escape(guide.explanation)}</p></details>` : ''}
      ${item.simulator ? '<div id="material-manipulation"></div>' : `
        <div id="material-manipulation"></div>
        <form class="material-answer">
          ${item.fields.map(responseField).join('')}
          <div class="actions"><button type="submit" class="btn primary">Verifica</button>
            <button type="reset" class="btn">Riprova</button></div>
        </form>
        <p class="note" role="status" hidden></p>
        <div class="material-correction"></div>`}
    </section>
    <div class="actions material-section">
      ${next ? `<a class="btn" href="${href('esercizio', next.id)}">Esercizio successivo</a>` : ''}
      <a class="btn" href="${href('esercizi', area)}">Scegli un altro esercizio</a>
    </div>`;
  const manip = host.querySelector('#material-manipulation');
  if (item.simulator) { bindSimulator(manip, item.simulator); return; }
  const model = item.interaction ? bindManipulation(manip, item.interaction) : null;
  const form = host.querySelector('.material-answer');
  const status = host.querySelector('.material-practice > [role="status"]');
  const followup = host.querySelector('.material-correction');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const submitted = new FormData(form);
    const feedback = item.fields.map((field, i) => {
      if (field.mode === 'review') return { field, status: 'Confronta con la soluzione.', review: true };
      const correct = matches(field, submitted.get(`answer-${i}`) || '');
      return { field, status: correct ? 'Corretta' : 'Da rivedere', correct };
    });
    const artCorrect = model?.check?.() ?? true;
    const automatic = feedback.filter(result => !result.review);
    const correct = automatic.every(result => result.correct) && artCorrect;
    status.hidden = false;
    status.textContent = !artCorrect ? 'Rivedi quante caselle hai segnato, poi verifica di nuovo.'
      : !correct ? 'C’è qualcosa da rivedere. Puoi provare di nuovo.'
        : automatic.length < feedback.length ? 'Confronta le risposte aperte con il procedimento.' : 'Risposte corrette!';
    followup.innerHTML = `<ul class="material-feedback">${feedback.map(({field, status}) =>
      `<li><strong>${escape(field.label)}:</strong> ${status}</li>`).join('')}</ul>
      <details><summary>Controlla la soluzione</summary>
        <ul>${item.fields.map(field => `<li>${escape(field.label)}: <strong>${escape(field.answer)}</strong></li>`).join('')}</ul>
        ${item.explanation ? `<p>${escape(item.explanation)}</p>` : ''}
      </details>`;
  });
  form.addEventListener('reset', () => {
    status.hidden = true;
    followup.replaceChildren();
    model?.reset?.();
  });
}

export function renderMateriali(main, kind, id) {
  const host = document.createElement('section');
  host.className = 'materiali';
  main.replaceChildren(host);
  if (!kind) { start(host); return; }
  host.innerHTML = '<p class="note" role="status">Caricamento dei materiali…</p>';
  load().then(catalog => {
    if (!host.isConnected) return;
    if (kind === 'esercizi' && TOPICS[id]) exerciseGallery(host, id, catalog);
    else if (kind === 'esercizio') attempt(host, id, catalog);
    else if (kind === 'video' || kind === 'clip') watch(host, kind, id, catalog);
    else if (TOPICS[kind]) topic(host, kind, catalog);
    else start(host);
    if (document.activeElement === main || document.activeElement === document.body) {
      host.querySelector('h1')?.focus({ preventScroll: true });
    }
  }).catch(() => {
    if (host.isConnected) host.innerHTML = `${nav('Materiali non disponibili')}<p class="note">Riprova con una connessione attiva.</p>`;
  });
}
