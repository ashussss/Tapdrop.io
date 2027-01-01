import test from 'node:test';
import assert from 'node:assert/strict';
import { rank, topicOf, parseFeed } from '../lib/trends.js';
import { check } from '../lib/check.js';
import { BANK, PLAY, write, prompt } from '../lib/write.js';
import { timeline } from '../lib/audio.js';
import { run } from '../lib/run.js';
import { compose } from '../lib/buffer.js';
import { pin, pins, pickBoard, lane, LANES, PINS } from '../lib/pinterest.js';
import { existsSync } from 'node:fs';
import { short, QUEUE, nextShort, feed } from '../lib/youtube.js';
import { tutorial, TUTORIALS } from '../lib/tutorials.js';
import { PAGES } from '../lib/facts.js';
import { PACKS } from '../data/packs.js';
import { next, load, SIZE, adapt } from '../lib/packs.js';
import { BANNED } from '../lib/check.js';

const now = Date.parse('2026-12-29T04:10:00Z');
const item = (title, o = {}) => ({ title, url: `https://example.com/${title.length}`, source: 'Hacker News', at: now - 864e5, votes: 10, ...o });
const TREND = { ...item('Gmail raises its attachment limit to 50 MB'), topic: 'file-sharing', score: 1, rank: 5 };
const LI = `People still split files into parts to get them through email.\n\nIf the limit really moves to 50 MB, that gets rarer. A link is still easier when the file may change later, since you can replace it.\n\n${TREND.url}\n\nhttps://tapdrop.me/large-file-transfer`;
const good = { format: 'card', topic: 'file-sharing', title: 'Email got roomier.', sub: 'A link is still easier to fix.', sheet: null, linkedin: LI, facebook: 'Still splitting files to email them? There is an easier way.\n\nhttps://tapdrop.me/large-file-transfer' };

test('every ready post passes the checks and has its own opening', () => {
  for (const p of BANK) assert.deepEqual(check(p, { fixed: true }), [], p.id);
  assert.ok(['know', 'fun'].every((k) => BANK.some((p) => p.kind === k && p.format === 'video') && BANK.some((p) => p.kind === k && p.format === 'card')));
  assert.equal(new Set(BANK.map((p) => p.facebook.split('\n')[0])).size, BANK.length);
});
test('trends: niche headlines stay, grim and off-topic ones go, repeats collapse', () => {
  const r = rank([item('WeTransfer changes its free plan'), item('WeTransfer changes its free plan', { source: 'TechCrunch' }), item('New GPU released'), item('Dropbox layoffs announced'), item('QR code menus are back', { at: now - 30 * 864e5 }), item('Dropbox idea', { url: 'http://insecure.example' })], now);
  assert.equal(r.length, 1); assert.equal(r[0].topic, 'file-sharing'); assert.equal(topicOf('Presume nothing'), null);
});
test('feeds: RSS and Atom both parse', () => {
  const [a] = parseFeed('<rss><item><title><![CDATA[Gmail &amp; Drive]]></title><link>https://a.b/c</link><pubDate>Mon, 28 Dec 2026 10:00:00 GMT</pubDate></item></rss>', 'x'), [b] = parseFeed('<feed><entry><title type="html">Slack</title><link rel="alternate" href="https://d.e/f"/><updated>2026-12-28T10:00:00Z</updated></entry></feed>', 'y');
  assert.deepEqual([a.title, a.url, b.url, a.at], ['Gmail & Drive', 'https://a.b/c', 'https://d.e/f', b.at]);
});
test('checks catch invented numbers, hype, stray links, markup and a missing source', () => {
  assert.deepEqual(check(good, { source: TREND }), []);
  const bad = (o) => check({ ...good, ...o }, { source: TREND }).join('|');
  assert.match(bad({ sub: 'Used by 90,000 teams.' }), /90000/); assert.match(bad({ title: 'A seamless link' }), /seamless/);
  assert.match(bad({ facebook: good.facebook + ' https://evil.example' }), /not allowed/); assert.match(bad({ linkedin: LI + ' (really)' }), /markup/); assert.match(bad({ linkedin: LI.replace(TREND.url, '') }), /source link/);
});
test('writer: a rejected answer is retried with the reason, a bad writer ends on the bank, a dead one too', async () => {
  const asks = []; const ask = async (t) => { asks.push(t); return asks.length === 1 ? { ...good, title: 'A seamless link' } : good; };
  const a = await write({ formats: ['card'], items: [TREND], recent: [], seed: 0, ask }); assert.equal(a.by, 'writer'); assert.match(asks[1], /rejected: remove "seamless"/);
  const b = await write({ formats: ['card'], items: [TREND], recent: [], seed: 0, ask: async () => ({ format: 'card' }) }); assert.equal(b.by, 'bank');
  const c = await write({ formats: ['video'], items: [], recent: [], seed: 0, ask: async () => { throw new Error('m: HTTP 429'); } }); assert.equal(c.by, 'bank'); assert.equal(c.post.format, 'video');
  assert.match(prompt('video', TREND, [], ['old post']), /old post/);
});
test('bank: recent posts are not repeated while others remain', async () => {
  const seen = []; for (let d = 0; d < 8; d++) { const { post } = await write({ formats: ['video'], items: [TREND], recent: seen, seed: d }); assert.ok(!seen.includes(post.facebook)); seen.push(post.facebook); }
});
test('timeline works without a voice', () => { const { L, D } = timeline(['a', 'bb', 'ccc', 'dddd', 'end'], Array(5).fill(null)); assert.equal(L.length, 5); assert.ok(D > L[4][0]); });

