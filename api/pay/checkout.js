// POST /api/pay/checkout { plan }  ->  { url } of a Dodo Payments checkout for the signed-in user.
import { userFrom } from '../_lib.js';
import { dodo, productFor } from '../_dodo.js';
import { readPlan, isPaid } from '../_plans.js';

export async function POST(request) {
  const user = await userFrom(request.headers.get('authorization'));
  if (!user?.email) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  const { plan } = await request.json().catch(() => ({}));
  const product_id = productFor(plan);
  if (!product_id) return Response.json({ error: 'This plan is not on sale yet.' }, { status: 400 });

  // Test mode takes fake cards, so only the listed testers may use it on a real site.
  const testers = (process.env.DODO_TEST_EMAILS || '').toLowerCase().split(',').map((e) => e.trim());
  if (process.env.DODO_PAYMENTS_ENVIRONMENT !== 'live_mode' && !(user.emailVerified && testers.includes(user.email.toLowerCase()))) {
    return Response.json({ error: 'Card checkout is not open yet.' }, { status: 403 });
  }

  try {
    const { data } = await readPlan(user.uid);
    // Someone on Pro may still move to Lifetime; the webhook then stops the subscription renewing.
    if (isPaid(data) && (data.plan === 'lifetime' || plan !== 'lifetime')) {
      return Response.json({ error: 'Your account already has a paid plan.' }, { status: 409 });
    }
    const back = `${new URL(request.url).origin}/dashboard`;
    const session = await dodo().checkoutSessions.create({
      product_cart: [{ product_id, quantity: 1 }],
      customer: { email: user.email },
      metadata: { uid: user.uid }, // how the webhook knows which account to upgrade
      return_url: `${back}?paid=${plan}`,
      cancel_url: `${back}?plan=${plan}`
    });
    return Response.json({ url: session.checkout_url });
  } catch (e) {
    console.error('checkout failed', e);
    return Response.json({ error: 'Checkout could not open. Try again in a minute.' }, { status: 502 });
  }
}
