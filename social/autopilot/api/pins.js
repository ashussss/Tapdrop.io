// The targeted Pinterest pins, called once a day by a Vercel cron; posts only when LIVE=1.
// By hand: /api/pins?key=SETUP_KEY shows what is next, and &live=1 posts it now.
import { pins } from '../lib/pinterest.js';
import { channels, history, send } from '../lib/buffer.js';
import { same } from '../lib/auth.js';

export default async function handler(req, res) {
  const cron = same(req.headers.authorization, process.env.CRON_SECRET && `Bearer ${process.env.CRON_SECRET}`), hand = same(req.query.key, process.env.SETUP_KEY);
  if (!cron && !hand) return res.status(401).json({ error: 'no' });
  try {
    const out = await pins({ live: cron ? process.env.LIVE === '1' : req.query.live === '1', io: { channels, history, send } });
    console.log(JSON.stringify(out));
    res.status(Object.values(out.posted || {}).some((x) => x.startsWith('failed')) ? 500 : 200).json(out);
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
}
