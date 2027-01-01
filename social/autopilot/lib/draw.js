// Stills: card, list, steps and carousel at 1080x1350. Returns PNG buffers.
import { createCanvas, THEMES, W, H, INK, WHITE, RED, fit, put, box, footer, font, qr } from './kit.js';

const L = 84, IN = W - 2 * L;
const page = (theme) => { const cv = createCanvas(W, H), c = cv.getContext('2d'), t = THEMES[theme]; c.fillStyle = t.bg; c.fillRect(0, 0, W, H); return { cv, c, t }; };
const png = (cv) => cv.encode('png');

function sheet(c, s, y, h, t) {
  c.save(); if (t.bg !== INK) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 60; c.shadowOffsetY = 30; }
  box(c, L, y, IN, h, 44, WHITE); c.restore();
  put(c, [s.name], L + 60, y + 54, 38, { face: 'Manro700', color: '#65656D' });
  const o = fit(c, s.old, 'Manro600', { max: 72, w: IN - 120, lines: 1 }), n = fit(c, s.new, 'Brico800', { max: 132, w: IN - 120, lines: 1 });
  const ny = y + h - 60 - n.size, oy = ny - 40 - o.size;
  put(c, o.lines, L + 60, oy, o.size, { face: 'Manro600', color: '#7B7B83' });
  font(c, 'Manro600', o.size); c.fillStyle = RED; c.fillRect(L + 56, oy + o.size * 0.5, c.measureText(o.lines[0]).width + 8, 8);
  put(c, n.lines, L + 60, ny, n.size, { color: INK });
}

function card(p, theme) {
  const { cv, c, t } = page(theme);
  if (p.sheet) {
    const h = fit(c, p.title, 'Brico800', { max: 128, w: IN, lines: 4, h: 420 }); let y = put(c, h.lines, L, 88, h.size, { color: t.fg });
    if (p.sub) { const s = fit(c, p.sub, 'Manro600', { max: 40, w: IN, lines: 3 }); y = put(c, s.lines, L, y + 30, s.size, { face: 'Manro600', color: t.soft, lh: 1.35 }); }
    const top = Math.max(y + 50, 640); sheet(c, p.sheet, top, 1140 - top, t);
  } else {
    const h = fit(c, p.title, 'Brico800', { max: 210, w: IN, lines: 7, h: 800 }); const y = put(c, h.lines, L, 88, h.size, { color: t.fg });
    if (p.sub) { const s = fit(c, p.sub, 'Manro600', { max: 46, w: IN, lines: 4 }); put(c, s.lines, L, Math.max(y + 50, 1130 - s.lines.length * s.size * 1.35), s.size, { face: 'Manro600', color: t.soft, lh: 1.35 }); }
  }
  footer(c, t); return cv;
}

function list(p, theme) {
  const { cv, c, t } = page(theme);
  const h = fit(c, p.title, 'Brico800', { max: 128, w: IN, lines: 3, h: 330 }); let y = put(c, h.lines, L, 88, h.size, { color: t.fg });
  if (p.sub) { const s = fit(c, p.sub, 'Manro600', { max: 40, w: IN, lines: 2 }); y = put(c, s.lines, L, y + 24, s.size, { face: 'Manro600', color: t.soft, lh: 1.35 }); }
  y += 40; const rh = Math.min(164, (1150 - y) / p.rows.length);
  // one size for every row, so the table reads as a table
  const rs = Math.min(...p.rows.map((r) => fit(c, r.right, 'Brico800', { max: 76, w: 380, lines: 1 }).size));
  const rw = Math.max(...p.rows.map((r) => { font(c, 'Brico800', rs); return c.measureText(r.right).width; }));
  const ls = Math.min(...p.rows.map((r) => fit(c, r.left, 'Manro700', { max: 44, w: IN - rw - 40, lines: 2 }).size));
  p.rows.forEach((r, i) => {
    const on = /tapdrop/i.test(r.left + r.right), top = y + i * rh;
    if (on) box(c, L - 36, top + 4, IN + 72, rh - 8, 26, t.hi); else if (!(i && /tapdrop/i.test(p.rows[i - 1].left + p.rows[i - 1].right))) { c.fillStyle = t.line; c.fillRect(L, top, IN, 2); }
    const f = fit(c, r.left, 'Manro700', { max: ls, w: IN - rw - 40, lines: 2 });
    put(c, f.lines, L, top + (rh - f.lines.length * f.size * 1.2) / 2 + 4, f.size, { face: 'Manro700', color: on ? t.onHi : t.fg, lh: 1.2 });
    put(c, [r.right], W - L, top + (rh - rs) / 2 + rs * 0.1, rs, { color: on ? t.onHi : t.fg, align: 'right' });
  });
  footer(c, t); return cv;
}

