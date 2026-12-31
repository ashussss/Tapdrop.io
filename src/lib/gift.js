// New Year gift: spots left, and taking one. The server decides (api/_gift.js).
import { useEffect, useState } from 'react';
import { auth } from './firebase.js';
import { GIFT_START } from './gift-rules.js';

let asked = null;
/** Spots left, or null while it is not known (then the site shows no number). */
export function useSpotsLeft() {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    let on = true;
    asked ||= fetch('/api/gift').then((r) => (r.ok ? r.json() : null)).then((d) => (Number.isInteger(d?.left) ? d.left : null)).catch(() => null);
    asked.then((n) => { if (on) setLeft(n); });
    return () => { on = false; };
  }, []);
  return left;
}

/** Answers what api/_gift.js says, or null for an account that is too old to count. */
export async function claimGift() {
  const u = auth.currentUser;
  if (!u || Date.parse(u.metadata.creationTime) < GIFT_START - 60e3) return null;
  // A fresh token, so an address confirmed a moment ago counts.
  const r = await fetch('/api/gift', { method: 'POST', headers: { Authorization: `Bearer ${await u.getIdToken(true)}` } });
  return r.ok ? r.json() : null;
}
