// One slot, start to finish: read trends, write, check, draw, post.
import { trends } from './trends.js';
import { write, KINDS } from './write.js';
import { check } from './check.js';
import { draw } from './draw.js';
import * as pages from './publish.js';

export const SLOTS = { 1: ['list', 'carousel', 'steps'], 2: ['video'], 3: ['card'] };
const DAY = 864e5, IST = 5.5 * 36e5;

export async function run({ slot, live = false, now = Date.now(), only = null, log = console.log, io = pages, read = trends, film }) {
  const formats = SLOTS[slot]; if (!formats) throw new Error('slot must be 1, 2 or 3');
  const day = Math.floor((now + IST) / DAY), seed = day; let s = null, past = [];
  if (live) {
    s = await io.open(); const { youtube, ...on } = await s.connected(), off = Object.keys(on).filter((k) => !on[k]);
    if (off.length === Object.keys(on).length) throw new Error('no account is connected');
    if (off.length) log(`not connected: ${off.join(', ')}`);
    if (on.facebook) past = await io.recent(s).catch((e) => { log(e.message); return []; });
    if (!only && past.some((p) => p.at > now - 36e5)) return { skipped: 'something was posted in the last hour' }; // Vercel can fire a cron twice
    s.on = on;
  }
  const { items, failed } = await read(now); if (failed.length) log(`no answer from: ${failed.join(', ')}`);
  const { post, source, by } = await write({ kind: KINDS[(day + Number(slot)) % 3], formats, items, recent: past.map((p) => p.text), seed, log });
  const bad = check(post, { source, fixed: by === 'bank' }); if (bad.length) throw new Error(`post failed the checks: ${bad.join('; ')}`);
  const media = post.format === 'video' ? await (film || (await import('./video.js')).film)(post, day + slot, log) : await draw(post, day + slot);
  const result = { slot: +slot, format: post.format, by, trend: source && { title: source.title, url: source.url }, top: items.slice(0, 5).map((x) => `${x.topic}: ${x.title}`), post };
  if (!live) return { ...result, dry: true, media };
  const title = post.name || post.tag || post.title, personal = process.env.LINKEDIN_PERSONAL !== '0';
  const viaBuffer = !!process.env.BUFFER_API_KEY;
  const extra = viaBuffer ? await io.bufferChannels().catch((e) => { log(e.message); return []; }) : [];
  const jobs = [
    // Once Instagram is connected directly it leaves Buffer, whose third free place goes to TikTok.
    ...extra.filter((c) => !(c.service === 'instagram' && s.on.instagram)).map((c) => [c.service, () => io.bufferSend(c, post, media)]),
    !viaBuffer && s.on.linkedin && ['linkedin', () => io.linkedin(s, post.linkedin, media, title)],
    s.on.linkedin && personal && ['linkedin_personal', async () => io.linkedin(s, post.linkedin, media, title, (await io.person(s)).urn)],
    s.on.instagram && ['instagram', () => io.instagram(s, post.facebook, media)],
    s.on.facebook && ['facebook', () => io.facebook(s, post.facebook, media)],
    s.on.pinterest && !extra.some((c) => c.service === 'pinterest') && ['pinterest', () => io.pinterest(s, post, media)]
  ].filter(Boolean).filter(([k]) => !only || only.includes(k));
  const done = await Promise.allSettled(jobs.map(([, f]) => f()));
  result.posted = Object.fromEntries(jobs.map(([k], i) => [k, done[i].status === 'fulfilled' ? 'ok' : `failed: ${done[i].reason.message}`]));
  return result;
}
