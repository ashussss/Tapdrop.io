// "My page": one public address per account, /u/{name}. It shows the files the owner picked
// (a resume or portfolio on top) and contact buttons. It is also the living business card:
// the QR or NFC tag holds only this address, so the card never goes out of date.
//
// Stored as drops/u-{name} with a `profile` field and no files, so the Firestore rules that
// already protect links (public read, owner-only write) cover it.
import { doc, getDoc, setDoc, updateDoc, deleteDoc, increment } from 'firebase/firestore';
import { auth } from './firebase.js';
import { db, mine } from './cloud.js';

export const MAX_PAGE_LINKS = 30;
export const cleanHandle = (s = '') => s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '').slice(0, 30);
export const validHandle = (h) => /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(h);
export const pageLink = (handle) => `${typeof window !== 'undefined' ? window.location.origin : ''}/u/${handle}`;
const ref = (handle) => doc(db(), 'drops', `u-${handle}`);

const clip = (s, n) => String(s || '').trim().slice(0, n);
export function webAddress(s) {
  const t = clip(s, 200);
  if (!t) return '';
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    return u.hostname.includes('.') ? u.href : '';
  } catch { return ''; }
}

const cleanProfile = (p) => ({
  name: clip(p.name, 60),
  headline: clip(p.headline, 140),
  email: clip(p.email, 100),
  phone: clip(p.phone, 30),
  website: webAddress(p.website),
  featured: p.featured || null,
  links: (p.links || []).filter((s) => s !== p.featured).slice(0, MAX_PAGE_LINKS)
});

export async function myPage() {
  const list = await mine();
  const d = list.find((x) => x.profile);
  return d ? { handle: d.slug.slice(2), profile: d.profile, views: d.views || 0 } : null;
}

/** Creates the page, or updates it when this account already owns the name. */
export async function savePage(handle, input) {
  const owner = auth?.currentUser?.uid;
  if (!owner) throw new Error('Log in first.');
  if (!validHandle(handle)) throw new Error('Page names need 3 to 30 letters or numbers.');
  const profile = cleanProfile(input);
  if (!profile.name) throw new Error('Add your name.');
  const taken = () => new Error(`"${handle}" is taken. Try another name.`);
  const patch = { title: profile.name, profile, ready: true };
  const snap = await getDoc(ref(handle)).catch(() => { throw taken(); });
  if (snap.exists()) {
    if (snap.data().ownerUid !== owner || !snap.data().profile) throw taken();
  } else {
    await setDoc(ref(handle), {
      slug: `u-${handle}`, title: profile.name, kind: 'file', hasPassword: false, key: null, isPaid: false,
      expiresAt: null, maxViews: null, maxDownloads: null, downloadCount: 0, lastDownloadedAt: null, unlocksAt: null,
      views: 0, lastViewedAt: null, createdAt: Date.now(), ownerUid: owner, files: [], ready: false, profile
    }).catch((e) => { throw (e.code || '').includes('permission-denied') ? taken() : e; });
  }
  await updateDoc(ref(handle), patch);
  return { handle, profile };
}

export const deletePage = (handle) => deleteDoc(ref(handle));

/** The public page, or null. Counts one visit. */
export async function openPage(handle) {
  if (!validHandle(handle)) return null;
  const snap = await getDoc(ref(handle));
  const d = snap.exists() ? snap.data() : null;
  if (!d?.ready || !d.profile || !d.ownerUid) return null;
  updateDoc(ref(handle), { views: increment(1), lastViewedAt: Date.now() }).catch(() => {});
  return { handle, ownerUid: d.ownerUid, profile: d.profile };
}