const io = (on, past, fail) => { const sent = []; return { sent, open: async () => ({ connected: async () => on }), recent: async () => past, person: async () => ({ urn: 'urn:li:person:x' }), linkedin: async (s, t, m, title, author) => { if (fail && !author) throw new Error('nope'); sent.push([author || 'linkedin', m.linkedin.length]); }, facebook: async (s, t, m) => { sent.push(['facebook', m.facebook.length]); }, pinterest: async () => { sent.push(['pinterest']); } }; };
const read = async () => ({ items: [TREND], failed: [] }), log = () => {};
test('run: dry by default, posts to both when live, one failure does not stop the other, no double post', async () => {
  const both = { linkedin: true, facebook: true }, base = { slot: 3, now, read, log };
  let x = io(both, []); const dry = await run({ ...base, io: x }); assert.ok(dry.dry && !x.sent.length);
  assert.deepEqual((await run({ ...base, io: x, live: true })).posted, { linkedin: 'ok', linkedin_personal: 'ok', facebook: 'ok' }); assert.equal(x.sent.length, 3);
  x = io(both, [], true); assert.deepEqual((await run({ ...base, io: x, live: true })).posted, { linkedin: 'failed: nope', linkedin_personal: 'ok', facebook: 'ok' });
  x = io(both, [{ text: '', at: now - 6e4 }]); assert.ok((await run({ ...base, io: x, live: true })).skipped); assert.equal(x.sent.length, 0);
  assert.deepEqual((await run({ ...base, io: io(both, [{ text: '', at: now - 6e4 }]), live: true, only: ['facebook'] })).posted, { facebook: 'ok' });
  await assert.rejects(run({ ...base, io: io({ linkedin: false, facebook: false }, []), live: true }), /no account is connected/);
  assert.equal((await run({ ...base, io: io({ ...both, pinterest: true }, []), live: true })).posted.pinterest, 'ok');
});
test('writer: calls Groq with the key and moves to the next model when one fails', async () => {
  const seen = [], real = globalThis.fetch; process.env.GROQ_API_KEY = 'test';
  globalThis.fetch = async (url, o) => { const b = JSON.parse(o.body); seen.push([url, o.headers.authorization, b.model]); return seen.length === 1 ? { ok: false, status: 429 } : { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(good) } }] }) }; };
  try { const r = await write({ formats: ['card'], items: [TREND], recent: [], seed: 0 }); assert.equal(r.by, 'writer'); } finally { globalThis.fetch = real; delete process.env.GROQ_API_KEY; }
  assert.deepEqual(seen.map((x) => x[2]), ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']); assert.equal(seen[0][0], 'https://api.groq.com/openai/v1/chat/completions'); assert.equal(seen[0][1], 'Bearer test');
});
test('trends: other people\'s launches are not trends', () => {
  for (const t of ['Show HN: Temp Transfer file sharing', 'Fsend \u2013 Computer-to-computer file transfer']) assert.equal(rank([item(t)], now).length, 0, t);
  assert.equal(rank([item('A file transfer tool', { url: 'https://github.com/a/b' })], now).length, 0);
  assert.equal(rank([item('Gmail: attachments get bigger', { source: 'The Verge' })], now).length, 1);
});
test('buffer: each network gets its own caption and fields', async () => {
  const post = { ...good, title: 'T' }, pics = { linkedin: [1, 2, 3, 4, 5, 6] };
  assert.equal((await compose({ service: 'linkedin' }, post, pics)).pictures.length, 6);
  const asked = [], p = await compose({ service: 'pinterest' }, post, pics, async (c, want) => { asked.push(want); return '9'; });
  assert.deepEqual(p.metadata.pinterest, { boardServiceId: '9', title: 'T | File sharing made easy', url: 'https://tapdrop.me/large-file-transfer?utm_source=pinterest&utm_medium=social' });
  assert.deepEqual(asked, ['TapDrop']); assert.equal(p.pictures.length, 1); assert.doesNotMatch(p.text, /https?:/);
  assert.equal((await compose({ service: 'instagram' }, post, { mp4: 1 })).metadata.instagram.type, 'reel');
  assert.ok((await compose({ service: 'twitter' }, post, pics)).text.length <= 280);
  assert.equal(await compose({ service: 'youtube' }, post, pics), null);
});
test('x: the Facebook caption when it fits, the title when it does not, and a link only if the post has one', async () => {
  const x = async (post) => (await compose({ service: 'twitter' }, { title: 'T', ...post }, { linkedin: [1, 2, 3, 4, 5] }));
  const link = `https://tapdrop.me/${'a'.repeat(60)}`, fits = `${'b'.repeat(250)}\n\n${link}`;
  assert.equal((await x({ facebook: fits })).text, fits); // 275 on X, which counts a link as 23
  assert.equal((await x({ facebook: `${'b'.repeat(270)}\n\n${link}` })).text, `T\n\n${link}`);
  assert.equal((await x({ facebook: 'Just for fun?' })).text, 'Just for fun?');
  assert.equal((await x({ facebook: 'New.', link })).text, `New.\n\n${link}`);
  assert.equal((await x({ facebook: 'a' })).pictures.length, 4);
});
test('know and fun posts need no link and say so to the writer', async () => {
  const p = { ...good, kind: 'fun', linkedin: 'Every computer has that one folder full of finals.\n\nWhat is your record?', facebook: 'How many finals is your record? Be honest.' };
  assert.deepEqual(check(p), []);
  assert.match(prompt('card', null, [], [], 'fun'), /not an advert/);
  assert.equal((await write({ formats: ['video'], items: [], recent: [], seed: 0, kind: 'fun', ask: async () => { throw new Error('m: HTTP 429'); } })).post.kind, 'fun');
});
test('hand-written know and fun posts: never sell, cover every slot, and take turns with the writer', async () => {
  for (const p of PLAY) assert.ok(!/tap ?drop|https?:/i.test(p.linkedin + p.facebook), p.id);
  for (const k of ['know', 'fun']) for (const f of [['video'], ['card'], ['list', 'steps', 'carousel']]) assert.ok(PLAY.filter((p) => p.kind === k && f.includes(p.format)).length >= 4, `${k} ${f}`);
  let asked = 0; const ask = async () => { asked++; throw new Error('no'); }, seen = [];
  for (const seed of [0, 2, 4, 6]) { const { post } = await write({ kind: 'fun', formats: ['video'], items: [], recent: seen, seed, ask }); assert.equal(post.kind, 'fun'); assert.ok(!seen.includes(post.facebook)); seen.push(post.facebook); }
  assert.equal(asked, 0); await write({ kind: 'fun', formats: ['video'], items: [], recent: [], seed: 1, ask }); assert.ok(asked > 0);
});

