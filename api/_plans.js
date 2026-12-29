// Reads and writes plans/{uid} in Firestore from the server, past firestore.rules.
//   FIREBASE_SERVICE_ACCOUNT   the JSON key of a Firebase service account, on one line
import { SignJWT, importPKCS8 } from 'jose';

const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST; // local testing only
const account = () => JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

let token = null, tokenEnds = 0;
async function accessToken() {
  if (EMULATOR) return 'owner';
  if (token && Date.now() < tokenEnds) return token;
  const { client_email, private_key } = account();
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/datastore' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(client_email).setAudience(TOKEN_URL).setIssuedAt().setExpirationTime('1h')
    .sign(await importPKCS8(private_key, 'RS256'));
  const r = await fetch(TOKEN_URL, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
  if (!r.ok) throw new Error(`Google sign-in failed (${r.status})`);
  const d = await r.json();
  token = d.access_token;
  tokenEnds = Date.now() + (d.expires_in - 120) * 1000;
  return token;
}

function docs() {
  const project = EMULATOR ? 'tapdropio' : account().project_id;
  return `projects/${project}/databases/(default)/documents`;
}

async function call(path, init = {}) {
  const base = EMULATOR ? `http://${EMULATOR}` : 'https://firestore.googleapis.com';
  return fetch(`${base}/v1/${path}`, { ...init, headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' } });
}

/** { data, version }. data is null when the account has no plan document. */
export async function readPlan(uid) {
  const r = await call(`${docs()}/plans/${encodeURIComponent(uid)}`);
  if (r.status === 404) return { data: null, version: null };
  if (!r.ok) throw new Error(`Could not read the plan (${r.status})`);
  const d = await r.json();
  const data = Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, 'integerValue' in v ? Number(v.integerValue) : v.stringValue ?? v.doubleValue ?? null]));
  return { data, version: d.updateTime };
}

function planWrite(uid, data, version) {
  const fields = Object.fromEntries(Object.entries(data).filter(([, v]) => v != null)
    .map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]));
  return { update: { name: `${docs()}/plans/${uid}`, fields }, currentDocument: version ? { updateTime: version } : { exists: false } };
}
const commit = (writes) => call(`${docs()}:commit`, { method: 'POST', body: JSON.stringify({ writes }) });

/** Replaces the document. Fails if someone else changed it since `version` was read. */
export async function writePlan(uid, data, version) {
  const r = await commit([planWrite(uid, data, version)]);
  if (!r.ok) throw new Error(`Could not save the plan (${r.status})`);
}

/** Uses up a code and saves the plan in one step. False when the code was used before. */
export async function redeemOnce(code, uid, data, version) {
  const name = `${docs()}/redemptions/${code}`;
  const used = { update: { name, fields: { uid: { stringValue: uid }, at: { integerValue: String(Date.now()) } } }, currentDocument: { exists: false } };
  const r = await commit([used, planWrite(uid, data, version)]);
  if (r.ok) return true;
  if ((await call(name)).ok) return false;
  throw new Error(`Could not redeem the code (${r.status})`);
}

export const isPaid = (d) => !!d && ['monthly', 'yearly', 'lifetime'].includes(d.plan) && !(d.until != null && d.until < Date.now());
