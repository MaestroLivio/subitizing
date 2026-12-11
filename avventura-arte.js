const glyph = {
  star: 'M12 2l3.1 6.2 6.9 1-5 4.9 1.2 6.9-6.2-3.3L5.8 21 7 14.1 2 9.2l6.9-1z',
  coin: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 4v12m3-9h-5a2 2 0 0 0 0 4h3a2 2 0 0 1 0 4H9',
  leaf: 'M3 19C0 7 11 2 22 3c0 12-6 19-17 16m-3 3L17 8',
  bridge: 'M2 19h20M3 18V8h4v6q5-10 10 0V8h4v10M7 8h10',
  grid: 'M2 3h20v18H2zM2 9h20M2 15h20M8 3v18m8-18v18',
  balance: 'M12 3v18M6 22h12M3 7l18-2M5 7l-4 9h8zm14-1-4 9h8z',
  chest: 'M3 10V7q0-4 4-4h10q4 0 4 4v3M2 10h20v10H2zm8 0h4v5h-4z',
  spark: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
  flag: 'M5 22V3h14l-3 4 3 4H5',
  target: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 4v2',
  heart: 'M12 21S2 15 2 8q0-7 6-5l4 4 4-4q6-2 6 5c0 7-10 13-10 13z',
  lock: 'M6 10V7a6 6 0 0 1 12 0v3M3 10h18v12H3zm9 4v4',
  check: 'M3 12l6 6L21 5',
  play: 'M6 3l15 9-15 9z',
  pause: 'M7 4v16M17 4v16',
  arrow: 'M3 12h17M13 5l7 7-7 7',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17',
  room: 'M2 12L12 2l10 10M5 10v12h14V10m-9 12v-7h4v7',
  sliders: 'M5 2v20m7-20v20m7-20v20M2 7h6m1 9h6m1-8h6',
  video: 'M2 5h14v14H2zm14 5 6-4v12l-6-4',
  sound: 'M2 9h4l5-5v16l-5-5H2zm13-1q6 4 0 8m2-12q10 8 0 16',
  shrink: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  // Comandi della lavagna: segni semplici, leggibili anche a 20 px.
  cursor: 'M5 3l14 8-6 2-2 6z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 18l9 5 9-5',
  pen: 'M4 20l4-1 10-10-3-3L5 16zM14 6l3-3 4 4-3 3',
  eraser: 'M4 16l8-8 5 5-8 8H6zM12 4l6 6',
  ruler: 'M3 15L15 3l6 6L9 21zM8 10l2 2m1-6l2 2m-7 6l2 2',
  dot: 'M12 12h.01',
  text: 'M5 5h14M12 5v14M8 19h8',
  undo: 'M9 5L4 10l5 5M4 10h9a6 6 0 1 1 0 12',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  rotate: 'M4 12a8 8 0 1 1 2.5 6M4 18v-6h6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  magnet: 'M6 3v9a6 6 0 0 0 12 0V3h-4v9a2 2 0 0 1-4 0V3z',
  pattern: 'M4 4h16v16H4zM4 12h16M12 4v16',
  hash: 'M9 3L7 21M17 3l-2 18M3 9h18M3 15h18',
  merge: 'M4 4h6v6H4zM14 4h6v6h-6zM12 14v7M9 18l3 3 3-3',
  split: 'M4 4h6v16H4zM14 4h6v16h-6z',
  chevron: 'M6 9l6 6 6-6',
  anchor: 'M12 3v18M5 12a7 7 0 0 0 14 0M9 6h6M5 12h3m8 0h3',
  broom: 'M4 20h16M6 18l7-7 3 3-7 7M14 8l3-3 3 3-3 3',
  dots: 'M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01',
  lines: 'M3 6h18M3 12h18M3 18h18',
  triangles: 'M12 4l8 14H4z',
};

export function icon(name, className = '') {
  return `<svg class="av-icon ${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[name] || glyph.spark}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}

export function groupsArt(count, capacity = 10, theme = '') {
  const columns = capacity <= 10 ? 5 : 10;
  return `<div class="av-cells ${theme ? `av-cells-${theme}` : ''}" role="img" aria-label="${count} posti occupati su ${capacity}" style="--columns:${columns}">
    ${Array.from({ length: capacity }, (_, i) => `<i class="${i < count ? 'filled' : ''}"></i>`).join('')}</div>`;
}

export function balanceArt(name, outcome, weight, escaped, theme) {
  const shift = outcome === 'low' ? 16 : outcome === 'high' ? -16 : 0;
  return `<svg class="av-balance" viewBox="0 0 360 135" role="img" aria-label="${outcome === 'low' ? 'Scende l’oggetto' : outcome === 'high' ? 'Scendono i pesetti' : outcome === 'equal' ? 'I piatti sono in equilibrio' : 'Bilancia da provare'}">
    <path d="M180 31v87m-37 3h74" stroke="#30455b" stroke-width="7" stroke-linecap="round"/>
    <path d="M78 ${36 + shift}L282 ${36 - shift}" stroke="#397587" stroke-width="8" stroke-linecap="round"/><circle cx="180" cy="36" r="9" fill="#f8bd59"/>
    <path d="M78 ${36 + shift}l-62 51h124z M282 ${36 - shift}l-62 51h124z" fill="#d1e8e3" stroke="#397587" stroke-width="3"/>
    ${theme === 'chest' ? `<g transform="translate(78 ${64 + shift})">
      <path d="M-17 8v-9q0-9 10-9H7q10 0 10 9v9z" fill="#9e6346" stroke="#674554" stroke-width="2"/>
      <path d="M-17 0h34M-6 2l6-5 6 5-6 5z" fill="#70d6cf" stroke="#f8ce83" stroke-width="2"/></g>` : ''}
    <text x="78" y="${(theme === 'chest' ? 84 : 77) + shift}" text-anchor="middle" fill="#243a50" font-size="12">${escaped(name)}</text>
    <text x="282" y="${77 - shift}" text-anchor="middle" fill="#243a50" font-size="13">${weight == null ? 'Pesetti' : `${weight} g`}</text>
  </svg>`;
}
