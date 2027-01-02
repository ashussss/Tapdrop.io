// Tapdrop cloud storage.
//
// drops/{slug}                 Firestore: public link metadata (rules hide it once expired)
// drops/{slug}/private/key     Firestore: { prefix } — owner only, lets the owner re-key files
// File bytes:
//   Cloudflare R2 via the worker in /worker, when VITE_FILES_URL is set (10 GB free, no egress fees).
//     key = {slug}/{prefix}/{fileIndex}; files saved this way carry `r2: true` in drop.files.
//   Firestore chunks/{prefix}_{file}_{n} in ≤900 KB pieces otherwise, and for links made
//     before the move. Firestore's free plan is only 1 GiB for the whole project.
// Nobody can list files; you need the prefix to fetch them.
//   public link:   prefix = random key stored in the drop doc
//   password link: prefix = sha256(slug:password), never stored in a readable place
//   paid link:     prefix = random key in drops/{slug}/paid/key (see the TRUST-BASED note below)
// drops/{slug}/payments/{id}   one doc per sale (owner can read them)
//
// TRUST-BASED PAYMENTS (no server verification yet):
// a buyer pays the seller over UPI, then taps "I've paid". We record the order as
// status 'auto_approved' and unlock the file straight away. Nothing checks with a bank
// or a payment gateway that the money arrived, and paid/key is readable by anyone who
// knows where to look, so a determined person can skip the paywall. The order code in the
// UPI note lets the seller match orders with their bank by hand.
// To make this real: create payments as 'pending', verify them on a server (Razorpay/Cashfree
// webhook or Vercel function with firebase-admin) and only then hand out the key.
// Links sold before this used the 12-digit UPI reference (UTR) as the payment id.
import {
  getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, query, where, getDocs,
  Bytes, increment, runTransaction, orderBy
} from 'firebase/firestore';
import { app, auth } from './firebase.js';
import { FEE_PCT } from './paid.js';

export const CHUNK = 900 * 1024;
let _db = null;
export const db = () => {
  if (!_db) {
    _db = getFirestore(app);
    if (import.meta.env.VITE_FIREBASE_EMULATORS) connectFirestoreEmulator(_db, '127.0.0.1', 8080);
  }
  return _db;
};

/** 'free', this account's paid plan (written by api/pay/webhook.js, or by hand; see pay.js), or 'trial': free Pro days from an invite. */
export async function getPlan(uid) {
  try {
    const d = (await getDoc(doc(db(), 'plans', uid))).data();
    if (d && ['monthly', 'yearly', 'lifetime'].includes(d.plan) && !(d.until != null && d.until < Date.now())) return d.plan;
    return d?.bonusUntil > Date.now() ? 'trial' : 'free';
  } catch { return 'free'; }
}

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
export const randomKey = (n = 24) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => ALPHA[x % ALPHA.length]).join('');

async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const passwordPrefix = (slug, pw) => sha(`tapdrop:${slug}:${pw}`).then((h) => 'p' + h.slice(0, 40));

const uid = () => auth?.currentUser?.uid || null;

