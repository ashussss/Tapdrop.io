// Tapdrop cloud storage on Firebase Firestore (works on the free Spark plan).
//
// drops/{slug}                 public link metadata (rules hide it once expired)
// drops/{slug}/private/key     { prefix } — owner only, lets the owner re-key files
// chunks/{prefix}_{file}_{n}   file bytes in ≤900 KB pieces. Nobody can list chunks;
//                              you need the prefix to fetch them.
//   public link:   prefix = random key stored in the drop doc
//   password link: prefix = sha256(slug:password), never stored in a readable place
//   paid link:     prefix = random key in drops/{slug}/paid/key (see the TRUST-BASED note below)
// drops/{slug}/payments/{utr}  one doc per buyer payment claim (owner can read them)
//
// TRUST-BASED PAYMENTS (no server verification yet):
// a buyer pays the seller over UPI, then types the 12-digit UPI reference (UTR).
// We record it and unlock the file straight away. Nothing checks with a bank or a
// payment gateway that the money arrived, and paid/key is readable by anyone who
// knows where to look, so a determined person can skip the paywall. Each UTR can
// only be used once per link (Firestore refuses a second create of the same id).
// To make this real: verify payments on a server (Razorpay/Cashfree webhook or
// Vercel function with firebase-admin) and only then hand out the key.
import {
  getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, query, where, getDocs,
  Bytes, increment, orderBy
} from 'firebase/firestore';
import { app, auth } from './firebase.js';

export const CHUNK = 900 * 1024;
let _db = null;
const db = () => {
  if (!_db) {
    _db = getFirestore(app);
    if (import.meta.env.VITE_FIREBASE_EMULATORS) connectFirestoreEmulator(_db, '127.0.0.1', 8080);
  }
  return _db;
};

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
export const randomKey = (n = 24) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => ALPHA[x % ALPHA.length]).join('');

async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const passwordPrefix = (slug, pw) => sha(`tapdrop:${slug}:${pw}`).then((h) => 'p' + h.slice(0, 40));

const uid = () => auth?.currentUser?.uid || null;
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
  for (const f of files) {
    for (let ci = 0; ci < (f.chunks || 1); ci++) {
      batch.delete(doc(db(), 'chunks', chunkId(prefix, f.idx ?? 0, ci)));
      if (++ops === 400) { await batch.commit(); batch = writeBatch(db()); ops = 0; }
    }
  }
  if (ops) await batch.commit();
}

export async function exists(slug) {
  try { return (await getDoc(doc(db(), 'drops', slug))).exists(); }
  catch (e) { if ((e.code || '').includes('permission-denied')) return true; throw friendly(e); }
}

const paidFields = (paid) => paid
  ? { isPaid: true, price: paid.price, priceInr: paid.priceInr, currency: 'USD', sellerUpi: paid.sellerUpi, sellerName: String(paid.sellerName || '').slice(0, 60) }
  : { isPaid: false, price: null, priceInr: null, currency: null, sellerUpi: null, sellerName: null };

