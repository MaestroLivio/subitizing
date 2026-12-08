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
};

export function icon(name, className = '') {
  return `<svg class="av-icon ${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[name] || glyph.spark}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}

function landmark(type) {
  if (type === 'leaf') return '<path d="M762 265v-92m-1 44-33-36m34 25 32-42" fill="none" stroke="#5d5037" stroke-width="13"/><path d="M700 182Q670 136 718 119q19-59 70-32 48-5 57 42 39 22 4 59-42 23-76-3-39 16-73-3z" fill="#318476" stroke="#236858" stroke-width="6"/><path d="M732 161l12 13 17-31 16 25 22-20" stroke="#e9f4ab" stroke-width="7" fill="none" stroke-linecap="round"/>';
  if (type === 'grid') return '<path d="M720 245V125l60-45 60 45v120z" fill="#e8c9a8" stroke="#594d79" stroke-width="6"/><path d="M744 138h73v84h-73zm0 28h73m-73 28h73m-48-56v84m25-84v84" fill="#6985bd" stroke="#594d79" stroke-width="5"/><path d="M721 122l59-51 63 50" fill="none" stroke="#9c71aa" stroke-width="10"/>';
  if (type === 'bridge') return '<path d="M613 254V149h34v67q140-156 255-3v-60h33v97" fill="#e7b6aa" stroke="#615979" stroke-width="7"/><path d="M628 178q153 89 289 1M655 195v24m38-8v-24m42 37v-59m43 63v-76m42 76v-61m42 46v-19" fill="none" stroke="#f9dcac" stroke-width="5"/>';
  if (type === 'spark') return '<path d="M706 243v-85l39-26v19l32-23v24l34-26v117z" fill="#dd9c7d" stroke="#68485f" stroke-width="7"/><path d="M824 242V89h29l8 153" fill="#ad6a72" stroke="#68485f" stroke-width="7"/><path d="M725 183h64m-62 24h63" stroke="#ffe0a2" stroke-width="11"/>';
  if (type === 'coin') return '<path d="M677 192h202l-54 50H717z" fill="#ad7354" stroke="#335f72" stroke-width="6"/><path d="M777 195V89l-70 89h70zm14-94 68 78h-68" fill="#fff3c4" stroke="#3b7c86" stroke-width="5"/><path d="M694 251q35 8 76 1t76 1" fill="none" stroke="#baf4e1" stroke-width="6"/>';
  return '<path d="M782 92v140m-48 2h96m-149-108 198-6m-168 5-33 61h65zm139-4-35 61h70z" fill="#ede0ba" stroke="#3f5e86" stroke-width="8" stroke-linejoin="round"/><circle cx="782" cy="112" r="14" fill="#f9cb75"/>';
}

export function landscape(world, levels) {
  const points = levels.map(level => [level.x * 10, level.y * 5.9]);
  const edges = levels.length===4?[[0,1],[0,2],[1,3],[2,3]]:points.slice(1).map((_,i)=>[i,i+1]);
  const paths=edges.map(([a,b])=>`M${points[a].join(' ')}L${points[b].join(' ')}`);
  return `<svg class="av-landscape" viewBox="0 0 1000 590" preserveAspectRatio="none" role="presentation">
    <defs>
      <linearGradient id="av-sky" x2="0" y2="1"><stop stop-color="${world.theme[0]}"/><stop offset="1" stop-color="${world.theme[1]}"/></linearGradient>
      <linearGradient id="av-land" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${world.theme[2]}"/><stop offset="1" stop-color="${world.theme[1]}"/></linearGradient>
      <pattern id="av-stars" width="106" height="72" patternUnits="userSpaceOnUse"><circle cx="14" cy="18" r="1.4" fill="#fef4bd"/><path d="M74 45v8m-4-4h8" stroke="#fbe8b6" opacity=".6"/></pattern>
    </defs>
    <path d="M0 0h1000v590H0z" fill="url(#av-sky)"/><path class="av-ambient" d="M0 0h1000v302H0z" fill="url(#av-stars)" opacity=".7"/>
    <g class="av-clouds" fill="#ecf8e9" opacity=".34">
      <path d="M270 114q0-15 17-17 10-28 37-13 25-18 43 2 24-2 26 21 0 10-12 12H284q-11 0-14-5z"/>
      <path d="M553 76q12-23 32-13 8-20 29-20 26 0 31 16 24-2 27 19z"/>
    </g>
    <circle cx="166" cy="106" r="64" fill="${world.theme[3]}" opacity=".94"/>
    <path d="M0 289 188 144l92 86 109-77 108 81 110-51 126 78 104-55 163 75v309H0z" fill="${world.theme[2]}" opacity=".38"/>
    <path d="M0 367q162-133 378-80t387-34q114-58 235 9v328H0z" fill="url(#av-land)"/>
    <path d="M0 520q126-100 289-23 252 96 367-141 106-110 344-51v32q-205-52-307 64-130 231-416 137Q103 462 0 581z" fill="${world.theme[0]}" opacity=".36"/>
    <path d="M0 529q123-92 289-16 246 100 380-139 116-102 331-55" stroke="#e2f5ee" opacity=".25" stroke-width="7" fill="none"/>
    <g class="av-water" fill="none" stroke="#c6f3e5" stroke-width="3" stroke-linecap="round" opacity=".54">
      <path d="M122 485h32m44-11h29m151 57h35m143-18h43m125-133h31m160-44h42"/>
    </g>
    ${landmark(world.symbol)}
    ${paths.map(path=>`<path d="${path}" fill="none" stroke="${world.theme[0]}" stroke-width="18" stroke-linecap="round"/>
      <path d="${path}" fill="none" stroke="${world.theme[3]}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>`).join('')}
    <g opacity=".62" fill="#d5efbb">${[65, 110, 341, 456, 611, 881, 950].map((x, i) => {
      const y = 505 + (i % 3) * 22;
      return `<path d="M${x} ${y}q-19-24-26-8 4 16 26 16 15-3 20-25-14-2-20 17z"/>`;
    }).join('')}</g>
  </svg>`;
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