const none = { channels: async () => [] };
const yt = (videos, handle = '@tapdropme') => {
  const calls = [];
  const tool = async (slug, args) => {
    calls.push([slug, args]);
    if (slug === 'YOUTUBE_LIST_CHANNELS') return { items: [{ snippet: { customUrl: handle } }] };
    if (slug === 'YOUTUBE_LIST_CHANNEL_VIDEOS') { const i = Number(args.pageToken || 0); return { items: videos.slice(i, i + 50).map((v) => ({ snippet: v })), ...(videos.length > i + 50 && { nextPageToken: String(i + 50) }) }; }
    return { video: { id: 'abc', status: { privacyStatus: 'public', uploadStatus: 'uploaded' } } };
  };
  return { calls, open: async () => ({ connected: async () => ({ youtube: true }), tool }), upload: async (buf, name, mimetype) => ({ name, mimetype, s3key: `k${buf.length}` }) };
};
const up = (q, at = now - 2 * 864e5) => ({ title: q.title, description: q.description, publishedAt: new Date(at).toISOString() });
test('shorts: every ready video is there, with text YouTube accepts and no invented links', () => {
  assert.equal(new Set(QUEUE.map((q) => q.title)).size, 17);
  for (const q of QUEUE) {
    assert.ok(existsSync(new URL(`../shorts/${q.file}`, import.meta.url)), q.file); assert.ok(BANK.some((p) => p.id === q.post), q.post);
    assert.ok(q.title.length <= 100 && !/[<>]/.test(q.title + q.description) && q.tags.join(',').length < 450, q.file); assert.ok(!/[\u2013\u2014]/.test(q.title + q.description));
    for (const u of q.description.match(/https?:\S+/g) || []) assert.ok([...Object.values(PAGES), 'https://tapdrop.me/features/time-lock'].includes(u), u);
  }
});
test('shorts: posts the next unused one, once a day, only to our channel', async () => {
  let x = yt([up(QUEUE[0]), up(QUEUE[1])]); const r = await short({ buffer: none, live: true, now, io: x, log });
  assert.equal(r.title, QUEUE[2].title); assert.equal(r.url, 'https://www.youtube.com/shorts/abc'); assert.equal(r.readyLeft, 14);
  assert.equal(x.calls.at(-1)[1].privacyStatus, 'public');
  x = yt([up(QUEUE[0], now - 36e5)]); assert.ok((await short({ buffer: none, live: true, now, io: x, log })).skipped); assert.ok(!x.calls.some(([k]) => /UPLOAD/.test(k)));
  x = yt([]); assert.ok((await short({ buffer: none, now, io: x, log })).dry); assert.ok(!x.calls.some(([k]) => /UPLOAD/.test(k)));
  await assert.rejects(short({ buffer: none, live: true, now, io: yt([], '@someone'), log }), /not @tapdropme/);
});
test('shorts: reads past the first page, then makes new videos and never repeats a story', async () => {
  const old = [...Array(60)].map((_, i) => ({ title: `Old ${i}`, description: `Old ${i}`, publishedAt: '2026-11-01T00:00:00Z' })), film = async (p, s, l, o) => { assert.ok(o.tall); return { mp4: Buffer.from('x') }; };
  const videos = [...old, ...QUEUE.map((q) => up(q))], used = new Set(QUEUE.map((q) => BANK.find((p) => p.id === q.post).facebook));
  for (let d = 0; d < 6; d++) {
    const r = await short({ buffer: none, live: true, now: now + d * 864e5, io: yt(videos), read: async () => ({ items: [], failed: [] }), film, log });
    if (r.skipped) { assert.match(r.skipped, /nothing new/); continue; }
    assert.ok(![...used].some((t) => r.description.startsWith(t)), r.title); used.add(r.description); videos.unshift({ title: r.title, description: r.description, publishedAt: '2026-12-01T00:00:00Z' });
  }
});

