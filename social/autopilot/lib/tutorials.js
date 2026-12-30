// One full-length tutorial a week on the Tapdrop YouTube channel, from the ready videos in tutorials/.
// Like the Shorts, the channel's own uploads are the memory, matched by title.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { channel, uploads, nextReady, feed } from './youtube.js';
import * as pages from './publish.js';

export const TUTORIALS = JSON.parse(readFileSync(new URL('../data/tutorials.json', import.meta.url)));
const DAY = 864e5;
// YouTube fetches the thumbnail itself, so it needs a public address. The repo is public.
const THUMBS = process.env.THUMBNAIL_BASE || 'https://raw.githubusercontent.com/ashussss/tapdrop.io/claude/project-thread-7gtavf/social/autopilot/tutorials/';

export async function tutorial({ live = false, force = false, now = Date.now(), log = console.log, io = pages, latest = feed, queue = TUTORIALS }) {
  const s = await io.open(), on = await s.connected();
  if (!on.youtube) { if (live) throw new Error('YouTube is not connected yet'); log('YouTube is not connected yet'); }
  // Reading and uploading have separate quotas. When reading is used up, the public feed stands in, but it holds only 15 videos.
  let newest = false;
  const past = !on.youtube ? [] : await channel(s).then(() => uploads(s)).catch((e) => { if (!/quota/i.test(e.message)) throw e; log('YouTube quota used up, reading the public feed'); newest = true; return latest(); });
  const lastUp = queue.findLastIndex((q) => !nextReady(past, [q]));
  if (newest && lastUp < 0 && past.length >= 15) throw new Error('quota used up, and no tutorial is among the newest videos, so posting could repeat one');
  // Later runs the same day, and on Friday and Saturday, retry one that failed (YouTube quota, for one). This keeps it to one a week.
  const last = past.find((v) => queue.some((q) => !nextReady([v], [q])));
  if (live && !force && last && last.at > now - 4 * DAY) return { skipped: 'a tutorial went up in the last 4 days' };
  const item = newest ? queue[lastUp + 1] : nextReady(past, queue);
  if (!item) return { skipped: 'no tutorial is ready' };
  const { file, title, description, tags, categoryId } = item, left = queue.filter((q) => nextReady(past, [q])).length;
  if (!live) return { title, description, tags, readyLeft: left, dry: true };
  const videoFile = await io.upload(await readFile(new URL(`../tutorials/${file}`, import.meta.url)), file, 'video/mp4', 'youtube', 'YOUTUBE_MULTIPART_UPLOAD_VIDEO');
  const d = await s.tool('YOUTUBE_MULTIPART_UPLOAD_VIDEO', { title, description, tags, categoryId, privacyStatus: 'public', videoFile });
  const v = d?.video || d?.data?.video || d;
  if (!v?.id) throw new Error('YouTube did not return a video id');
  // Only a phone-verified channel may have its own thumbnails. Without one the video is still fine, so never fail here.
  let thumbnail = true;
  try { await s.tool('YOUTUBE_UPDATE_THUMBNAIL', { videoId: v.id, thumbnailUrl: THUMBS + file.replace(/\.mp4$/, '.png') }); } catch (e) { thumbnail = false; log(`thumbnail not set: ${e.message}`); }
  return { title, thumbnail, readyLeft: left - 1, url: `https://www.youtube.com/watch?v=${v.id}`, privacy: v.status?.privacyStatus || 'unknown', upload: v.status?.uploadStatus || 'unknown' };
}
