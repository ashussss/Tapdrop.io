// Tapdrop link store.
// Cloud: metadata in Firestore, bytes in Cloudflare R2 (see cloud.js), so a link opens on every device.
// Local: IndexedDB, only read for old links that were saved in this browser.
import * as cloud from './cloud.js';
import { track } from './analytics.js';

const GB = 1024 ** 3, MB = 1024 ** 2;
export const FREE_QUOTA = 1 * GB;   // total storage per Free account
export const PRO_QUOTA = 10 * GB;   // total storage per Pro account
export const FILE_LIMIT = 100 * MB; // per-file cap (Cloudflare Workers free plan body limit)
export const GUEST_LIMIT = 25 * MB; // per link without an account
export const MAX_FILES = 200;      // per link (firestore.rules)
export const quotaFor = (isPro) => (isPro ? PRO_QUOTA : FREE_QUOTA);
// kept for older imports
export const FREE_LIMIT = FREE_QUOTA;
export const PRO_FILE_LIMIT = FILE_LIMIT;

const isBrowser = typeof window !== 'undefined';
export const isCloud = () => true;

// ---------- IndexedDB fallback ----------
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('tapdrop', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('drops', { keyPath: 'slug' });
      r.result.createObjectStore('blobs');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(store, mode, fn) {
  const d = await idb();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out);
    t.onerror = () => rej(t.error);
  });
}
const local = {
  get: (slug) => tx('drops', 'readonly', (s) => s.get(slug)),
  put: (drop) => tx('drops', 'readwrite', (s) => s.put(drop)),
  del: (slug) => tx('drops', 'readwrite', (s) => s.delete(slug)),
  all: () => tx('drops', 'readonly', (s) => s.getAll()),
  putBlob: (key, blob) => tx('blobs', 'readwrite', (s) => s.put(blob, key)),
  getBlob: (key) => tx('blobs', 'readonly', (s) => s.get(key)),
  delBlob: (key) => tx('blobs', 'readwrite', (s) => s.delete(key))
};

// ---------- helpers ----------
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
export function randomSlug(n = 7) {
  let s = '';
  for (const x of crypto.getRandomValues(new Uint8Array(n))) s += ALPHA[x % ALPHA.length];
  return s;
}
export function cleanSlug(s = '') {
  return s.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}
export async function hashPassword(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tapdrop:' + pw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function kindOf(type = '', name = '') {
  const ext = name.split('.').pop().toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (['csv', 'tsv'].includes(ext)) return 'csv';
  if (['html', 'htm'].includes(ext)) return 'html';
  if (['json', 'txt', 'md', 'js', 'jsx', 'ts', 'tsx', 'py', 'css', 'xml', 'yml', 'yaml', 'sql', 'sh', 'java', 'c', 'cpp', 'go', 'rs', 'rb', 'php', 'log'].includes(ext) || type.startsWith('text/')) return 'text';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
  if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'odt', 'ods', 'odp'].includes(ext)) return 'office';
  return 'other';
}
import { SITE_URL as SITE } from '../site/content.js';
export { SITE };
export const linkFor = (slug) => `${isBrowser ? window.location.origin : SITE}/d/${slug}`;

// Links a guest (not signed in) made in this browser, so "My links" can show them.
const guestSlugs = () => { try { return JSON.parse(localStorage.getItem('td_guest') || '[]'); } catch { return []; } };
const addGuest = (slug) => localStorage.setItem('td_guest', JSON.stringify([slug, ...guestSlugs().filter((s) => s !== slug)].slice(0, 200)));
/** Takes a guest link off the list in this browser. The link itself keeps working. */
export const dropGuest = (slug) => localStorage.setItem('td_guest', JSON.stringify(guestSlugs().filter((s) => s !== slug)));

export async function slugTaken(slug) {
  if (await local.get(slug).catch(() => null)) return true;
  try { return await cloud.exists(slug); } catch { return false; }
}

/** files: File[]; opts: { slug, title, password, expiresAt, maxViews, maxDownloads, unlocksAt, kind, paid } */
export async function createDrop(files, opts, onProgress = () => {}) {
  let slug = opts.slug;
  if (slug) {
    if (await slugTaken(slug)) throw Object.assign(new Error(`"${slug}" is taken. Try another name.`), { status: 409 });
  } else {
    do { slug = randomSlug(); } while (await slugTaken(slug));
  }
  const d = await cloud.create(files, { ...opts, slug }, onProgress);
  if (!d.ownerUid) addGuest(slug);
  track('link_created', { kind: opts.kind || 'file', paid: !!opts.paid });
  return d;
}

