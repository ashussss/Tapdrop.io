import { timingSafeEqual, createHash } from 'node:crypto';
const h = (s) => createHash('sha256').update(String(s)).digest();
export const same = (a, b) => !!b && timingSafeEqual(h(a || ''), h(b));
