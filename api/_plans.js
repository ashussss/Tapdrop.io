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
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit' })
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

/** { data, version } of one document, text, number and true/false fields only. data is null when it does not exist. */
export async function readDoc(path) {
  const r = await call(`${docs()}/${path.split('/').map(encodeURIComponent).join('/')}`);
  if (r.status === 404) return { data: null, version: null };
  if (!r.ok) throw new Error(`Could not read ${path.split('/')[0]} (${r.status})`);
  const d = await r.json();
  return { data: plain(d.fields), version: d.updateTime };
}
const plain = (fields) => Object.fromEntries(Object.entries(fields || {}).map(([k, v]) => [k, 'integerValue' in v ? Number(v.integerValue) : v.stringValue ?? v.doubleValue ?? v.booleanValue ?? null]));
const stored = (v) => (typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v });

async function query(method, body) {
  const r = await call(`${docs()}:${method}`, { method: 'POST', body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Could not run a ${method} (${r.status})`);
  return r.json();
}
const where = (field, value) => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: stored(value) } });

/** Up to `limit` documents of a collection whose `field` has this value, as [{ id, ...data }], in no set order. */
export async function findDocs(collection, field, value, limit) {
  const rows = await query('runQuery', { structuredQuery: { from: [{ collectionId: collection }], where: where(field, value), limit } });
  return rows.filter((x) => x.document).map(({ document: d }) => ({ id: d.name.split('/').pop(), ...plain(d.fields) }));
}
/** How many such documents there are, counting no further than `upTo`. */
export async function countDocs(collection, field, value, upTo) {
  const [row] = await query('runAggregationQuery', { structuredAggregationQuery: {
    structuredQuery: { from: [{ collectionId: collection }], where: where(field, value) },
    aggregations: [{ alias: 'n', count: { upTo: String(upTo) } }]
  } });
  return Number(row.result.aggregateFields.n.integerValue);
}
export async function deleteDoc(path) {
  const r = await call(`${docs()}/${path}`, { method: 'DELETE' });
  if (!r.ok) throw new Error(`Could not delete (${r.status})`);
}
export const readPlan = (uid) => readDoc(`plans/${uid}`);

/** Every account that is not switched off: { uid, email, emailVerified, name }. */
export async function listAccounts() {
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST; // local testing only
  const base = host ? `http://${host}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com';
  const project = EMULATOR ? 'tapdropio' : account().project_id;
  const out = [];
  let next = '';
  do {
    const r = await fetch(`${base}/v1/projects/${project}/accounts:batchGet?maxResults=1000${next && `&nextPageToken=${encodeURIComponent(next)}`}`, { headers: { Authorization: `Bearer ${await accessToken()}` } });
    if (!r.ok) throw new Error(`Could not list accounts (${r.status})`);
    const d = await r.json();
    for (const u of d.users || []) if (!u.disabled) out.push({ uid: u.localId, email: u.email, emailVerified: u.emailVerified === true, name: u.displayName });
    next = d.users?.length ? d.nextPageToken || '' : '';
  } while (next);
  return out;
}

const PLAN_FIELDS = ['plan', 'until', 'subscriptionId', 'paymentId', 'customerId', 'email', 'updatedAt'];

/**
 * Writes several documents together, or none of them. Each write is { path, data, version, fields }:
 * only `fields` (default: the keys of data) change, and one without a value in data is removed.
 * version null = the document must not exist yet. Throws an error with .conflict when someone else
 * changed a document since its version was read.
 */
export async function commit(list) {
  const writes = list.map(({ path, data, version, fields = Object.keys(data) }) => ({
    update: {
      name: `${docs()}/${path}`,
      fields: Object.fromEntries(Object.entries(data).filter(([, v]) => v != null)
        .map(([k, v]) => [k, stored(v)]))
    },
    updateMask: { fieldPaths: fields },
    currentDocument: version ? { updateTime: version } : { exists: false }
  }));
  const r = await call(`${docs()}:commit`, { method: 'POST', body: JSON.stringify({ writes }) });
  if (r.ok) return;
  const status = (await r.json().catch(() => null))?.error?.status;
  throw Object.assign(new Error(`Could not save (${r.status} ${status || ''})`), { conflict: ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED'].includes(status) });
}

/** Replaces the paid plan of an account and leaves its invite fields alone (see _referrals.js). */
export const writePlan = (uid, data, version) => commit([{ path: `plans/${uid}`, data, version, fields: PLAN_FIELDS }]);

/** Uses up a code and saves the plan in one step. False when the code was used before. */
export async function redeemOnce(code, uid, data, version) {
  const path = `redemptions/${code}`;
  try {
    await commit([{ path, data: { uid, at: Date.now() }, version: null }, { path: `plans/${uid}`, data, version }]);
    return true;
  } catch (e) {
    if (e.conflict && (await readDoc(path)).data) return false;
    throw e;
  }
}

export const isPaid = (d) => !!d && ['monthly', 'yearly', 'lifetime'].includes(d.plan) && !(d.until != null && d.until < Date.now());
/** Paid, or on free Pro days from an invite. */
export const hasPro = (d) => isPaid(d) || (d?.bonusUntil || 0) > Date.now();
