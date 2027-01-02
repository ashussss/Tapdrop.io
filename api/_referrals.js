// Invite a friend: both people get Pro days. Server-only documents, except plans/{uid},
// which its owner can read:
//   plans/{uid}           bonusUntil (ms), refCode, refCount; next to the paid plan, never replacing it
//   referralCodes/{code}  { uid } of the person who invites
//   referrals/{uid}       { by, code, createdAt } for the person who joined; one per account
import { randomInt } from 'crypto';
import { readDoc, readPlan, commit, isPaid } from './_plans.js';

const DAY = 24 * 60 * 60 * 1000;
export const BONUS = 7 * DAY;
export const MAX_REWARDS = 10;      // friends one person can earn days for
const NEW_ACCOUNT = 7 * DAY;        // only people who just joined count as invited

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const newCode = () => Array.from({ length: 8 }, () => ALPHA[randomInt(ALPHA.length)]).join('');
export const validCode = (c) => typeof c === 'string' && /^[a-z0-9]{8}$/.test(c);

// Firebase's public web key (same as src/lib/firebase.js).
const KEY = 'AIzaSyDLtQ20hgAySBY1V6n-kIuGpj_PBipxkTw';
const EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST; // local testing only

/** The account behind a sign-in token, with its age, or null. Google checks the token. */
export async function accountFrom(request) {
  const idToken = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!idToken) return null;
  const host = EMULATOR ? `http://${EMULATOR}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com';
  const r = await fetch(`${host}/v1/accounts:lookup?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
  });
  if (r.status === 400) return null;
  if (!r.ok) throw new Error(`Account lookup failed (${r.status})`);
  const u = (await r.json()).users?.[0];
  return u ? { uid: u.localId, email: u.email, name: u.displayName, emailVerified: u.emailVerified === true, createdAt: Number(u.createdAt) } : null;
}

// Two requests can touch the same document; commit() then refuses, and we start over from fresh data.
export async function retry(fn, tries = 3) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) { if (!e.conflict || i >= tries) throw e; await new Promise((r) => setTimeout(r, Math.random() * 150)); }
  }
}

/** This person's invite code (made on first use) and what it has earned. */
export const inviteOf = (uid) => retry(async () => {
  const { data, version } = await readPlan(uid);
  let code = data?.refCode;
  if (!code) {
    code = newCode();
    await commit([
      { path: `referralCodes/${code}`, data: { uid }, version: null },
      { path: `plans/${uid}`, data: { refCode: code }, version }
    ]);
  }
  return { code, count: data?.refCount || 0, max: MAX_REWARDS, bonusUntil: data?.bonusUntil || null };
});

// Free days start after any free or paid time already on the account.
const extended = (plan) => Math.max(Date.now(), plan?.bonusUntil || 0, isPaid(plan) ? plan.until || 0 : 0) + BONUS;

/** Answers 'ok', or why there is no reward: 'unknown' | 'self' | 'old' | 'used' | 'verify'. */
export const claim = (account, code) => retry(async () => {
  const { uid } = account;
  const by = validCode(code) ? (await readDoc(`referralCodes/${code}`)).data?.uid : null;
  if (!by) return 'unknown';
  if (by === uid) return 'self';
  if ((await readDoc(`referrals/${uid}`)).data) return 'used';
  if (!(Date.now() - account.createdAt < NEW_ACCOUNT)) return 'old';
  if (!account.emailVerified) return 'verify'; // stops one person making many fake friends
  const [mine, theirs] = await Promise.all([readPlan(uid), readPlan(by)]);
  const count = theirs.data?.refCount || 0;
  await commit([
    { path: `referrals/${uid}`, data: { by, code, createdAt: Date.now() }, version: null },
    { path: `plans/${uid}`, data: { bonusUntil: extended(mine.data) }, version: mine.version },
    ...(count < MAX_REWARDS ? [{ path: `plans/${by}`, data: { bonusUntil: extended(theirs.data), refCount: count + 1 }, version: theirs.version }] : [])
  ]);
  return 'ok';
});
