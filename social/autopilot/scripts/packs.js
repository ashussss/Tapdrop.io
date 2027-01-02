// Renders data/packs.js into packs/. Run after changing a pack: node scripts/packs.js [stills|video] [id]
// The finished files are committed, so nothing has to be drawn when a post goes out.
import { mkdirSync, writeFileSync } from 'node:fs';
import { PACKS } from '../data/packs.js';
import { NEWS } from '../data/news.js';
import { still } from '../lib/looks.js';
import { reel } from '../lib/reel.js';
import { SIZE } from '../lib/packs.js';

const [mode = 'all', id] = process.argv.slice(2); mkdirSync('packs', { recursive: true });
for (const p of [...PACKS, ...NEWS].filter((x) => !id || x.id === id)) {
  if (mode !== 'video') for (const [net, [w, h]] of Object.entries(SIZE)) if (p[net].media !== 'video') for (const [i, v] of p[net].media.entries()) { const n = p[net].media.length; writeFileSync(`packs/${p.id}-${net}-${i + 1}.png`, await still(v, w, h, n > 1 ? (i ? (i < n - 1 ? `${i + 1} / ${n}` : 'tapdrop.me') : 'Swipe') : 'tapdrop.me').encode('png')); }
  if (mode !== 'stills') { const r = await reel(p.video); writeFileSync(`packs/${p.id}-tall.mp4`, r.tall); if ([p.linkedin, p.x].some((n) => n.media === 'video')) writeFileSync(`packs/${p.id}-feed.mp4`, r.feed); console.log(p.id, r.D.toFixed(1) + 's', (r.tall.length / 1e6).toFixed(2) + ' MB'); }
}
