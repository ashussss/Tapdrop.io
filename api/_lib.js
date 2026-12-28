// Shared helpers for Tapdrop serverless API (Vercel Blob as storage).
import { put, head, del } from '@vercel/blob';
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const SECRET = process.env.TAPDROP_SECRET || process.env.BLOB_READ_WRITE_TOKEN || 'dev';
const FIREBASE_PROJECT = 'tapdropio';
const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

// Unguessable storage path for a slug's metadata (slug alone never reveals it).
const h = (s) => createHmac('sha256', SECRET).update(s).digest('hex').slice(0, 40);
export const metaPath = (slug) => `meta/${h('drop:' + slug)}.json`;
export const userPath = (uid) => `users/${h('user:' + uid)}.json`;

export const sha = (s) => createHash('sha256').update(s).digest('hex');
export const pwHash = (pw) => sha('tapdrop:' + pw); // same scheme as the browser
export const newKey = () => randomBytes(18).toString('base64url');
export const safeEq = (a = '', b = '') => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function readJson(path) {
  try {
    const meta = await head(path);
    const r = await fetch(`${meta.url}?t=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
export const writeJson = (path, data) =>
  put(path, JSON.stringify(data), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
export const removeBlobs = (urls) => urls.length && del(urls).catch(() => {});

// Who sent this Firebase ID token ("Bearer ..."), or null.
export async function userFrom(authorization) {
  const t = (authorization || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, JWKS, { issuer: `https://securetoken.google.com/${FIREBASE_PROJECT}`, audience: FIREBASE_PROJECT });
    return payload.sub ? { uid: payload.sub, email: payload.email || null, emailVerified: payload.email_verified === true } : null;
  } catch {
    return null;
  }
}
export const uidFrom = async (req) => (await userFrom(req.headers.authorization))?.uid || null;

export async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { return {}; }
}

export function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

// What a viewer may see. File URLs only after the password check.
export function publicView(d, unlocked) {
  const { passwordHash, editKeyHash, ownerUid, ...rest } = d;
  const locked = !!passwordHash && !unlocked;
  return { ...rest, locked, hasPassword: !!passwordHash, files: d.files.map((f) => (locked ? { name: f.name, size: f.size, type: f.type } : f)) };
}
// What the owner sees.
export function ownerView(d) {
  const { passwordHash, editKeyHash, ...rest } = d;
  return { ...rest, hasPassword: !!passwordHash };
}
