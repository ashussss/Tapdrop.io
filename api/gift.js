// GET  /api/gift  ->  { left }          spots left in the New Year gift, for the banner
// POST /api/gift  ->  { result, no }    takes a spot for the signed-in person (see _gift.js)
import { accountFrom } from './_referrals.js';
import { spotsLeft, claimGift } from './_gift.js';

const failed = (e) => {
  console.error('gift failed', e);
  return Response.json({ error: 'Something went wrong. Try again in a minute.' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
};

export async function GET() {
  try {
    return Response.json({ left: await spotsLeft() }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=30' } });
  } catch (e) { return failed(e); }
}

export async function POST(request) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const account = await accountFrom(request);
    if (!account) return Response.json({ error: 'Sign in first.' }, { status: 401, headers });
    return Response.json(await claimGift(account), { headers });
  } catch (e) { return failed(e); }
}