test('the launch announcement reaches every channel once, with its own caption', async () => {
  const { launch } = await import('../api/launch.js');
  const sent = {}, past = [], s = { connected: async () => ({ linkedin: true, facebook: true }) };
  const io = { open: async () => s, recent: async () => past, person: async () => ({ urn: 'urn:li:person:x' }),
    bufferChannels: async () => ['linkedin', 'pinterest', 'instagram'].map((service) => ({ service })),
    bufferSend: async (c, post, media) => { sent[c.service] = await compose(c, post, media, async () => '1'); },
    linkedin: async (_, text) => { sent.linkedin_personal = { text }; }, facebook: async (_, text) => { sent.facebook = { text }; } };
  const out = await launch({ live: true, io }), { post } = await launch({});
  assert.deepEqual(Object.keys(out.posted).sort(), ['facebook', 'instagram', 'linkedin', 'linkedin_personal', 'pinterest']);
  for (const k of ['facebook', 'instagram', 'linkedin', 'pinterest']) assert.equal(sent[k].text, post[k]); // nothing cut off
  assert.equal(sent.pinterest.metadata.pinterest.url, post.store);
  assert.ok(post.title.length <= 100);
  assert.ok(!/[()[\]{}@_*~|<>\\]/.test(post.linkedin.replace(/https?:\/\/\S+/g, '')));
  past.push({ text: post.facebook });
  assert.ok((await launch({ live: true, io })).skipped);
  assert.deepEqual(Object.keys((await launch({ live: true, only: ['pinterest'], io })).posted), ['pinterest']);
});
test('pinterest: every post gets a board, a title and a description it can be found by', () => {
  for (const p of [...BANK, ...PINS]) {
    const o = pin(p), name = p.id || p.title;
    assert.ok(o.title.length <= 100 && o.title.length > 5, name); assert.ok(o.text.length <= 500 && o.text.length > 120, `${name} ${o.text.length}`);
    assert.equal((o.text.match(/#/g) || []).length, 3, name); assert.doesNotMatch(o.text, /https?:|undefined|\.\.\./, name); assert.match(o.url, /^https:\/\/tapdrop\.me/, name);
  }
  assert.equal(lane({ kind: 'fun', topic: 'qr' }).board, 'Office Humor and Remote Work'); assert.equal(lane({ kind: 'know', topic: 'chat' }).board, 'Digital Organization Ideas');
  assert.equal(lane({ topic: 'product' }).board, 'TapDrop'); assert.ok(Object.values(LANES).every((l) => l.board.length <= 50));
  assert.equal(pickBoard([{ name: 'abc' }, { name: 'TapDrop' }], 'Digital Organization Ideas').name, 'TapDrop'); assert.equal(pickBoard([{ name: 'abc' }], 'x'), null);
});
test('pinterest: targeted pins fit their pictures, one per board first, then two a day, never twice', async () => {
  for (const p of PINS) assert.deepEqual(check({ ...p, format: p.format === 'sign' ? 'card' : p.format, topic: 'product', linkedin: p.description, facebook: 'See https://tapdrop.me for more on this.' }, { fixed: true }).filter((x) => !/tapdrop.me link/.test(x)), [], p.id);
  const out = [], io = { channels: async () => [{ service: 'pinterest' }], history: async () => out.map((text) => ({ text })), send: async (c, p, m) => { assert.ok(m.linkedin[0].length > 1000); out.push(pin(p).text); } };
  assert.equal(Object.keys((await pins({ now, io })).posted).length, 8); assert.equal(out.length, 0);
  await pins({ now, io, live: true }); assert.equal(out.length, 8); assert.equal(new Set(PINS.slice(0, 8).map((p) => lane(p).board)).size, 8);
  await pins({ now, io, live: true }); assert.equal(out.length, 10);
  for (let i = 0; i < PINS.length / 2; i++) await pins({ now, io, live: true }); assert.equal(out.length, PINS.length); assert.equal(new Set(out).size, PINS.length);
  assert.ok((await pins({ now: now + 90 * 864e5, io })).done);
});
test('pinterest: every targeted pin goes through the real composer to its own board', async () => {
  for (const p of PINS) { const o = await compose({ service: 'pinterest' }, p, { linkedin: [1] }, async (c, want) => want); assert.equal(o.text, pin(p).text, p.id); assert.deepEqual(o.metadata.pinterest, { boardServiceId: lane(p).board, title: p.pinTitle, url: `${new URL(p.link).href}?utm_source=pinterest&utm_medium=social` }, p.id); }
});

test('tiktok: next unused video, once a day, only on our channel, short links, the intro first', async () => {
  const { daily, caption } = await import('../lib/tiktok.js');
  const io = (past = [], name = 'tapdropme') => { const out = []; return { out, channels: async (keep) => [{ id: '1', service: 'tiktok', name }, { id: '2', service: 'instagram', name: 'x' }].filter(keep), history: async () => past, send: async (c, post, media) => { out.push([c.service, post.facebook, media.mp4.length]); return { id: 'p' }; } }; };
  const old = (q) => ({ text: caption(q.description), at: now - 2 * 864e5 });
  assert.equal((await daily({ now, io: io(), log })).file, 'v1-wrong-price.mp4');
  let x = io(QUEUE.slice(0, 3).map(old)); const r = await daily({ live: true, now, io: x, log });
  assert.equal(r.file, 'v2-menu-qr.mp4'); assert.equal(x.out[0][0], 'tiktok'); assert.ok(x.out[0][2] > 1e5);
  for (const q of QUEUE) assert.doesNotMatch(caption(q.description), /https?:|#Shorts/i);
  x = io([{ text: 'a', at: now - 36e5 }]); assert.ok((await daily({ live: true, now, io: x, log })).skipped); assert.equal(x.out.length, 0);
  x = io(); assert.ok((await daily({ now, io: x, log })).dry); assert.equal(x.out.length, 0);
  await assert.rejects(daily({ live: true, now, io: io([], 'someone'), log }), /not tapdropme/);
  await assert.rejects(daily({ live: true, now, io: { ...io(), channels: async () => [] }, log }), /not connected/);
  const after = await daily({ live: true, now, io: io(QUEUE.map(old)), read: async () => ({ items: [], failed: [] }), film: async () => ({ mp4: Buffer.from('x') }), log });
  assert.ok(after.skipped || !after.file);
});
test('instagram: direct once connected, never twice, JPEG pages in order, only our account', async () => {
  const { instagram } = await import('../lib/publish.js'), { createCanvas } = await import('@napi-rs/canvas');
  const png = await createCanvas(40, 50).encode('png'), calls = [], files = []; let n = 0;
  const s = (username) => ({ tool: async (slug, a) => { calls.push([slug, a]); return slug === 'INSTAGRAM_GET_USER_INFO' ? { username, user_id: '7' } : { id: `c${++n}` }; } });
  const put = async (buf, name, mimetype) => { files.push([buf[0], mimetype]); return { name, mimetype, s3key: name }; };
  await instagram(s('tapdrop.me'), 'hi', { linkedin: [png, png, png] }, put);
  assert.deepEqual(files, Array(3).fill([0xff, 'image/jpeg']));
  assert.deepEqual(calls.at(-2)[1].children, ['c1', 'c2', 'c3']); assert.equal(calls.at(-1)[1].creation_id, 'c4');
  await instagram(s('tapdrop.me'), 'hi', { mp4: Buffer.from('x') }, put); assert.equal(calls.at(-2)[1].media_type, 'REELS');
  await assert.rejects(instagram(s('someone'), 'hi', { linkedin: [png] }, put), /not tapdrop\.me/);
  process.env.BUFFER_API_KEY = 'x';
  try {
    for (const direct of [true, false]) {
      const via = [], io = { open: async () => ({ connected: async () => ({ facebook: true, instagram: direct }) }), recent: async () => [], bufferChannels: async () => [{ service: 'instagram' }], bufferSend: async () => via.push('buffer'), instagram: async () => via.push('direct'), facebook: async () => {} };
      await run({ slot: 3, live: true, now, io, read: async () => ({ items: [], failed: [] }), log }); assert.deepEqual(via, [direct ? 'direct' : 'buffer']);
    }
  } finally { delete process.env.BUFFER_API_KEY; }
});
test('buffer: two accounts, each channel keeps to its own key, and one broken key does not stop the other', async () => {
  const { channels, history, send } = await import('../lib/buffer.js'), real = globalThis.fetch, seen = []; let broken = false;
  process.env.BUFFER_API_KEY = 'one'; process.env.BUFFER_API_KEY_2 = 'two';
  globalThis.fetch = async (url, o) => {
    const who = o.headers.authorization.slice(7), body = /uploads/.test(url) ? { id: 'u' } : JSON.parse(o.body), q = body.query || '';
    seen.push(who); if (broken && who === 'two') return { ok: false, status: 401, json: async () => ({}) };
    const data = /account/.test(q) ? { account: { organizations: [{ id: `org-${who}` }] } } : /channels\(/.test(q) ? { channels: [who === 'one' ? { id: '1', name: 'pratapansh', service: 'pinterest' } : { id: '2', name: 'tapdropme', service: 'tiktok' }] } : /posts\(/.test(q) ? { posts: { edges: [], pageInfo: { hasNextPage: false } } } : { createPost: { post: { id: 'p' } } };
    return { ok: true, json: async () => (/uploads/.test(url) ? { id: 'u' } : { data }) };
  };
  try {
    assert.deepEqual((await channels()).map((c) => c.service), ['pinterest']);
    const [t] = await channels((c) => c.service === 'tiktok'); assert.equal(t.organizationId, 'org-two');
    seen.length = 0; await history(t); assert.equal((await send(t, { title: 'T', facebook: 'x' }, { mp4: Buffer.from('v') })).id, 'p'); assert.ok(seen.length === 3 && seen.every((k) => k === 'two'));
    broken = true; assert.equal((await channels()).length, 1);
  } finally { globalThis.fetch = real; delete process.env.BUFFER_API_KEY; delete process.env.BUFFER_API_KEY_2; }
});
test('selling posts take turns: marketing, sales, fomo, each with a ready post for every picture and video slot', async () => {
  for (const angle of ['sales', 'fomo']) for (const format of ['card', 'video', 'list', 'steps', 'carousel']) assert.ok(BANK.some((p) => p.angle === angle && p.format === format), `${angle} ${format}`);
  const dead = async () => { throw new Error('m: HTTP 429'); };
  for (const [seed, angle] of [[0, 'marketing'], [1, 'sales'], [2, 'fomo']]) { const { post } = await write({ formats: ['video'], items: [], recent: [], seed, ask: dead }); assert.equal(post.angle || 'marketing', angle); }
  assert.match(prompt('card', null, [], [], 'promo', 'fomo'), /Never invent scarcity/);
});

test('tutorials: every video is there, with text YouTube accepts', () => {
  for (const q of TUTORIALS) {
    assert.ok(existsSync(new URL(`../tutorials/${q.file}`, import.meta.url)), q.file);
    assert.ok(q.title.length <= 100 && q.description.length < 5000 && !/[<>\u2013\u2014]/.test(q.title + q.description) && q.tags.join(',').length < 450);
    assert.match(q.description, /\n0:00 /); assert.ok(!QUEUE.some((x) => x.title === q.title));
  }
});
test('tutorials: one a week, never twice, only to our channel', async () => {
  const [q] = TUTORIALS, next = { ...q, title: 'Another tutorial' }, two = [q, next];
  let x = yt([up(QUEUE[0], now - 36e5)]); assert.equal((await tutorial({ live: true, now, io: x, log })).url, 'https://www.youtube.com/watch?v=abc');
  const [thumb, sent] = x.calls.slice(-2).reverse(); assert.equal(sent[1].title, q.title);
  assert.equal(thumb[0], 'YOUTUBE_UPDATE_THUMBNAIL'); assert.match(thumb[1].thumbnailUrl, /tutorials\/file-to-link\.png$/); assert.ok(existsSync(new URL('../tutorials/file-to-link.png', import.meta.url)));
  x = yt([]); const open = x.open; x.open = async () => { const s = await open(), tool = s.tool; return { ...s, tool: (k, a) => (k === 'YOUTUBE_UPDATE_THUMBNAIL' ? Promise.reject(new Error('403')) : tool(k, a)) }; };
  assert.equal((await tutorial({ live: true, now, io: x, log })).thumbnail, false);
  x = yt([up(q, now - 864e5)]); assert.ok((await tutorial({ live: true, now, io: x, log, queue: two })).skipped); assert.ok(!x.calls.some(([k]) => /UPLOAD/.test(k)));
  x = yt([up(q, now - 2 * 864e5)]); assert.ok((await tutorial({ live: true, now, io: x, log, queue: two })).skipped);
  x = yt([up(q, now - 7 * 864e5)]); assert.equal((await tutorial({ live: true, now, io: x, log, queue: two })).title, next.title);
  x = yt([up(q, now - 7 * 864e5)]); assert.ok((await tutorial({ live: true, now, io: x, log, queue: [q] })).skipped);
  x = yt([]); assert.ok((await tutorial({ now, io: x, log })).dry); assert.ok(!x.calls.some(([k]) => /UPLOAD/.test(k)));
  await assert.rejects(tutorial({ live: true, now, io: yt([], '@someone'), log }), /not @tapdropme/);
});

test('shorts: a used-up quota falls back to the public feed, any other error still stops', async () => {
  const quota = (message) => { const x = yt([]), open = x.open; x.open = async () => { const s = await open(), tool = s.tool; return { ...s, tool: async (n, a) => { if (/LIST/.test(n)) throw new Error(message); return tool(n, a); } }; }; return x; };
  const latest = async () => [{ title: QUEUE[0].title, text: QUEUE[0].description, at: now - 864e5 }];
  assert.equal((await short({ buffer: none, live: true, now, io: quota('quotaExceeded'), latest, log })).title, QUEUE[1].title);
  await assert.rejects(short({ buffer: none, live: true, now, io: quota('boom'), latest, log }), /boom/);
});
test('shorts: go through Buffer when YouTube is connected there', async () => {
  const sent = [], c = { service: 'youtube', name: 'TapDrop', handle: 'tapdropme' }, latest = async () => [{ title: QUEUE[0].title, text: QUEUE[0].description, at: now - 2 * 864e5 }];
  const buffer = { channels: async () => [c], history: async () => [{ text: QUEUE[1].description, at: now - 864e5 }], send: async (...a) => { sent.push(a); return { id: 'p1' }; } };
  const r = await short({ buffer, live: true, now, latest, log, io: { open: () => assert.fail('no Composio') } });
  assert.equal(r.title, QUEUE[2].title); assert.equal(r.id, 'p1'); assert.equal(r.readyLeft, 14);
  const out = await compose(c, sent[0][1], sent[0][2]); assert.equal(out.text, QUEUE[2].description); assert.equal(out.metadata.youtube.title, QUEUE[2].title); assert.equal(out.metadata.youtube.categoryId, QUEUE[2].categoryId);
  await assert.rejects(short({ buffer: { ...buffer, channels: async () => [{ ...c, name: 'Someone', handle: 'x' }] }, live: true, now, latest, log }), /not TapDrop/);
  await assert.rejects(short({ buffer, live: true, now, latest: async () => { throw new Error('feed down'); }, log }), /feed down/);
});
test('shorts: the order holds with only the newest videos, and the feed is read right', async () => {
  assert.equal(nextShort([{ title: QUEUE[9].title, text: '' }], now).file, QUEUE[10].file); assert.equal(nextShort([], Date.parse('2027-03-01')), null); assert.equal(nextShort([{ title: QUEUE.at(-1).title, text: '' }], now), null);
  const xml = `<feed><title>TapDrop</title><entry><title>&quot;Can you&quot; &amp; more</title><published>2026-12-29T08:24:49+00:00</published><media:group><media:description>Line one\nTwo</media:description></media:group></entry></feed>`;
  assert.deepEqual(await feed(async () => ({ ok: true, text: async () => xml })), [{ title: '"Can you" & more', text: 'Line one\nTwo', at: Date.parse('2026-12-29T08:24:49Z') }]);
});

test('tutorials: a used-up quota falls back to the public feed but never risks a repeat, and a tutorial does not cost the day its Short', async () => {
  const [q] = TUTORIALS, next = { ...q, title: 'Another tutorial' }, two = [q, next], v = (title, at = now - 7 * 864e5) => ({ title, text: '', at }), many = [...Array(15)].map((_, i) => v(`Short ${i}`));
  const quota = (message) => { const x = yt([]), open = x.open; x.open = async () => { const s = await open(), tool = s.tool; return { ...s, tool: async (n, a) => { if (/LIST/.test(n)) throw new Error(message); return tool(n, a); } }; }; return x; };
  const go = (list, message = 'quotaExceeded') => tutorial({ live: true, now, io: quota(message), latest: async () => list, log, queue: two });
  assert.equal((await go([v('Short')])).title, q.title); assert.equal((await go([...many.slice(1), v(q.title)])).title, next.title);
  assert.ok((await go([v(next.title)])).skipped); await assert.rejects(go(many), /could repeat/); await assert.rejects(go([], 'boom'), /boom/);
  assert.equal((await short({ buffer: none, live: true, now, io: yt([up(q, now - 36e5)]), log })).title, QUEUE[0].title);
});

test('packs: every network has its own words and its own picture or film, inside each network\'s limits', async () => {
  const { loadImage } = await import('@napi-rs/canvas'), pages = new Set(Object.values(PAGES)), openings = new Set();
  assert.equal(new Set(PACKS.map((p) => p.hook)).size, PACKS.length); // every pack opens in a different way
  for (const p of PACKS) {
    const { nets, ...post } = await load(p), all = Object.keys(SIZE).map((k) => nets[k].text), said = JSON.stringify(p);
    assert.equal(new Set(all.map((t) => t.split('\n')[0])).size, 4, p.id); all.forEach((t) => openings.add(t.split('\n')[0]));
    assert.ok(PAGES[p.topic], p.id); assert.doesNotMatch(said, /[\u2013\u2014]/, p.id); assert.doesNotMatch(said, BANNED, p.id);
    for (const u of said.match(/https?:\/\/[^\s"\\]+/g)) assert.ok(pages.has(u), u);
    assert.ok(nets.x.text.length <= 280 && !/https?:/.test(nets.x.text) && (!nets.x.reply || nets.x.reply.replace(/https?:\S+/g, 'x'.repeat(23)).length <= 280), p.id);
    assert.ok(p.linkedin.text.length <= 1300, p.id); assert.doesNotMatch(p.linkedin.text.replace(/https?:\S+/g, ''), /[()[\]{}@_*~|<>#\\]/, p.id);
    assert.ok(p.facebook.text.length <= 500 && p.instagram.text.length <= 1200 && !/https?:/.test(p.instagram.text), p.id);
    assert.equal(new Set(Object.keys(SIZE).filter((k) => nets[k].media.pictures?.length).map((k) => nets[k].media.pictures[0].toString('base64'))).size, Object.keys(SIZE).filter((k) => nets[k].media.pictures?.length).length, p.id);
    assert.ok(['linkedin', 'x', 'instagram', 'facebook'].some((k) => nets[k].media.mp4), p.id);
    for (const [k, size] of Object.entries(SIZE)) for (const b of nets[k].media.pictures || []) { const i = await loadImage(b); assert.deepEqual([i.width, i.height], size); }
    assert.equal(post.facebook, p.facebook.text);
  }
  assert.equal(openings.size, PACKS.length * 4);
});
test('packs: used once each, only in their slots, never without the memory, then the writer takes over', async () => {
  assert.equal(next([]).id, PACKS[0].id); assert.equal(next([PACKS[0].facebook.text]).id, PACKS[1].id); assert.equal(next(PACKS.map((p) => p.facebook.text)), null);
  const sent = [], io = (recent) => ({ open: async () => ({ connected: async () => ({ facebook: true, instagram: true }) }), recent, facebook: async (s, t, m) => sent.push(['facebook', t, m]), instagram: async (s, t, m) => sent.push(['instagram', t, m]) });
  const go = (slot, recent) => run({ slot, live: true, now, io: io(recent), read: async () => ({ items: [], failed: [] }), log });
  const r = await go(3, async () => []); assert.equal(r.by, 'pack'); assert.equal(sent.find((x) => x[0] === 'facebook')[1], PACKS[0].facebook.text);
  const ig = sent.find((x) => x[0] === 'instagram'); assert.equal(ig[1], PACKS[0].instagram.text); assert.ok(ig[2].mp4);
  assert.notEqual((await go(1, async () => [])).by, 'pack'); assert.notEqual((await go(3, async () => { throw new Error('down'); })).by, 'pack');
  assert.notEqual((await go(3, async () => PACKS.map((p) => ({ text: p.facebook.text, at: 0 })))).by, 'pack');
});
test('other posts are reworked per network too: X without a link, tall film for Instagram and Facebook', async () => {
  const pic = Buffer.from('p'), n = await adapt(good, { linkedin: [pic] });
  assert.doesNotMatch(n.x.text, /https?:/); assert.match(n.x.reply, /tapdrop\.me/); assert.notDeepEqual(n.facebook.media.pictures[0], pic); assert.notDeepEqual(n.x.media.pictures[0], n.facebook.media.pictures[0]);
  const v = await adapt({ ...good, x: 'Yes or no?', instagram: 'Save this.' }, { mp4: 'wide', tall: 'tall' });
  assert.deepEqual([v.x.text, v.instagram.text, v.linkedin.media.mp4, v.instagram.media.mp4, v.facebook.media.mp4], ['Yes or no?', 'Save this.', 'wide', 'tall', 'tall']);
  for (const p of BANK.filter((b) => b.format !== 'video')) assert.ok((await adapt(p, { linkedin: [pic] })).x.text.length <= 280, p.id);
  assert.match(check({ ...good, x: 'Look at this https://tapdrop.me now' }).join(), /no link/);
});
test('x: the link goes in a reply, and a refused thread still gets the post out once', async () => {
  const { send } = await import('../lib/buffer.js'), real = globalThis.fetch, inputs = []; let refuse = false, down = false; process.env.BUFFER_API_KEY = 'k';
  globalThis.fetch = async (url, o) => { if (/uploads/.test(url)) return { ok: true, json: async () => ({ id: 'u' }) }; const { input } = JSON.parse(o.body).variables; inputs.push(input); if (down) throw new Error('timeout'); return { ok: true, json: async () => ({ data: { createPost: refuse && input.metadata ? { message: 'Thread limit reached' } : { post: { id: 'p' } } } }) }; };
  const c = { id: '1', service: 'twitter', key: 'BUFFER_API_KEY', organizationId: 'o' }, go = () => send(c, { title: 'T', facebook: 'f', net: { text: 'Hook?', reply: 'Link: https://tapdrop.me' } }, { linkedin: [Buffer.from('x')] });
  try {
    await go(); assert.deepEqual(inputs[0].metadata.twitter.thread, [{ text: 'Hook?', assets: [{ image: { id: 'u' } }] }, { text: 'Link: https://tapdrop.me', assets: [] }]); assert.equal(inputs[0].text, 'Hook?');
    refuse = true; inputs.length = 0; await go(); assert.equal(inputs.length, 2); assert.equal(inputs[1].metadata, undefined); assert.equal(inputs[1].assets.length, 1);
    down = true; inputs.length = 0; await assert.rejects(go(), /timeout/); assert.equal(inputs.length, 1); // unknown outcome: never post twice
  } finally { globalThis.fetch = real; delete process.env.BUFFER_API_KEY; }
});
test('linkedin: pages go as a document, and as pictures when that is refused', async () => {
  const { linkedin, pdf } = await import('../lib/publish.js'), { createCanvas } = await import('@napi-rs/canvas'), png = await createCanvas(40, 50).encode('png'), real = globalThis.fetch, made = [];
  const doc = await pdf([png, png]); assert.match(doc.toString('latin1'), /^%PDF-1\.4[\s\S]*\/Count 2[\s\S]*%%EOF$/);
  globalThis.fetch = async (u) => ({ ok: true, status: 200, json: async () => ({ new_presigned_url: 'https://x', key: 'k' }) }); process.env.COMPOSIO_API_KEY = 'x';
  const s = (ok) => ({ linkedin: async (m, e, b) => { if (/^documents\?/.test(e)) { if (!ok) throw new Error('403'); return { data: { value: { uploadUrl: 'https://u', document: 'urn:li:document:1' } } }; } if (/^documents\//.test(e)) return { data: { status: 'AVAILABLE' } }; made.push(b.content.media.id); return { headers: {} }; }, tool: async (k, a) => { made.push(a.images.length); } });
  try { await linkedin(s(true), 'hi', { linkedin: [png, png] }, 'T'); await linkedin(s(false), 'hi', { linkedin: [png, png] }, 'T'); } finally { globalThis.fetch = real; delete process.env.COMPOSIO_API_KEY; }
  assert.deepEqual(made, ['urn:li:document:1', 2]);
});

test('shorts: when the Buffer plan refuses YouTube, Composio posts it', async () => {
  const c = { service: 'youtube', name: 'TapDrop' }, latest = async () => [];
  const buffer = (message) => ({ channels: async () => [c], history: async () => [], send: async () => { throw new Error(message); } });
  const x = yt([]), r = await short({ buffer: buffer('Buffer post: Automatic publishing to YouTube is not available on the Free plan right now.'), live: true, now, io: x, latest, log });
  assert.equal(r.via, 'composio'); assert.ok(x.calls.some(([k]) => /UPLOAD/.test(k)));
  await assert.rejects(short({ buffer: buffer('boom'), live: true, now, io: yt([]), latest, log }), /boom/);
});
test('publish: our own Google app is used for YouTube only when its auth config is set', async () => {
  const { open } = await import('../lib/publish.js'), real = globalThis.fetch, bodies = []; process.env.COMPOSIO_API_KEY = 'ak';
  globalThis.fetch = async (url, o) => { bodies.push(JSON.parse(o.body)); return { ok: true, json: async () => ({ session_id: 's' }) }; };
  try { await open(); process.env.COMPOSIO_YOUTUBE_AUTH_CONFIG = 'ac_1 '; await open(); } finally { globalThis.fetch = real; delete process.env.COMPOSIO_API_KEY; delete process.env.COMPOSIO_YOUTUBE_AUTH_CONFIG; }
  assert.equal('auth_configs' in bodies[0], false); assert.deepEqual(bodies[1].auth_configs, { youtube: 'ac_1' });
});
