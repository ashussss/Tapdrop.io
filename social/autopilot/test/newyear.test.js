import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN } from '../data/newyear.js';
import { due, build } from '../lib/newyear.js';
import { run } from '../lib/run.js';
import { BANNED } from '../lib/check.js';

test('New Year: five slots in five languages, inside each network\'s limits', () => {
  assert.equal(new Set(CAMPAIGN.map((c) => c.lang)).size, 5);
  for (const c of CAMPAIGN) {
    const all = JSON.stringify(c);
    assert.doesNotMatch(all, /[\u2013\u2014]/, c.lang); assert.doesNotMatch(all, BANNED, c.lang);
    assert.ok(c.x.length <= 280 && !/https?:/.test(c.x) && c.reply.replace(/https?:\S+/g, 'x'.repeat(23)).length <= 280, c.lang);
    assert.ok(c.facebook.length <= 500 && c.instagram.length <= 1200 && c.linkedin.length <= 1200, c.lang);
    assert.doesNotMatch(c.linkedin.replace(/https?:\S+/g, ''), /[()[\]{}@_*~|<>#\\]/, c.lang);
    assert.equal(due(c.at.slice(-1), Date.parse(`${c.at.slice(0, 10)}T06:00:00Z`)), c);
  }
});
test('New Year: posts only while there are spots, and only once', async () => {
  const now = Date.parse('2026-12-31T08:10:00Z'), sent = [], io = (recent) => ({ open: async () => ({ connected: async () => ({ facebook: true }) }), recent: async () => recent, facebook: async (s, t, m) => sent.push([t, m]) });
  const go = (left, recent = []) => run({ slot: 2, live: true, now, io: io(recent), gift: async () => left, read: async () => ({ items: [], failed: [] }), log: () => {}, packs: true });
  assert.equal((await go(5)).by, 'newyear'); assert.equal(sent[0][0], CAMPAIGN[0].facebook); assert.equal(sent[0][1].facebook.length, 1);
  assert.notEqual((await go(0)).by, 'newyear'); assert.notEqual((await go(5, [{ text: CAMPAIGN[0].facebook, at: 0 }])).by, 'newyear');
  assert.equal((await build(CAMPAIGN[4])).nets.instagram.media.pictures.length, 4);
});
