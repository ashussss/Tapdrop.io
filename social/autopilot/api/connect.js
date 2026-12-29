// Setup page: shows what is connected and makes a fresh sign-in link on every tap, so links never go stale.
import { open, pageId, person, boardId, instagramId } from '../lib/publish.js';
import { channels, boardNames } from '../lib/buffer.js';
import { channel } from '../lib/youtube.js';
import { same } from '../lib/auth.js';

const page = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>Tapdrop autopilot</title><link rel="icon" href="/favicon.svg"><style>body{margin:0;background:#0A0A0C;color:#fff;font:600 18px/1.5 system-ui;padding:12vh 24px}main{max-width:460px;margin:auto}h1{font-size:40px;line-height:1.05;letter-spacing:-.03em;margin:0 0 28px}div{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #2E2E36;padding:20px 0}a{background:#C6FF00;color:#0A0A0C;padding:12px 22px;border-radius:99px;text-decoration:none}a:focus-visible{outline:3px solid #fff}b{color:#C6FF00}p{color:#CFCFD6}</style><main>${body}</main></html>`;
const NAMES = { linkedin: 'LinkedIn', facebook: 'Facebook', pinterest: 'Pinterest', youtube: 'YouTube', instagram: 'Instagram' };

export default async function handler(req, res) {
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'no-store');
  const key = req.query.key;
  if (!same(key, process.env.SETUP_KEY)) return res.status(401).send(page('<h1>This link is not valid.</h1>'));
  if (!process.env.COMPOSIO_API_KEY) return res.status(200).send(page('<h1>One key is missing.</h1><p>Add COMPOSIO_API_KEY in this project\'s Vercel settings and redeploy, then open this page again.</p>'));
  try {
    const s = await open(), here = `https://${req.headers.host}/api/connect?key=${encodeURIComponent(key)}`;
    if (NAMES[req.query.app]) { res.setHeader('location', await s.connect(req.query.app, here)); return res.status(302).end(); }
    const on = await s.connected();
    const fb = on.facebook ? await pageId(s).then((id) => `Facebook Page found: ${id}`, (e) => e.message) : '';
    const me = on.linkedin ? await person(s).then((p) => `LinkedIn profile: ${p.name}`, (e) => e.message) : '';
    const pin = on.pinterest ? await boardId(s).then((id) => `Pinterest board found: ${id}`, (e) => e.message) : '';
    const yt = on.youtube ? await channel(s).then((h) => `YouTube channel found: ${h}`, (e) => e.message) : '';
    const ig = on.instagram ? await instagramId(s).then((id) => `Instagram account found: ${id}`, (e) => e.message) : '';
    const buf = process.env.BUFFER_API_KEY ? await channels(() => true).then(async (all) => `Buffer channels: ${(await Promise.all(all.map(async (c) => `${c.service} ${c.name}${c.service === 'pinterest' ? await boardNames(c).then((n) => ` (boards: ${n.join(', ') || 'none'})`, (e) => ` (${e.message})`) : ''}`))).join(', ') || 'none yet'}`, (e) => e.message) : '';
    res.send(page(`<h1>${Object.keys(NAMES).every((k) => on[k]) ? 'All connected.' : 'Connect your accounts.'}</h1>${Object.entries(NAMES).map(([k, n]) => `<div><span>${n}</span>${on[k] ? '<b>Connected</b>' : `<a href="?key=${encodeURIComponent(key)}&app=${k}">Connect</a>`}</div>`).join('')}<p>Sign in with the account that runs the Tapdrop Pages, and allow Page access when asked.</p><p>${fb.replace(/[&<>]/g, '')}</p><p>${me.replace(/[&<>]/g, '')}</p><p>${pin.replace(/[&<>]/g, '')}</p><p>${yt.replace(/[&<>]/g, '')}</p><p>${ig.replace(/[&<>]/g, '')}</p><p>${buf.replace(/[&<>]/g, '')}</p>`));
  } catch (e) { console.error(e); res.status(500).send(page('<h1>Composio did not answer.</h1><p>Check that the key is right, then reload.</p>' + `<p>${String(e.message).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</p>`)); }
}
