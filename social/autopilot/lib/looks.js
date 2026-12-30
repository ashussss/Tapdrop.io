// Eleven picture styles, each drawn in any shape. A still shows the finished picture; a video reveals it step by step (k = steps shown so far, a fraction while one arrives).
import { createCanvas, W, INK, WHITE, LIME, RED, PAPER, fit, wrap, put, box, font, mark, qr } from './kit.js';

export const BG = { ink: INK, paper: PAPER, lime: LIME, sky: '#BFE1FF', lilac: '#D8CBFF', butter: '#FFE07A', coral: '#FF8A6B', mint: '#BDF0D4' };
const GREY = '#65656D', HAIR = '#E2E3DC', GREEN = '#1E8E4E';
const cl = (x) => Math.min(1, Math.max(0, x)), ease = (x) => 1 - (1 - cl(x)) ** 4, step = (k, i) => ease((k - i) * 2.2); // step i arrives in the first part of its turn
const dark = (bg) => bg === INK, on = (bg) => (dark(bg) ? WHITE : INK);

function show(c, x, y, p, f, dy = 60) { if (p <= 0.004) return; c.save(); c.globalAlpha *= cl(p * 1.4); c.translate(x, y + (1 - p) * dy); const s = 0.94 + 0.06 * p; c.scale(s, s); f(); c.restore(); }
function shadow(c, f) { c.save(); c.shadowColor = 'rgba(10,10,12,.22)'; c.shadowBlur = 46; c.shadowOffsetY = 22; f(); c.restore(); }
function tick(c, x, y, s, col, p = 1) { c.strokeStyle = col; c.lineWidth = s * 0.17; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + s * 0.18, y + s * 0.54); c.lineTo(x + s * 0.42, y + s * 0.77); if (p > 0.4) c.lineTo(x + s * (0.42 + 0.42 * p), y + s * (0.77 - 0.52 * p)); c.stroke(); }
function cross(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.17; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * 0.22, y + s * 0.22); c.lineTo(x + s * 0.78, y + s * 0.78); c.moveTo(x + s * 0.78, y + s * 0.22); c.lineTo(x + s * 0.22, y + s * 0.78); c.stroke(); }
const mid = (c, t, x, y, size, o) => put(c, [t], x, y - size * 0.45, size, o); // one line, centred on y
const small = (c, items, face, o) => Math.min(...items.map((t) => fit(c, t, face, o).size));
function fileIcon(c, x, y, s, col = RED) { box(c, x, y, s * 0.78, s, s * 0.12, col); c.fillStyle = 'rgba(255,255,255,.85)'; for (const q of [0.42, 0.58, 0.74]) c.fillRect(x + s * 0.16, y + s * q, s * 0.46, s * 0.06); }

