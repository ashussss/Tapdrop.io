// New Year gift: the first 20 new accounts get Lifetime free. Server-only document:
//   offers/ny2027   { count }  how many were given
// and on plans/{uid}: gift 'ny2027' and giftNo (1 to 20), next to plan 'lifetime'.
import { readDoc, readPlan, commit, isPaid } from './_plans.js';
import { retry } from './_referrals.js';
import { GIFT_SPOTS, GIFT_START } from '../src/lib/gift-rules.js';

const ID = 'ny2027', DOC = `offers/${ID}`;

export async function spotsLeft() {
  return Math.max(0, GIFT_SPOTS - ((await readDoc(DOC)).data?.count || 0));
}

/** { result, no }: 'ok' | 'have', or why not: 'old' | 'paid' | 'gone' | 'verify'. */
export const claimGift = ({ uid, createdAt, emailVerified }) => retry(async () => {
  const plan = await readPlan(uid);
  if (plan.data?.gift === ID) return { result: 'have', no: plan.data.giftNo };
  if (!(createdAt >= GIFT_START)) return { result: 'old' };
  if (isPaid(plan.data)) return { result: 'paid' };
  const offer = await readDoc(DOC), no = (offer.data?.count || 0) + 1;
  if (no > GIFT_SPOTS) return { result: 'gone' };
  if (!emailVerified) return { result: 'verify' }; // stops one person taking many with made-up addresses
  // Both or neither: when two people take the same number, one is refused and tries again.
  await commit([
    { path: DOC, data: { count: no }, version: offer.version },
    { path: `plans/${uid}`, data: { plan: 'lifetime', gift: ID, giftNo: no, updatedAt: Date.now() }, version: plan.version, fields: ['plan', 'until', 'gift', 'giftNo', 'updatedAt'] }
  ]);
  return { result: 'ok', no };
}, 20);