function steps(p, theme) {
  const { cv, c, t } = page(theme);
  const h = fit(c, p.title, 'Brico800', { max: 124, w: IN, lines: 3, h: 330 }); const y = put(c, h.lines, L, 88, h.size, { color: t.fg }) + 50;
  const n = p.steps.length, gap = 24, sh = Math.min(260, (1160 - y - gap * (n - 1)) / n), dark = t.bg === INK;
  p.steps.forEach((s, i) => {
    const top = y + i * (sh + gap); box(c, L, top, IN, sh, 36, dark ? '#1D1D22' : WHITE);
    const num = Math.min(170, sh * 0.78); put(c, [String(i + 1)], L + 98, top + (sh - num * 0.8) / 2, num, { color: dark ? t.mark : INK, align: 'center' });
    const a = fit(c, s.title, 'Brico800', { max: 58, w: IN - 230, lines: 1 }), b = fit(c, s.text, 'Manro600', { max: 36, w: IN - 230, lines: 2 });
    const bh = a.size + 10 + b.lines.length * b.size * 1.32, ty = top + (sh - bh) / 2;
    put(c, a.lines, L + 190, ty, a.size, { color: dark ? WHITE : INK });
    put(c, b.lines, L + 190, ty + a.size + 12, b.size, { face: 'Manro600', color: dark ? '#CFCFD6' : '#4A4A50', lh: 1.32 });
  });
  footer(c, t); return cv;
}

function carousel(p, theme) {
  const n = p.slides.length, order = theme === 'lime' ? ['paper', 'ink'] : theme === 'ink' ? ['lime', 'paper'] : ['ink', 'lime'], out = [];
  { const { cv, c, t } = page(theme); const h = fit(c, p.title, 'Brico800', { max: 190, w: IN, lines: 6, h: 960 }); put(c, h.lines, L, 1150 - h.lines.length * h.size * 0.98, h.size, { color: t.fg }); footer(c, t, 'Swipe'); out.push(cv); }
  p.slides.forEach((s, i) => {
    const { cv, c, t } = page(order[i % 2]); put(c, [String(i + 1)], L - 12, 88, 330, { color: t.mark });
    const h = fit(c, s.title, 'Brico800', { max: 120, w: IN, lines: 4, h: 420 }), b = fit(c, s.text, 'Manro600', { max: 46, w: IN, lines: 5 });
    const bh = b.lines.length * b.size * 1.35, top = 1130 - bh - 40 - h.lines.length * h.size * 0.98;
    put(c, h.lines, L, top, h.size, { color: t.fg }); put(c, b.lines, L, 1130 - bh, b.size, { face: 'Manro600', color: t.soft, lh: 1.35 });
    footer(c, t, `${i + 1} / ${n}`); out.push(cv);
  });
  { const { cv, c, t } = page(theme); const h = fit(c, p.end, 'Brico800', { max: 190, w: IN, lines: 6, h: 960 }); put(c, h.lines, L, 88, h.size, { color: t.fg }); footer(c, t); out.push(cv); }
  return out;
}

// A table sign to copy: people save these for weddings and parties. The code on it opens the page the pin links to.
function sign(p, theme) {
  const { cv, c, t } = page(theme), y = 20, h = 1130, mid = W / 2;
  c.save(); if (t.bg !== INK) { c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 50; c.shadowOffsetY = 24; } box(c, L, y, IN, h, 44, WHITE); c.restore();
  box(c, L + 28, y + 28, IN - 56, h - 56, 26, null, INK, 3);
  const a = fit(c, p.title, 'Brico800', { max: 120, w: IN - 160, lines: 2, h: 250 }), b = fit(c, p.sign.line, 'Manro700', { max: 46, w: IN - 160, lines: 1 }), f = fit(c, p.sign.foot, 'Manro600', { max: 36, w: IN - 160, lines: 1 });
  let top = put(c, a.lines, mid, y + 92, a.size, { color: INK, align: 'center' }) + 26;
  top = put(c, b.lines, mid, top, b.size, { face: 'Manro700', color: INK, align: 'center' }) + 44;
  const s = Math.min(600, y + h - 150 - top); qr(c, mid - s / 2, top + (y + h - 150 - top - s) / 2, s, p.link);
  put(c, f.lines, mid, y + h - 106, f.size, { face: 'Manro600', color: '#4A4A50', align: 'center' });
  footer(c, t, 'Example. Make yours free.'); return cv;
}

// Facebook gets one picture per post, so a carousel becomes a single page there.
const asSteps = (p) => ({ title: p.title, steps: p.slides.slice(0, 4).map((s) => ({ title: s.title, text: s.text })) });

// Pinterest shows tall pictures best, so the page gets a band on top with the words people search for.
function tall(cv, label, theme) {
  const top = 270, big = createCanvas(W, H + top), c = big.getContext('2d'), t = THEMES[theme];
  c.fillStyle = t.bg; c.fillRect(0, 0, W, H + top); c.drawImage(cv, 0, top);
  const f = fit(c, label, 'Manro800', { max: 50, w: IN - 72, lines: 1 }); font(c, 'Manro800', f.size);
  box(c, L, 130, c.measureText(label).width + 72, 104, 52, t.hi); put(c, [label], L + 36, 130 + (104 - f.size) / 2, f.size, { face: 'Manro800', color: t.onHi });
  return big;
}

export async function draw(p, seed = 0, label = null) {
  const theme = ['ink', 'lime', 'paper'][seed % 3];
  const one = { card, list, steps, sign }[p.format];
  if (label) return { tall: await png(tall(one(p, theme), label, theme)) };
  if (one) { const a = await png(one(p, theme)); return { linkedin: [a], facebook: [a] }; }
  return { linkedin: await Promise.all(carousel(p, theme).map(png)), facebook: [await png(steps(asSteps(p), theme === 'lime' ? 'paper' : theme))] };
}
