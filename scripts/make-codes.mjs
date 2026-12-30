// Prints one-time Lifetime codes as AppSumo wants them: one per line, no header.
//   REDEEM_SECRET=<same value as in Vercel> node scripts/make-codes.mjs 1000 > codes.csv
// Keep codes.csv out of the repo: every line is a free Lifetime plan.
import { makeCode } from '../api/_codes.js';

const count = Number(process.argv[2]);
const secret = process.env.REDEEM_SECRET;
if (!(count > 0) || !secret || secret.length < 32) {
  console.error('Usage: REDEEM_SECRET=<32+ characters> node scripts/make-codes.mjs <how many>');
  process.exit(1);
}
const codes = new Set();
while (codes.size < count) codes.add(makeCode(secret));
console.log([...codes].join('\n'));
