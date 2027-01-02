import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../lib/run.js';
import { news, NEWS } from '../data/news.js';

const at = (s) => Date.parse(s);

test('news: due only in its listed runs, and X fits', () => {
  assert.equal(news(3, at('2027-01-02T14:10:00Z'))?.id, 'whats-new-jan');
  assert.equal(news(2, at('2027-01-03T08:10:00Z')), null);
  assert.equal(news(3, at('2027-01-04T14:10:00Z')), null);
  for (const n of NEWS) { assert.ok(n.x.text.length <= 280); assert.doesNotMatch(n.x.text, /https?:/); }
});

test('news: takes its slot once', async () => {
  const io = { open: async () => ({ connected: async () => ({ facebook: true }) }), recent: async () => past, bufferChannels: async () => [], facebook: async () => ({}) };
  let past = [];
  const first = await run({ slot: 3, live: true, now: at('2027-01-02T14:10:00Z'), io, log: () => {}, gift: async () => 0, read: async () => ({ items: [], failed: [] }) });
  assert.equal(first.post.id, 'whats-new-jan');
  assert.equal(first.posted.facebook, 'ok');
  past = [{ text: NEWS[0].facebook.text, at: at('2027-01-02T14:10:00Z') }];
  const again = await run({ slot: 1, live: true, now: at('2027-01-03T04:10:00Z'), io, log: () => {}, gift: async () => 0, read: async () => ({ items: [], failed: [] }) });
  assert.notEqual(again.post.id, 'whats-new-jan');
});

test('news: the Short and TikTok go first, once, and only in their days', async () => {
  const { newsShort, SHORT } = await import('../data/news.js');
  const now = at('2027-01-02T16:00:00Z');
  assert.equal(newsShort([], now), SHORT);
  assert.equal(newsShort([{ text: SHORT.description }], now), null);
  assert.equal(newsShort([], at('2027-01-07T00:00:00Z')), null);
  assert.ok(SHORT.title.length <= 100);
});
