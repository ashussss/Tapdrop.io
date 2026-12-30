// Dodo Payments: products, client, and the rule that turns a Dodo record into a Tapdrop plan.
//   DODO_PAYMENTS_API_KEY, DODO_PAYMENTS_WEBHOOK_KEY   from the Dodo dashboard (Developer)
//   DODO_PAYMENTS_ENVIRONMENT                          live_mode, or test_mode (the default)
//   DODO_PRODUCT_MONTHLY / _YEARLY / _LIFETIME         product ids
import DodoPayments from 'dodopayments';

const PRODUCTS = {
  monthly: process.env.DODO_PRODUCT_MONTHLY,
  yearly: process.env.DODO_PRODUCT_YEARLY,
  lifetime: process.env.DODO_PRODUCT_LIFETIME
};
export const productFor = (plan) => (Object.hasOwn(PRODUCTS, plan) ? PRODUCTS[plan] : null) || null;
export const planFor = (productId) => (productId && Object.keys(PRODUCTS).find((p) => PRODUCTS[p] === productId)) || null;

let client = null;
export const dodo = () => (client ||= new DodoPayments({
  environment: process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode'
}));

// Renewals on Indian cards and UPI settle about two days after the billing date (RBI rules),
// so a plan must not switch off while that payment is on its way.
const GRACE = 4 * 24 * 60 * 60 * 1000;

/** When a subscription's access ends (ms); 0 means no access. */
export function accessUntil(sub) {
  const next = Date.parse(sub.next_billing_date) || 0;
  if (sub.status === 'active' || sub.status === 'past_due') return next + GRACE;
  if (sub.status === 'cancelled') return next; // paid up to here
  return 0;
}

/**
 * The new plans/{uid} document for a subscription, or null when nothing should change.
 * `now` is the subscription as Dodo has it at this moment, `current` the saved document.
 */
export function fromSubscription(sub, current) {
  const plan = planFor(sub.product_id);
  if (!plan || plan === 'lifetime' || current?.plan === 'lifetime') return null;
  const until = accessUntil(sub);
  // An old subscription ending must not switch off the one that replaced it.
  if (current && current.subscriptionId !== sub.subscription_id && (until <= Date.now() || (current.until || 0) > until)) return null;
  if (!current && !until) return null;
  // until 0 would read as "no end date", so an ended plan gets a time in the past.
  return { plan, until: until || Date.now() - 1, subscriptionId: sub.subscription_id, customerId: sub.customer.customer_id, email: sub.customer.email, updatedAt: Date.now() };
}

/** Same, for a one-time payment: only the Lifetime product counts. */
export function fromPayment(payment, current) {
  if (!payment.product_cart?.some((p) => planFor(p.product_id) === 'lifetime')) return null;
  if (payment.refund_status === 'full') {
    return current?.paymentId === payment.payment_id ? { ...current, plan: 'free', updatedAt: Date.now() } : null;
  }
  if (payment.status !== 'succeeded' || current?.plan === 'lifetime') return null;
  // subscriptionId is kept so the webhook can stop it renewing, also on a retried event.
  return { plan: 'lifetime', subscriptionId: current?.subscriptionId, paymentId: payment.payment_id, customerId: payment.customer.customer_id, email: payment.customer.email, updatedAt: Date.now() };
}

// Moved from Pro to Lifetime: the old subscription must not charge again.
export async function stopRenewing(id) {
  const sub = await dodo().subscriptions.retrieve(id);
  if (['active', 'past_due', 'on_hold'].includes(sub.status) && !sub.cancel_at_next_billing_date) {
    await dodo().subscriptions.update(id, { cancel_at_next_billing_date: true });
  }
}
