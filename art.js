// Artifacts of the trilogy, drawn with the same geometry and palette as the videos.
export const PAL = {
  ink: '#1B2A41', soft: '#41536B', paper: '#FFFBF2',
  coral: '#F97316', sky: '#0284C7', green: '#22C55E', yellow: '#FACC15',
  violet: '#8B5CF6', gold: '#D9A227', shell: '#F0E2C8', shellDark: '#D8C7A6',
};
export const FONT = '"Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function label(ctx, str, x, y, size, color, align = 'center') {
  ctx.save();
  ctx.font = `${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

/* eggs: carton of 5 or 10 */
function eggs(ctx, cx, cy, S, rows, n) {
  const cw = 1.42 * S, ch = 1.3 * S, pad = 0.24 * S;
  const w = 5 * cw + pad * 2, h = rows * ch + pad * 2;
  const x = cx - w / 2, y = cy - h / 2;
  ctx.save();
  rr(ctx, x, y, w, h, 0.4 * S);
  ctx.fillStyle = PAL.shell; ctx.fill();
  ctx.lineWidth = 0.08 * S; ctx.strokeStyle = PAL.shellDark; ctx.stroke();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 5; c++) {
      const i = r * 5 + c;
      const ex = x + pad + cw * (c + 0.5), ey = y + pad + ch * (r + 0.5);
      ctx.beginPath();
      ctx.ellipse(ex, ey + 0.06 * S, 0.55 * S, 0.5 * S, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#E3D1B2'; ctx.fill();
      if (i < n) {
        ctx.beginPath();
        ctx.ellipse(ex, ey - 0.06 * S, 0.44 * S, 0.54 * S, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFDF3'; ctx.fill();
        ctx.lineWidth = 0.04 * S; ctx.strokeStyle = 'rgba(150,125,90,0.4)'; ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(ex, ey + 0.03 * S, 0.4 * S, 0.34 * S, 0, 0, Math.PI * 2);
        ctx.setLineDash([0.08 * S, 0.08 * S]);
        ctx.lineWidth = 0.035 * S; ctx.strokeStyle = 'rgba(120,100,70,0.4)'; ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  // the two fives stay visible (structure only, never one-by-one marks)
  if (FRAMES) {
    for (let r = 0; r < rows; r++) {
      rr(ctx, x + pad * 0.5, y + pad * 0.5 + r * ch, 5 * cw + pad, ch - pad, 0.24 * S);
      ctx.lineWidth = 0.045 * S; ctx.strokeStyle = 'rgba(249,115,22,0.5)'; ctx.stroke();
    }
  }
  ctx.restore();
}

/* dots: dice / 2x5 frame / grid */
function dots(ctx, cx, cy, S, n, layout) {
  const r = (n <= 10 ? 0.3 : n <= 20 ? 0.25 : n <= 50 ? 0.19 : 0.15) * S;
  const d = r * 3.5;
  let pos = [];
  if (layout === 'dice') {
    const P = { 1: [[0, 0]], 2: [[-0.7, -0.7], [0.7, 0.7]], 3: [[-0.8, -0.8], [0, 0], [0.8, 0.8]], 4: [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]], 5: [[-0.8, -0.8], [0.8, -0.8], [0, 0], [-0.8, 0.8], [0.8, 0.8]] };
    pos = (P[n] || P[5]).map((p) => [p[0] * d, p[1] * d]);
  } else if (layout === 'frame') {
    pos = Array.from({ length: n }, (_, i) => [(i % 5 - 2) * d, (Math.floor(i / 5) - 0.5) * d]);
  } else {
    const cols = n > 10 ? 10 : 5;
    const rows = Math.ceil(n / cols);
    pos = Array.from({ length: n }, (_, i) => [(i % cols - (cols - 1) / 2) * d, (Math.floor(i / cols) - (rows - 1) / 2) * d]);
  }
  pos.forEach(([px, py]) => {
    ctx.beginPath(); ctx.arc(cx + px, cy + py, r, 0, Math.PI * 2);
    ctx.fillStyle = PAL.coral; ctx.fill();
    ctx.beginPath(); ctx.arc(cx + px - r * 0.3, cy + py - r * 0.3, r * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
  });
  // structural frames around each five
  if (FRAMES) {
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const pts = pos.slice(g * 5, g * 5 + 5);
      if (!pts.length) continue;
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      rr(ctx, cx + Math.min(...xs) - d * 0.5, cy + Math.min(...ys) - d * 0.5,
        Math.max(...xs) - Math.min(...xs) + d, Math.max(...ys) - Math.min(...ys) + d, 0.3 * S);
      ctx.lineWidth = 0.05 * S; ctx.strokeStyle = 'rgba(249,115,22,0.5)'; ctx.stroke();
    }
  }
}

/* chocolate tablet: two complete slabs of five */
export function chocolateMetrics(S) {
  const cw = 1.5 * S, ch = 1.28 * S, pad = 0.28 * S;
  return { cw, ch, pad, slabW: 5 * cw + pad * 2, slabH: ch + pad * 2 };
}
function choc(ctx, cx, cy, S) {
  const { cw, ch, pad, slabW, slabH } = chocolateMetrics(S);
  const x = cx - slabW / 2, y = cy - slabH;
  for (let row = 0; row < 2; row++) {
    const oy = y + row * slabH;
    rr(ctx, x, oy, slabW, slabH, 0.4 * S);
    ctx.fillStyle = '#6B451F'; ctx.fill();
    rr(ctx, x + 0.1 * S, oy + 0.1 * S, slabW - 0.2 * S, slabH - 0.2 * S, 0.3 * S);
    ctx.fillStyle = '#8B5A2B'; ctx.fill();
    for (let c = 0; c < 5; c++) {
      const px = x + pad + c * cw, py = oy + pad;
      rr(ctx, px, py, cw - 0.06 * S, ch - 0.06 * S, 0.18 * S);
      const g = ctx.createLinearGradient(px, py, px, py + ch);
      g.addColorStop(0, '#CF9050'); g.addColorStop(1, '#A9703B');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 0.04 * S; ctx.strokeStyle = 'rgba(70,40,10,0.4)'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + 0.14 * S, py + 0.16 * S); ctx.lineTo(px + cw - 0.36 * S, py + 0.16 * S);
      ctx.lineWidth = 0.06 * S; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.moveTo(x - 0.1 * S, y + slabH); ctx.lineTo(x + slabW + 0.1 * S, y + slabH);
  ctx.setLineDash([0.16 * S, 0.12 * S]); ctx.lineWidth = 0.05 * S;
  ctx.strokeStyle = 'rgba(255,251,242,0.8)'; ctx.stroke(); ctx.setLineDash([]);
}

/* bead necklace with the moved beads on their own tray */
function necklace(ctx, cx, cy, S, count, groupSize, slid, reached) {
  const r = (count <= 20 ? 0.32 : count <= 50 ? 0.2 : 0.14) * S;
  const step = Math.max((count <= 20 ? 0.86 : 0.7) * S, 2 * r + 0.24 * S);
  const width = (count - 1) * step;
  const x0 = cx - width / 2;
  const moved = Math.max(0, Math.min(count, slid));
  const railStep = 2 * r + 0.2 * S;
  const railSpan = Math.max(0, (moved - 1) * railStep);
  const railX0 = x0 + width / 2 - railSpan / 2;
  const railY = cy - r * 5.2;
  ctx.save();
  // thread
  ctx.beginPath();
  ctx.moveTo(x0 - step, cy + 0.1 * S);
  ctx.quadraticCurveTo(cx, cy + 0.5 * S, x0 + width + step, cy + 0.1 * S);
  ctx.lineWidth = 0.06 * S; ctx.strokeStyle = 'rgba(27,42,65,0.35)'; ctx.stroke();
  if (moved > 0) {
    rr(ctx, railX0 - r - 0.24 * S, railY - r - 0.2 * S, railSpan + 2 * r + 0.48 * S, 2 * r + 0.4 * S, 0.32 * S);
    ctx.fillStyle = 'rgba(250,204,21,0.12)'; ctx.fill();
    ctx.setLineDash([0.14 * S, 0.1 * S]); ctx.lineWidth = 0.04 * S;
    ctx.strokeStyle = 'rgba(217,162,39,0.7)'; ctx.stroke(); ctx.setLineDash([]);
  }
  for (let i = 0; i < count; i++) {
    const gi = Math.floor(i / groupSize);
    const col = gi % 2 === 0 ? PAL.yellow : PAL.green;
    const t = i / Math.max(1, count - 1);
    const hx = x0 + i * step, hy = cy + Math.sin(t * Math.PI) * 0.32 * S;
    const onRail = i < moved;
    const bx = onRail ? railX0 + i * railStep : hx;
    const by = onRail ? railY : hy;
    if (onRail) {
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.setLineDash([0.1 * S, 0.1 * S]); ctx.lineWidth = 0.03 * S;
      ctx.strokeStyle = 'rgba(27,42,65,0.22)'; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.4, r * 0.15, bx, by, r);
    g.addColorStop(0, col === PAL.yellow ? '#FEF3C7' : '#BBF7D0');
    g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 0.035 * S; ctx.strokeStyle = onRail ? 'rgba(217,162,39,0.85)' : 'rgba(27,42,65,0.22)'; ctx.stroke();
    if (REACH_LABEL && reached === i + 1) {
      ctx.beginPath(); ctx.arc(bx, by, r + 0.1 * S, 0, Math.PI * 2);
      ctx.lineWidth = 0.07 * S; ctx.strokeStyle = PAL.coral; ctx.stroke();
      label(ctx, String(i + 1), bx, by + r + 0.5 * S, 0.42 * S, PAL.coral);
    }
  }
  // Segna le cinquine anche nelle collane da 50, senza aggiungere numeri.
  for (let i = 5; i < count; i += 5) {
    const x = x0 + (i - 0.5) * step;
    ctx.beginPath(); ctx.moveTo(x, cy - r * 2.2); ctx.lineTo(x, cy + r * 2.1);
    ctx.lineWidth = (i % groupSize === 0 ? 0.08 : 0.04) * S;
    ctx.strokeStyle = PAL.soft; ctx.stroke();
  }
  // brackets on the tray, block by block
  if (FRAMES && moved > 0) {
    for (let gi = 0; gi < Math.floor(moved / groupSize); gi++) {
      const bx0 = railX0 + gi * groupSize * railStep - railStep * 0.4;
      const bx1 = bx0 + (groupSize - 1) * railStep + railStep * 0.8;
      ctx.beginPath();
      ctx.moveTo(bx0, railY - r - 0.34 * S); ctx.lineTo(bx1, railY - r - 0.34 * S);
      ctx.lineWidth = 0.05 * S; ctx.strokeStyle = 'rgba(217,162,39,0.85)'; ctx.stroke();
      if (REACH_LABEL) label(ctx, String((gi + 1) * groupSize), (bx0 + bx1) / 2, railY - r - 0.62 * S, 0.36 * S, PAL.gold);
    }
  } else if (FRAMES && count <= 20) {
    for (let gi = 0; gi < count / groupSize; gi++) {
      const bx0 = x0 + gi * groupSize * step - step * 0.5;
      const bx1 = bx0 + (groupSize - 1) * step + step;
      ctx.beginPath();
      ctx.moveTo(bx0, cy - r * 2.6); ctx.lineTo(bx1, cy - r * 2.6);
      ctx.lineWidth = 0.05 * S; ctx.strokeStyle = 'rgba(27,42,65,0.3)'; ctx.stroke();
      if (REACH_LABEL) label(ctx, String((gi + 1) * groupSize), (bx0 + bx1) / 2, cy - r * 3.4, 0.36 * S, PAL.soft);
    }
  }
  ctx.restore();
}

/* mixed: tens + five + loose units (stickers and dots, as in the films) */
function bundle(ctx, x, y, S, size) {
  const bw = 1.0 * S, bh = 1.32 * S;
  for (let i = Math.min(size, 10) - 1; i >= 0; i--) {
    rr(ctx, x + i * 0.05 * S, y - i * 0.08 * S, bw, bh, 0.16 * S);
    ctx.fillStyle = i % 3 === 0 ? '#FDE68A' : i % 3 === 1 ? '#BFDBFE' : '#FBCFE8';
    ctx.fill();
    ctx.lineWidth = 0.035 * S; ctx.strokeStyle = 'rgba(27,42,65,0.25)'; ctx.stroke();
  }
  rr(ctx, x - 0.06 * S, y + bh / 2 - 0.18 * S, bw + 0.12 * S, 0.38 * S, 0.1 * S);
  ctx.fillStyle = size === 5 ? PAL.green : PAL.coral; ctx.fill();
  if (REACH_LABEL) label(ctx, String(size), x + bw / 2, y + bh / 2 + 0.02 * S, 0.34 * S, '#fff');
}
function mixed(ctx, cx, cy, S, parts) {
  const w10 = 1.0 * S + 0.35 * S, w5 = 1.0 * S + 0.3 * S;
  const widths = parts.map((p) => (p.type === 'ten' ? w10 : p.type === 'five' ? w5 : p.n * 0.5 * S + 0.3 * S));
  const total = widths.reduce((a, b) => a + b, 0) + (parts.length - 1) * 0.3 * S;
  let x = cx - total / 2;
  parts.forEach((p, i) => {
    if (p.type === 'ten') bundle(ctx, x, cy - 0.66 * S, S, 10);
    else if (p.type === 'five') bundle(ctx, x, cy - 0.4 * S, S * 0.92, 5);
    else {
      for (let k = 0; k < p.n; k++) {
        ctx.beginPath(); ctx.arc(x + 0.28 * S + k * 0.5 * S, cy + 0.5 * S, 0.16 * S, 0, Math.PI * 2);
        ctx.fillStyle = PAL.violet; ctx.fill();
      }
    }
    x += widths[i] + 0.3 * S;
  });
}

/* 10 x 10 grid, filled from the top left */
function grid(ctx, cx, cy, S, n) {
  const cell = 0.52 * S, cols = 10, rows = 10;
  const w = cols * cell, h = rows * cell;
  const x = cx - w / 2, y = cy - h / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c + 1;
      rr(ctx, x + c * cell + 0.02 * S, y + r * cell + 0.02 * S, cell - 0.04 * S, cell - 0.04 * S, 0.1 * S);
      if (i <= n) { ctx.fillStyle = 'rgba(2,132,199,0.16)'; ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); }
      ctx.lineWidth = 0.012 * S; ctx.strokeStyle = 'rgba(27,42,65,0.12)'; ctx.stroke();
      if (i <= n) {
        ctx.beginPath(); ctx.arc(x + c * cell + cell / 2, y + r * cell + cell / 2, cell * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = PAL.sky; ctx.fill();
      }
    }
  }
  ctx.beginPath(); ctx.moveTo(x + 5 * cell, y); ctx.lineTo(x + 5 * cell, y + h);
  ctx.lineWidth = 0.05 * S; ctx.strokeStyle = 'rgba(249,115,22,0.6)'; ctx.stroke();
}

let FRAMES = true;
let REACH_LABEL = true;

export function drawArt(ctx, spec, w, h, opts = {}) {
  FRAMES = opts.frames !== false;
  // The practice game must not write the answer on the necklace: the numeric
  // label on the last moved bead is only shown after the answer is revealed.
  REACH_LABEL = opts.labels !== false;
  const cx = w / 2, cy = h / 2;
  const S = Math.min(w, h) / 9;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.lineJoin = 'round';
  switch (spec.kind) {
    case 'eggs': eggs(ctx, cx, cy, S * 1.05, spec.rows || 1, spec.n ?? 5); break;
    case 'dots': dots(ctx, cx, cy, S, spec.n ?? 5, spec.layout || 'frame'); break;
    case 'choc': choc(ctx, cx, cy, S * 0.95); break;
    case 'necklace': {
      const count = spec.count || 20;
      const scale = Math.min(S * 0.86, w / ((count + 1) * (count <= 20 ? .88 : .7) + 2));
      necklace(ctx, cx, cy + scale, scale, count, spec.groupSize || 5, spec.slid || 0, spec.reached ?? null);
      break;
    }
    case 'mixed': {
      const parts = spec.parts || [];
      const span = parts.reduce((width, part) => width + (part.type === 'units' ? part.n * .5 + .6 : 1.65), .6);
      mixed(ctx, cx, cy, Math.min(S * .9, w / span), parts);
      break;
    }
    case 'grid': grid(ctx, cx, cy, S * 1.05, spec.n ?? 50); break;
    default: dots(ctx, cx, cy, S, 5, 'frame');
  }
  ctx.restore();
}

// Draw one of the lesson-riddle mediators in a compact, labeled panel.
// Physical and analogical specifications are copied from scripts.mjs, keeping
// the PWA illustration tied to the same artifacts used in the videos.
export function drawMediatorArt(ctx, spec, w, h, opts = {}) {
  if (!spec) return;
  const { kind } = spec;
  if (kind === 'eggq') {
    const rows = Math.max(1, Math.min(10, Math.ceil((spec.n || 0) / 5)));
    const scale = Math.min(w / 9.8, h / (rows * 1.75));
    FRAMES = opts.frames !== false;
    eggs(ctx, w / 2, h / 2, scale, rows, spec.n || 0);
    return;
  }
  if (kind === 'tenframe') {
    const frames = Math.max(1, spec.frames || 1);
    const count = Math.max(0, spec.count || 0);
    const gap = Math.min(w * 0.035, 12);
    const fw = (w * 0.88 - gap * (frames - 1)) / frames;
    const fh = Math.min(h * 0.62, fw * 0.52);
    const cell = fw / 5;
    const totalW = frames * fw + (frames - 1) * gap;
    const x0 = (w - totalW) / 2;
    const y = (h - fh) / 2;
    ctx.save();
    for (let f = 0; f < frames; f++) {
      const x = x0 + f * (fw + gap);
      rr(ctx, x, y, fw, fh, Math.min(10, fh * 0.12));
      ctx.fillStyle = '#FFF'; ctx.fill();
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = Math.max(2, fh * 0.025); ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const cx = x + (i % 5 + 0.5) * cell;
        const cy = y + (Math.floor(i / 5) + 0.5) * fh / 2;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(cell, fh / 2) * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = f * 10 + i < count ? PAL.sky : '#E9EEF3'; ctx.fill();
      }
    }
    ctx.restore();
    return;
  }
  if (kind === 'abacus') {
    const tens = Math.max(0, spec.tens || 0), units = Math.max(0, spec.units || 0);
    const top = h * 0.2, bottom = h * 0.8, x1 = w * 0.38, x2 = w * 0.65;
    ctx.save();
    ctx.lineCap = 'round';
    for (const x of [x1, x2]) {
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom);
      ctx.strokeStyle = '#8B7355'; ctx.lineWidth = Math.max(3, w * 0.012); ctx.stroke();
    }
    for (const [x, n, color] of [[x1, tens, PAL.coral], [x2, units, PAL.sky]]) {
      const r = Math.min(w * 0.055, h * 0.13);
      for (let i = 0; i < Math.min(n, 9); i++) {
        const y = bottom - r - i * Math.min(r * 2.2, (bottom - top - r * 2) / 8);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.fillStyle = PAL.soft; ctx.font = `bold ${Math.max(10, h * 0.14)}px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(x === x1 ? 'D' : 'U', x, h * 0.91);
    }
    ctx.restore();
    return;
  }
  if (kind === 'partwhole') {
    const total = spec.total ?? 0;
    const parts = spec.parts || [];
    const x = w * 0.12, y = h * 0.36, bw = w * 0.76, bh = h * 0.27;
    ctx.save();
    rr(ctx, x, y, bw, bh, 12);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2, y + bh);
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
    const size = Math.max(13, Math.min(22, h * 0.21));
    ctx.font = `bold ${size}px ${FONT}`; ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(total), w / 2, h * 0.18);
    ctx.fillText(String(parts[0] ?? '?'), x + bw * 0.25, y + bh / 2);
    ctx.fillText(String(parts[1] ?? '?'), x + bw * 0.75, y + bh / 2);
    ctx.restore();
    return;
  }
  if (kind === 'cubes') {
    const n = Math.max(0, Math.min(100, spec.n || 0));
    const cols = n > 20 ? 10 : 5;
    const rows = Math.max(1, Math.ceil(n / cols));
    const gap = Math.min(w / (cols * 7), h / (rows * 3));
    const side = Math.min((w * 0.82 - gap * (cols - 1)) / cols, (h * 0.68 - gap * (rows - 1)) / rows);
    const totalW = cols * side + (cols - 1) * gap;
    const totalH = rows * side + (rows - 1) * gap;
    const x0 = (w - totalW) / 2, y0 = (h - totalH) / 2;
    const split = spec.split ?? n;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const x = x0 + (i % cols) * (side + gap);
      const y = y0 + Math.floor(i / cols) * (side + gap);
      rr(ctx, x, y, side, side, Math.min(4, side * 0.14));
      ctx.fillStyle = i < split ? (spec.color || PAL.coral) : (spec.color2 || PAL.sky);
      ctx.fill();
      ctx.strokeStyle = 'rgba(23,38,61,.25)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
    return;
  }
  // Adapt the lesson's physical artifacts to the compact PWA renderer.
  const adapted = kind === 'stickers'
      ? { kind: 'dots', n: spec.n || 5, layout: 'grid' }
      : kind === 'grid'
        ? { kind: 'grid', n: spec.filled ?? spec.n ?? 50 }
        : spec;
  drawArt(ctx, adapted, w, h, opts);
}