/** opts: { slug, title, password, expiresAt, maxViews, kind, paid?: { price, priceInr, sellerUpi, sellerName } } */
export async function create(files, opts, onProgress) {
  const owner = uid();
  const slug = opts.slug;
  if (opts.paid && !owner) throw new Error('Sign in to sell a file, so you can see who paid.');
  if (opts.paid && opts.password) throw new Error('A paid link cannot also have a password.');
  const prefix = opts.password ? await passwordPrefix(slug, opts.password) : randomKey();
  // Claim the name first so two uploads cannot take the same link.
  const base = {
    slug,
    title: String(opts.title || (files.length === 1 ? files[0].name : `${files.length} files`)).slice(0, 200),
    kind: opts.kind || (files.length > 1 ? 'album' : 'file'),
    hasPassword: !!opts.password,
    key: opts.password || opts.paid ? null : prefix,
    ...paidFields(opts.paid),
    expiresAt: opts.expiresAt || null,
    maxViews: opts.maxViews || null,
    views: 0,
    lastViewedAt: null,
    createdAt: Date.now(),
    ownerUid: owner,
    files: [],
    ready: false
  };
  try {
    await setDoc(doc(db(), 'drops', slug), base);
  } catch (e) {
    if ((e.code || '').includes('permission-denied')) throw Object.assign(new Error(`"${slug}" is taken. Try another name.`), { status: 409 });
    throw friendly(e);
  }
  try {
    if (owner) await setDoc(doc(db(), 'drops', slug, 'private', 'key'), { prefix, ownerUid: owner });
    if (opts.paid) await setDoc(doc(db(), 'drops', slug, 'paid', 'key'), { prefix, ownerUid: owner });
    const meta = await writeFiles(slug, prefix, files, 0, onProgress, owner);
    const pub = { files: meta, ready: true };
    if (owner) await updateDoc(doc(db(), 'drops', slug), pub);
    else await setDoc(doc(db(), 'drops', slug), { ...base, ...pub }); // guests may only finish their own fresh, empty drop
    onProgress(1);
    return { ...base, ...pub, storage: 'cloud' };
  } catch (e) {
    throw friendly(e);
  }
}

// ---------- reads ----------
async function readFile(prefix, f) {
  const parts = [];
  for (let ci = 0; ci < (f.chunks || 1); ci++) {
    const s = await getDoc(doc(db(), 'chunks', chunkId(prefix, f.idx ?? 0, ci)));
    if (!s.exists()) return null;
    parts.push(s.data().data.toUint8Array());
  }
  return URL.createObjectURL(new Blob(parts, { type: f.type || 'application/octet-stream' }));
}

const filesInfo = (d) => ({ ...d, files: d.files.map(({ name, size, type }) => ({ name, size, type })) });

/**
 * Returns { status: 'ok'|'locked'|'wrong'|'paywall'|'expired'|'missing', drop } and counts the open.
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
  if ((d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews)) return { status: 'expired', drop: d };
  let prefix = d.key;
  if (d.isPaid) {
    const isOwner = !!uid() && d.ownerUid === uid();
    if (!isOwner && !opts.unlocked) return { status: 'paywall', drop: filesInfo(d) };
    try {
      const k = await getDoc(doc(db(), 'drops', slug, isOwner ? 'private' : 'paid', 'key'));
      if (!k.exists()) return { status: 'missing' };
      prefix = k.data().prefix;
    } catch (e) { return { status: 'missing', error: friendly(e).message }; }
  }
  if (d.hasPassword) {
    if (!password) return { status: 'locked', drop: filesInfo(d) };
    prefix = await passwordPrefix(slug, password);
    const first = d.files[0];
    if (first) {
      const probe = await getDoc(doc(db(), 'chunks', chunkId(prefix, first.idx ?? 0, 0))).catch(() => null);
      if (!probe || !probe.exists()) return { status: 'wrong', drop: d };
    }
  }
  const files = await Promise.all(d.files.map(async (f) => ({ ...f, url: await readFile(prefix, f) })));
  updateDoc(doc(db(), 'drops', slug), { views: increment(1), lastViewedAt: Date.now() }).catch(() => {});
  return { status: 'ok', drop: { ...d, files, storage: 'cloud' } };
}

/**
 * Buyer records a UPI payment for a paid link, then gets the files.
 * TRUST-BASED: the UTR is stored, not verified (see the note at the top of this file).
 */
export async function pay(slug, { txn, buyerUpi }) {
  const s = await getDoc(doc(db(), 'drops', slug));
  if (!s.exists() || !s.data().isPaid) throw new Error('This link is not for sale.');
  const d = s.data();
  try {
    await setDoc(doc(db(), 'drops', slug, 'payments', txn), {
      txn,
      buyerUpi: String(buyerUpi).trim().toLowerCase().slice(0, 300),
      amountInr: d.priceInr,
      priceUsd: d.price,
      createdAt: Date.now(),
      verified: false
    });
  } catch (e) {
    if ((e.code || '').includes('permission-denied')) throw new Error('This transaction ID was already used for this link, or it is not valid.');
    throw friendly(e);
  }
  return open(slug, null, { unlocked: true });
}

