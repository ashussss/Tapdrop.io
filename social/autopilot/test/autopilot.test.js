import test from 'node:test';
import assert from 'node:assert/strict';
import { rank, topicOf, parseFeed } from '../lib/trends.js';
import { check } from '../lib/check.js';
import { BANK, PLAY, KINDS, write, prompt } from '../lib/write.js';
import { timeline } from '../lib/audio.js';
import { run } from '../lib/run.js';
import { compose } from '../lib/buffer.js';

const now = Date.parse('2026-12-29T04:10:00Z');
const item = (title, o = {}) => ({ title, url: `https://example.com/${title.length}`, source: 'Hacker News', at: now - 864e5, votes: 10, ...o });
const TREND = { ...item('Gmail raises its attachment limit to 50 MB'), topic: 'file-sharing', score: 1, rank: 5 };
const LI = `People still split files into parts to get them through email.\n\nIf the limit really moves to 50 MB, that gets rarer. A link is still easier when the file may change later, since you can replace it.\n\n${TREND.url}\n\nhttps://tapdrop.me/large-file-transfer`;
const good = { format: 'card', topic: 'file-sharing', title: 'Email got roomier.', sub: 'A link is still easier to fix.', sheet: null, linkedin: LI, facebook: 'Still splitting files to email them? There is an easier way.\n\nhttps://tapdrop.me/large-file-transfer' };

test('every ready post passes the checks and has its own opening', () => {
  for (const p of BANK) assert.deepEqual(check(p, { fixed: true }), [], p.id);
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
  assert.deepEqual((await compose({ service: 'pinterest' }, post, pics, async () => '9')).metadata.pinterest, { boardServiceId: '9', title: 'T', url: 'https://tapdrop.me/large-file-transfer' });
  assert.equal((await compose({ service: 'instagram' }, post, { mp4: 1 })).metadata.instagram.type, 'reel');
  assert.ok((await compose({ service: 'twitter' }, post, pics)).text.length <= 280);
  assert.equal(await compose({ service: 'youtube' }, post, pics), null);
});

test('play posts: pass the checks, never sell, open differently, and every slot has some of each kind', () => {
  for (const p of PLAY) assert.deepEqual(check(p, { fixed: true }), [], p.id);
  assert.equal(new Set(PLAY.map((p) => p.facebook.split('\n')[0].slice(0, 60))).size, PLAY.length);
  for (const k of ['fun', 'learn', 'talk']) for (const f of [['video'], ['card'], ['list', 'steps', 'carousel']]) assert.ok(PLAY.filter((p) => p.kind === k && f.includes(p.format)).length >= 3, `${k} ${f}`);
  assert.match(check({ ...PLAY[0], facebook: 'Try Tapdrop today, it is a nice little tool.' }, { fixed: true }).join(), /must not mention/);
});
test('play posts: one post in four sells, a day never has the same kind twice, unused ones go first, the writer is held to its fact', async () => {
  const kinds = [...Array(8)].map((_, d) => [1, 2, 3].map((s) => KINDS[(d + s) % 4])); assert.equal(kinds.flat().filter((k) => k === 'product').length, 6);
  for (const d of kinds) assert.equal(new Set(d).size, 3);
  const none = async () => { throw new Error('should not be asked'); }, seen = [];
  for (let d = 0; d < 3; d++) { const { post, by } = await write({ kind: 'talk', formats: ['video'], items: [], recent: seen, seed: d * 4, ask: none }); assert.equal(by, 'bank'); assert.ok(!seen.includes(post.facebook)); seen.push(post.facebook); }
  const all = PLAY.map((p) => p.facebook), asked = []; const r = await write({ kind: 'learn', formats: ['card'], items: [], recent: all, seed: 0, ask: async (t) => { asked.push(t); return { format: 'card', topic: 'qr', title: 'Old and square', sub: asked.length === 1 ? 'Used 900 times.' : 'From 1994.', sheet: null, linkedin: 'The square on the cafe table was made to track car parts in a factory. Did you know that?', facebook: 'That square on the table? It was made for car parts.' }; } });
  assert.equal(r.by, 'writer'); assert.equal(asked.length, 2); assert.match(asked[1], /900/); assert.equal(r.post.kind, 'learn');
});
