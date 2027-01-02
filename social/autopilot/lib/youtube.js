// One Short a day on the Tapdrop YouTube channel: through Buffer when YouTube is connected there, else through Composio, whose
// YouTube app shares one daily quota among all its users. First the ready videos in shorts/, then freshly made ones.
// The channel is the memory: its own uploads are read back, so nothing goes up twice.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { trends } from './trends.js';
import { write, KINDS, BANK } from './write.js';
import { check } from './check.js';
import * as pages from './publish.js';
import * as bufferApi from './buffer.js';
import { newsShort } from '../data/news.js';

export const QUEUE = JSON.parse(readFileSync(new URL('../data/shorts.json', import.meta.url)));
// The weekly tutorials (lib/tutorials.js) share the channel, and must not use up the day's Short.
const LONG = JSON.parse(readFileSync(new URL('../data/tutorials.json', import.meta.url))).map((t) => t.title);
const HANDLE = (process.env.YOUTUBE_HANDLE || '@tapdropme').toLowerCase(), DAY = 864e5, IST = 5.5 * 36e5;
const key = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || 'UC1evXi1Pls7xiFXCKv2m_pA';
const READY_UNTIL = Date.parse('2027-02-10T00:00:00Z'); // by then the ready videos may have left the 15-video feed, so never start them over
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

// YouTube's public feed of the newest 15 videos. It uses no API quota.
export async function feed(get = fetch) {
  const r = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`YouTube feed: HTTP ${r.status}`);
  const xml = await r.text(); if (!xml.includes('<feed')) throw new Error('YouTube feed: not a feed');
  const text = (s = '') => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({ title: text(e.match(/<title>([\s\S]*?)<\/title>/)?.[1]), text: text(e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]), at: Date.parse(e.match(/<published>(.*?)<\/published>/)?.[1]) || 0 }));
}

// Shorts go up in order, so the next one follows the last that is up. That holds even when only the newest videos can be read.
export function nextShort(past, now = Date.now(), queue = QUEUE) {
  if (now > READY_UNTIL) return null;
  const titles = new Set(past.map((v) => key(v.title))), hooks = new Set(past.map((v) => key(v.text.split('\n')[0])));
  return queue[queue.findLastIndex((q) => titles.has(key(q.title)) || hooks.has(key(q.description.split('\n')[0]))) + 1] || null;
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

export async function short({ live = false, force = false, now = Date.now(), log = console.log, io = pages, buffer = bufferApi, latest = feed, read = trends, film }) {
  const viaBuffer = (await buffer.channels((c) => c.service === 'youtube').catch((e) => { log(e.message); return []; }))[0];
  if (viaBuffer && ![viaBuffer.name, viaBuffer.handle].some((n) => /tap ?drop/i.test(n || ''))) throw new Error(`Buffer's YouTube channel is ${viaBuffer.name}, not TapDrop`);
  let s, past;
  if (viaBuffer) past = [...(await buffer.history(viaBuffer)).map((p) => ({ title: '', ...p })), ...await latest()];
  else {
    s = await io.open(); const on = await s.connected();
    if (!on.youtube) { if (live) throw new Error('YouTube is not connected yet'); log('YouTube is not connected yet'); }
    // Uploads have their own quota, so when only reading is used up the public feed can stand in. A wrong channel still stops the run.
    past = !on.youtube ? [] : await channel(s).then(() => uploads(s)).catch((e) => { if (!/quota/i.test(e.message)) throw e; log('YouTube quota used up, reading the public feed'); return latest(); });
  }
  if (live && !force && past.some((v) => v.at > now - 12 * 36e5 && !LONG.some((t) => key(t) === key(v.title)))) return { skipped: 'a Short went up in the last 12 hours' }; // later crons retry a failed one, and Vercel can fire one twice
  const told = newsShort(past, now), ready = told || nextShort(past, now), item = ready ? { ...ready, by: 'ready', mp4: () => readFile(new URL(`../shorts/${ready.file}`, import.meta.url)) } : await fresh(past, now, log, read, film);
  if (!item) return { skipped: 'nothing new to post today' };
  const { mp4, by, title, description, tags, categoryId } = item, left = ready && !told ? QUEUE.length - QUEUE.findIndex((q) => q.file === ready.file) : 0;
  const result = { via: viaBuffer ? 'buffer' : 'composio', by, title, description, tags, readyLeft: left };
  if (!live) return { ...result, dry: true };
  const after = { ...result, readyLeft: Math.max(0, left - 1) };
  if (viaBuffer) {
    try { return { ...after, id: (await buffer.send(viaBuffer, { title, facebook: description, categoryId }, { mp4: await mp4() })).id }; }
    catch (e) {
      // Buffer's free plan can refuse to publish to YouTube by itself. Then the Composio route takes this run.
      if (!/upgrade your plan|free plan/i.test(e.message)) throw e;
      log(e.message); return short({ live, force, now, log, io, buffer: { channels: async () => [] }, latest, read, film });
    }
  }
  const videoFile = await io.upload(await mp4(), 'tapdrop-short.mp4', 'video/mp4', 'youtube', 'YOUTUBE_MULTIPART_UPLOAD_VIDEO');
  const d = await s.tool('YOUTUBE_MULTIPART_UPLOAD_VIDEO', { title, description, tags, categoryId, privacyStatus: 'public', videoFile });
  const v = d?.video || d?.data?.video || d;
  if (!v?.id) throw new Error('YouTube did not return a video id');
  return { ...after, url: `https://www.youtube.com/shorts/${v.id}`, privacy: v.status?.privacyStatus || 'unknown', upload: v.status?.uploadStatus || 'unknown' };
}
