// POST /api/pay/webhook: Dodo Payments tells us something changed.
// The event only says where to look. The current record is read back from Dodo, so events that
// arrive late, twice or out of order still end in the right plan. Any error answers 500 and
// Dodo sends the event again.
import { dodo, fromPayment, fromSubscription } from '../_dodo.js';
import { readPlan, writePlan } from '../_plans.js';

export async function POST(request) {
  const raw = await request.text();
  let event;
  try {
    event = dodo().webhooks.unwrap(raw, {
      headers: Object.fromEntries(['webhook-id', 'webhook-signature', 'webhook-timestamp'].map((h) => [h, request.headers.get(h) || '']))
    });
  } catch {
    return Response.json({ error: 'Bad signature' }, { status: 401 });
  }

  try {
    await apply(event);
    return Response.json({ ok: true });
  } catch (e) {
    console.error('webhook failed', event.type, e);
    return Response.json({ error: 'Try again' }, { status: 500 });
  }
}

async function apply({ type, data }) {
  if (type.startsWith('subscription.')) {
    const sub = await dodo().subscriptions.retrieve(data.subscription_id);
    await save(sub.metadata?.uid, (current) => fromSubscription(sub, current));
  } else if (type === 'payment.succeeded' || type === 'refund.succeeded') {
    const payment = await dodo().payments.retrieve(data.payment_id);
    const saved = await save(payment.metadata?.uid, (current) => fromPayment(payment, current));
    if (saved?.plan === 'lifetime' && saved.subscriptionId) await stopRenewing(saved.subscriptionId);
  }
}

/** Saves what `change` returns for this account, and answers the document as it now stands. */
async function save(uid, change) {
  if (!uid) return null; // not a payment made from the site (no account in its metadata)
  const { data, version } = await readPlan(uid);
  const next = change(data);
  if (next) await writePlan(uid, next, version);
  return next || data;
}

// Moved from Pro to Lifetime: the old subscription must not charge again.
async function stopRenewing(id) {
  const sub = await dodo().subscriptions.retrieve(id);
  if (['active', 'past_due', 'on_hold'].includes(sub.status) && !sub.cancel_at_next_billing_date) {
    await dodo().subscriptions.update(id, { cancel_at_next_billing_date: true });
  }
}