async function withLocalUrls(l) {
  const files = await Promise.all(l.files.map(async (f) => {
    const b = await local.getBlob(f.path);
    return { ...f, url: b ? URL.createObjectURL(b) : null };
  }));
  return { ...l, files };
}

/** Viewer lookup. Returns { status: 'ok'|'timelocked'|'paywall'|'locked'|'wrong'|'expired'|'missing', drop }. */
export async function openDrop(slug, password, opts) {
  const l = await local.get(slug).catch(() => null);
  if (l) {
    if ((l.expiresAt && Date.now() > l.expiresAt) || (l.maxViews && l.views >= l.maxViews)) return { status: 'expired', drop: l };
    if (l.passwordHash) {
      if (!password) return { status: 'locked', drop: l };
      if ((await hashPassword(password)) !== l.passwordHash) return { status: 'wrong', drop: l };
    }
    await local.put({ ...l, views: (l.views || 0) + 1, lastViewedAt: Date.now() });
    return { status: 'ok', drop: await withLocalUrls(l) };
  }
  return cloud.open(slug, password, opts);
}

// ---------- paid links (UPI, trust-based for now; see cloud.js) ----------
export const payForDrop = (slug, id) => cloud.pay(slug, id);
export const newOrderId = () => cloud.randomKey(20);
export const dropPayments = (slug) => cloud.payments(slug);
export const setDropPrice = (drop, paid) => cloud.setPrice(drop, paid);

export const dropStats = (slug) => cloud.stats(slug);
export const isTimeLocked = cloud.isTimeLocked;
export const takeDownload = (drop) => cloud.takeDownload(drop);
export const downloadsLeft = cloud.downloadsLeft;

export async function updateDrop(drop, patch) {
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    const p = { ...patch };
    if ('password' in p) { p.passwordHash = p.password ? await hashPassword(p.password) : null; p.hasPassword = !!p.password; delete p.password; }
    return local.put({ ...l, ...p });
  }
  return cloud.update(drop, patch);
}

export async function replaceFiles(drop, files, append = false, quota = FREE_QUOTA) {
  const empty = files.find((f) => !f.size);
  if (empty) throw new Error(`"${empty.name}" is empty. Pick a file with something in it.`);
  if (files.some((f) => f.size > FILE_LIMIT)) throw new Error('Each file can be at most 100 MB.');
  if (files.length + (append ? drop.files.length : 0) > MAX_FILES) throw new Error(`One link can hold ${MAX_FILES} files.`);
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    const added = [];
    for (const [i, f] of files.entries()) {
      const key = `${drop.slug}/${Date.now()}-${i}`;
      await local.putBlob(key, f);
      added.push({ name: f.name, size: f.size, type: f.type, path: key });
    }
    const nf = append ? [...l.files, ...added] : added;
    return local.put({ ...l, files: nf, kind: nf.length > 1 ? 'album' : 'file', version: (l.version || 1) + 1, updatedAt: Date.now() });
  }
  const sum = (list) => list.reduce((a, f) => a + (f.size || 0), 0);
  const after = (await storageUsed()) + sum(files) - (append ? 0 : sum(drop.files));
  if (after > quota) throw new Error('Not enough space left for this file. Delete old links first, or upgrade.');
  return cloud.replace(drop, files, append);
}

export async function deleteDrop(drop) {
  if (drop.storage === 'local') {
    for (const f of drop.files) await local.delBlob(f.path);
    await local.del(drop.slug);
  } else {
    await cloud.remove(drop);
  }
  dropGuest(drop.slug);
}

export async function listMyDrops(user, onLocal) {
  const mine = new Map();
  for (const d of await local.all().catch(() => [])) mine.set(d.slug, d);
  const sorted = () => [...mine.values()].sort((a, b) => b.createdAt - a.createdAt);
  onLocal && onLocal(sorted());
  const jobs = guestSlugs().filter((s) => !mine.has(s)).map((s) =>
    cloud.stats(s).then((r) => { if (r.status === 'ok' && r.d.slug) mine.set(s, { ...r.d, storage: 'cloud', guest: true }); else if (r.status === 'missing') dropGuest(s); })
  );
  if (user) jobs.push(cloud.mine().then((list) => list.forEach((d) => mine.set(d.slug, d))).catch((e) => console.warn(e)));
  await Promise.all(jobs);
  return sorted().filter((d) => !d.profile); // "My page" is not a file link
}

/** Bytes the signed-in user already stores across all their links. */
export async function storageUsed() {
  const list = await cloud.mine();
  return list.reduce((a, d) => a + (d.files || []).reduce((x, f) => x + (f.size || 0), 0), 0);
}
