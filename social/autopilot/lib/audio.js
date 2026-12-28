// Timing and sound: narration over the music bed, with the beat drop landing where the story turns (scene 3).
import { spawn } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';

export const SR = 48000;
const MUSIC = new URL('../assets/music.mp3', import.meta.url).pathname, DROP_AT = 6.0;

export function run(args, input) {
  return new Promise((ok, no) => {
    const p = spawn(ffmpeg, args), out = []; let err = '';
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => { err = (err + d).slice(-2000); });
    p.on('error', no); p.on('close', (code) => (code ? no(new Error(`ffmpeg: ${err}`)) : ok(Buffer.concat(out))));
    if (input) { p.stdin.on('error', () => {}); p.stdin.end(input); }
  });
}

// Second-order filter (RBJ cookbook). type: 'hp' or 'bp'.
function biquad(x, type, f, q) {
  const w = 2 * Math.PI * f / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  const [b0, b1, b2] = type === 'hp' ? [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2] : [al, 0, -al], y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 + 2 * cs * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}

// Scene starts and lengths in seconds. `voices` holds 24 kHz clips, or null where the voice is unavailable.
export function timeline(lines, voices) {
  let t = 0.5; const L = [];
  lines.forEach((text, i) => { const d = voices[i] ? voices[i].length / 24000 : 0.5 + text.length * 0.06; if (i === lines.length - 1) t += 0.25; L.push([t, d]); t += d + 0.55; });
  return { L, D: t - 0.55 + 1.5 };
}

export async function mix({ L, D }, voices) {
  const N = Math.round(D * SR), v = new Float32Array(N), talk = new Float32Array(N), fx = new Float32Array(N);
  L.forEach(([at], i) => {
    const a = voices[i], s = Math.round(at * SR);
    if (a) {
      let e = 0, n = 0; for (const q of a) if (Math.abs(q) > 0.02) { e += q * q; n++; }
      const g = 0.17 / Math.sqrt(e / Math.max(1, n));
      for (let k = 0; k < a.length * 2 && s + k < N; k++) { const j = k >> 1; v[s + k] += g * (k & 1 ? (a[j] + (a[j + 1] ?? 0)) / 2 : a[j]); }
      for (let k = Math.max(0, s - 4800); k < Math.min(N, s + a.length * 2 + 5700); k++) talk[k] = 1;
    }
    const at2 = Math.max(0, s - 9600);
    if (i === L.length - 1) for (let k = 0; k < SR / 2 && at2 + k < N; k++) { const t = k / SR; fx[at2 + k] += 0.16 * Math.sin(2 * Math.PI * (520 * t + 900 * t * t)) * Math.exp(-t * 11); }
    else { const n = Math.round(SR * 0.55), w = biquad(Float32Array.from({ length: n }, () => Math.random() * 2 - 1), 'bp', 900, 0.5); let m = 0; for (const q of w) m = Math.max(m, Math.abs(q)); for (let k = 0; k < n && at2 + k < N; k++) fx[at2 + k] += 0.07 * w[k] / m * Math.sin(Math.PI * k / n) ** 2; }
  });
  const clean = biquad(v, 'hp', 85, 0.707);
  const skip = Math.max(0, DROP_AT - L[2][0]), pcm = await run(['-v', 'error', '-ss', skip.toFixed(3), '-t', D.toFixed(3), '-i', MUSIC, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-']);
  const m = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~7)));
  let e = 0; for (const q of m) e += q * q; const mg = 10 ** (-19.5 / 20) / Math.sqrt(e / m.length);
  const out = Buffer.alloc(N * 4); let duck = 0; const k = 1 - Math.exp(-2 * Math.PI * 2.5 / SR);
  for (let i = 0; i < N; i++) {
    const t = i / SR, ahead = talk[Math.min(N - 1, i + 3600)]; duck += (ahead - duck) * k;
    const g = mg * Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (D - t) / 0.9)) * 10 ** (-5.5 * duck / 20);
    for (let ch = 0; ch < 2; ch++) { let x = (m[2 * i + ch] || 0) * g + clean[i] + fx[i]; if (Math.abs(x) > 0.8) x = Math.sign(x) * (0.8 + 0.15 * Math.tanh((Math.abs(x) - 0.8) / 0.15)); out.writeInt16LE(Math.round(x * 32767), 4 * i + 2 * ch); }
  }
  return out;
}
