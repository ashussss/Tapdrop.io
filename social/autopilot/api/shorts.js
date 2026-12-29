// One YouTube Short a day, called by a Vercel cron; posts only when LIVE=1.
// By hand: /api/shorts?key=SETUP_KEY shows what is next, and &live=1 posts it now (add &force=1 if one already went up today).
import { short } from '../lib/youtube.js';
import { same } from '../lib/auth.js';

export default async function handler(req, res) {
  const cron = same(req.headers.authorization, process.env.CRON_SECRET && `Bearer ${process.env.CRON_SECRET}`), hand = same(req.query.key, process.env.SETUP_KEY);
  if (!cron && !hand) return res.status(401).json({ error: 'no' });
  const log = [];
  try {
    const out = await short({ live: cron ? process.env.LIVE === '1' : req.query.live === '1', force: hand && req.query.force === '1', log: (m) => log.push(String(m)) });
    console.log(JSON.stringify({ ...out, log }));
    res.status(out.privacy && out.privacy !== 'public' ? 500 : 200).json({ ...out, log });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message, log }); }
}
