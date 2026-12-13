// All money settings live here. Set them as Vercel Environment Variables
// (Project → Settings → Environment Variables) and redeploy. Nothing secret goes here:
// payment links and UPI IDs are public by design.
const env = import.meta.env;

export const config = {
  // Razorpay Payment Link / Payment Page URLs (dashboard.razorpay.com → Payment Links).
  lifetimeLink: env.VITE_RAZORPAY_LIFETIME_LINK || '',
  proLink: env.VITE_RAZORPAY_PRO_LINK || '',
  // Fallback when no Razorpay link is set: pay by UPI directly.
  upiId: env.VITE_UPI_ID || '',
  upiName: env.VITE_UPI_NAME || 'TapDrop',
  // Google Form / Tally link for the creator (Paid Drops) waitlist.
  waitlistUrl: env.VITE_WAITLIST_URL || '',
  contactEmail: env.VITE_CONTACT_EMAIL || '',
  prices: { pro: 99, lifetime: 499, lifetimeRegular: 1499 },
};
