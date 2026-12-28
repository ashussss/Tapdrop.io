// How people pay for Pro and Lifetime. Everything is set in Vercel, so a payment method
// appears on the site only once it really exists:
//   VITE_PAY_LIFETIME / VITE_PAY_YEARLY / VITE_PAY_MONTHLY   https checkout links (Dodo Payments, PayPal...)
//   VITE_PAY_UPI + VITE_PAY_UPI_NAME + VITE_LIFETIME_INR     UPI, for Lifetime only (UPI cannot renew by itself)
// Nothing here switches a plan on. After checking that the money arrived, the owner adds
// plans/{account code} in the Firebase console: { plan: 'lifetime' | 'yearly' | 'monthly', until: <ms, optional> }.
import { validUpi, cleanPrice } from './paid.js';

const env = import.meta.env;
const https = (u) => (/^https:\/\//.test(u || '') ? u : null);

export const PAID_PLANS = ['lifetime', 'yearly', 'monthly'];
const LINKS = { lifetime: https(env.VITE_PAY_LIFETIME), yearly: https(env.VITE_PAY_YEARLY), monthly: https(env.VITE_PAY_MONTHLY) };
const LIFETIME_INR = cleanPrice(env.VITE_LIFETIME_INR || '');
const UPI = validUpi(env.VITE_PAY_UPI) && LIFETIME_INR ? env.VITE_PAY_UPI.trim() : null;

/** Ways to pay for a plan right now: { link, upi }, each null when not set up. */
export function waysToPay(plan, uid) {
  if (!PAID_PLANS.includes(plan)) return { link: null, upi: null };
  const code = String(uid || '').slice(0, 8);
  const upi = plan === 'lifetime' && UPI && code ? {
    id: UPI,
    inr: LIFETIME_INR,
    href: `upi://pay?${new URLSearchParams({ pa: UPI, pn: env.VITE_PAY_UPI_NAME || 'TapDrop', am: LIFETIME_INR.toFixed(2), cu: 'INR', tn: `TapDrop Lifetime ${code}` }).toString().replace(/\+/g, '%20')}`
  } : null;
  return { link: LINKS[plan], upi };
}
