// Paid links via UPI: price, fee and UPI deep link helpers.
//
// Prices are whole rupees. Links made before the rupee switch have currency 'USD'
// and a fixed drop.priceInr; they keep working and carry no fee (no feePct field).

export const PRICE_PRESETS = [49, 99, 199];
export const MAX_PRICE_INR = 100000; // UPI's usual limit for one payment

// Tapdrop's share of each sale. UPI sends the full amount to the seller, so for now the
// fee is only shown and settled by hand. firestore.rules checks this number too.
export const FEE_PCT = 8;

/** { fee, net } in rupees, exact to the paisa. */
export function split(amountInr, feePct = FEE_PCT) {
  const fee = Math.round(amountInr * feePct) / 100;
  return { fee, net: Math.round((amountInr - fee) * 100) / 100 };
}

export const fmtInr = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** What a link sells for, as the seller set it. */
export const fmtPrice = (d) => (d.currency === 'USD' ? `$${d.price} (${fmtInr(d.priceInr)})` : fmtInr(d.priceInr));

// UPI IDs look like name@bank (NPCI VPA format).
export const UPI_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;
export const validUpi = (s = '') => UPI_RE.test(String(s).trim());

/** Whole rupees from 1 to MAX_PRICE_INR, or null. */
export function cleanPrice(v) {
  const s = String(v).trim();
  const n = /^\d+$/.test(s) ? Number(s) : 0;
  return n >= 1 && n <= MAX_PRICE_INR ? n : null;
}

/** Link to reach the seller from an email address or phone number, or null when it is neither. */
export function contactLink(s = '') {
  const v = String(s).trim();
  if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(v)) return `mailto:${v}`;
  if (!/^\+?[\d\s()-]+$/.test(v)) return null;
  const digits = v.replace(/\D/g, '');
  if (digits.length === 10) return `https://wa.me/91${digits}`; // Indian mobile without the country code
  return digits.length >= 11 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}

/** upi://pay link that opens any UPI app (GPay, PhonePe, Paytm, BHIM) with the amount filled in. */
export function upiLink({ sellerUpi, payeeName, amountInr, code }) {
  const p = new URLSearchParams({
    pa: sellerUpi,
    pn: payeeName || 'TapDrop seller',
    am: Number(amountInr).toFixed(2),
    cu: 'INR',
    tn: `TapDrop Drop ${code}`
  });
  return `upi://pay?${p.toString().replace(/\+/g, '%20')}`;
}

export const isMobile = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

// Each purchase has an order id. Its first letters go in the UPI note and in the seller's
// dashboard, so the two can be matched. Kept on the device because switching to a UPI app
// and back can reload this page.
export const orderCode = (id) => String(id).slice(0, 6).toUpperCase();
export function orderId(slug, make) {
  const k = `td_order_${slug}`;
  const saved = read(k);
  if (/^[a-z0-9]{20}$/.test(saved || '')) return saved;
  const id = make();
  write(k, id);
  return id;
}

// Buyers who already paid on this device go straight to the file next time.
export const savedPayment = (slug) => read(`td_paid_${slug}`);
export const savePayment = (slug, id) => write(`td_paid_${slug}`, id);

// The seller's own details, filled in again for their next paid link.
const SELLER = { sellerUpi: 'td_seller_upi', sellerName: 'td_seller_name', sellerContact: 'td_seller_contact' };
export const savedSeller = () => Object.fromEntries(Object.entries(SELLER).map(([f, k]) => [f, read(k) || '']));
export const saveSeller = (s) => Object.entries(SELLER).forEach(([f, k]) => write(k, s[f] || ''));