export const LOOKS = {
  // d: { name, items: [{ me, text } | { me, file, note }] }
  chat(c, r, d, k) {
    const base = Math.min(46, r.w / 17), pad = base * 0.7, head = base * 2.7, max = r.w * 0.74;
    const lay = (s) => { let y = 0; const out = d.items.map((m) => { font(c, 'Manro700', s); const lines = m.file ? [m.file] : wrap(c, m.text, max - s * 1.4), w = m.file ? Math.min(max, Math.max(s * 11, c.measureText(m.file).width + s * 4.4)) : Math.max(...lines.map((l) => c.measureText(l).width)) + s * 1.4, h = m.file ? s * 3 : lines.length * s * 1.28 + s * 1.05, o = { m, lines, w, h, y }; y += h + s * 0.62; return o; }); return { out, h: y }; };
    let s = base * 1.12, L = lay(s); while (L.h > r.h - head - pad * 2 && s > 20) L = lay(--s);
    const h = Math.min(r.h, head + L.h + pad * 2), y0 = r.y + (r.h - h) / 2;
    shadow(c, () => box(c, r.x, y0, r.w, h, 46, '#F6F6F1')); c.save(); c.beginPath(); c.roundRect(r.x, y0, r.w, h, 46); c.clip();
    box(c, r.x, y0, r.w, head, 0, WHITE); c.fillStyle = HAIR; c.fillRect(r.x, y0 + head, r.w, 2);
    c.fillStyle = INK; c.beginPath(); c.arc(r.x + pad * 2.4, y0 + head / 2, head * 0.3, 0, 7); c.fill(); mid(c, d.name[0], r.x + pad * 2.4, y0 + head / 2, head * 0.32, { color: LIME, align: 'center' });
    mid(c, d.name, r.x + pad * 2.4 + head * 0.48, y0 + head / 2, base, { face: 'Manro800', color: INK });
    L.out.forEach((o, i) => { const mine = o.m.me, x = mine ? r.x + r.w - pad * 1.3 - o.w : r.x + pad * 1.3, y = y0 + head + pad * 1.3 + o.y;
      show(c, mine ? x + o.w : x, y, step(k, i), () => { const X = mine ? -o.w : 0; box(c, X, 0, o.w, o.h, s * 0.8, mine ? INK : WHITE, mine ? null : HAIR, 2);
        if (o.m.file) { fileIcon(c, X + s * 0.8, s * 0.6, s * 1.8); const f = fit(c, o.m.file, 'Manro700', { max: s, w: o.w - s * 3.2, lines: 1 }); put(c, f.lines, X + s * 2.7, s * 0.62, f.size, { face: 'Manro700', color: mine ? WHITE : INK }); put(c, [o.m.note || 'PDF'], X + s * 2.7, s * 1.72, s * 0.72, { face: 'Manro600', color: mine ? (o.m.hot ? LIME : '#B9B9C2') : GREY }); }
        else put(c, o.lines, X + s * 0.7, s * 0.55, s, { face: 'Manro700', color: mine ? WHITE : INK, lh: 1.28 }); }); });
    c.restore();
  },
  // d: { name, files: [..], pick: index }
  desktop(c, r, d, k) {
    const n = d.files.length, bar = Math.min(92, r.h * 0.12), rh = Math.min(132, (r.h - bar - 30) / n), h = bar + n * rh + 30, y0 = r.y + (r.h - h) / 2;
    shadow(c, () => box(c, r.x, y0, r.w, h, 30, WHITE)); c.save(); c.beginPath(); c.roundRect(r.x, y0, r.w, h, 30); c.clip(); box(c, r.x, y0, r.w, bar, 0, '#ECEDE6');
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(r.x + 46 + i * 40, y0 + bar / 2, 13, 0, 7); c.fill(); }); mid(c, d.name, r.x + r.w / 2 + 40, y0 + bar / 2, bar * 0.36, { face: 'Manro800', color: GREY, align: 'center' });
    const fs = small(c, d.files, 'Manro700', { max: rh * 0.38, w: r.w - rh * 1.5 - 40, lines: 1 });
    d.files.forEach((f, i) => { const y = y0 + bar + 15 + i * rh, pick = i === d.pick; show(c, r.x, y, step(k, i), () => { if (pick) box(c, 18, 5, r.w - 36, rh - 10, 18, INK); fileIcon(c, 50, rh * 0.2, rh * 0.6, pick ? LIME : RED); mid(c, f, 50 + rh * 0.78, rh / 2, fs, { face: 'Manro700', color: pick ? WHITE : INK }); }); });
    c.restore();
  },
  // d: { sides: [{ label, lines, bad }, { label, lines }] }
  split(c, r, d, k) {
    const across = r.w > r.h * 1.2, g = 28, w = across ? (r.w - g) / 2 : r.w, h = across ? r.h : (r.h - g) / 2, half = d.sides[0].lines.length;
    const ts = small(c, d.sides.map((s) => s.label), 'Brico800', { max: Math.min(92, h * 0.2), w: w - 90, lines: 1 }), room = h - ts * 1.2 - 90, n = Math.max(...d.sides.map((s) => s.lines.length));
    const fsz = (() => { for (let s = 50; s > 20; s--) { font(c, 'Manro700', s); if (d.sides.every((q) => q.lines.reduce((a, l) => a + wrap(c, l, w - 90 - s * 1.7).length * s * 1.22 + s * 0.7, 0) <= room)) return s; } return 20; })();
    d.sides.forEach((s, i) => { const x = across ? r.x + i * (w + g) : r.x, y = across ? r.y : r.y + i * (h + g), bg = s.bad ? WHITE : INK, fg = s.bad ? INK : WHITE;
      shadow(c, () => box(c, x, y, w, h, 40, bg)); put(c, [s.label], x + 45, y + 42, ts, { color: s.bad ? RED : LIME }); font(c, 'Manro700', fsz); let yy = y + 42 + ts * 1.2 + 18;
      s.lines.forEach((l, j) => { font(c, 'Manro700', fsz); const ls = wrap(c, l, w - 90 - fsz * 1.7); show(c, x + 45, yy, step(k, i * half + j), () => { (s.bad ? cross : tick)(c, 0, fsz * 0.05, fsz, s.bad ? RED : LIME); put(c, ls, fsz * 1.7, 0, fsz, { face: 'Manro700', color: fg, lh: 1.22 }); }); yy += ls.length * fsz * 1.22 + fsz * 0.7; }); });
  },
  // d: { title, items, crosses }
  note(c, r, d, k) {
    const n = d.items.length, ts = d.title ? fit(c, d.title, 'Brico800', { max: 78, w: r.w - 130, lines: 1 }).size : 0, top = d.title ? ts + 80 : 50, h = Math.min(r.h, top + n * 180 + 30), y0 = r.y + (r.h - h) / 2, rh = (h - top - 20) / n;
    c.save(); c.translate(r.x + r.w / 2, y0 + h / 2); c.rotate(-0.012); c.translate(-r.w / 2, -h / 2); shadow(c, () => box(c, 0, 0, r.w, h, 18, '#FFFDF3')); if (d.title) put(c, [d.title], 60, 46, ts, { color: INK });
    const b = Math.min(68, rh * 0.5); let s = 50; for (; s > 22; s--) { font(c, 'Manro700', s); if (d.items.every((t) => wrap(c, t, r.w - 160 - b).length * s * 1.2 <= rh - 14 && wrap(c, t, r.w - 160 - b).length <= 2)) break; }
    d.items.forEach((t, i) => { const y = top + i * rh, p = step(k, i); c.fillStyle = '#D9D6C6'; c.fillRect(50, y, r.w - 100, 2); font(c, 'Manro700', s); const ls = wrap(c, t, r.w - 160 - b);
      show(c, 0, y, p, () => { box(c, 60, (rh - b) / 2, b, b, 14, d.crosses ? '#FCE3DE' : LIME); (d.crosses ? cross : tick)(c, 60 + b * 0.1, (rh - b) / 2 + b * 0.1, b * 0.8, d.crosses ? RED : INK, p); put(c, ls, 60 + b + 34, (rh - ls.length * s * 1.2) / 2 + s * 0.1, s, { face: 'Manro700', color: INK, lh: 1.2 }); }, 0); });
    c.restore();
  },
  // d: { title, rows: [[left, right]], total: [left, right], foot }
  receipt(c, r, d, k) {
    const w = Math.min(r.w, 820, r.h * 1.0), x = r.x + (r.w - w) / 2, n = d.rows.length, u = Math.min(100, r.h / (n + 4.6)), h = u * (n + 4.3), y0 = r.y + (r.h - h) / 2, z = 26, m = Math.round(w / z / 2);
    shadow(c, () => { c.fillStyle = WHITE; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w, y0 + h); for (let i = 0; i < m; i++) { c.lineTo(x + w - (i + 0.5) * w / m, y0 + h + z * 0.8); c.lineTo(x + w - (i + 1) * w / m, y0 + h); } c.closePath(); c.fill(); });
    put(c, [d.title], x + w / 2, y0 + u * 0.4, u * 0.62, { color: INK, align: 'center' }); const dash = (y) => { c.strokeStyle = '#B9BAB2'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(x + 50, y); c.lineTo(x + w - 50, y); c.stroke(); c.setLineDash([]); };
    dash(y0 + u * 1.35); const fs = small(c, d.rows.map((q) => q.join('   ')), 'Manro700', { max: u * 0.44, w: w - 110, lines: 1 });
    d.rows.forEach((q, i) => show(c, 0, y0 + u * (1.9 + i), step(k, i), () => { mid(c, q[0], x + 50, 0, fs, { face: 'Manro700', color: INK }); mid(c, q[1], x + w - 50, 0, fs, { face: 'Manro800', color: INK, align: 'right' }); }, 24));
    dash(y0 + u * (n + 1.6)); show(c, 0, y0 + u * (n + 2.45), step(k, n), () => { box(c, x + 34, -u * 0.62, w - 68, u * 1.24, 24, LIME); const t = fit(c, d.total[1], 'Brico800', { max: u * 0.95, w: w * 0.42, lines: 1 }).size; mid(c, d.total[0], x + 64, 0, u * 0.48, { face: 'Manro800', color: INK }); mid(c, d.total[1], x + w - 64, 0, t, { color: INK, align: 'right' }); });
    if (d.foot) mid(c, d.foot, x + w / 2, y0 + u * (n + 3.65), fit(c, d.foot, 'Manro600', { max: u * 0.36, w: w - 100, lines: 1 }).size, { face: 'Manro600', color: GREY, align: 'center' });
  },
  // d: { cols: [a, b], rows: [[label, a, b]] } where a cell is true, false or a short text; b is the winner
  table(c, r, d, k) {
    const n = d.rows.length + 1, rh = Math.min(170, r.h / n), h = rh * n, y0 = r.y + (r.h - h) / 2, lw = r.w * 0.5, cw = (r.w - lw) / 2;
    shadow(c, () => box(c, r.x, y0, r.w, h, 36, WHITE)); box(c, r.x + lw + cw, y0 - 14, cw, h + 28, 36, INK);
    const hs = small(c, d.cols, 'Brico800', { max: rh * 0.42, w: cw - 30, lines: 1 }); d.cols.forEach((t, i) => mid(c, t, r.x + lw + cw * (i + 0.5), y0 + rh / 2, hs, { color: i ? LIME : INK, align: 'center' }));
    let s = Math.min(46, rh * 0.36); for (; s > 20; s--) { font(c, 'Manro700', s); if (d.rows.every((q) => wrap(c, q[0], lw - 70).length <= 2)) break; }
    d.rows.forEach((q, i) => { const y = y0 + rh * (i + 1); c.fillStyle = HAIR; c.fillRect(r.x, y, lw + cw, 2); font(c, 'Manro700', s); const ls = wrap(c, q[0], lw - 70); put(c, ls, r.x + 42, y + (rh - ls.length * s * 1.18) / 2 + s * 0.08, s, { face: 'Manro700', color: INK, lh: 1.18 });
      show(c, 0, y, step(k, i), () => [q[1], q[2]].forEach((v, j) => { const cx = r.x + lw + cw * (j + 0.5), z = rh * 0.42; if (v === true) tick(c, cx - z / 2, (rh - z) / 2, z, j ? LIME : GREEN); else if (v === false) cross(c, cx - z / 2, (rh - z) / 2, z, RED); else mid(c, v, cx, rh / 2, fit(c, v, 'Manro800', { max: s, w: cw - 24, lines: 1 }).size, { face: 'Manro800', color: j ? WHITE : INK, align: 'center' }); }), 0); });
  },
  // d: { text } with *stars* round the words to highlight
  quote(c, r, d, k, bg) {
    const plain = d.text.replace(/\*/g, ''), f = fit(c, plain, 'Brico800', { max: d.max || 200, w: r.w, lines: 8, h: r.h * 0.98 }), hot = []; let q = false;
    for (const w of d.text.split(/\s+/)) { const a = w.startsWith('*'), z = /\*[.,?!:]*$/.test(w.slice(1)); if (a) q = true; hot.push(q); if (z || (a && w.slice(1).includes('*'))) q = false; }
    font(c, 'Brico800', f.size); const sp = c.measureText('a b').width - c.measureText('ab').width, H = f.lines.length * f.size * 1.04, y0 = r.y + (r.h - H) / 2, hi = dark(bg) ? LIME : bg === LIME ? INK : LIME, hf = bg === LIME ? LIME : INK, N = hot.length; let i = 0;
    const lines = f.lines.map((l) => { let x = r.x; return l.split(' ').map((w) => { font(c, 'Brico800', f.size); const o = { w, x, W: c.measureText(w).width, i, hot: hot[i++] }; x += o.W + sp; return o; }); });
    lines.forEach((l, j) => { const y = y0 + j * f.size * 1.04; const run = []; for (const o of l) if (o.hot) { const p = run.at(-1); if (p && p.at(-1).i === o.i - 1) p.push(o); else run.push([o]); }
      for (const g of run) { const p = ease(k > 50 ? 1 : (k - g[0].i / N) * 2); if (p) box(c, g[0].x - f.size * 0.09, y - f.size * 0.02, (g.at(-1).x + g.at(-1).W - g[0].x + f.size * 0.18) * p, f.size * 1.06, f.size * 0.14, hi); }
      for (const o of l) { const p = ease(k > 50 ? 1 : (k - o.i / N) * 3); if (p > 0) { c.save(); c.globalAlpha *= p; put(c, [o.w], o.x, y + (1 - p) * 40, f.size, { color: o.hot ? hf : on(bg) }); c.restore(); } } });
  },
  // d: { title, items: [[dish, price]], swap: [row, new price] } A menu next to its printed code.
  poster(c, r, d, k) {
    const across = r.w > r.h * 0.95, g = 40, qw = Math.min(across ? r.w * 0.4 : r.w * 0.62, across ? r.h * 0.8 : r.h * 0.4), qh = qw * 1.22, mw = across ? r.w - qw - g : r.w, mh = across ? r.h : r.h - qh - g, sw = step(k, 2), n = d.items.length;
    shadow(c, () => box(c, r.x, r.y, mw, mh, 30, WHITE)); const ts = Math.min(74, mh * 0.13), rh = (mh - ts - 90) / n; put(c, [d.title], r.x + 45, r.y + 38, ts, { color: INK });
    const fs = small(c, d.items.map((x) => x.join('     ')), 'Manro700', { max: Math.min(50, rh * 0.5), w: mw - 90, lines: 1 });
    d.items.forEach((it, i) => { const y = r.y + ts + 70 + i * rh, chg = i === d.swap[0]; c.fillStyle = HAIR; c.fillRect(r.x + 45, y, mw - 90, 2); if (chg && sw) { c.save(); c.globalAlpha *= sw; box(c, r.x + 24, y + 6, mw - 48, rh - 10, 16, LIME); c.restore(); } mid(c, it[0], r.x + 45, y + rh / 2, fs, { face: 'Manro700', color: INK }); mid(c, chg && sw > 0.5 ? d.swap[1] : it[1], r.x + mw - 45, y + rh / 2, fs, { face: 'Manro800', color: INK, align: 'right' }); });
    const x = across ? r.x + mw + g : r.x + (r.w - qw) / 2, y = across ? r.y + (r.h - qh) / 2 : r.y + mh + g; show(c, x, y, step(k, 1), () => { shadow(c, () => box(c, 0, 0, qw, qh, 34, INK)); box(c, qw * 0.09, qw * 0.09, qw * 0.82, qw * 0.82, 20, WHITE); qr(c, qw * 0.15, qw * 0.15, qw * 0.7); mid(c, 'Same code', qw / 2, qw * 1.055, fit(c, 'Same code', 'Brico800', { max: qw * 0.14, w: qw * 0.8, lines: 1 }).size, { color: LIME, align: 'center' }); });
  },
  // d: { name, old, new, slug } The product: file in, link out, file swapped, same link.
  demo(c, r, d, k) {
    const h = Math.min(r.h, 900), y0 = r.y + (r.h - h) / 2, ch = h * 0.56, a = step(k, 0), b = step(k, 1), s = step(k, 2), z = step(k, 3), cw = Math.min(r.w, ch * 1.6), x = r.x + (r.w - cw) / 2;
    const card = (val, p, off, rot) => { if (p <= 0) return; c.save(); c.globalAlpha *= cl(p * 1.5); c.translate(x + cw / 2 + off, y0 + ch / 2); c.rotate(rot); shadow(c, () => box(c, -cw / 2, -ch / 2, cw, ch - 20, 36, WHITE)); fileIcon(c, -cw / 2 + 46, -ch / 2 + 46, 76); mid(c, d.name, -cw / 2 + 130, -ch / 2 + 84, 42, { face: 'Manro700', color: GREY }); const f = fit(c, val, 'Brico800', { max: ch * 0.4, w: cw - 100, lines: 2, h: ch * 0.55 }); put(c, f.lines, -cw / 2 + 46, ch * 0.42 - f.lines.length * f.size - 20, f.size, { color: INK }); c.restore(); };
    card(d.old, a * (1 - s), -s * 700, -0.02 - s * 0.2); if (s > 0) card(d.new, s, (1 - s) * 700, 0.012 + (1 - s) * 0.2);
    show(c, r.x, y0 + ch + 30, b, () => { const ph = h * 0.17; box(c, 0, 0, r.w, ph, ph / 2, INK); mid(c, `tapdrop.me/d/${d.slug}`, r.w / 2, ph / 2, fit(c, `tapdrop.me/d/${d.slug}`, 'Manro800', { max: ph * 0.42, w: r.w - 90, lines: 1 }).size, { face: 'Manro800', color: LIME, align: 'center' }); });
    show(c, r.x + r.w / 2, y0 + ch + 30 + h * 0.21, z, () => { const t = d.done || 'Same link. New version.', f = fit(c, t, 'Brico800', { max: 62, w: r.w - 80, lines: 1 }), w = (font(c, 'Brico800', f.size), c.measureText(t).width) + 80; box(c, -w / 2, 0, w, h * 0.15, 28, LIME, INK, 5); mid(c, t, 0, h * 0.075, f.size, { color: INK, align: 'center' }); });
  },
  // d: { rows: [label, ...], hidden } A page whose black bar does not hide anything.
  redact(c, r, d, k) {
    const h = Math.min(r.h, 860), y0 = r.y + (r.h - h) / 2, n = d.rows.length, rh = (h - 60) / (n + 1.7), p = step(k, 1), q = step(k, 2); shadow(c, () => box(c, r.x, y0, r.w, h, 26, WHITE));
    d.rows.forEach((t, i) => { const y = y0 + 40 + i * rh, s = Math.min(48, rh * 0.32), last = i === n - 1; mid(c, t[0], r.x + 50, y + rh / 2, s, { face: 'Manro600', color: GREY }); if (!last) mid(c, t[1], r.x + r.w - 50, y + rh / 2, s * 1.1, { face: 'Manro800', color: INK, align: 'right' }); else { font(c, 'Manro800', s * 1.1); const w = c.measureText(t[1]).width + 50, X = r.x + r.w - 40 - w; box(c, X, y + rh * 0.18, w, rh * 0.64, 6, INK); if (p) { c.save(); c.globalAlpha *= p; box(c, X, y + rh * 0.18, w * p, rh * 0.64, 6, '#8EC5FF'); if (p > 0.7) mid(c, t[1], r.x + r.w - 65, y + rh / 2, s * 1.1, { face: 'Manro800', color: INK, align: 'right' }); c.restore(); } } });
    show(c, r.x + r.w / 2, y0 + 40 + n * rh + rh * 0.35, q, () => { const t = d.paste, f = fit(c, t, 'Manro800', { max: 46, w: r.w - 140, lines: 1 }), w = (font(c, 'Manro800', f.size), c.measureText(t).width) + 90; box(c, -w / 2, 0, w, rh * 0.9, 24, RED); mid(c, t, 0, rh * 0.45, f.size, { face: 'Manro800', color: WHITE, align: 'center' }); });
  },
  // d: { text, items: [three options], answer }
  options(c, r, d, k, bg) {
    const n = d.items.length, g = 26, h = Math.min(210, (r.h - g * (n - 1)) / n), y0 = r.y + (r.h - n * h - (n - 1) * g) / 2, s = small(c, d.items, 'Manro800', { max: h * 0.32, w: r.w - h * 1.3 - 30, lines: 1 });
    d.items.forEach((t, i) => show(c, r.x, y0 + i * (h + g), step(k, i), () => { box(c, 0, 0, r.w, h, 40, dark(bg) ? '#24242B' : WHITE); box(c, 18, 18, h - 36, h - 36, 28, dark(bg) ? LIME : INK); mid(c, 'ABC'[i], h / 2, h / 2, h * 0.46, { color: dark(bg) ? INK : LIME, align: 'center' }); mid(c, t, h + 16, h / 2, s, { face: 'Manro800', color: on(bg) }); }));
  }
};

