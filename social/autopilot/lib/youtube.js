// One Short a day on the Tapdrop YouTube channel, through Composio. First the ready videos in shorts/, then freshly made ones.
// The channel is the memory: its own uploads are read back, so nothing goes up twice.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { trends } from './trends.js';
import { write, KINDS, BANK } from './write.js';
import { check } from './check.js';
import * as pages from './publish.js';

export const QUEUE = JSON.parse(readFileSync(new URL('../data/shorts.json', import.meta.url)));
const HANDLE = (process.env.YOUTUBE_HANDLE || '@tapdropme').toLowerCase(), DAY = 864e5, IST = 5.5 * 36e5;
const key = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const CATEGORY = { know: '27', fun: '23', promo: '28' };

// A Google sign-in can hold several channels, so refuse any but ours.
export async function channel(s) {
  const d = await s.tool('YOUTUBE_LIST_CHANNELS', { part: 'snippet', mine: true });
  const all = (d?.items || []).map((c) => String(c.snippet?.customUrl || c.snippet?.title || c.id));
  if (!all.some((h) => h.toLowerCase() === HANDLE)) throw new Error(`YouTube is signed in to ${all.join(', ') || 'no channel'}, not ${HANDLE}. Connect again and pick the TapDrop channel.`);
  return HANDLE;
}

// Every upload, newest first. A page that can't be read stops the run, because guessing could post a repeat.
export async function uploads(s) {
  const out = []; let pageToken;
  do {
    const d = await s.tool('YOUTUBE_LIST_CHANNEL_VIDEOS', { mine: true, part: 'snippet', maxResults: 50, ...(pageToken && { pageToken }) });
    if (!Array.isArray(d?.items)) throw new Error('could not read the YouTube uploads');
    out.push(...d.items.map((v) => ({ title: v.snippet?.title || '', text: v.snippet?.description || '', at: Date.parse(v.snippet?.publishedAt) || 0 })));
    pageToken = d.nextPageToken;
  } while (pageToken);
  return out;
}

export function nextReady(done, queue = QUEUE) { const seen = new Set(done.map((v) => key(v.title))); return queue.find((q) => !seen.has(key(q.title))) || null; }

// Title and description for a video written on the day.
export function describe(post) {
  const [hook] = post.facebook.split('\n'), title = (post.name || hook).replace(/[<>]/g, '').trim();
  const cut = title.length <= 100 ? title : `${title.slice(0, 97).replace(/\s+\S*$/, '')}...`;
  return { title: cut, description: `${post.facebook}\n\n#Shorts`, categoryId: CATEGORY[post.kind] || CATEGORY.promo, tags: [...new Set([post.topic.replace(/-/g, ' '), 'file sharing', 'tech tips', 'tapdrop'])] };
}

export async function fresh(past, now, log, read, film) {
  const day = Math.floor((now + IST) / DAY), used = new Set(QUEUE.map((q) => q.post));
  // The ready videos tell the same stories as some hand-written posts, so those count as used.
  const recent = [...past.map((v) => v.text), ...BANK.filter((p) => used.has(p.id)).flatMap((p) => [p.facebook, p.linkedin])];
  const { items, failed } = await read(now); if (failed.length) log(`no answer from: ${failed.join(', ')}`);
  const { post, source, by } = await write({ kind: KINDS[day % 3], formats: ['video'], items, recent, seed: day, log });
  const bad = check(post, { source, fixed: by === 'bank' }); if (bad.length) throw new Error(`post failed the checks: ${bad.join('; ')}`);
  const meta = describe(post), hook = key(post.facebook.split('\n')[0]);
  if (recent.some((r) => key(r).includes(hook)) || past.some((v) => key(v.title) === key(meta.title))) return null; // only repeats left today
  return { ...meta, by, mp4: async () => (await (film || (await import('./video.js')).film)(post, day, log, { tall: true })).mp4 };
}

export async function short({ live = false, force = false, now = Date.now(), log = console.log, io = pages, read = trends, film }) {
  const s = await io.open(), on = await s.connected();
  if (!on.youtube) { if (live) throw new Error('YouTube is not connected yet'); log('YouTube is not connected yet'); }
  const past = on.youtube ? (await channel(s), await uploads(s)) : [];
  if (live && !force && past.some((v) => v.at > now - 12 * 36e5)) return { skipped: 'a video went up in the last 12 hours' }; // Vercel can fire a cron twice
  const ready = nextReady(past), item = ready ? { ...ready, by: 'ready', mp4: () => readFile(new URL(`../shorts/${ready.file}`, import.meta.url)) } : await fresh(past, now, log, read, film);
  if (!item) return { skipped: 'nothing new to post today' };
  const { mp4, by, title, description, tags, categoryId } = item, left = QUEUE.filter((q) => !past.some((v) => key(v.title) === key(q.title))).length;
  const result = { by, title, description, tags, readyLeft: left };
  if (!live) return { ...result, dry: true };
  const videoFile = await io.upload(await mp4(), 'tapdrop-short.mp4', 'video/mp4', 'youtube', 'YOUTUBE_MULTIPART_UPLOAD_VIDEO');
  const d = await s.tool('YOUTUBE_MULTIPART_UPLOAD_VIDEO', { title, description, tags, categoryId, privacyStatus: 'public', videoFile });
  const v = d?.video || d?.data?.video || d;
  if (!v?.id) throw new Error('YouTube did not return a video id');
  return { ...result, readyLeft: left - (by === 'ready' ? 1 : 0), url: `https://www.youtube.com/shorts/${v.id}`, privacy: v.status?.privacyStatus || 'unknown', upload: v.status?.uploadStatus || 'unknown' };
}
