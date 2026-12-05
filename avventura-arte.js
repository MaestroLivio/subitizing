import { MASCOTS } from './avventura-dati.js';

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

const silhouette = {
  milo: '<path d="M37 47 23 24q-6-10 4-8l29 13M91 29l27-14q9-2 4 8l-13 25M97 103q44-4 30-28-1 14-24 13" fill="var(--m-ink)"/><path d="M39 78 13 61l7 28 24 12M104 76l25-13-7 27-22 8" fill="#e6c46c"/><path d="M63 27l9-13 9 13" fill="#f3cb70"/>',
  fiamma: '<path d="M35 55 18 11q-5-9 7-6l36 30m45 21 17-44q5-10-7-7L80 35M94 108q41 13 42-22-9 13-26 7" fill="var(--mc)"/><path d="m27 17 10 26 15-12zm88 0-10 26-15-12z" fill="#ffe2c8"/>',
  bit: '<rect x="17" y="46" width="17" height="31" rx="6" fill="var(--m-ink)"/><rect x="106" y="46" width="17" height="31" rx="6" fill="var(--m-ink)"/><path d="M70 28V12" stroke="var(--m-ink)" stroke-width="6"/><circle cx="70" cy="10" r="7" fill="#ffd46a"/>',
  nova: '<rect x="25" y="60" width="90" height="47" rx="15" fill="var(--m-ink)"/><circle cx="70" cy="58" r="49" fill="#f6f7fe" stroke="var(--m-ink)" stroke-width="4"/><path d="M41 24q30-19 57 1" fill="none" stroke="#fff" stroke-width="6"/>',
  olmo: '<path d="M32 46 25 19l30 11m51 16 8-27-30 11M32 76Q6 77 25 103l23-1m60-26q26 1 7 27l-23-1" fill="var(--m-ink)"/>',
  cora: '<path d="M39 43 29 18q-5-9 7-6l21 17m43 14 11-27q5-9-7-5l-20 18" fill="var(--mc)"/><path d="M60 32 72 3l11 31" fill="#f9d782" stroke="var(--m-ink)" stroke-width="3"/><path d="M99 35q35 9 21 38-1-15-20-15" fill="#adb3eb"/>',
  pico: '<path d="M41 41 45 14l16 16L74 9l12 22 18-12 3 26M96 105q38 8 33-29-12 18-31 13" fill="var(--m-ink)"/>',
  zefiro: '<path d="M22 43q12-10 24-10L66 8q13-15 21 1l14 24 19 10q5 14-48 12-55 1-50-12" fill="var(--m-ink)"/><path d="M49 34q21 4 48 0" fill="none" stroke="#fdd374" stroke-width="5"/>',
};

