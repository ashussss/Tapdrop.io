// One video a day on @tapdropme on TikTok, through Buffer (Composio's TikTok app may only post privately).
// The ready videos in shorts/ go first, then freshly made ones. Buffer's list of sent posts is the memory.
import { readFile } from 'node:fs/promises';
import { QUEUE, fresh } from './youtube.js';
import { trends } from './trends.js';
import * as buffer from './buffer.js';
import { newsShort } from '../data/news.js';

const HANDLE = (process.env.TIKTOK_HANDLE || 'tapdropme').toLowerCase();
const FIRST = 'v1-wrong-price.mp4', ORDER = [...QUEUE.filter((q) => q.file === FIRST), ...QUEUE.filter((q) => q.file !== FIRST)]; // Ashu wants the intro video first
const LAST = Date.parse('2027-01-25T00:00:00Z'); // Buffer may shorten its list of sent posts, so the ready videos stop for good after this
const key = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), hook = (s) => key(String(s).split('\n')[0]);

// Links in a TikTok caption can't be tapped, so they are written short.
export function caption(description) {
  const text = description.replace(/https:\/\//g, '').replace(/#Shorts\b ?/gi, '').trim();
  return /#\w/.test(text) ? text : `${text}\n\n#techtips`;
}

export async function daily({ live = false, force = false, now = Date.now(), log = console.log, io = buffer, read = trends, film }) {
  const c = (await io.channels((x) => x.service === 'tiktok'))[0];
  if (c && String(c.name).toLowerCase().replace(/^@/, '') !== HANDLE && String(c.handle).toLowerCase().replace(/^@/, '') !== HANDLE) throw new Error(`Buffer's TikTok channel is ${c.name}, not ${HANDLE}`);
  if (!c) { if (live) throw new Error('TikTok is not connected in Buffer yet'); log('TikTok is not connected in Buffer yet'); }
  const past = c ? await io.history(c) : [];
  if (live && !force && past.some((p) => p.at > now - 12 * 36e5)) return { skipped: 'a video went up in the last 12 hours' }; // Vercel can fire a cron twice
  const seen = new Set(past.map((p) => hook(p.text))), left = now > LAST ? [] : ORDER.filter((q) => !seen.has(hook(q.description)));
  const ready = newsShort(past, now) || left[0];
  const item = ready
    ? { ...ready, by: 'ready', mp4: () => readFile(new URL(`../shorts/${ready.file}`, import.meta.url)) }
    : await fresh(past.map((p) => ({ text: p.text, title: p.text.split('\n')[0] })), now, log, read, film);
  if (!item) return { skipped: 'nothing new to post today' };
  const text = caption(item.description), result = { by: item.by, file: item.file, text, readyLeft: left.length };
  if (!live) return { ...result, dry: true };
  const post = await io.send(c, { title: item.title, facebook: text }, { mp4: await item.mp4() });
  return { ...result, id: post.id, readyLeft: Math.max(0, left.length - 1) };
}
