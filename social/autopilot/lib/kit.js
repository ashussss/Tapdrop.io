// Brand drawing kit on canvas: colours, type, logo, and the few shapes both stills and videos use.
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import QRCode from 'qrcode';

const asset = (n) => new URL(`../assets/${n}`, import.meta.url).pathname;
for (const n of ['Brico800', 'Manro600', 'Manro700', 'Manro800']) GlobalFonts.registerFromPath(asset(`${n}.ttf`), n);

export const W = 1080, H = 1350, LIME = '#C6FF00', INK = '#0A0A0C', PAPER = '#F1F2EA', RED = '#E5432D', WHITE = '#FFFFFF';
export const THEMES = {
  ink: { bg: INK, fg: WHITE, soft: '#CFCFD6', mark: LIME, line: '#2E2E36', hi: LIME, onHi: INK },
  paper: { bg: PAPER, fg: INK, soft: '#4A4A50', mark: INK, line: '#CFD1C4', hi: INK, onHi: LIME },
  lime: { bg: LIME, fg: INK, soft: '#26300A', mark: INK, line: '#0A0A0C', hi: INK, onHi: LIME }
};
export { createCanvas, Path2D };

const TRACK = { Brico800: -0.045, Manro600: 0, Manro700: 0, Manro800: -0.01 };
export function font(c, face, size) { c.font = `${size}px ${face}`; c.letterSpacing = `${(TRACK[face] || 0) * size}px`; }

export function wrap(c, text, max) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/)) {
      const next = line ? `${line} ${w}` : w;
      if (line && c.measureText(next).width > max) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

// Largest size at which the text fits the box, with no line longer than the box and no one-word orphan where a smaller wrap avoids it.
export function fit(c, text, face, { max, w, lines = 4, h = Infinity, min = 24, lh = 1 }) {
  for (let s = max; s >= min; s -= 2) {
    font(c, face, s);
    const l = wrap(c, text, w);
    if (l.length <= lines && l.length * s * lh <= h && l.every((x) => c.measureText(x).width <= w)) return { size: s, lines: balance(c, text, l, w) };
  }
  font(c, face, min);
  return { size: min, lines: wrap(c, text, w).slice(0, lines) };
}

function balance(c, text, l, w) { // same line count, evener lines
  if (l.length < 2 || text.includes('\n')) return l;
  let best = l;
  for (let m = w - 20; m > w * 0.45; m -= 20) { const t = wrap(c, text, m); if (t.length > l.length) break; best = t; }
  return best;
}

export function put(c, lines, x, y, size, { face = 'Brico800', color, lh = 0.98, align = 'left' }) {
  font(c, face, size); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  lines.forEach((l, i) => c.fillText(l, x, y + size * 0.8 + i * size * lh));
  c.textAlign = 'left';
  return y + lines.length * size * lh;
}

export function box(c, x, y, w, h, r, fill, stroke, lw = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

const DROP = new Path2D('M16 1.5C16 1.5 5 13.2 5 20.2a11 11 0 0 0 22 0C27 13.2 16 1.5 16 1.5Z'), WAVE = new Path2D('M9.6 20.6a6.4 6.4 0 0 0 12.8 0');
export function mark(c, x, y, h, a, b) {
  const k = h / 32.5; c.save(); c.translate(x - 4 * k, y); c.scale(k, k);
  c.fillStyle = a; c.fill(DROP); c.strokeStyle = b; c.lineWidth = 2.1; c.lineCap = 'round'; c.stroke(WAVE);
  c.fillStyle = b; c.beginPath(); c.arc(16, 18.4, 3.1, 0, 7); c.fill(); c.beginPath(); c.arc(20.6, 11.2, 1.25, 0, 7); c.fill();
  c.restore();
}

export function footer(c, t, right = 'tapdrop.me') {
  mark(c, 84, 1218, 56, t.mark, t.bg);
  font(c, 'Brico800', 50); c.fillStyle = t.mark; c.textAlign = 'left'; c.fillText('tapdrop', 140, 1262);
  font(c, 'Manro700', 34); c.fillStyle = t.fg; c.textAlign = 'right'; c.fillText(right, 996, 1260); c.textAlign = 'left';
}

const home = QRCode.create('https://tapdrop.me', { errorCorrectionLevel: 'M' }).modules;
export function qr(c, x, y, s, url) {
  const matrix = url ? QRCode.create(url, { errorCorrectionLevel: 'M' }).modules : home, n = matrix.size, k = s / n; c.fillStyle = INK;
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (matrix.get(r, q)) c.fillRect(x + q * k, y + r * k, k + 0.4, k + 0.4);
}
