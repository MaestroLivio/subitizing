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
    <path d="M78 ${36 + shift}l-62 51h124z M282 ${36 - shift}l-62 51h124z" fill="#d1e8e3" stroke="#397587" stroke-width="3"/>
    ${theme === 'chest' ? `<g transform="translate(78 ${64 + shift})">
      <path d="M-17 8v-9q0-9 10-9H7q10 0 10 9v9z" fill="#9e6346" stroke="#674554" stroke-width="2"/>
      <path d="M-17 0h34M-6 2l6-5 6 5-6 5z" fill="#70d6cf" stroke="#f8ce83" stroke-width="2"/></g>` : ''}
    <text x="78" y="${(theme === 'chest' ? 84 : 77) + shift}" text-anchor="middle" fill="#243a50" font-size="12">${escaped(name)}</text>
    <text x="282" y="${77 - shift}" text-anchor="middle" fill="#243a50" font-size="13">${weight == null ? 'Pesetti' : `${weight} g`}</text>
  </svg>`;
}

// Illustrazioni della storia di sfondo. Ogni capitolo ha una scena propria:
// non sono sfondi intercambiabili, perché il luogo racconta il problema.
export const fiabaPalette = {
  prologo: ['#071522', '#163a4b', '#1f4b4a', '#183c3b', '#ffd166'],
  foresta: ['#0b2029', '#17434a', '#2d5b4b', '#163b36', '#efe29a'],
  piazza: ['#11153a', '#2b2f63', '#3a3f7a', '#171a44', '#9fdcff'],
  ponti: ['#0d2133', '#1d4a5b', '#2c6170', '#143647', '#ffbd78'],
  officina: ['#191125', '#3a1f4d', '#5b2f6e', '#241334', '#e8b1ff'],
  mercato: ['#081d2c', '#0f3a4a', '#175665', '#0b2a39', '#ffd58a'],
  misure: ['#0e1829', '#233a5c', '#36527a', '#15243c', '#c7e8ff'],
  epilogo: ['#0a1b22', '#173a48', '#2a5c55', '#173b38', '#ffe7a3'],
};
const fiabaTrees = (color = '#123a36', opacity = 1) => `<g opacity="${opacity}" fill="${color}">
  <g transform="translate(64 590)"><path d="M-15 0V-196q0-13 15-13t15 13V0z"/><circle cy="-226" r="84"/><circle cx="-62" cy="-192" r="60"/><circle cx="62" cy="-192" r="60"/></g>
  <g transform="translate(158 590)" opacity=".78"><path d="M-10 0V-286q0-10 10-10t10 10V0z"/><circle cy="-316" r="62"/><circle cx="-44" cy="-288" r="46"/><circle cx="44" cy="-288" r="46"/></g>
  <g transform="translate(938 590)"><path d="M-15 0V-178q0-13 15-13t15 13V0z"/><circle cy="-208" r="78"/><circle cx="-58" cy="-176" r="56"/><circle cx="58" cy="-176" r="56"/></g>
  <g transform="translate(862 590)" opacity=".72"><path d="M-10 0V-248q0-10 10-10t10 10V0z"/><circle cy="-278" r="54"/><circle cx="-36" cy="-252" r="38"/><circle cx="36" cy="-252" r="38"/></g>
