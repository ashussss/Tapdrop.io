// One announcement, the Chrome extension launch, on every connected channel. /api/launch?key=... shows it; &live=1 posts it; &only=instagram,pinterest posts just those (for a retry).
import { readFile } from 'node:fs/promises';
import * as pages from '../lib/publish.js';
import { same } from '../lib/auth.js';

export async function launch({ live = false, only = null, io = pages }) {
  const p = JSON.parse(await readFile(new URL('../data/launch.json', import.meta.url), 'utf8'));
  const png = await readFile(new URL('../assets/launch.png', import.meta.url));
  if (!live) return { dry: true, post: p, png };
  const media = { linkedin: [png], facebook: [png] }, s = await io.open(), on = await s.connected();
  // Facebook is the memory, as in run.js: never announce twice by accident. If it can't be read, stop.
  if (!only) {
    if (!on.facebook) throw new Error('Facebook is not connected, so an earlier announcement cannot be ruled out; use &only=');
    if ((await io.recent(s)).some((x) => x.text.includes(p.store))) return { skipped: 'already announced; use &only= to retry one channel' };
  }
  const jobs = [
    ...(await io.bufferChannels()).map((c) => [c.service, () => io.bufferSend(c, { name: p.title, link: p.store, linkedin: p.linkedin, facebook: p[c.service] || p.facebook }, media)]),
    on.linkedin && ['linkedin_personal', async () => io.linkedin(s, p.linkedin, media, p.title, (await io.person(s)).urn)],
    on.facebook && ['facebook', () => io.facebook(s, p.facebook, media)]
  ].filter(Boolean).filter(([k]) => !only || only.includes(k));
  const done = await Promise.allSettled(jobs.map(([, f]) => f()));
  return { posted: Object.fromEntries(jobs.map(([k], i) => [k, done[i].status === 'fulfilled' ? { ok: true, result: done[i].value } : `failed: ${done[i].reason.message}`])) };
}

export default async function handler(req, res) {
  if (!same(req.query.key, process.env.SETUP_KEY)) return res.status(401).json({ error: 'no' });
  try {
    const only = req.query.only ? String(req.query.only).split(',') : null;
    const { png, ...out } = await launch({ live: req.query.live === '1', only });
    if (req.query.file && png) { res.setHeader('content-type', 'image/png'); return res.send(png); }
    console.log(JSON.stringify(out)); res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
}
