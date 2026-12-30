// Makes a post without posting it, unless &only=linkedin,pinterest asks for a real test on just those. /api/preview?key=...&slot=1|2|3 shows the text; add &file=1 for the picture or video (&net=x, linkedin, instagram or facebook for that network's, &n=2 for a carousel page).
import { run } from '../lib/run.js';
import { same } from '../lib/auth.js';

export default async function handler(req, res) {
  if (!same(req.query.key, process.env.SETUP_KEY)) return res.status(401).json({ error: 'no' });
  const log = [], t = Date.now();
  try {
    const { media, nets, ...out } = await run({ slot: req.query.slot || 1, ...(req.query.only && { live: true, only: String(req.query.only).split(',') }), now: Date.now() + (Number(req.query.day) || 0) * 864e5, log: (m) => log.push(String(m)) });
    if (!media) { console.log(JSON.stringify(out)); return res.json({ ...out, log }); }
    if (req.query.file) { const m = nets[req.query.net]?.media || { mp4: media.mp4, pictures: media.linkedin }, buf = m.mp4 || m.pictures[(Number(req.query.n) || 1) - 1] || m.pictures[0]; if (!buf) return res.status(404).json({ error: 'text only there' }); res.setHeader('content-type', m.mp4 ? 'video/mp4' : 'image/png'); return res.send(buf); }
    res.json({ ...out, log, seconds: (Date.now() - t) / 1000, media: media.mp4 ? { videoBytes: media.mp4.length, voice: media.voiced, length: media.time.D } : { pictures: media.linkedin.length } });
  } catch (e) { res.status(500).json({ error: e.message, log }); }
}