</g>`;
const fiabaStars = (prefix, color = '#fff3c2') => `<g fill="${color}" opacity=".85">
  ${[[92, 78, 2], [184, 140, 1.4], [320, 64, 1.8], [470, 118, 1.2], [630, 58, 2], [790, 104, 1.5], [910, 54, 1.7], [556, 190, 1.1], [880, 190, 1.3]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}
  <path d="M240 44v16m-8-8h16M720 148v12m-6-6h12" stroke="${color}" stroke-width="1.4"/>
</g>`;
const firefly = (x, y, scale = 1, color = '#ffe28a') => `<g transform="translate(${x} ${y}) scale(${scale})">
  <circle r="34" fill="${color}" opacity=".13"/><circle r="20" fill="${color}" opacity=".2"/>
  <ellipse cx="-9" cy="-11" rx="11" ry="4.6" fill="#f8f4dd" opacity=".5" transform="rotate(-40 -9 -11)"/>
  <ellipse cx="9" cy="-11" rx="11" ry="4.6" fill="#f8f4dd" opacity=".5" transform="rotate(40 9 -11)"/>
  <ellipse rx="4.4" ry="8.6" fill="${color}" stroke="#b98b3a" stroke-width="1.1"/>
  <path d="M-3.4 4.6h6.8M-2.6 8.4h5.2" stroke="#b98b3a" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M-2.6-8.4 -7-17M2.6-8.4 7-17M-7-17 -10-20.4M7-17 10-20.4" stroke="#8a642b" stroke-width="1.5" stroke-linecap="round"/>
</g>`;

function fiabaScene(id, [skyTop, skyBottom, hill, ground, light]) {
  const base = `<defs>
      <linearGradient id="fiaba-${id}-sky" x2="0" y2="1"><stop stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient>
      <linearGradient id="fiaba-${id}-hill" x2="1" y2="1"><stop stop-color="${hill}"/><stop offset="1" stop-color="${ground}"/></linearGradient>
      <radialGradient id="fiaba-${id}-glow"><stop stop-color="${light}" stop-opacity=".55"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1000" height="590" fill="url(#fiaba-${id}-sky)"/>
    ${fiabaStars(id)}
    <circle cx="150" cy="120" r="150" fill="url(#fiaba-${id}-glow)"/><circle cx="150" cy="120" r="44" fill="${light}" opacity=".92"/>
    <path d="M0 348 150 238l130 96 128-78 142 94 128-68 128 88 94-58 100 66v212H0z" fill="${hill}" opacity=".42"/>
    <path d="M0 410q140-112 310-44t352-70q126-78 338 12v282H0z" fill="url(#fiaba-${id}-hill)"/>
    <path d="M0 548q140-86 310-26t358-54q132-44 332 30v92H0z" fill="${ground}" opacity=".8"/>`;
  const scene = {
    prologo: `<g opacity=".92">${fiabaTrees('#0d2b2e', .95)}</g>
      <path d="M120 590c70-76 14-124 92-164 68-35 138-20 176-82 34-56 82-68 132-74" fill="none" stroke="${light}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 18" opacity=".6"/>
      <g transform="translate(526 398)">
        <circle r="96" fill="url(#fiaba-${id}-glow)"/>
        <path d="M-24-18q24-34 48 0" fill="none" stroke="#9c7548" stroke-width="6"/>
        <rect x="-30" y="-16" width="60" height="72" rx="12" fill="#325d58" stroke="#e7c483" stroke-width="4"/>
        <path d="M-19 8h38v34h-38z" fill="#ffe7a3"/><path d="M0 8v34" stroke="#8c6a3f" stroke-width="3"/>
        <circle cy="25" r="8" fill="#fff8d8"/>
      </g>
      ${firefly(646, 286, 1.35)}
      ${firefly(742, 360, .8)}${firefly(388, 330, .7)}
      <path d="M60 520q140-60 280-20t300-18 300 24" fill="none" stroke="#6fa89c" stroke-width="3" opacity=".3"/>`,
    foresta: `<g opacity=".95">${fiabaTrees('#0d302f', .95)}</g>
      <path d="M250 118q-30 70 24 120m18-128q38 58-4 116m466-92q42 64-6 122" fill="none" stroke="#2f6b55" stroke-width="7" stroke-linecap="round"/>
      <g transform="translate(506 424)">
        <ellipse rx="190" ry="58" fill="#5f472b"/><ellipse cy="-8" rx="176" ry="46" fill="#2b2119"/>
        <ellipse cy="-6" rx="152" ry="34" fill="#403021"/>
        ${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${-104 + i * 52}" cy="-14" rx="21" ry="28" fill="#F97316" stroke="#b45112" stroke-width="2"/>`).join('')}
        ${[0, 1, 2].map(i => `<ellipse cx="${-44 + i * 52}" cy="20" rx="19" ry="25" fill="#0284C7" stroke="#015a86" stroke-width="2"/>`).join('')}
        <path d="M-180 10q90 72 360 4" fill="none" stroke="#7a5a34" stroke-width="14" stroke-linecap="round"/>
      </g>
      ${firefly(200, 300, 1)}${firefly(810, 260, 1.1)}${firefly(700, 420, .7)}
      <g fill="#89c08d" opacity=".55">${[[120, 500], [170, 540], [860, 510], [910, 545]].map(([x, y]) => `<path d="M${x} ${y}q-18-26-24-8 4 16 24 16 14-3 18-24-12-2-18 16z"/>`).join('')}</g>`,
    piazza: `<g fill="#1d2150" stroke="#5965a8" stroke-width="3">
        ${[[90, 250, 120, 230], [230, 300, 96, 180], [350, 210, 130, 270], [720, 270, 128, 210], [870, 230, 100, 250]]
          .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`).join('')}
        <rect x="500" y="150" width="150" height="330" rx="6" fill="#262a61"/>
        <path d="M500 150h150l-75-74z" fill="#8a7ad6" stroke="#5965a8"/>
      </g>
      ${[0, 1, 2, 3, 4, 5].map(row => [0, 1, 2, 3, 4].map(col =>
        `<rect x="${518 + col * 24}" y="${196 + row * 34}" width="15" height="20" rx="2" fill="${(row + col) % 3 ? '#ffdd82' : '#78d9f4'}" opacity="${.55 + (row + col) % 4 * .1}"/>`).join('')).join('')}
      <g transform="translate(120 402)">
        <rect width="300" height="96" rx="20" fill="#d9e9ee" stroke="#3d5f8a" stroke-width="4"/>
        <path d="M22 18h256v36H22z" fill="#6cc4e5"/><rect x="46" y="62" width="60" height="16" rx="6" fill="#ffd166"/>
        <rect x="190" y="62" width="60" height="16" rx="6" fill="#ffd166"/><circle cx="62" cy="98" r="16" fill="#27415e"/><circle cx="254" cy="98" r="16" fill="#27415e"/>
      </g>
      <path d="M0 500h1000M0 520h1000" stroke="#5b6ea0" stroke-width="4" opacity=".7"/>
      <path d="M40 470h210m40 0h180m40 0h240" stroke="#8fa3cf" stroke-width="3" opacity=".5"/>
      ${[240, 620, 820].map(x => `<g transform="translate(${x} 410)"><path d="M0 90V34" stroke="#3b4a73" stroke-width="6"/><circle cy="24" r="18" fill="${light}" opacity=".75"/><circle cy="24" r="34" fill="${light}" opacity=".12"/></g>`).join('')}
      ${firefly(880, 200, .9)}`,
    ponti: `<g fill="#173a46" opacity=".9">${[[0, 300, 180, 290], [820, 270, 190, 320]].map(([x, y, w, h]) => `<path d="M${x} ${y + h}V${y}q${w / 2} -40 ${w} 0v${h}z"/>`).join('')}</g>
      <path d="M0 440q180-30 340 0t330 0 330 0v150H0z" fill="#144a5e"/>
      <path d="M0 470q120 22 240 0t240 0 240 0 280 0" fill="none" stroke="#77c8cf" stroke-width="4" opacity=".55"/>
      <path d="M80 440q170-250 340 0M360 440q170-250 340 0M640 440q140-200 280 0" fill="none" stroke="#d9b08d" stroke-width="18"/>
      <path d="M60 432h880" stroke="#f5d6ad" stroke-width="10" stroke-linecap="round"/>
      <path d="M60 432v96M940 432v96" stroke="#7d5c4b" stroke-width="12"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="${180 + i * 105}" cy="${500 + (i % 2) * 24}" rx="34" ry="14" fill="#c9a27c" stroke="#7d5c4b" stroke-width="3"/>`).join('')}
      ${firefly(820, 300, 1.1)}
      <path d="M720 520q80 20 160 0" stroke="#9fd8d8" stroke-width="3" fill="none" opacity=".5"/>`,
    officina: `<g fill="none" stroke="#6f3b82" stroke-width="14" opacity=".9">
        <circle cx="240" cy="260" r="96" stroke-dasharray="22 12"/><circle cx="240" cy="260" r="44"/>
        <circle cx="438" cy="342" r="62" stroke-dasharray="16 10"/><circle cx="438" cy="342" r="26"/>
        <circle cx="792" cy="246" r="112" stroke-dasharray="26 14"/><circle cx="792" cy="246" r="52"/>
      </g>
      <g stroke="#b06ad0" stroke-width="8" opacity=".75"><path d="M300 320 392 366M492 380 690 300M716 328 690 360"/></g>
      <path d="M0 492h1000M0 522h1000" stroke="#5f4a76" stroke-width="5"/>
      ${[70, 190, 310, 430, 550, 670, 790, 910].map(x => `<path d="M${x} 486v42" stroke="#8b6a9c" stroke-width="7"/>`).join('')}
      <g transform="translate(660 424)">
        <rect width="240" height="68" rx="8" fill="#5b3d6e" stroke="#b78ac9" stroke-width="4"/>
        <circle cx="42" cy="34" r="18" fill="#e8b1ff" opacity=".8"/><rect x="80" y="18" width="52" height="32" rx="5" fill="#9c6caf"/><rect x="148" y="12" width="34" height="44" rx="6" fill="#d7a8e5"/>
      </g>
      <g transform="translate(148 380)" fill="#8f65a5" stroke="#3a2148" stroke-width="3">
        <rect x="-38" y="0" width="76" height="88" rx="18"/><circle cy="-18" r="30"/><path d="M0-48v-20" stroke-width="5"/><circle cy="-72" r="7" fill="${light}"/>
        <circle cx="-11" cy="-20" r="4" fill="#241334"/><circle cx="11" cy="-20" r="4" fill="#241334"/>
      </g>
      <path d="M520 90v70" stroke="#b78ac9" stroke-width="6"/><path d="M472 160h96l-18 34h-60z" fill="${light}" opacity=".8"/>
      <path d="M520 194 430 470h180z" fill="${light}" opacity=".08"/>
      ${firefly(900, 360, .8)}`,
    mercato: `<path d="M0 430h1000v160H0z" fill="#0d4050"/>
      <path d="M0 452q100 24 200 0t200 0 200 0 200 0 200 0" fill="none" stroke="#64b8c4" stroke-width="4" opacity=".55"/>
      ${[[90, 470, 150], [720, 430, 190]].map(([x, y, w]) => `<g transform="translate(${x} ${y})">
        <path d="M0 50h${w}l-${w / 2}-58z" fill="#f3d9b0" stroke="#8a6b50" stroke-width="4"/>
        <path d="M${w / 2} 0v50" stroke="#8a6b50" stroke-width="3"/><path d="M-10 50h${w + 20}l-10 24H0z" fill="#7a4a3b"/>
      </g>`).join('')}
      <path d="M640 520h240M650 540h220" stroke="#9e7449" stroke-width="7"/>
      ${[[120, 350], [290, 310], [520, 340]].map(([x, y]) => `<g transform="translate(${x} ${y})">
        <path d="M0 0h180l-30-70H30z" fill="#f4bd77" stroke="#8b5a44" stroke-width="4"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 30} 0v-70" stroke="#fff0ce" stroke-width="2" opacity=".7"/>`).join('')}
        <path d="M10 0v96M170 0v96" stroke="#6b4b3c" stroke-width="8"/>
      </g>`).join('')}
      <g transform="translate(860 320)"><path d="M-26 180V44h52v136z" fill="#e7d6b2" stroke="#6d5b5c" stroke-width="4"/><rect y="8" width="52" height="40" rx="6" fill="${light}"/><path d="M-6 8V-16h64v24z" fill="#8b5a44"/><path d="M52 30 260 8v96L52 58z" fill="${light}" opacity=".12"/></g>
      ${[[430, 468], [478, 486], [526, 468], [574, 488]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="18" fill="${i % 2 ? '#e7c26d' : '#f0d78d'}" stroke="#a27932" stroke-width="3"/><circle r="10" fill="none" stroke="#a27932" stroke-width="2"/></g>`).join('')}
      ${firefly(600, 250, 1)}${firefly(220, 260, .8)}`,
    misure: `<path d="M0 430 200 240l120 96 92-150 150 198 118-104 160 150v160H0z" fill="#1a2c48" opacity=".85"/>
      <path d="M560 250q80-70 160 0" fill="none" stroke="#8fc2dd" stroke-width="4" opacity=".55"/>
      <path d="M560 250 930 170" stroke="#8fc2dd" stroke-width="3" opacity=".5"/>
      <g transform="translate(780 130)"><rect x="-26" y="0" width="52" height="40" rx="8" fill="#d9edf7" stroke="#4d6f8c" stroke-width="3"/><path d="M0 0v-24" stroke="#4d6f8c" stroke-width="3"/></g>
      <g transform="translate(500 322)">
        <path d="M0 148V0M-130 4H130" stroke="#9db7cc" stroke-width="9" stroke-linecap="round"/>
        <circle cy="0" r="14" fill="${light}"/>
        <path d="M-130 4 -212 116h164zM130 4 48 116h164z" fill="#cfe5ee" stroke="#6b8aa3" stroke-width="3"/>
        <path d="M-130 4v70M130 4v70" stroke="#6b8aa3" stroke-width="3"/>
        <g transform="translate(-176 88)">${[[0, 0, 44, 26], [48, 0, 30, 26], [0, 30, 30, 26]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#e8c07d" stroke="#8b6438" stroke-width="2"/>`).join('')}</g>
        <g transform="translate(72 88)"><rect width="70" height="26" rx="4" fill="#b8a7e8" stroke="#5c4a8c" stroke-width="2"/></g>
        <path d="M-210 250h420" stroke="#8ba6b8" stroke-width="6" opacity=".5"/>
      </g>
      ${firefly(240, 250, .9)}
      <g fill="#b9dcca" opacity=".5">${[[90, 500], [150, 530], [860, 500], [920, 540]].map(([x, y]) => `<path d="M${x} ${y}q-18-26-24-8 4 16 24 16 14-3 18-24-12-2-18 16z"/>`).join('')}</g>`,
    epilogo: `<g opacity=".95">${fiabaTrees('#123a34', .7)}</g>
      <path d="M60 590q120-150 360-180t470 60" fill="none" stroke="${light}" stroke-width="4" stroke-dasharray="2 16" opacity=".55"/>
      <path d="M940 590q-120-150-360-180T110 350" fill="none" stroke="${light}" stroke-width="4" stroke-dasharray="2 16" opacity=".55"/>
      <g transform="translate(500 340)">
        <path d="M-46 170V0h92v170" fill="#d7c196" stroke="#6d5b4c" stroke-width="5"/>
        <path d="M-70 0h140l-70-88z" fill="#8a7ad6" stroke="#4b3f7a" stroke-width="4"/>
        <circle cy="-30" r="34" fill="url(#fiaba-${id}-glow)"/><circle cy="-30" r="20" fill="#fff4c4"/>
        <path d="M0-30 330-150M0-30-330-150M0-30 250 80M0-30-250 80" stroke="${light}" stroke-width="3" opacity=".18"/>
      </g>
      ${Array.from({ length: 9 }, (_, i) => {
        const angle = i / 9 * Math.PI * 2;
        return firefly(500 + Math.cos(angle) * 290, 330 + Math.sin(angle) * 150, .55 + (i % 3) * .12);
      }).join('')}
      <path d="M0 520q180-60 360-10t340-18 300 20v80H0z" fill="#1f4c41" opacity=".65"/>`,
  }[id] || '';
  return `<svg class="av-fiaba-svg" viewBox="0 0 1000 590" preserveAspectRatio="xMidYMid slice" role="presentation">
    ${base}${scene}
    <rect width="1000" height="590" fill="#04131c" opacity=".1"/>
  </svg>`;
}

export function fiabaArt(id = 'prologo') {
  const palette = fiabaPalette[id] || fiabaPalette.prologo;
  return fiabaScene(id, palette);
}

export function luceArt() {
  return `<svg class="av-mascot av-luce" viewBox="0 0 180 150" role="img" aria-label="Luce, una lucciola con le ali aperte">
    <circle cx="90" cy="78" r="58" fill="#ffe29a" opacity=".18"/><circle cx="90" cy="78" r="38" fill="#ffe29a" opacity=".22"/>
    <ellipse cx="58" cy="46" rx="34" ry="18" fill="#f8f4dd" stroke="#d8c48a" stroke-width="3" transform="rotate(-30 58 46)"/>
    <ellipse cx="122" cy="46" rx="34" ry="18" fill="#f8f4dd" stroke="#d8c48a" stroke-width="3" transform="rotate(30 122 46)"/>
    <ellipse cx="90" cy="82" rx="26" ry="38" fill="#ffd166" stroke="#8a642b" stroke-width="4"/>
    <circle cx="90" cy="46" r="22" fill="#ffe9a8" stroke="#8a642b" stroke-width="4"/>
    <circle cx="82" cy="44" r="3.6" fill="#3a2a18"/><circle cx="98" cy="44" r="3.6" fill="#3a2a18"/>
    <path d="M84 54q6 6 12 0" fill="none" stroke="#8a642b" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M84 26 78 12m18 14 6-14" stroke="#8a642b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="90" cy="120" r="10" fill="#ffe9a8" stroke="#8a642b" stroke-width="3"/>
  </svg>`;
}