export function mascotArt(id, mood = 'idle', accessory = '') {
  const m = MASCOTS.find(item => item.id === id) || MASCOTS[0];
  return `<svg class="av-mascot mood-${mood}" style="--mc:${m.color};--m-ink:${m.ink}" viewBox="0 0 140 128" aria-hidden="true">
    <ellipse cx="70" cy="119" rx="48" ry="6" fill="#102e41" opacity=".17"/>
    ${silhouette[m.id]}
    <rect x="38" y="71" width="64" height="43" rx="19" fill="var(--mc)" stroke="var(--m-ink)" stroke-width="3"/>
    <ellipse cx="70" cy="54" rx="${m.id === 'nova' ? 35 : 42}" ry="31" fill="var(--mc)" stroke="var(--m-ink)" stroke-width="3"/>
    <path d="M37 61q10 12 33 12t33-12q-3 19-33 20T37 61" fill="#fff3cd" opacity=".72"/>
    <g class="av-eyes" fill="#16293a"><ellipse cx="56" cy="52" rx="4" ry="6"/><ellipse cx="84" cy="52" rx="4" ry="6"/></g>
    <path d="${mood === 'think' ? 'M65 64h10' : 'M62 64q8 11 16 0'}" stroke="#16293a" stroke-width="2.7" fill="none" stroke-linecap="round"/>
    <ellipse cx="47" cy="62" rx="5" ry="2.7" fill="#fc8e87"/><ellipse cx="93" cy="62" rx="5" ry="2.7" fill="#fc8e87"/>
    <ellipse cx="49" cy="110" rx="16" ry="7" fill="var(--m-ink)"/><ellipse cx="91" cy="110" rx="16" ry="7" fill="var(--m-ink)"/>
    ${accessory === 'bandana' ? '<path d="M38 81q32 16 64 0l-18 20-30-4z" fill="#ed8866"/>' : ''}
    ${accessory === 'corona' ? '<path d="M49 34l-8-16 17 9 12-14 12 14 17-9-8 16z" fill="#f5cb6b"/>' : ''}
  </svg>`;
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
  const route = points.filter((_, i) => !levels[i].side);
  const detours = points.filter((_, i) => levels[i].side);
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
    <path d="${route.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" fill="none" stroke="${world.theme[0]}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${route.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" fill="none" stroke="${world.theme[3]}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round" stroke-linejoin="round"/>
    ${detours.map(point => `<path d="M${route[Math.max(0, route.length - 2)].join(' ')}L${point.join(' ')}" stroke="#eef8d3" opacity=".82" stroke-width="5" stroke-dasharray="4 12" fill="none"/>`).join('')}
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

const storyProps = {
  leaf: '<path d="M12 43q31 14 62 0l-10 15H22z" fill="#946449" stroke="#382f47" stroke-width="3"/><ellipse cx="43" cy="37" rx="14" ry="17" fill="#f3cfaa" stroke="#785c78" stroke-width="3"/><path d="m43 26 3 6-7 1-2-5zm-4 12 4 4-5 3-3-4z" fill="#895275"/><path d="M10 43q29 8 66 0" fill="none" stroke="#d6a16c" stroke-width="5"/>',
  grid: '<path d="M16 28h55v30H16z" fill="#596b96" stroke="#322e53" stroke-width="3"/><path d="m21 33 10-19 10 19-10 15zm23 0 11-22 11 22-11 15z" fill="#87e3da" stroke="#365f91" stroke-width="3"/>',
  bridge: '<path d="M12 57V38h13v-9h15v-9h13v13h14v11h10v13z" fill="#e1aa96" stroke="#585279" stroke-width="3"/>',
  spark: '<path d="m36 17 7-7 7 7 9 2 6 8-2 9 3 9-7 8-9 1-7 8-7-8-10-1-6-8 3-9-2-9 6-8z" fill="#dc9d65" stroke="#6b475f" stroke-width="3"/><circle cx="43" cy="36" r="10" fill="#593f64" stroke="#f9d1a1" stroke-width="4"/>',
  coin: '<path d="M15 42h56L61 56H24z" fill="#a97357" stroke="#395267" stroke-width="3"/><path d="M42 43V13L24 37h18zm6-26 16 21H48z" fill="#fff1bc" stroke="#395267" stroke-width="2"/>',
  balance: '<path d="M15 57V30q0-12 13-13h30q13 1 13 13v27z" fill="#9e6346" stroke="#674554" stroke-width="3"/><path d="M16 35h54m-37 5 10-10 10 10-10 12z" fill="#70d6cf" stroke="#f8ce83" stroke-width="3"/>',
};

export function storyProp(symbol) {
  return `<svg viewBox="0 0 86 66" aria-hidden="true">${storyProps[symbol] || storyProps.balance}</svg>`;
}

export function guardianArt(world, total, completed) {
  return `<div class="av-guardian" aria-label="${completed} prove del guardiano completate su ${total}">
    <span class="av-guardian-symbol">${icon(world.symbol)}</span>
    ${Array.from({ length: total }, (_, i) =>
    `<span class="av-guardian-light ${i < completed ? 'lit' : ''}">${icon(i < completed ? 'spark' : 'lock')}</span>`).join('')}</div>`;
}

export function badgeArt(goal) {
  const colors = ['#a8e0bb', '#a8d1ef', '#dbb9eb', '#f4ba86', '#fee09b'];
  return `<span class="av-badge" style="--badge:${colors[goal.tier - 1]}">${icon(goal.icon)}<span aria-hidden="true">${'•'.repeat(goal.tier)}</span></span>`;
}

export function balanceArt(name, outcome, weight, escaped, theme) {
  const shift = outcome === 'low' ? 16 : outcome === 'high' ? -16 : 0;
  return `<svg class="av-balance" viewBox="0 0 360 135" role="img" aria-label="${outcome === 'low' ? 'Scende l’oggetto' : outcome === 'high' ? 'Scendono i pesetti' : outcome === 'equal' ? 'I piatti sono in equilibrio' : 'Bilancia da provare'}">
    <path d="M180 31v87m-37 3h74" stroke="#30455b" stroke-width="7" stroke-linecap="round"/>
    <path d="M78 ${36 + shift}L282 ${36 - shift}" stroke="#397587" stroke-width="8" stroke-linecap="round"/><circle cx="180" cy="36" r="9" fill="#f8bd59"/>
    <path d="M78 ${36 + shift}l-62 51h124zm204 ${36 - shift}l-62 51h124z" fill="#d1e8e3" stroke="#397587" stroke-width="3"/>
    ${theme === 'chest' ? `<g transform="translate(78 ${64 + shift})">
      <path d="M-17 8v-9q0-9 10-9H7q10 0 10 9v9z" fill="#9e6346" stroke="#674554" stroke-width="2"/>
      <path d="M-17 0h34M-6 2l6-5 6 5-6 5z" fill="#70d6cf" stroke="#f8ce83" stroke-width="2"/></g>` : ''}
    <text x="78" y="${(theme === 'chest' ? 84 : 77) + shift}" text-anchor="middle" fill="#243a50" font-size="12">${escaped(name)}</text>
    <text x="282" y="${77 - shift}" text-anchor="middle" fill="#243a50" font-size="13">${weight == null ? 'Pesetti' : `${weight} g`}</text>
  </svg>`;
}
