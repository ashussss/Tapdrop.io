// The videos of the platform packs: 1080x1920 for Reels and Facebook, and the 1080x1350 middle of the same picture for the LinkedIn and X feeds.
// video: { tag, takes: [{ bg, head, look, ...data, lines: [{ say, to }] }] } A take is one picture that builds up while its lines are spoken; `to` is how many steps are shown by the end of a line.
import { spawn } from 'node:child_process';
import { readFile, writeFile, rm, mkdtemp } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { createCanvas, W, INK, WHITE, LIME, fit, put, box, mark } from './kit.js';
import { LOOKS, BG } from './looks.js';
import { timeline, mix, SR } from './audio.js';
import { speak } from './voice.js';

const HH = 1920, FPS = 30, M = 72, cl = (x) => Math.min(1, Math.max(0, x)), out = (x) => 1 - (1 - cl(x)) ** 4;
const spring = (t) => { if (t <= 0) return 0; const w = 10.7, z = 0.55, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };

export function painter(v, { L }) {
  let n = 0; const takes = v.takes.map((t) => { const from = n; n += t.lines.length; return { ...t, from, a: from ? L[from][0] - 0.25 : 0 }; }), end = L[n][0] - 0.3;
  takes.forEach((t, i) => { t.b = takes[i + 1]?.a ?? end + 0.5; });
  const steps = (t, now) => { let k = 0, prev = 0; t.lines.forEach((l, i) => { const [a, d] = L[t.from + i], to = l.to ?? (t.look === 'quote' ? 1.2 : prev + 1), first = !i && !t.from; // the first picture is never empty: it is the cover and the first thing people see
    const q = cl((now - (first ? -0.6 : a - 0.1)) / (t.look === 'quote' ? d * 0.9 : Math.max(0.5, d * 0.85))); if (now >= a - 0.1 || first) k = prev + (to - prev) * q; prev = to; }); return t.look === 'quote' ? k : k + (k >= prev ? 1 : 0); };
  const paint = (c, t, now) => {
    const bg = BG[t.bg], fg = bg === INK ? WHITE : INK; c.fillStyle = bg; c.fillRect(0, 0, W, HH); let y = 290;
    if (t.head) { const f = fit(c, t.head, 'Brico800', { max: 116, w: W - 2 * M, lines: 2 }); y = put(c, f.lines, M, y, f.size, { color: fg, lh: 1 }) + 46; }
    const i = t.lines.findLastIndex((l, j) => now >= L[t.from + j][0] - 0.1), say = t.look !== 'quote' && i >= 0 && t.lines[i].say, bottom = t.look === 'quote' ? 1480 : 1345;
    LOOKS[t.look](c, { x: M, y, w: W - 2 * M, h: bottom - y }, t, steps(t, now), bg);
    if (say) { const f = fit(c, say, 'Manro800', { max: 50, w: W - 2 * M - 70, lines: 2 }), h = f.lines.length * f.size * 1.25 + 44; box(c, M, 1375, W - 2 * M, h, 30, bg === INK ? LIME : INK); put(c, f.lines, W / 2, 1399, f.size, { face: 'Manro800', color: bg === INK ? INK : WHITE, lh: 1.25, align: 'center' }); }
  };
  return (c, now) => {
    c.globalAlpha = 1;
    takes.forEach((t, i) => { if (now < t.a || now >= t.b + (i < takes.length - 1 ? 0.3 : 0)) return; const p = i ? out((now - t.a) / 0.35) : 1; c.save(); c.translate(0, (1 - p) * HH); paint(c, t, now); c.restore(); });
    const e = now - end; if (e <= 0) return; const last = takes.at(-1).bg, A = last === 'lime' ? INK : LIME, B = A === INK ? LIME : INK;
    c.fillStyle = A; c.beginPath(); c.arc(W / 2, HH / 2, 1500 * out(e / 0.6), 0, 7); c.fill();
    const s = spring(e - 0.25); if (s > 0) { c.save(); c.translate(W / 2, 700); c.scale(s, s); mark(c, -95, -128, 256, B, A); c.restore(); }
    c.save(); c.globalAlpha = cl((e - 0.45) * 4); put(c, ['tapdrop'], W / 2, 850, 190, { color: B, align: 'center' }); const g = fit(c, v.tag, 'Manro700', { max: 60, w: W - 2 * M, lines: 2 }); put(c, g.lines, W / 2, 1090, g.size, { face: 'Manro700', color: B, align: 'center', lh: 1.2 }); c.restore();
    const q = spring(e - 0.9); if (q > 0) { c.save(); c.translate(W / 2, 1330); c.scale(q, q); box(c, -225, -58, 450, 116, 58, B); put(c, ['tapdrop.me'], 0, -25, 54, { face: 'Manro800', color: A, align: 'center' }); c.restore(); }
  };
}

// at: seconds of single frames to return instead of a video, for checking.
export async function reel(v, { at = null } = {}) {
  const lines = [...v.takes.flatMap((t) => t.lines.map((l) => l.say)), v.say || `Tapdrop. ${v.tag}`], voices = []; for (const l of lines) voices.push(await speak(l));
  const time = timeline(lines, voices), draw = painter(v, time), cv = createCanvas(W, HH), c = cv.getContext('2d');
  if (at) return Promise.all(at.map((x) => { draw(c, x < 0 ? time.D + x : x * time.D); return cv.encode('png'); }));
  const dir = await mkdtemp(join(tmpdir(), 'reel-')), wav = join(dir, 'a.pcm'), f = (n) => join(dir, n);
  try {
    await writeFile(wav, await mix(time, voices));
    const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest'];
    const ff = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${HH}`, '-r', String(FPS), '-i', '-', '-f', 's16le', '-ar', String(SR), '-ac', '2', '-i', wav,
      '-filter_complex', '[0:v]scale=out_color_matrix=bt709:out_range=tv,split[a][b];[b]crop=1080:1350:0:255[f]', '-map', '[a]', '-map', '1:a', ...x264, f('tall.mp4'), '-map', '[f]', '-map', '1:a', ...x264, f('feed.mp4')]);
    let err = ''; ff.stderr.on('data', (d) => { err += d; }); ff.stdin.on('error', () => {}); const closed = once(ff, 'close');
    for (let i = 0, n = Math.floor(time.D * FPS); i < n; i++) { draw(c, i / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await Promise.race([once(ff.stdin, 'drain'), closed]); }
    ff.stdin.end(); const [code] = await closed; if (code) throw new Error(`ffmpeg: ${err.slice(-500)}`);
    return { tall: await readFile(f('tall.mp4')), feed: await readFile(f('feed.mp4')), D: time.D };
  } finally { await rm(dir, { recursive: true, force: true }); }
}
