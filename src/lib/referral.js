// Invite links: /ref/{code}. The code waits in this browser until the friend has an account.
// The server decides about rewards (api/_referrals.js).
import { sendEmailVerification } from 'firebase/auth';
import { auth } from './firebase.js';
import { SITE_URL } from '../site/content.js';

const KEY = 'td_ref';
export const REF_DAYS = 7;
export const inviteLink = (code) => `${typeof window !== 'undefined' ? window.location.origin : SITE_URL}/ref/${code}`;

export const saveCode = (code) => { try { localStorage.setItem(KEY, code); } catch { /* private mode */ } };
export const savedCode = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const forget = () => { try { localStorage.removeItem(KEY); } catch { /* private mode */ } };

async function api(method, body, fresh) {
  const r = await fetch('/api/referral', {
    method,
    headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken(fresh)}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d;
}

export const myInvite = () => api('GET');

/** Uses the saved invite, if any. Kept only while the email address still has to be confirmed. */
export async function claimInvite() {
  const code = savedCode();
  if (!code) return null;
  const { result } = await api('POST', { code }, true);
  if (result !== 'verify') forget();
  return result;
}
export const sendConfirmEmail = () => sendEmailVerification(auth.currentUser, { url: `${window.location.origin}/dashboard` });
