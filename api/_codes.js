// One-time codes that switch on Lifetime, for deals sold elsewhere (AppSumo).
//   REDEEM_SECRET   a long random string; codes made with it work until it changes
// A code is 10 random characters plus 8 that prove we made it, so no list has to be uploaded.
// Used codes are kept in redemptions/{code}, which only the server can read or write.
import { createHmac, randomInt } from 'crypto';
import { safeEq } from './_lib.js';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 characters, without I, O, 0 and 1

function check(id, secret) {
  const bytes = createHmac('sha256', secret).update(`redeem:${id}`).digest();
  return [...bytes.subarray(0, 8)].map((b) => CHARS[b % 32]).join('');
}

export function makeCode(secret) {
  const id = Array.from({ length: 10 }, () => CHARS[randomInt(32)]).join('');
  return id + check(id, secret);
}

/** The code in its stored form, or null when we did not make it. */
export function readCode(text, secret) {
  const code = String(text || '').toUpperCase().replace(/[\s-]/g, '');
  if (!secret || !/^[A-Z2-9]{18}$/.test(code)) return null;
  return safeEq(code.slice(10), check(code.slice(0, 10), secret)) ? code : null;
}
