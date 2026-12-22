// Paid links via UPI: price helpers and the UPI deep link.
//
// Prices are set and shown in USD, but buyers pay the INR equivalent over UPI.
// The INR amount is fixed when the link is made (drop.priceInr), so a later
// change to the rate never changes what an existing link asks for.

// Set VITE_USD_INR in Vercel to change the rate used for new paid links.
export const USD_INR = Number(import.meta.env.VITE_USD_INR) || 88;
export const PRICE_PRESETS = [2, 5, 10];
export const MAX_PRICE_USD = 500;

export const toInr = (usd) => Math.max(1, Math.round(Number(usd) * USD_INR));
export const fmtUsd = (n) => `$${Number(n).toFixed(Number(n) % 1 ? 2 : 0)}`;
export const fmtInr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

// UPI IDs look like name@bank (NPCI VPA format).
export const UPI_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;
export const validUpi = (s = '') => UPI_RE.test(String(s).trim());

// The UPI reference number (UTR / "UPI Ref No") every UPI app shows after payment is 12 digits.
export const TXN_RE = /^\d{12}$/;
export const cleanTxn = (s = '') => String(s).replace(/\s+/g, '');
export const validTxn = (s = '') => TXN_RE.test(cleanTxn(s));

export function cleanPrice(v) {
  const n = Math.round(Number(v) * 100) / 100;
  return n > 0 && n <= MAX_PRICE_USD ? n : null;
}

/** upi://pay link that opens any UPI app (GPay, PhonePe, Paytm, BHIM) with the amount filled in. */
export function upiLink({ sellerUpi, payeeName = 'TapDrop', amountInr, slug }) {
  const p = new URLSearchParams({
    pa: sellerUpi,
    pn: payeeName,
    am: Number(amountInr).toFixed(2),
    cu: 'INR',
    tn: `TapDrop file access ${slug}`.slice(0, 50)
  });
  return `upi://pay?${p.toString().replace(/\+/g, '%20')}`;
}

export const isMobile = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// Buyers who already paid on this device go straight to the file next time.
const KEY = (slug) => `td_paid_${slug}`;
export const savedTxn = (slug) => { try { return localStorage.getItem(KEY(slug)); } catch { return null; } };
export const saveTxn = (slug, txn) => { try { localStorage.setItem(KEY(slug), txn); } catch { /* private mode */ } };
