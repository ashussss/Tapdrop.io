// One slot, start to finish: read trends, write, check, draw, post.
import { trends } from './trends.js';
import { write, KINDS } from './write.js';
import { check } from './check.js';
import { draw } from './draw.js';
import { next, load, adapt, shape, forNet } from './packs.js';
import * as pages from './publish.js';
import { due, build, spots } from './newyear.js';
import { news } from '../data/news.js';

export const SLOTS = { 1: ['list', 'carousel', 'steps'], 2: ['video'], 3: ['card'] };
export const PACK_SLOTS = [2, 3]; // these take a platform pack while an unused one is left
const DAY = 864e5, IST = 5.5 * 36e5;

export async function run({ slot, live = false, now = Date.now(), only = null, log = console.log, io = pages, read = trends, film, packs = true, gift = spots }) {
  const formats = SLOTS[slot]; if (!formats) throw new Error('slot must be 1, 2 or 3');
  const day = Math.floor((now + IST) / DAY), seed = day; let s = null, past = [], memory = !live;
  if (live) {
    s = await io.open(); const { youtube, ...on } = await s.connected(), off = Object.keys(on).filter((k) => !on[k]);
    if (off.length === Object.keys(on).length) throw new Error('no account is connected');
    if (off.length) log(`not connected: ${off.join(', ')}`);
    if (on.facebook) past = await io.recent(s).then((r) => { memory = true; return r; }).catch((e) => { log(e.message); return []; });
    if (!only && past.some((p) => p.at > now - 36e5)) return { skipped: 'something was posted in the last hour' }; // Vercel can fire a cron twice
    s.on = on;
  }
  // The New Year gift goes first, once per slot, and never when the site has no spot left to give.
  const said = (c) => past.some((p) => p.text.includes(c.facebook.split('\n')[0]));
  const offer = memory ? due(slot, now) : null, ny = offer && !said(offer) && (await gift()) > 0 ? offer : null;
  // A one-off announcement takes its slot in any format, once.
  const told = !ny && memory ? news(slot, now) : null, fresh = told && next(past.map((p) => p.text), [told]);
  const pack = fresh || (!ny && packs && memory && PACK_SLOTS.includes(+slot) ? next(past.map((p) => p.text), undefined, live ? 0 : day * PACK_SLOTS.length + PACK_SLOTS.indexOf(+slot)) : null);
  const { items, failed } = pack || ny ? { items: [], failed: [] } : await read(now); if (failed.length) log(`no answer from: ${failed.join(', ')}`);
  const { post, source, by } = ny ? { post: await build(ny), source: null, by: 'newyear' } : pack ? { post: await load(pack), source: null, by: 'pack' } : await write({ kind: KINDS[(day + Number(slot)) % 3], formats, items, recent: past.map((p) => p.text), seed, log });
  // Packs are checked by the tests instead.
  const bad = pack || ny ? [] : check(post, { source, fixed: by === 'bank' }); if (bad.length) throw new Error(`post failed the checks: ${bad.join('; ')}`);
  const media = pack || ny ? shape(post.nets.linkedin.media) : post.format === 'video' ? await (film || (await import('./video.js')).film)(post, day + slot, log, { both: true }) : await draw(post, day + slot);
  const nets = pack || ny ? post.nets : await adapt(post, media, day + +slot); delete post.nets;
  const get = (service) => { const n = nets[forNet(service)]; return [{ ...post, title: post.title || post.tag, net: n }, shape(n.media)]; };
  const result = { slot: +slot, format: post.format, by, trend: source && { title: source.title, url: source.url }, top: items.slice(0, 5).map((x) => `${x.topic}: ${x.title}`), post, captions: Object.fromEntries(Object.entries(nets).map(([k, n]) => [k, [n.text, n.reply].filter(Boolean).join('\n\n[reply] ')])) };
  if (!live) return { ...result, dry: true, media, nets };
  const title = post.name || post.tag || post.title, personal = process.env.LINKEDIN_PERSONAL !== '0';
  const viaBuffer = !!process.env.BUFFER_API_KEY;
  const extra = viaBuffer ? await io.bufferChannels().catch((e) => { log(e.message); return []; }) : [];
  const jobs = [
    // Once Instagram is connected directly it leaves Buffer, whose third free place goes to TikTok.
    ...extra.filter((c) => !(c.service === 'instagram' && s.on.instagram)).map((c) => [c.service, () => io.bufferSend(c, ...get(c.service))]),
    !viaBuffer && s.on.linkedin && ['linkedin', () => io.linkedin(s, post.linkedin, get('linkedin')[1], title)],
    s.on.linkedin && personal && ['linkedin_personal', async () => io.linkedin(s, post.linkedin, get('linkedin')[1], title, (await io.person(s)).urn)],
    s.on.instagram && ['instagram', () => io.instagram(s, nets.instagram.text, get('instagram')[1])],
    s.on.facebook && ['facebook', () => io.facebook(s, nets.facebook.text, get('facebook')[1])],
    s.on.pinterest && !extra.some((c) => c.service === 'pinterest') && ['pinterest', () => io.pinterest(s, ...get('pinterest'))]
  ].filter(Boolean).filter(([k]) => !only || only.includes(k));
  const done = await Promise.allSettled(jobs.map(([, f]) => f()));
  result.posted = Object.fromEntries(jobs.map(([k], i) => [k, done[i].status === 'fulfilled' ? 'ok' : `failed: ${done[i].reason.message}`]));
  return result;
}
