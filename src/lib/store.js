// Tapdrop link store.
// Cloud mode: Firestore (metadata) + Firebase Storage (bytes) on the tapdropio project.
// Local mode: IndexedDB in this browser, used automatically when the cloud is not reachable
// (e.g. Firestore/Storage not enabled yet or rules deny writes).
import { db, storage } from './firebase.js';
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, increment, getCountFromServer
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

export const FREE_LIMIT = 5 * 1024 * 1024; // 5 MB total on Free
export const PRO_FILE_LIMIT = 10 * 1024 * 1024 * 1024; // 10 GB per file on Pro

const withTimeout = (p, ms = 12000) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

const isBrowser = typeof window !== 'undefined';
let cloudOk = isBrowser && sessionStorage.getItem('td_cloud') !== 'off' && !!db && !!storage;
export const isCloud = () => cloudOk;
function cloudDown(err) {
  console.warn('Tapdrop cloud unavailable, switching to local mode:', err?.message || err);
  cloudOk = false;
  sessionStorage.setItem('td_cloud', 'off');
}

// ---------- IndexedDB ----------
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
  const a = crypto.getRandomValues(new Uint8Array(n));
  for (const x of a) s += ALPHA[x % ALPHA.length];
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
  if (['json', 'txt', 'md', 'js', 'jsx', 'ts', 'tsx', 'py', 'html', 'css', 'xml', 'yml', 'yaml', 'sql', 'sh', 'java', 'c', 'cpp', 'go', 'rs', 'rb', 'php', 'log'].includes(ext) || type.startsWith('text/')) return 'text';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
  if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'odt', 'ods', 'odp'].includes(ext)) return 'office';
  return 'other';
}
export const SITE = 'https://tapdrop-dusky.vercel.app';
export const linkFor = (slug) => `${isBrowser ? window.location.origin : SITE}/d/${slug}`;

// ---------- API ----------
export async function slugTaken(slug) {
  if (await local.get(slug)) return true;
  if (cloudOk) {
    try { return (await withTimeout(getDoc(doc(db, 'drops', slug)), 4000)).exists(); } catch { /* ignore */ }
  }
  return false;
}

/**
 * files: File[]; opts: { slug, title, password, expiresAt, maxViews, kind, owner }
 * onProgress(0..1)
 */
export async function createDrop(files, opts, onProgress = () => {}) {
  const slug = opts.slug || randomSlug();
  const base = {
    slug,
    title: opts.title || (files.length === 1 ? files[0].name : `${files.length} files`),
    kind: opts.kind || (files.length > 1 ? 'album' : 'file'),
    passwordHash: opts.password ? await hashPassword(opts.password) : null,
    expiresAt: opts.expiresAt || null,
    maxViews: opts.maxViews || null,
    views: 0,
    lastViewedAt: null,
    ownerUid: opts.owner?.uid || null,
    ownerKey: getDeviceKey(),
    createdAt: Date.now()
  };
  if (cloudOk) {
    try {
      const total = files.reduce((a, f) => a + f.size, 0) || 1;
      let done = 0;
      const out = [];
      for (const f of files) {
        const path = `drops/${slug}/${Date.now()}-${f.name.replace(/[^\w.-]+/g, '_')}`;
        const task = uploadBytesResumable(ref(storage, path), f, { contentType: f.type || 'application/octet-stream' });
        await withTimeout(new Promise((res, rej) => {
          task.on('state_changed', (s) => onProgress((done + s.bytesTransferred) / total), rej, res);
        }), Math.max(15000, f.size / 50));
        done += f.size;
        out.push({ name: f.name, size: f.size, type: f.type, path, url: await getDownloadURL(ref(storage, path)) });
      }
      const drop = { ...base, files: out, storage: 'cloud' };
      await withTimeout(setDoc(doc(db, 'drops', slug), drop), 8000);
      onProgress(1);
      rememberMine(slug);
      return drop;
    } catch (e) {
      cloudDown(e);
    }
  }
  const out = [];
  for (const [i, f] of files.entries()) {
    const key = `${slug}/${i}`;
    await local.putBlob(key, f);
    out.push({ name: f.name, size: f.size, type: f.type, path: key });
    onProgress((i + 1) / files.length);
  }
  const drop = { ...base, files: out, storage: 'local' };
  await local.put(drop);
  rememberMine(slug);
  return drop;
}

