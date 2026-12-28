// Called by the three Vercel crons. Posts only when LIVE=1; otherwise it does everything except posting.
import { run } from '../lib/run.js';
import { same } from '../lib/auth.js';

export default async function handler(req, res) {
  if (!same(req.headers.authorization, process.env.CRON_SECRET && `Bearer ${process.env.CRON_SECRET}`)) return res.status(401).json({ error: 'no' });
  try {
    const { media, ...out } = await run({ slot: req.query.slot, live: process.env.LIVE === '1' });
    console.log(JSON.stringify(out));
    res.status(Object.values(out.posted || {}).some((x) => x !== 'ok') ? 500 : 200).json(out);
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
}
