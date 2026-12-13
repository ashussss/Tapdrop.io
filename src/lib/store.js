// Tapdrop link store.
// Cloud: files go straight from the browser to Vercel Blob; link metadata lives
// behind /api/drops (password checked on the server). Local: IndexedDB in this
// browser, used only when the API cannot be reached (e.g. plain `vite dev`).
import { upload } from '@vercel/blob/client';
import { auth } from './firebase.js';

export const FREE_LIMIT = 5 * 1024 * 1024; // 5 MB total on Free
export const PRO_FILE_LIMIT = 100 * 1024 * 1024; // per-file cap the server accepts today

const isBrowser = typeof window !== 'undefined';
let cloudOk = true;
export const isCloud = () => cloudOk;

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

// edit keys for links made in this browser (lets guests manage their links)
const keys = () => JSON.parse(localStorage.getItem('td_keys') || '{}');
const saveKey = (slug, k) => localStorage.setItem('td_keys', JSON.stringify({ ...keys(), [slug]: k }));
const dropKey = (slug) => { const k = keys(); delete k[slug]; localStorage.setItem('td_keys', JSON.stringify(k)); };

async function api(path, { method = 'GET', body, headers = {}, drop } = {}) {
  const h = { ...headers };
  if (body) h['Content-Type'] = 'application/json';
  if (drop && keys()[drop]) h['x-edit-key'] = keys()[drop];
  const u = auth?.currentUser;
  if (u) h.Authorization = `Bearer ${await u.getIdToken()}`;
  const r = await fetch(`/api/drops${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const ct = r.headers.get('content-type') || '';
  if (!ct.includes('json')) { const e = new Error('API unavailable'); e.offline = true; throw e; }
  const data = await r.json();
  if (!r.ok) { const e = new Error(data.error || `Error ${r.status}`); e.status = r.status; e.data = data; throw e; }
  return data;
}

async function uploadAll(files, onProgress) {
  const total = files.reduce((a, f) => a + f.size, 0) || 1;
  let done = 0;
  const out = [];
  const folder = randomSlug(10);
  for (const f of files) {
    const res = await upload(`drops/${folder}/${f.name.replace(/[^\w.-]+/g, '_')}`, f, {
      access: 'public',
      handleUploadUrl: '/api/upload',
      contentType: f.type || undefined,
      onUploadProgress: (p) => onProgress((done + p.loaded) / total)
    });
    done += f.size;
    out.push({ name: f.name, size: f.size, type: f.type, url: res.url });
  }
  return out;
}

// ---------- API ----------
export async function slugTaken(slug) {
  if (await local.get(slug)) return true;
  try { return (await api(`?slug=${encodeURIComponent(slug)}&exists=1`)).exists; } catch { return false; }
}

/** files: File[]; opts: { slug, title, password, expiresAt, maxViews, kind } */
export async function createDrop(files, opts, onProgress = () => {}) {
  if (cloudOk) {
    try {
      const uploaded = await uploadAll(files, onProgress);
      const d = await api('', { method: 'POST', body: { ...opts, files: uploaded } });
      saveKey(d.slug, d.editKey);
      onProgress(1);
      return d;
    } catch (e) {
      if (e.status && e.status < 500) throw e; // real validation error (taken name etc.)
      console.warn('Cloud unavailable, saving in this browser only:', e.message);
      cloudOk = false;
    }
  }
  const slug = opts.slug || randomSlug();
  const out = [];
  for (const [i, f] of files.entries()) {
    const key = `${slug}/${Date.now()}-${i}`;
    await local.putBlob(key, f);
    out.push({ name: f.name, size: f.size, type: f.type, path: key });
    onProgress((i + 1) / files.length);
  }
  const drop = {
    slug, title: opts.title || (files.length === 1 ? files[0].name : `${files.length} files`),
    kind: opts.kind || (files.length > 1 ? 'album' : 'file'),
    passwordHash: opts.password ? await hashPassword(opts.password) : null,
    hasPassword: !!opts.password, expiresAt: opts.expiresAt || null, maxViews: opts.maxViews || null,
    views: 0, lastViewedAt: null, createdAt: Date.now(), files: out, storage: 'local'
  };
  await local.put(drop);
  return drop;
}

async function withLocalUrls(l) {
  const files = await Promise.all(l.files.map(async (f) => {
    const b = await local.getBlob(f.path);
    return { ...f, url: b ? URL.createObjectURL(b) : null };
  }));
  return { ...l, files };
}

/**
 * Viewer lookup. Returns { status: 'ok'|'locked'|'wrong'|'expired'|'missing', drop }.
 * Counts a view when the files are actually shown.
 */
export async function openDrop(slug, password) {
  const l = await local.get(slug);
  if (l) {
    if ((l.expiresAt && Date.now() > l.expiresAt) || (l.maxViews && l.views >= l.maxViews)) return { status: 'expired', drop: l };
    if (l.passwordHash) {
      if (!password) return { status: 'locked', drop: l };
      if ((await hashPassword(password)) !== l.passwordHash) return { status: 'wrong', drop: l };
    }
    await local.put({ ...l, views: (l.views || 0) + 1, lastViewedAt: Date.now() });
    return { status: 'ok', drop: await withLocalUrls(l) };
  }
  try {
    const headers = password ? { 'x-drop-password': password } : {};
    const d = await api(`?slug=${encodeURIComponent(slug)}&view=1`, { headers });
    return { status: d.locked ? 'locked' : 'ok', drop: d };
  } catch (e) {
    if (e.status === 401) return { status: 'wrong' };
    if (e.status === 410) return { status: 'expired', drop: e.data };
    return { status: 'missing' };
  }
}

export async function updateDrop(drop, patch) {
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    const p = { ...patch };
    if ('password' in p) { p.passwordHash = p.password ? await hashPassword(p.password) : null; p.hasPassword = !!p.password; delete p.password; }
    return local.put({ ...l, ...p });
  }
  return api(`?slug=${drop.slug}`, { method: 'PATCH', body: patch, drop: drop.slug });
}

export async function replaceFiles(drop, files, append = false) {
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    const added = [];
    for (const [i, f] of files.entries()) {
      const key = `${drop.slug}/${Date.now()}-${i}`;
      await local.putBlob(key, f);
      added.push({ name: f.name, size: f.size, type: f.type, path: key });
    }
    const nf = append ? [...l.files, ...added] : added;
    return local.put({ ...l, files: nf, kind: nf.length > 1 ? 'album' : 'file' });
  }
  const added = await uploadAll(files, () => {});
  return api(`?slug=${drop.slug}`, { method: 'PATCH', body: { files: append ? [...drop.files, ...added] : added }, drop: drop.slug });
}

export async function deleteDrop(drop) {
  if (drop.storage === 'local') {
    for (const f of drop.files) await local.delBlob(f.path);
    await local.del(drop.slug);
  } else {
    await api(`?slug=${drop.slug}`, { method: 'DELETE', drop: drop.slug });
  }
  dropKey(drop.slug);
}

export async function listMyDrops(user, onLocal) {
  const mine = new Map();
  for (const d of await local.all()) mine.set(d.slug, d);
  const sorted = () => [...mine.values()].sort((a, b) => b.createdAt - a.createdAt);
  onLocal && onLocal(sorted());
  const jobs = Object.keys(keys()).filter((s) => !mine.has(s)).map((s) =>
    api(`?slug=${s}&owner=1`, { drop: s }).then((d) => mine.set(s, d)).catch((e) => { if (e.status === 404) dropKey(s); })
  );
  if (user) jobs.push(api('?mine=1').then((r) => r.drops.forEach((d) => mine.set(d.slug, d))).catch(() => {}));
  await Promise.all(jobs);
  return sorted();
}