export async function getDrop(slug) {
  const l = await local.get(slug);
  if (l) {
    const files = await Promise.all(l.files.map(async (f) => {
      const b = await local.getBlob(f.path);
      return { ...f, url: b ? URL.createObjectURL(b) : null };
    }));
    return { ...l, files };
  }
  if (db) {
    try {
      const s = await withTimeout(getDoc(doc(db, 'drops', slug)), 8000);
      if (s.exists()) return s.data();
    } catch (e) { console.warn(e); }
  }
  return null;
}

export async function recordView(drop) {
  const patch = { views: (drop.views || 0) + 1, lastViewedAt: Date.now() };
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    if (l) await local.put({ ...l, ...patch });
  } else {
    try { await updateDoc(doc(db, 'drops', drop.slug), { views: increment(1), lastViewedAt: patch.lastViewedAt }); } catch (e) { console.warn(e); }
  }
}

export async function updateDrop(drop, patch) {
  if (drop.storage === 'local') {
    const l = await local.get(drop.slug);
    await local.put({ ...l, ...patch });
  } else {
    await withTimeout(updateDoc(doc(db, 'drops', drop.slug), patch));
  }
}

export async function replaceFiles(drop, files, append = false) {
  const added = [];
  if (drop.storage === 'local') {
    const start = Date.now();
    for (const [i, f] of files.entries()) {
      const key = `${drop.slug}/${start}-${i}`;
      await local.putBlob(key, f);
      added.push({ name: f.name, size: f.size, type: f.type, path: key });
    }
  } else {
    for (const f of files) {
      const path = `drops/${drop.slug}/${Date.now()}-${f.name.replace(/[^\w.-]+/g, '_')}`;
      await uploadBytesResumable(ref(storage, path), f, { contentType: f.type });
      added.push({ name: f.name, size: f.size, type: f.type, path, url: await getDownloadURL(ref(storage, path)) });
    }
  }
  const raw = drop.storage === 'local' ? (await local.get(drop.slug)).files : drop.files;
  const nextFiles = append ? [...raw, ...added] : added;
  const kind = nextFiles.length > 1 ? 'album' : drop.kind === 'album' ? 'file' : drop.kind;
  await updateDrop(drop, { files: nextFiles, kind });
  return nextFiles;
}

export async function deleteDrop(drop) {
  if (drop.storage === 'local') {
    for (const f of drop.files) await local.delBlob(f.path);
    await local.del(drop.slug);
  } else {
    for (const f of drop.files) { try { await deleteObject(ref(storage, f.path)); } catch { /* ignore */ } }
    await deleteDoc(doc(db, 'drops', drop.slug));
  }
  forgetMine(drop.slug);
}

export async function listMyDrops(user, onLocal) {
  const mine = new Map();
  for (const d of await local.all()) mine.set(d.slug, d);
  onLocal && onLocal([...mine.values()].sort((a, b) => b.createdAt - a.createdAt));
  if (db && (user || myCloudSlugs().length)) {
    try {
      if (user) {
        const q = query(collection(db, 'drops'), where('ownerUid', '==', user.uid));
        (await withTimeout(getDocs(q), 8000)).forEach((s) => mine.set(s.id, s.data()));
      }
      for (const slug of myCloudSlugs()) {
        if (mine.has(slug)) continue;
        const s = await withTimeout(getDoc(doc(db, 'drops', slug)), 6000);
        if (s.exists()) mine.set(slug, s.data());
      }
    } catch (e) { console.warn(e); }
  }
  return [...mine.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export async function globalStats() {
  const mine = await local.all();
  let links = mine.length, opens = mine.reduce((a, d) => a + (d.views || 0), 0);
  if (cloudOk) {
    try {
      const c = await withTimeout(getCountFromServer(collection(db, 'drops')), 5000);
      links += c.data().count;
    } catch { /* ignore */ }
  }
  return { links, opens };
}

// device ownership (lets guests manage links made in this browser)
function getDeviceKey() {
  let k = localStorage.getItem('td_device');
  if (!k) { k = randomSlug(16); localStorage.setItem('td_device', k); }
  return k;
}
const myCloudSlugs = () => JSON.parse(localStorage.getItem('td_mine') || '[]');
function rememberMine(slug) { localStorage.setItem('td_mine', JSON.stringify([...new Set([slug, ...myCloudSlugs()])])); }
function forgetMine(slug) { localStorage.setItem('td_mine', JSON.stringify(myCloudSlugs().filter((s) => s !== slug))); }
