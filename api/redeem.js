// POST /api/redeem { code }  ->  { ok } after switching the signed-in account to Lifetime.
import { userFrom } from './_lib.js';
import { readCode } from './_codes.js';
import { readPlan, redeemOnce } from './_plans.js';
import { stopRenewing } from './_dodo.js';

const no = (status, error) => Response.json({ error }, { status });

export async function POST(request) {
  const user = await userFrom(request.headers.get('authorization'));
  if (!user) return no(401, 'Sign in first.');
  if (!process.env.REDEEM_SECRET) return no(503, 'Codes are not open yet.');
  const { code: typed } = await request.json().catch(() => ({}));
  const code = readCode(typed, process.env.REDEEM_SECRET);
  if (!code) return no(400, 'That code is not right. Copy it again from your AppSumo account.');

  try {
    const { data, version } = await readPlan(user.uid);
    // Pressing the button twice, or again after an error, must not look like a used code.
    if (data?.code !== code) {
      if (data?.plan === 'lifetime') return no(409, 'This account already has Lifetime. Your code is still unused.');
      // Invite and subscription fields on the document stay as they are.
      const plan = { plan: 'lifetime', until: null, code, email: user.email, updatedAt: Date.now() };
      if (!(await redeemOnce(code, user.uid, plan, version))) return no(409, 'This code has already been used.');
    } else if (data.plan !== 'lifetime') {
      return no(409, 'This code has already been used.'); // refunded, so switched off by hand
    }
    if (data?.subscriptionId) await stopRenewing(data.subscriptionId);
    return Response.json({ ok: true });
  } catch (e) {
    console.error('redeem failed', e);
    return no(502, 'Something went wrong. Press the button again in a minute.');
  }
}
