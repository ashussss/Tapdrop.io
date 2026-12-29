// Renders every ready post into out/ so a person can look at it. Usage: node test/out.mjs [stills|film <id>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { BANK as A, PLAY } from '../lib/write.js';
import { check } from '../lib/check.js';
import { draw } from '../lib/draw.js';
const [mode = 'stills', id] = process.argv.slice(2); const BANK = process.env.PLAY ? PLAY : A; mkdirSync('out', { recursive: true });
for (const [i, p] of BANK.entries()) {
  const bad = check(p, { fixed: true }); if (bad.length) console.log(p.id, bad);
  if (mode === 'stills' && p.format !== 'video') { const r = await draw(p, i); r.linkedin.forEach((b, k) => writeFileSync(`out/${p.id}-${k}.png`, b)); if (p.format === 'carousel') writeFileSync(`out/${p.id}-fb.png`, r.facebook[0]); }
  if (mode === 'film' && p.format === 'video' && (!id || id === p.id)) { const { film } = await import('../lib/video.js'); const t = Date.now(), r = await film(p, i, console.log, { tall: !!process.env.TALL }); writeFileSync(`out/${p.id}.mp4`, r.mp4); console.log(p.id, r.voiced, r.time.D.toFixed(1) + 's', (r.mp4.length / 1e6).toFixed(2) + 'MB', ((Date.now() - t) / 1000).toFixed(0) + 's'); }
}
