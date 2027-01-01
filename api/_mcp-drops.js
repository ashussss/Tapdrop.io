// Guest links for the MCP server (api/mcp.js). Same data shape as extension/api.js and
// src/lib/cloud.js: keep the three in step, and inside what firestore.rules allows a guest to do.
import { createHash, randomInt } from 'crypto';

const SITE = 'https://tapdrop.me';
const FILES_URL = process.env.MCP_FILES_URL || 'https://tapdrop-files.tapdrop-files-worker.workers.dev';
const DOCS = `${process.env.MCP_FIRESTORE_URL || 'https://firestore.googleapis.com'}/v1/projects/tapdropio/databases/(default)/documents/drops`;

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const randomKey = (n) => Array.from({ length: n }, () => ALPHA[randomInt(ALPHA.length)]).join('');
const SLUG = /^[a-z0-9][a-z0-9-]{2,47}$/;

export const linkFor = (slug) => `${SITE}/d/${slug}`;

/** An error whose message is safe and useful to show to the person. */
export class UserError extends Error {}

/** Link name from "https://tapdrop.me/d/my-file" or plain "my-file". */
export function slugFrom(link) {
  let s = String(link).trim();
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?tapdrop\.me\/d\/([^/?#]+)/i);
  if (m) s = m[1];
  s = s.toLowerCase();
  if (!SLUG.test(s)) throw new UserError('That is not a TapDrop file link. It should look like https://tapdrop.me/d/abc1234');
  return s;
}

const TYPES = {
  txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', html: 'text/html', htm: 'text/html', json: 'application/json',
  xml: 'application/xml', svg: 'image/svg+xml', pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', webp: 'image/webp', zip: 'application/zip', ics: 'text/calendar', mp3: 'audio/mpeg',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};
const typeOf = (name) => TYPES[name.split('.').pop().toLowerCase()] || 'application/octet-stream';

function toValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return { integerValue: String(v) };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  if (typeof v === 'object') return { mapValue: { fields: toFields(v) } };
  return { stringValue: String(v) };
}
const toFields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, toValue(v)]));
function fromValue(v) {
  if ('integerValue' in v) return Number(v.integerValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromValue);
  if ('mapValue' in v) return fromFields(v.mapValue.fields);
  return Object.values(v)[0];
}
const fromFields = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fromValue(v)]));

async function call(url, options = {}) {
  try { return await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) }); }
  catch { throw new UserError('TapDrop did not answer in time. Try again in a minute.'); }
}

/** bytes: Buffer. opts: { name?, password?, expiresAt?, maxDownloads? } */
export async function createLink(fileName, bytes, opts) {
  const type = typeOf(fileName);
  const write = (method, url, d) => call(url, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: toFields(d) }) });
  let drop, prefix;
  for (let attempt = 0; ; attempt++) {
    const slug = opts.name || randomKey(7);
    prefix = opts.password
      ? 'p' + createHash('sha256').update(`tapdrop:${slug}:${opts.password}`).digest('hex').slice(0, 40)
      : randomKey(24);
    drop = {
      slug, title: fileName, kind: 'file', hasPassword: !!opts.password, key: opts.password ? null : prefix,
      isPaid: false, price: null, priceInr: null, currency: null, feePct: null, sellerUpi: null, sellerName: null, sellerContact: null,
      expiresAt: opts.expiresAt || null, maxViews: null, maxDownloads: opts.maxDownloads || null, downloadCount: 0,
      lastDownloadedAt: null, unlocksAt: null, views: 0, lastViewedAt: null, createdAt: Date.now(), ownerUid: null, files: [], ready: false
    };
    const r = await write('POST', `${DOCS}?documentId=${slug}`, drop);
    if (r.ok) break;
    const taken = r.status === 409 || r.status === 403; // 403: the name exists, and the rules refuse to overwrite it
    if (taken && opts.name) throw new UserError(`The link name "${slug}" is taken. Try another name, or leave it out to get a random one.`);
    if (!taken || attempt >= 4) throw new UserError('TapDrop could not make a link right now. Try again in a minute.');
  }

  const up = await call(`${FILES_URL}/f/${drop.slug}/${prefix}/0`, {
    method: 'PUT', headers: { 'content-type': type, 'x-file-name': encodeURIComponent(fileName) }, body: bytes
  });
  if (!up.ok) throw new UserError('The file could not be uploaded. Try again in a minute.');
  const done = { ...drop, ready: true, files: [{ name: fileName, size: bytes.length, type, r2: true, idx: 0 }] };
  const r = await write('PATCH', `${DOCS}/${drop.slug}`, done);
  if (!r.ok) throw new UserError('The file was sent, but the link could not be saved. Try again.');
  return done;
}

/** Public facts about a link. Never includes the key that opens the file. */
export async function linkInfo(slug) {
  const r = await call(`${DOCS}/${slug}`);
  if (r.status === 404) return { status: 'not_found' };
  if (r.status === 403) return { status: 'expired_or_used_up' };
  if (!r.ok) throw new UserError('TapDrop could not check this link right now. Try again in a minute.');
  const d = fromFields((await r.json()).fields);
  if (!d.ready) return { status: 'not_found' };
  const iso = (ms) => (ms ? new Date(ms).toISOString() : null);
  return {
    status: d.unlocksAt && Date.now() < d.unlocksAt ? 'not_open_yet' : 'live',
    title: d.title,
    files: d.files.slice(0, 20).map(({ name, size }) => ({ name, size_bytes: size })),
    file_count: d.files.length,
    opens: d.views || 0,
    last_opened_at: iso(d.lastViewedAt),
    created_at: iso(d.createdAt),
    expires_at: iso(d.expiresAt),
    opens_from: iso(d.unlocksAt),
    password_protected: !!d.hasPassword,
    downloads_left: d.maxDownloads ? Math.max(0, d.maxDownloads - (d.downloadCount || 0)) : null
  };
}
