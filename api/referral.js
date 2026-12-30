// GET  /api/referral            ->  { code, count, max, bonusUntil } for the signed-in person
// POST /api/referral { code }   ->  { result } after someone joins from an invite link (see claim)
import { accountFrom, inviteOf, claim } from './_referrals.js';

const answer = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

const handle = (fn) => async (request) => {
  try {
    const account = await accountFrom(request);
    return account ? answer(await fn(account, request)) : answer({ error: 'Sign in first.' }, 401);
  } catch (e) {
    console.error('referral failed', e);
    return answer({ error: 'Something went wrong. Try again in a minute.' }, 502);
  }
};

export const GET = handle((account) => inviteOf(account.uid));
export const POST = handle(async (account, request) => {
  const { code } = await request.json().catch(() => ({}));
  return { result: await claim(account, code) };
});