/** Payments buyers recorded for one of the owner's paid links, newest first. */
export async function payments(slug) {
  const s = await getDocs(query(collection(db(), 'drops', slug, 'payments'), orderBy('createdAt', 'desc')));
  return s.docs.map((x) => x.data());
}

/** Owner turns selling on (paid = { price, priceInr, sellerUpi, sellerName }) or off (paid = null). */
export async function setPrice(drop, paid) {
  if (paid && drop.hasPassword) throw new Error('Remove the password first. A paid link cannot also have a password.');
  const prefix = await ownerPrefix(drop.slug);
  if (paid) await setDoc(doc(db(), 'drops', drop.slug, 'paid', 'key'), { prefix, ownerUid: uid() });
  const p = { ...paidFields(paid), key: paid ? null : prefix };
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
    const expired = (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews);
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
  if ('title' in patch) p.title = String(patch.title).slice(0, 200);
  if ('password' in patch) {
    if (patch.password && drop.isPaid) throw new Error('Take the price off first. A paid link cannot also have a password.');
    // Re-key every chunk under the new prefix, then drop the old ones.
    const old = await ownerPrefix(slug);
    const next = patch.password ? await passwordPrefix(slug, patch.password) : randomKey();
    if (next !== old) {
      for (const f of drop.files) {
        for (let ci = 0; ci < (f.chunks || 1); ci++) {
          const s = await getDoc(doc(db(), 'chunks', chunkId(old, f.idx ?? 0, ci)));
          if (s.exists()) await setDoc(doc(db(), 'chunks', chunkId(next, f.idx ?? 0, ci)), { slug, ownerUid: uid(), data: s.data().data });
        }
      }
      await setDoc(doc(db(), 'drops', slug, 'private', 'key'), { prefix: next, ownerUid: uid() });
      if (drop.isPaid) await setDoc(doc(db(), 'drops', slug, 'paid', 'key'), { prefix: next, ownerUid: uid() });
      await deleteChunks(old, drop.files);
    }
    p.hasPassword = !!patch.password;
    p.key = patch.password || drop.isPaid ? null : next;
  }
  await updateDoc(doc(db(), 'drops', slug), p);
  return { ...drop, ...p };
}

export async function replace(drop, files, append) {
  const prefix = await ownerPrefix(drop.slug);
  const start = append ? Math.max(-1, ...drop.files.map((f) => f.idx ?? 0)) + 1 : Math.max(-1, ...drop.files.map((f) => f.idx ?? 0)) + 1;
  const added = await writeFiles(drop.slug, prefix, files, start, () => {}, uid());
  const nf = append ? [...drop.files, ...added] : added;
  if (!append) await deleteChunks(prefix, drop.files);
  const p = { files: nf, kind: nf.length > 1 ? 'album' : drop.kind === 'album' ? 'file' : drop.kind };
  await updateDoc(doc(db(), 'drops', drop.slug), p);
  return { ...drop, ...p };
}

export async function remove(drop) {
  const prefix = await ownerPrefix(drop.slug);
  await deleteChunks(prefix, drop.files);
  if (drop.isPaid || drop.price) {
    const pays = await getDocs(collection(db(), 'drops', drop.slug, 'payments')).catch(() => null);
    for (const x of pays?.docs || []) await deleteDoc(x.ref);
    await deleteDoc(doc(db(), 'drops', drop.slug, 'paid', 'key')).catch(() => {});
  }
  await deleteDoc(doc(db(), 'drops', drop.slug, 'private', 'key'));
  await deleteDoc(doc(db(), 'drops', drop.slug));
}
