// Videos: four scenes and an end card, drawn frame by frame and piped to ffmpeg.
import { spawn } from 'node:child_process';
import { readFile, writeFile, rm, mkdtemp } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { createCanvas, THEMES, W, H, LIME, INK, WHITE, RED, fit, wrap, put, box, font, mark, qr } from './kit.js';
import { timeline, mix, SR } from './audio.js';
import { speak } from './voice.js';

export const FPS = 30;
const cl = (x) => Math.min(1, Math.max(0, x)), P = (t, a, b) => cl((t - a) / (b - a));
const out = (x) => 1 - (1 - cl(x)) ** 4, inn = (x) => cl(x) ** 3, io = (x) => { x = cl(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
const spring = (t, f = 1.7, z = 0.55) => { if (t <= 0) return 0; const w = 6.2832 * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const mixn = (a, b, p) => a + (b - a) * p, CX = W / 2, CY = 790;

// Draw around a point with move, scale, turn and fade.
function at(c, x, y, { s = 1, r = 0, o = 1, sx = 1 }, f) { if (o < 0.004 || s < 0.004 || Math.abs(sx) < 0.004) return; c.save(); c.globalAlpha *= cl(o); c.translate(x, y); c.rotate(r * Math.PI / 180); c.scale(s * sx, s); f(); c.restore(); }

function doc(c, name, text) { // 560x560, centred
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 50; c.shadowOffsetY = 28; box(c, -280, -280, 560, 560, 36, WHITE); c.restore();
  const n = fit(c, name, 'Manro700', { max: 32, w: 470, lines: 1 }); put(c, n.lines, -236, -236, n.size, { face: 'Manro700', color: '#65656D' });
  const b = fit(c, text, 'Brico800', { max: 124, w: 470, lines: 2, h: 210 }); put(c, b.lines, -236, -160, b.size, { color: INK });
  const y = -160 + b.lines.length * b.size + 50; [92, 78, 86, 60].forEach((p, i) => { if (y + i * 48 < 236) box(c, -236, y + i * 48, 4.7 * p, 18, 9, '#E4E5DE'); });
}
function pill(c, text, w, h, bg, fg, max = 48) { box(c, -w / 2, -h / 2, w, h, h / 2, bg); const f = fit(c, text, 'Manro800', { max, w: w - 60, lines: 1 }); put(c, f.lines, 0, -f.size * 0.44, f.size, { face: 'Manro800', color: fg, align: 'center' }); }
const cs = (t) => t.bg === LIME ? [INK, LIME] : t.bg === INK ? [LIME, INK] : [INK, LIME];

// Each scene drawing: t is seconds into the scene, d its length, s its data, prev the file shown before it.
const SHOW = {
  doc(c, t, d, s) { const a = spring(t - 0.05); at(c, CX, CY + (1 - a) * 1300, { r: -3 }, () => doc(c, s.name, s.text)); },
  wrong(c, t, d, s, th, prev) {
    const f = prev || { name: 'quote.pdf', text: '$1,200' }, x = t < 0.5 ? Math.sin(t * 50) * 14 * (1 - t / 0.5) : 0, a = prev ? 1 : spring(t);
    at(c, CX + x, CY + (1 - a) * 1300, { r: -3 }, () => {
      doc(c, f.name, f.text); const k = out(P(t, 0.25, 0.95)); if (!k) return;
      c.strokeStyle = RED; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 60 * k; i++) { const q = i / 60 * 6.9 - 2.6, r = 1 + 0.05 * i / 60; const px = -30 + 245 * r * Math.cos(q), py = -105 + 105 * r * Math.sin(q); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    });
  },
  swap(c, t, d, s, th, prev) {
    const a = prev ? 1 : spring(t), k = io(P(t, prev ? 0.15 : 0.6, prev ? 0.8 : 1.25));
    at(c, CX - 1000 * k, CY + (1 - a) * 1300, { r: -3 - 14 * k }, () => doc(c, s.name, s.old)); if (k > 0) at(c, CX + 1000 * (1 - k), CY, { r: 14 * (1 - k) + 2 }, () => doc(c, s.name, s.new));
    const b = spring(t - 1.1); at(c, CX + 230, CY - 290, { s: b, r: 5 }, () => pill(c, 'Latest version', 340, 88, ...cs(th), 36));
  },
  link(c, t, d, s, th) {
    const [bg, fg] = cs(th), a = spring(t - 0.05); at(c, CX, CY - 60, { s: a }, () => pill(c, `tapdrop.me/d/${s.slug}`, 912, 150, bg, fg, 60));
    for (let i = 0; i < 3; i++) { const b = spring(t - 0.45 - i * 0.14), x = CX + (i - 1) * 270; at(c, x, CY + 190, { s: b }, () => { c.fillStyle = th.fg; c.globalAlpha *= 0.16; c.beginPath(); c.arc(0, 0, 84, 0, 7); c.fill(); c.globalAlpha /= 0.16; c.beginPath(); c.arc(0, -22, 26, 0, 7); c.fill(); c.beginPath(); c.arc(0, 54, 48, Math.PI, 0); c.fill(); }); }
  },
  qr(c, t, d, s, th) {
    const a = spring(t - 0.05), lime = th.bg === LIME; at(c, CX, CY + 20 + (1 - a) * 1300, { r: -2 }, () => { box(c, -260, -310, 520, 620, 48, lime ? INK : LIME); box(c, -200, -250, 400, 400, 26, WHITE); qr(c, -170, -220, 340); put(c, ['Scan me'], 0, 190, 58, { color: lime ? LIME : INK, align: 'center' }); });
    const q = P(t, 0.8, 1.7); if (q > 0 && q < 1) { c.fillStyle = RED; c.globalAlpha = Math.sin(q * Math.PI); c.fillRect(CX - 230, CY - 230 + 400 * io(q), 460, 10); c.globalAlpha = 1; }
  },
  stack(c, t, d, s, th) {
    const n = s.items.length, h = 160, gap = 24, top = CY - (n * h + (n - 1) * gap) / 2, step = Math.min(0.5, Math.max(0.2, (d - 0.5) / n));
    s.items.forEach((x, i) => { const a = spring(t - i * step), side = i % 2 ? 1 : -1; if (t > i * step) at(c, CX + side * 50 + side * 900 * (1 - a), top + i * (h + gap) + h / 2, { r: side * 2 }, () => { box(c, -370, -h / 2, 740, h, 32, i % 2 && th.bg !== INK ? INK : WHITE); box(c, -340, -48, 80, 96, 14, RED); const f = fit(c, x, 'Manro700', { max: 46, w: 560, lines: 1 }); put(c, f.lines, -230, -f.size * 0.44, f.size, { face: 'Manro700', color: i % 2 && th.bg !== INK ? WHITE : INK }); }); });
  },
  count(c, t, d, s, th) {
    const dark = th.bg === INK, a = out(P(t, 0, 0.6)), N = [0.55, 1.0, 1.35, 1.65], k = N.filter((x) => t > x).length, last = k ? t - N[k - 1] : 9;
    at(c, CX, CY + 1300 * (1 - a), {}, () => { box(c, -456, -300, 912, 600, 48, dark ? '#1D1D22' : INK); put(c, [s.label ? 'Inbox' : `tapdrop.me/d/${s.slug || 'proposal'}`], -396, -240, 38, { face: 'Manro700', color: LIME });
      at(c, -230, 0, { s: 1 + 0.16 * Math.exp(-last * 9) }, () => put(c, [String(k)], 0, -140, 330, { color: WHITE, align: 'center' })); put(c, [s.label || 'opens'], -20, 60, 72, { face: 'Manro700', color: WHITE });
      put(c, [s.note || (k ? 'Last opened just now' : 'Not opened yet')], -396, 200, 42, { face: 'Manro600', color: '#CFCFD6' }); });
  },
  lock(c, t, d, s, th) {
    const a = spring(t - 0.05), o = s.stay ? 0 : io(P(t, d * 0.55, d * 0.55 + 0.4)), [bg, fg] = cs(th);
    at(c, CX, CY + 60, { s: a, r: 4 * Math.sin(t * 9) * (1 - o) * P(t, 0.5, 0.7) }, () => { c.save(); c.translate(0, -70 * o); c.strokeStyle = th.fg; c.lineWidth = 56; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-130, -60); c.lineTo(-130, -190); c.arc(0, -190, 130, Math.PI, 0); c.lineTo(130, -60 - 90 * o); c.stroke(); c.restore(); box(c, -240, -110, 480, 390, 64, bg); c.fillStyle = fg; c.beginPath(); c.arc(0, 50, 46, 0, 7); c.fill(); box(c, -18, 60, 36, 120, 18, fg); });
  },
  chat(c, t, d, s, th) { // speech bubbles, left then right
    const n = s.items.length, h = 150, gap = 44, top = CY - (n * h + (n - 1) * gap) / 2, step = Math.min(0.8, Math.max(0.35, (d - 0.6) / n));
    s.items.forEach((x, i) => {
      const u = t - 0.05 - i * step, a = spring(u), mine = i % 2; if (u <= 0) return;
      const f = fit(c, x, 'Manro700', { max: 56, w: 700, lines: 1 }), w = c.measureText(f.lines[0]).width + 100, [bg, fg] = mine ? cs(th) : [th.bg === INK ? '#24242B' : WHITE, th.bg === INK ? WHITE : INK];
      at(c, mine ? W - 84 : 84, top + i * (h + gap) + h, { s: a }, () => { box(c, mine ? -w : 0, -h, w, h, 52, bg); box(c, mine ? -52 : 0, -52, 52, 52, 10, bg); put(c, f.lines, mine ? -w + 50 : 50, -h / 2 - f.size * 0.46, f.size, { face: 'Manro700', color: fg }); });
    });
  },
  quiz(c, t, d, s, th) { // three options; with an answer, the right one lights up and the others fade
    const h = 176, gap = 28, top = CY - (3 * h + 2 * gap) / 2, k = s.answer ? io(P(t, 0.25, 0.65)) : 0, [bg, fg] = cs(th);
    s.items.forEach((x, i) => {
      const a = s.answer ? 1 : spring(t - 0.05 - i * 0.22), on = s.answer === i + 1; if (a <= 0) return;
      at(c, CX, top + i * (h + gap) + h / 2, { s: a * (1 + (on ? 0.06 : -0.03) * k), o: on ? 1 : 1 - 0.65 * k }, () => {
        const hot = on && k > 0.5; box(c, -456, -h / 2, 912, h, 44, hot ? bg : th.bg === INK ? '#24242B' : WHITE);
        const col = hot ? fg : th.bg === INK ? WHITE : INK; put(c, ['ABC'[i]], -370, -46, 104, { color: col, align: 'center' });
        const f = fit(c, x, 'Manro700', { max: 62, w: 660, lines: 1 }); put(c, f.lines, -280, -f.size * 0.44, f.size, { face: 'Manro700', color: col });
      });
    });
  },
  big(c, t, d, s, th) { const f = fit(c, s.text, 'Brico800', { max: 520, w: 912, lines: 2, h: 640 }), a = spring(t - 0.05); at(c, CX, CY, { s: a }, () => put(c, f.lines, 0, -f.lines.length * f.size * 0.49, f.size, { color: th.mark, align: 'center' })); }
};

function headline(c, text, t, d, th) {
  if (t < 0) return; const f = fit(c, text, 'Brico800', { max: 122, w: 912, lines: 2 }), q = inn(P(t, d - 0.25, d)); let i = 0;
  c.save(); c.globalAlpha = 1 - q; c.translate(0, -30 * q); font(c, 'Brico800', f.size); const sp = c.measureText('a b').width - c.measureText('ab').width;
  f.lines.forEach((l, r) => { let x = 84; for (const w of l.split(' ')) { const e = out(P(t, i * 0.07, i * 0.07 + 0.55)); i++; c.save(); c.globalAlpha *= e; put(c, [w], x, 92 + r * f.size * 0.98 + (1 - e) * 50, f.size, { color: th.fg }); c.restore(); font(c, 'Brico800', f.size); x += c.measureText(w).width + sp; } });
  c.restore();
}

function endCard(c, t, th, tag) {
  const [A, B] = th.bg === INK ? [LIME, INK] : [INK, LIME], f = io(P(t, 0, 0.5)); if (t <= 0) return;
  c.fillStyle = A; c.beginPath(); c.arc(CX, 675, 1300 * f, 0, 7); c.fill();
  at(c, CX, 480, { s: spring(t - 0.3) }, () => mark(c, -95, -128, 256, B, A));
  at(c, CX, 60 * (1 - out(P(t, 0.45, 0.95))), { o: P(t, 0.45, 0.7) }, () => put(c, ['tapdrop'], 0, 620, 190, { color: B, align: 'center' }));
  at(c, CX, 40 * (1 - out(P(t, 0.75, 1.25))), { o: P(t, 0.75, 1) }, () => { const g = fit(c, tag, 'Manro700', { max: 58, w: 912, lines: 1 }); put(c, g.lines, 0, 850, g.size, { face: 'Manro700', color: B, align: 'center' }); });
  at(c, CX, 1056, { s: spring(t - 1.05) }, () => pill(c, 'tapdrop.me', 430, 112, B, A, 52));
}

export function painter(p, { L, D }, theme) {
  const th = THEMES[theme], S = L.map((x) => x[0]); let prev = null, slug;
  const scenes = p.scenes.map((s, i) => {
    const a = i ? S[i] - 0.05 : 0.3, b = S[i + 1] - (i === 3 ? 0.05 : 0.05), sc = { s, a, b, prev: null }; if (s.show === 'link') slug = s.slug; if (s.show === 'count') sc.s = { ...s, slug };
    if (['wrong', 'swap'].includes(s.show)) sc.prev = prev;
    prev = s.show === 'doc' ? { name: s.name, text: s.text } : s.show === 'wrong' ? prev : null; return sc;
  });
  scenes.forEach((x, i) => { x.holds = !!scenes[i + 1]?.prev; });
  return (c, t) => {
    c.globalAlpha = 1; c.fillStyle = th.bg; c.fillRect(0, -H, W, 3 * H); const end = S[4] - 0.3;
    if (t < end + 0.5) for (const x of scenes) {
      const last = x === scenes[3], stop = last ? end + 0.6 : x.b; if (t < x.a || t >= stop) continue;
      const u = t - x.a, d = x.b - x.a, q = x.holds || last ? 0 : inn(P(t, x.b - 0.25, x.b));
      c.save(); c.globalAlpha = 1 - q; c.translate(0, 260 * q); SHOW[x.s.show](c, u, d, x.s, th, x.prev); c.restore(); headline(c, x.s.title, u, last ? 99 : d, th);
    }
    endCard(c, t - end, th, p.tag);
  };
}

// tall: 1080x1920 for Shorts, Reels and TikTok, with the same picture kept clear of the buttons and caption. both: that one as `tall`, and its middle 1080x1350 as `mp4`, from one pass.
export async function film(p, seed = 0, log = () => {}, { tall = false, both = false } = {}) {
  tall ||= both;
  const HH = tall ? 1920 : H, play = !!p.kind && p.kind !== 'promo';
  const theme = ['ink', 'paper', 'lime'][seed % 3], lines = [...p.scenes.map((s) => s.say), play ? p.tag : `Tapdrop. ${p.tag}`]; let voices = lines.map(() => null);
  try { voices = []; for (const l of lines) voices.push(await speak(l)); } catch (e) { log(`no voice: ${e.message}`); voices = lines.map(() => null); }
  const time = timeline(lines, voices), pcm = await mix(time, voices), dir = await mkdtemp(join(tmpdir(), 'film-')), wav = join(dir, 'a.pcm'), mp4 = join(dir, 'v.mp4'), wide = join(dir, 'tall.mp4');
  const enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest'];
  try {
    await writeFile(wav, pcm);
    const ff = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${HH}`, '-r', String(FPS), '-i', '-', '-f', 's16le', '-ar', String(SR), '-ac', '2', '-i', wav,
      ...(both ? ['-filter_complex', '[0:v]scale=out_color_matrix=bt709:out_range=tv,split[a][b];[b]crop=1080:1350:0:225[f]', '-map', '[a]', '-map', '1:a', ...enc, wide, '-map', '[f]', '-map', '1:a', ...enc, mp4] : ['-vf', 'scale=out_color_matrix=bt709:out_range=tv', ...enc, mp4])]);
    let err = ''; ff.stderr.on('data', (d) => { err += d; }); ff.stdin.on('error', () => {}); const closed = once(ff, 'close');
    const cv = createCanvas(W, HH), c = cv.getContext('2d'), paint = painter(p, time, theme); if (tall) c.translate(0, 225);
    for (let i = 0, n = Math.floor(time.D * FPS); i < n; i++) { paint(c, i / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await Promise.race([once(ff.stdin, 'drain'), closed]); }
    ff.stdin.end(); const [code] = await closed; if (code) throw new Error(`ffmpeg: ${err.slice(-500)}`);
    return { mp4: await readFile(mp4), ...(both && { tall: await readFile(wide) }), time, voiced: !!voices[0] };
  } finally { await rm(dir, { recursive: true, force: true }); }
}
