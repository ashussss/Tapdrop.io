// How people pay for Pro and Lifetime. Each way appears on the site only once it is set up in Vercel:
//   VITE_DODO=1                                            checkout by Dodo Payments (server: api/pay/)
//   VITE_PAY_UPI + VITE_PAY_UPI_NAME + VITE_LIFETIME_INR   UPI straight to the owner, Lifetime only
// Dodo payments switch the plan on by themselves. After a UPI payment the owner checks the money
// and adds plans/{account code} in the Firebase console: { plan: 'lifetime' }.
import { auth } from './firebase.js';
import { validUpi, cleanPrice } from './paid.js';

const env = import.meta.env;
export const PAID_PLANS = ['lifetime', 'yearly', 'monthly'];
export const CARD_CHECKOUT = !!env.VITE_DODO;
const LIFETIME_INR = cleanPrice(env.VITE_LIFETIME_INR || '');
const UPI = validUpi(env.VITE_PAY_UPI) && LIFETIME_INR ? env.VITE_PAY_UPI.trim() : null;

/** The UPI way to pay for a plan, or null. */
export function upiFor(plan, uid) {
  const code = String(uid || '').slice(0, 8);
  if (plan !== 'lifetime' || !UPI || !code) return null;
  return {
    id: UPI,
    inr: LIFETIME_INR,
    href: `upi://pay?${new URLSearchParams({ pa: UPI, pn: env.VITE_PAY_UPI_NAME || 'TapDrop', am: LIFETIME_INR.toFixed(2), cu: 'INR', tn: `TapDrop Lifetime ${code}` }).toString().replace(/\+/g, '%20')}`
  };
}

async function api(path, body) {
  const token = await auth.currentUser.getIdToken();
  const r = await fetch(`/api/pay/${path}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {})
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
  return d;
}

/** Leaves the site for the Dodo checkout of this plan. */
export const startCheckout = async (plan) => window.location.assign((await api('checkout', { plan })).url);

/** Opens the billing portal, or answers 'emailed' when the link was sent to the inbox instead. */
export async function openBilling() {
  const d = await api('portal');
  if (d.url) window.location.assign(d.url);
  return d.url ? 'opened' : 'emailed';
}