export function brand(c, w, h, bg, right = 'tapdrop.me', m = 72, s = 50) {
  const a = bg === INK ? LIME : INK; mark(c, m, h - 40 - s, s, a, bg); mid(c, 'tapdrop', m + s, h - 40 - s / 2, s * 0.86, { color: a });
  if (right) mid(c, right, w - m, h - 40 - s / 2, s * 0.64, { face: 'Manro700', color: on(bg), align: 'right' });
}

// One finished picture. v: { look, bg, head, ...data for the look }
export function still(v, w, h, right) {
  const cv = createCanvas(w, h), c = cv.getContext('2d'), bg = BG[v.bg || 'paper'], m = w > h ? 72 : 66, foot = h - 118; c.fillStyle = bg; c.fillRect(0, 0, w, h);
  let r = { x: m, y: 62, w: w - 2 * m, h: foot - 62 };
  if (v.head) {
    if (w > h * 1.3) { const hw = w * 0.36, f = fit(c, v.head, 'Brico800', { max: 112, w: hw, lines: 6, h: r.h }); put(c, f.lines, m, r.y + (r.h - f.lines.length * f.size) / 2, f.size, { color: on(bg), lh: 1 }); r = { x: m + hw + 56, y: 62, w: w - 2 * m - hw - 56, h: r.h - 10 }; }
    else { const f = fit(c, v.head, 'Brico800', { max: 112, w: r.w, lines: 3, h: h * 0.27 }), b = put(c, f.lines, m, 60, f.size, { color: on(bg), lh: 1 }) + 44; r = { ...r, y: b, h: foot - b - 6 }; }
  }
  LOOKS[v.look](c, r, v, 99, bg); brand(c, w, h, bg, right, m); return cv;
}
export { W };
