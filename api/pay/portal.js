// POST /api/pay/portal  ->  { url } of the Dodo customer portal (cancel, change card, invoices).
import { userFrom } from '../_lib.js';
import { dodo } from '../_dodo.js';
import { readPlan } from '../_plans.js';

export async function POST(request) {
  const user = await userFrom(request.headers.get('authorization'));
  if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  try {
    const { data } = await readPlan(user.uid);
    if (!data?.customerId) return Response.json({ error: 'No payments on this account yet.' }, { status: 404 });
    // Dodo keeps one customer per email address. Until the address is proven, the link goes to
    // that inbox, so signing up with someone else's email cannot open their billing.
    const proven = user.emailVerified && user.email?.toLowerCase() === data.email?.toLowerCase();
    const session = await dodo().customers.customerPortal.create(data.customerId, {
      return_url: `${new URL(request.url).origin}/dashboard`, send_email: !proven
    });
    return Response.json(proven ? { url: session.link } : { emailed: true });
  } catch (e) {
    console.error('portal failed', e);
    return Response.json({ error: 'Billing could not open. Try again in a minute.' }, { status: 502 });
  }
}
