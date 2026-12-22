// "Send a Secret": one-time, self-destructing messages.
//
// The browser encrypts the message with a fresh AES-256-GCM key. Firestore gets
// only the scrambled bytes and the IV. The key travels in the link's #fragment,
// which browsers never send to any server, so Tapdrop cannot read secrets.
//
// secrets/{id}  { ciphertext: Bytes, iv: Bytes, createdAt, expiresAt, opened: false }
//
// Opening reads and deletes the document in one transaction: if two people race
// for the same link, only one transaction commits.
import { doc, setDoc, runTransaction, Bytes } from 'firebase/firestore';
import { db, randomKey } from './cloud.js';

export const MAX_TEXT = 10000;
export const MAX_FILE = 600 * 1024; // keeps the encrypted doc under Firestore's 1 MiB limit
export const EXPIRY = [
  { id: '1h', label: '1 hour', ms: 3600e3 },
  { id: '24h', label: '1 day', ms: 24 * 3600e3 },
  { id: '7d', label: '7 days', ms: 7 * 24 * 3600e3 }
];

const b64u = {
  enc: (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
};

// Plaintext layout: [4-byte header length][header JSON][file bytes]
function pack(text, file, fileBytes) {
  const head = new TextEncoder().encode(JSON.stringify({ v: 1, text, file: file ? { name: file.name, type: file.type || 'application/octet-stream' } : null }));
  const out = new Uint8Array(4 + head.length + (fileBytes?.length || 0));
  new DataView(out.buffer).setUint32(0, head.length);
  out.set(head, 4);
  if (fileBytes) out.set(fileBytes, 4 + head.length);
  return out;
}
function unpack(u8) {
  const n = new DataView(u8.buffer, u8.byteOffset).getUint32(0);
  const head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + n)));
  const body = u8.subarray(4 + n);
  return { text: head.text || '', file: head.file ? new File([body], head.file.name, { type: head.file.type }) : null };
}

export async function createSecret({ text, file, expiry = '7d' }) {
  if (!text?.trim() && !file) throw new Error('Type a secret first.');
  if (text.length > MAX_TEXT) throw new Error(`That is too long. Keep it under ${MAX_TEXT.toLocaleString()} letters.`);
  if (file && file.size > MAX_FILE) throw new Error('That file is too big. Secrets can carry files up to 600 KB.');
  const fileBytes = file ? new Uint8Array(await file.arrayBuffer()) : null;

  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pack(text, file, fileBytes)));

  const id = randomKey(22);
  const now = Date.now();
  const ttl = (EXPIRY.find((e) => e.id === expiry) || EXPIRY[2]).ms;
  try {
    await setDoc(doc(db(), 'secrets', id), {
      ciphertext: Bytes.fromUint8Array(ct),
      iv: Bytes.fromUint8Array(iv),
      createdAt: now,
      expiresAt: now + ttl,
      opened: false
    });
  } catch (e) {
    throw new Error(String(e?.code || '').includes('unavailable') ? 'You look offline. Check the connection and try again.' : 'Could not save the secret. Please try again.');
  }
  return { id, url: `${window.location.origin}/secret/${id}#key=${b64u.enc(raw)}`, expiresAt: now + ttl };
}

export function keyFromHash(hash = window.location.hash) {
  const m = /key=([A-Za-z0-9_-]{43})/.exec(hash);
  return m ? m[1] : null;
}

// Returns { status: 'ok', text, file } | { status: 'gone' } | { status: 'badkey' } | { status: 'error' }
export async function openSecret(id, keyText) {
  if (!keyText) return { status: 'badkey' };
  let key;
  try { key = await crypto.subtle.importKey('raw', b64u.dec(keyText), 'AES-GCM', false, ['decrypt']); }
  catch { return { status: 'badkey' }; }
  try {
    return await runTransaction(db(), async (tx) => {
      const ref = doc(db(), 'secrets', id);
      const snap = await tx.get(ref);
      if (!snap.exists()) return { status: 'gone' };
      const d = snap.data();
      if (d.opened || d.expiresAt < Date.now()) { tx.delete(ref); return { status: 'gone' }; }
      let plain;
      // A wrong key must not burn the secret, so decrypt before deleting.
      try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.iv.toUint8Array() }, key, d.ciphertext.toUint8Array()); }
      catch { return { status: 'badkey' }; }
      tx.delete(ref);
      return { status: 'ok', ...unpack(new Uint8Array(plain)) };
    });
  } catch (e) {
    if (String(e?.code || '').includes('permission-denied')) return { status: 'gone' };
    return { status: 'error' };
  }
}