// ---------- R2 (Cloudflare worker) ----------
const FILES_URL = (import.meta.env.VITE_FILES_URL || '').replace(/\/$/, '');
export const usesR2 = () => !!FILES_URL;
const r2Url = (slug, prefix, fi, dl) => `${FILES_URL}/f/${slug}/${prefix}/${fi}${dl ? '?dl=1' : ''}`;
const idToken = async () => (auth?.currentUser ? auth.currentUser.getIdToken() : null);
async function r2Call(method, path, body) {
  const t = await idToken();
  const r = await fetch(FILES_URL + path, {
    method,
    headers: { ...(t ? { authorization: `Bearer ${t}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `Storage error ${r.status}`);
  return r.json();
}
// XHR rather than fetch so we get upload progress.
function r2Put(slug, prefix, fi, file, token, onBytes) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', r2Url(slug, prefix, fi));
    if (token) x.setRequestHeader('authorization', `Bearer ${token}`);
    x.setRequestHeader('content-type', file.type || 'application/octet-stream');
    x.setRequestHeader('x-file-name', encodeURIComponent(String(file.name || 'file').slice(0, 200)));
    x.upload.onprogress = (e) => onBytes(e.loaded);
    x.onload = () => {
      if (x.status >= 200 && x.status < 300) return resolve();
      let msg = `Upload failed (${x.status})`;
      try { msg = JSON.parse(x.responseText).error || msg; } catch {}
      reject(Object.assign(new Error(msg), { status: x.status }));
    };
    x.onerror = () => reject(new Error('Upload failed. Check the connection and try again.'));
    x.send(file);
  });
}
const chunkId = (prefix, fi, ci) => `${prefix}_${fi}_${ci}`;

function friendly(e) {
  const c = e?.code || '';
  if (c.includes('permission-denied')) return Object.assign(new Error('Not allowed.'), { code: c });
  if (c.includes('unavailable')) return Object.assign(new Error('You look offline. Check the connection and try again.'), { code: c });
  return e;
}

// ---------- writes ----------
async function writeFiles(slug, prefix, files, startIndex, onProgress, owner) {
  const total = files.reduce((a, f) => a + f.size, 0) || 1;
  let done = 0;
  const meta = [];
  if (usesR2()) {
    const token = await idToken();
    for (const [i, f] of files.entries()) {
      const fi = startIndex + i;
      await r2Put(slug, prefix, fi, f, token, (b) => onProgress(Math.min(0.99, (done + b) / total)));
      done += f.size;
      meta.push({ name: String(f.name || 'file').slice(0, 200), size: f.size, type: String(f.type || '').slice(0, 100), r2: true, idx: fi });
    }
    return meta;
  }
  for (const [i, f] of files.entries()) {
    const fi = startIndex + i;
    const buf = new Uint8Array(await f.arrayBuffer());
    const n = Math.max(1, Math.ceil(buf.length / CHUNK));
    for (let ci = 0; ci < n; ci++) {
      const part = buf.subarray(ci * CHUNK, (ci + 1) * CHUNK);
      await setDoc(doc(db(), 'chunks', chunkId(prefix, fi, ci)), { slug, ownerUid: owner, data: Bytes.fromUint8Array(part) });
      done += part.length;
      onProgress(Math.min(0.99, done / total));
    }
    meta.push({ name: String(f.name || 'file').slice(0, 200), size: f.size, type: String(f.type || '').slice(0, 100), chunks: n, idx: fi });
  }
  return meta;
}

async function deleteChunks(prefix, files) {
  let batch = writeBatch(db()); let ops = 0;
  for (const f of files.filter((x) => !x.r2)) {
    for (let ci = 0; ci < (f.chunks || 1); ci++) {
      batch.delete(doc(db(), 'chunks', chunkId(prefix, f.idx ?? 0, ci)));
      if (++ops === 400) { await batch.commit(); batch = writeBatch(db()); ops = 0; }
    }
  }
  if (ops) await batch.commit();
}

// Names taken by an upload that then failed. Trying again must not say "taken".
// The file server takes a guest's files for 30 minutes after the name was claimed.
const claims = new Map(); // slug -> { owner, createdAt, lockKey }
const claimOf = (slug) => {
  const c = claims.get(slug);
  return c && c.owner === uid() && (c.owner || Date.now() - c.createdAt < 25 * 60e3) ? c : null;
};

export async function exists(slug) {
  if (claimOf(slug)) return false;
  try {
    const s = await getDoc(doc(db(), 'drops', slug));
    // An unfinished upload of your own (the page was closed) is free to use again.
    return s.exists() && !(uid() && s.data().ownerUid === uid() && !s.data().ready);
  }
  catch (e) { if ((e.code || '').includes('permission-denied')) return true; throw friendly(e); }
}

// Time-locked links (unlocksAt): the public link record carries no key. The key sits in
// drops/{slug}/timelock/key, and the Firestore rules only hand it out once unlocksAt has passed,
// so nobody can pull the file early by reading the database directly.
const timelockRef = (slug) => doc(db(), 'drops', slug, 'timelock', 'key');
export const isTimeLocked = (d) => !!(d && d.unlocksAt && Date.now() < d.unlocksAt);
// getDoc shares one long-lived connection, and the rules keep judging it by the time it was opened,
// so a countdown page would be told "not yet" even after unlocksAt. A transaction read is a request
// of its own with the current time. Nothing is written: we stop before the commit.
async function readNow(ref) {
  let snap = null;
  const done = new Error('read only');
  await runTransaction(db(), async (tx) => { snap = await tx.get(ref); throw done; }).catch((e) => { if (e !== done) throw e; });
  return snap;
}

/** How many more times a link can be downloaded, or null when there is no limit. */
export const downloadsLeft = (d) => (d?.maxDownloads ? Math.max(0, d.maxDownloads - (d.downloadCount || 0)) : null);
const usedUp = (d) => (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews) || downloadsLeft(d) === 0;

// paid: { priceInr, sellerUpi, sellerName, sellerContact }
const paidFields = (paid) => paid
  ? {
    isPaid: true, price: paid.priceInr, priceInr: paid.priceInr, currency: 'INR', feePct: FEE_PCT, sellerUpi: paid.sellerUpi,
    sellerName: String(paid.sellerName || '').trim().slice(0, 60), sellerContact: String(paid.sellerContact || '').trim().slice(0, 100)
  }
  : { isPaid: false, price: null, priceInr: null, currency: null, feePct: null, sellerUpi: null, sellerName: null, sellerContact: null };

const autoTitle = (files) => (files.length === 1 ? files[0].name : `${files.length} files`);

/** opts: { slug, title, password, expiresAt, maxViews, maxDownloads, unlocksAt, kind, paid?: { priceInr, sellerUpi, sellerName, sellerContact } } */
export async function create(files, opts, onProgress) {
  const owner = uid();
  const slug = opts.slug;
  if (opts.paid && !owner) throw new Error('Sign in to sell a file, so you can see who paid.');
  if (opts.paid && opts.password) throw new Error('A paid link cannot also have a password.');
  const again = claimOf(slug);
  // A time-lock key can be written only once by a guest, so a second try keeps it.
  const prefix = opts.password ? await passwordPrefix(slug, opts.password) : again?.lockKey || randomKey();
  // Claim the name first so two uploads cannot take the same link.
  const base = {
    slug,
    title: String(opts.title || autoTitle(files)).slice(0, 200),
    kind: opts.kind || (files.length > 1 ? 'album' : 'file'),
    hasPassword: !!opts.password,
    key: opts.password || opts.paid || opts.unlocksAt ? null : prefix,
    ...paidFields(opts.paid),
    expiresAt: opts.expiresAt || null,
    // A download limit replaces the open limit: opening the page must not use up the link.
    maxViews: opts.maxDownloads ? null : opts.maxViews || null,
    maxDownloads: opts.maxDownloads || null, // 1 = burn after one download
    downloadCount: 0,
    lastDownloadedAt: null,
    unlocksAt: opts.unlocksAt || null,
    views: 0,
    lastViewedAt: null,
    createdAt: (!owner && again?.createdAt) || Date.now(),
    ownerUid: owner,
    files: [],
    ready: false
  };
  try {
    if (owner || !again) await setDoc(doc(db(), 'drops', slug), base);
  } catch (e) {
    if ((e.code || '').includes('permission-denied')) throw Object.assign(new Error(`"${slug}" is taken. Try another name.`), { status: 409 });
    throw friendly(e);
  }
  const claim = { owner, createdAt: base.createdAt, lockKey: again?.lockKey };
  claims.set(slug, claim);
  try {
    if (owner) await setDoc(doc(db(), 'drops', slug, 'private', 'key'), { prefix, ownerUid: owner });
    if (base.unlocksAt && !opts.password && !opts.paid && (owner || !claim.lockKey)) {
      await setDoc(timelockRef(slug), { prefix });
      claim.lockKey = prefix;
    }
    if (opts.paid) await setDoc(doc(db(), 'drops', slug, 'paid', 'key'), { prefix, ownerUid: owner });
    const meta = await writeFiles(slug, prefix, files, 0, onProgress, owner);
    const pub = { files: meta, ready: true };
    if (owner) await updateDoc(doc(db(), 'drops', slug), pub);
    else await setDoc(doc(db(), 'drops', slug), { ...base, ...pub }); // guests may only finish their own fresh, empty drop
    claims.delete(slug);
    onProgress(1);
    return { ...base, ...pub, storage: 'cloud' };
  } catch (e) {
    throw friendly(e);
  }
}

// ---------- reads ----------
async function readFile(slug, prefix, f, prefetch) {
  if (f.r2) {
    if (!FILES_URL) return null;
    // Links with a view limit stop being readable once the open is counted, so pull the bytes first.
    if (prefetch) {
      const r = await fetch(r2Url(slug, prefix, f.idx ?? 0));
      return r.ok ? URL.createObjectURL(await r.blob()) : null;
    }
    return r2Url(slug, prefix, f.idx ?? 0);
  }
  const parts = [];
  for (let ci = 0; ci < (f.chunks || 1); ci++) {
    const s = await getDoc(doc(db(), 'chunks', chunkId(prefix, f.idx ?? 0, ci)));
    if (!s.exists()) return null;
    parts.push(s.data().data.toUint8Array());
  }
  return URL.createObjectURL(new Blob(parts, { type: f.type || 'application/octet-stream' }));
}

const bare = (d) => ({ ...d, key: null, files: (d.files || []).map(({ name, size, type }) => ({ name, size, type })) });

/**
 * Returns { status: 'ok'|'timelocked'|'locked'|'wrong'|'paywall'|'expired'|'missing', drop } and counts the open.
 * opts.unlocked: the buyer has already recorded a payment for this paid link.
 */
export async function open(slug, password, opts = {}) {
  let snap;
  try { snap = await getDoc(doc(db(), 'drops', slug)); }
  catch (e) {
    if ((e.code || '').includes('permission-denied')) return { status: 'expired', drop: null };
    return { status: 'missing', error: e.message };
  }
  if (!snap.exists()) return { status: 'missing' };
  const d = snap.data();
  if (!d.ready) return { status: 'missing' };
  if (usedUp(d)) return { status: 'expired', drop: d };
  // Not time yet: show the countdown, hand out nothing, don't count an open.
  if (isTimeLocked(d)) return { status: 'timelocked', drop: bare(d) };
  let prefix = d.key;
  if (d.unlocksAt && !d.hasPassword && !d.isPaid) {
    try {
      const k = await readNow(timelockRef(slug));
      prefix = k.exists() ? k.data().prefix : null;
    } catch (e) {
      // The server's clock says "not yet" (this device's clock runs a little fast).
      if ((e.code || '').includes('permission-denied')) return { status: 'timelocked', drop: bare(d) };
      return { status: 'missing', error: e.message };
    }
    if (!prefix) return { status: 'missing' };
  }
  if (d.isPaid) {
    const isOwner = !!uid() && d.ownerUid === uid();
    if (!isOwner && !opts.unlocked) return { status: 'paywall', drop: bare(d) };
    try {
      const keyRef = doc(db(), 'drops', slug, isOwner ? 'private' : 'paid', 'key');
      const k = await (d.unlocksAt && !isOwner ? readNow(keyRef) : getDoc(keyRef));
      if (!k.exists()) return { status: 'missing' };
      prefix = k.data().prefix;
    } catch (e) {
      if (d.unlocksAt && (e.code || '').includes('permission-denied')) return { status: 'timelocked', drop: bare(d) };
      return { status: 'missing', error: friendly(e).message };
    }
  }
  if (d.hasPassword) {
    if (!password) return { status: 'locked', drop: bare(d) };
    prefix = await passwordPrefix(slug, password);
    const first = d.files[0];
    if (first?.r2) {
      const ok = await fetch(r2Url(slug, prefix, first.idx ?? 0), { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
      if (!ok) return { status: 'wrong', drop: d };
    } else if (first) {
      const probe = await getDoc(doc(db(), 'chunks', chunkId(prefix, first.idx ?? 0, 0))).catch(() => null);
      if (!probe || !probe.exists()) return { status: 'wrong', drop: d };
    }
  }
  if (d.maxDownloads) {
    // Limited links show no previews: getting the file at all counts as a download (see takeDownload).
    updateDoc(doc(db(), 'drops', slug), { views: increment(1), lastViewedAt: Date.now() }).catch(() => {});
    const files = d.files.map(({ name, size, type, r2, idx, chunks }) => ({ name, size, type, r2, idx, chunks }));
    return { status: 'ok', drop: { ...d, key: null, files, prefix, storage: 'cloud' } };
  }
  const files = await Promise.all(d.files.map(async (f) => {
    const url = await readFile(slug, prefix, f, !!d.maxViews);
    return { ...f, url, downloadUrl: f.r2 && url && !url.startsWith('blob:') ? r2Url(slug, prefix, f.idx ?? 0, true) : url };
  }));
  updateDoc(doc(db(), 'drops', slug), { views: increment(1), lastViewedAt: Date.now() }).catch(() => {});
  return { status: 'ok', drop: { ...d, files, storage: 'cloud' } };
}

/**
 * Download every file of a link that has a download limit, and use up one download.
 * Returns { files: [{ name, url }], left } or { gone: true } when the last download was already taken.
 */
export async function takeDownload(drop) {
  const { slug, prefix } = drop;
  // 1. Get the bytes while the link is still open.
  const files = [];
  for (const f of drop.files) {
    const url = await readFile(slug, prefix, f, true);
    if (!url) {
      files.forEach((x) => URL.revokeObjectURL(x.url));
      return { gone: true };
    }
    files.push({ name: f.name, url });
  }
  // 2. Count it. The rules only accept "count + 1" while downloads are left, so two people
  //    can never both take the last one: the slower one is refused and sees "gone".
  const ref = doc(db(), 'drops', slug);
  const fail = (gone) => { files.forEach((x) => URL.revokeObjectURL(x.url)); return gone ? { gone: true } : null; };
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const left = await runTransaction(db(), async (tx) => {
        const s = await tx.get(ref);
        const d = s.exists() ? s.data() : null;
        const used = d?.downloadCount || 0;
        if (!d || !d.maxDownloads || used >= d.maxDownloads) throw Object.assign(new Error('gone'), { code: 'gone' });
        tx.update(ref, { downloadCount: used + 1, lastDownloadedAt: Date.now() });
        return d.maxDownloads - used - 1;
      });
      return { files, left };
    } catch (e) {
      if (e.code === 'gone') return fail(true);
      if (!(e.code || '').includes('permission-denied')) { fail(); throw friendly(e); }
      // Refused: either someone else just took the last download, or the count changed under us.
      const now = await getDoc(ref).then((x) => (x.exists() ? x.data() : null)).catch(() => null);
      if (!now || downloadsLeft(now) === 0) return fail(true);
    }
  }
  // Still open but every count was refused: the rules in the Firebase console are older than firestore.rules.
  fail();
  throw new Error('Downloads cannot be counted right now. Please tell the sender.');
}

/**
 * Buyer says they paid for a paid link (id = their order id), then gets the files.
 * TRUST-BASED: the sale is stored, not verified (see the note at the top of this file).
 */
export async function pay(slug, id) {
  const s = await getDoc(doc(db(), 'drops', slug));
  if (!s.exists() || !s.data().isPaid) throw new Error('This link is not for sale.');
  const d = s.data();
  const ref = doc(db(), 'drops', slug, 'payments', id);
  try {
    // Already recorded: the page closed or lost its connection before the file opened.
    if (!(await getDoc(ref)).exists()) await setDoc(ref, {
      id,
      amountInr: d.priceInr,
      feePct: d.feePct || 0,
      status: 'auto_approved',
      verified: false,
      createdAt: Date.now()
    });
  } catch (e) {
    if ((e.code || '').includes('permission-denied')) throw new Error('Your payment could not be recorded. Refresh the page and try again.');
    throw friendly(e);
  }
  return open(slug, null, { unlocked: true });
}

/** Payments buyers recorded for one of the owner's paid links, newest first. */
export async function payments(slug) {
  const s = await getDocs(query(collection(db(), 'drops', slug, 'payments'), orderBy('createdAt', 'desc')));
  return s.docs.map((x) => x.data());
}

/** Owner turns selling on (paid = { priceInr, sellerUpi, sellerName, sellerContact }) or off (paid = null). */
export async function setPrice(drop, paid) {
  if (paid && drop.hasPassword) throw new Error('Remove the password first. A paid link cannot also have a password.');
  const prefix = await ownerPrefix(drop.slug);
  if (paid) await setDoc(doc(db(), 'drops', drop.slug, 'paid', 'key'), { prefix, ownerUid: uid() });
  // A time-locked link that is not for sale keeps its key in timelock/key; a paid one keeps it in paid/key.
  if (drop.unlocksAt && !drop.hasPassword) {
    if (paid) await deleteDoc(timelockRef(drop.slug));
    else await setDoc(timelockRef(drop.slug), { prefix });
  }
  const p = { ...paidFields(paid), key: paid || drop.unlocksAt || drop.hasPassword ? null : prefix };
  await updateDoc(doc(db(), 'drops', drop.slug), p);
  if (!paid) await deleteDoc(doc(db(), 'drops', drop.slug, 'paid', 'key')).catch(() => {});
  return { ...drop, ...p };
}

/** Public stats for the footer tracker. Does not count as an open. */
export async function stats(slug) {
  try {
    const s = await getDoc(doc(db(), 'drops', slug));
    if (!s.exists() || !s.data().ready) return { status: 'missing' };
    const d = s.data();
    const expired = usedUp(d);
    return { status: 'ok', d: { ...d, expired } };
  } catch (e) {
    if ((e.code || '').includes('permission-denied')) return { status: 'ok', d: { expired: true } };
    return { status: 'error', msg: 'Could not check that link right now.' };
  }
}

// ---------- owner ----------
async function ownerPrefix(slug) {
  const s = await getDoc(doc(db(), 'drops', slug, 'private', 'key'));
  if (!s.exists()) throw new Error('Only the person who made this link can change it.');
  return s.data().prefix;
}

export async function mine() {
  const u = uid();
  if (!u) return [];
  const s = await getDocs(query(collection(db(), 'drops'), where('ownerUid', '==', u)));
  return s.docs.map((x) => ({ ...x.data(), storage: 'cloud' })).filter((d) => d.ready);
}

export async function update(drop, patch) {
  const slug = drop.slug;
  const p = {};
  if ('expiresAt' in patch) p.expiresAt = Number(patch.expiresAt) || null;
  if ('maxViews' in patch) p.maxViews = Number(patch.maxViews) || null;
  if ('maxDownloads' in patch) p.maxDownloads = Number(patch.maxDownloads) || null;
  if ('title' in patch) p.title = String(patch.title).slice(0, 200);
  if ('password' in patch) {
    if (patch.password && drop.isPaid) throw new Error('Take the price off first. A paid link cannot also have a password.');
    // Re-key every chunk under the new prefix, then drop the old ones.
    const old = await ownerPrefix(slug);
    const next = patch.password ? await passwordPrefix(slug, patch.password) : randomKey();
    if (next !== old) {
      if (drop.files.some((f) => f.r2)) {
        await r2Call('POST', '/copy', { slug, from: old, to: next });
      }
      for (const f of drop.files.filter((x) => !x.r2)) {
        for (let ci = 0; ci < (f.chunks || 1); ci++) {
          const s = await getDoc(doc(db(), 'chunks', chunkId(old, f.idx ?? 0, ci)));
          if (s.exists()) await setDoc(doc(db(), 'chunks', chunkId(next, f.idx ?? 0, ci)), { slug, ownerUid: uid(), data: s.data().data });
        }
      }
      await setDoc(doc(db(), 'drops', slug, 'private', 'key'), { prefix: next, ownerUid: uid() });
      if (drop.unlocksAt) {
        if (patch.password || drop.isPaid) await deleteDoc(timelockRef(slug)).catch(() => {});
        else await setDoc(timelockRef(slug), { prefix: next });
      }
      await deleteChunks(old, drop.files);
      if (drop.files.some((f) => f.r2)) await r2Call('DELETE', `/f/${slug}/${old}`);
    }
    p.hasPassword = !!patch.password;
    p.key = patch.password || drop.unlocksAt || drop.isPaid ? null : next;
  }
  await updateDoc(doc(db(), 'drops', slug), p);
  return { ...drop, ...p };
}

export async function replace(drop, files, append) {
  const prefix = await ownerPrefix(drop.slug);
  const start = Math.max(-1, ...drop.files.map((f) => f.idx ?? 0)) + 1;
  const added = await writeFiles(drop.slug, prefix, files, start, () => {}, uid());
  const nf = append ? [...drop.files, ...added] : added;
  const p = { files: nf, kind: nf.length > 1 ? 'album' : drop.kind === 'album' ? 'file' : drop.kind, version: (drop.version || 1) + 1, updatedAt: Date.now() };
  // A title that only repeats the old file name follows the new file.
  if (drop.title === autoTitle(drop.files).slice(0, 200)) p.title = autoTitle(nf).slice(0, 200);
  await updateDoc(doc(db(), 'drops', drop.slug), p);
  // Old files go last, so the link works at every moment.
  if (!append) {
    try {
      await deleteChunks(prefix, drop.files);
      for (const f of drop.files.filter((x) => x.r2)) await r2Call('DELETE', `/f/${drop.slug}/${prefix}/${f.idx ?? 0}`);
    } catch (e) { console.warn('old files were not deleted', e); }
  }
  return { ...drop, ...p };
}

export async function remove(drop) {
  const prefix = await ownerPrefix(drop.slug);
  await deleteChunks(prefix, drop.files);
  if (drop.files.some((f) => f.r2)) await r2Call('DELETE', `/f/${drop.slug}`);
  if (drop.isPaid || drop.price) {
    const pays = await getDocs(collection(db(), 'drops', drop.slug, 'payments')).catch(() => null);
    for (const x of pays?.docs || []) await deleteDoc(x.ref);
    await deleteDoc(doc(db(), 'drops', drop.slug, 'paid', 'key')).catch(() => {});
  }
  await deleteDoc(doc(db(), 'drops', drop.slug, 'private', 'key'));
  if (drop.unlocksAt) await deleteDoc(timelockRef(drop.slug)).catch(() => {});
  await deleteDoc(doc(db(), 'drops', drop.slug));
}
