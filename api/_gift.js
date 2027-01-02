// New Year gift: the first 20 new accounts got Lifetime free. CLOSED on 2 Jan 2027:
// nobody new gets it, and those who have it keep it. Server-only document:
//   offers/ny2027   { count }  how many were given
// and on plans/{uid}: gift 'ny2027' and giftNo (1 to 20), next to plan 'lifetime'.
import { readPlan } from './_plans.js';

const ID = 'ny2027';

export async function spotsLeft() {
  return 0; // the offer is closed
}

/** 'have' for someone who got it before it closed, otherwise 'gone'. */
export const claimGift = async ({ uid }) => {
  const plan = await readPlan(uid);
  return plan.data?.gift === ID ? { result: 'have', no: plan.data.giftNo } : { result: 'gone' };
};
