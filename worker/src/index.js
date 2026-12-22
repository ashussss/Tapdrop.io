// Tapdrop file storage worker (Cloudflare Workers + R2, both on the free plan).
//
// Firestore keeps the link metadata (drops/{slug}); this worker keeps the bytes.
// Object keys are  {slug}/{prefix}/{fileIndex}
//   public link:   prefix = random key stored in the drop doc
//   password link: prefix = sha256(slug:password), never stored anywhere readable
// so a file can only be fetched by someone who already knows the prefix, and
// nothing here can be listed from outside.
//
// Routes
//   GET|HEAD /f/{slug}/{prefix}/{idx}[?dl=1]   stream a file (Range supported)
//   PUT      /f/{slug}/{prefix}/{idx}          upload one file (raw body)
//   DELETE   /f/{slug}[/{prefix}[/{idx}]]      owner only: delete files
//   POST     /copy {slug, from, to}            owner only: re-key files after a password change
//   PUT      /r/{id}/{key}                     anyone with a file-request link: send one file (open requests only)
//   GET      /r/{id}/{key}[?dl=1]              request owner only: download a received file
//   DELETE   /r/{id}[/{key}]                   request owner only: delete received files
//
// Who may write is decided from the drop doc in Firestore:
//   signed-in owner (Firebase ID token in Authorization: Bearer) -> up to 100 MB a file
//   guest -> only a brand-new, unfinished guest link (< 30 min old), up to 25 MB a file
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { b2Bucket } from './b2.js';

const MB = 1024 * 1024;
const OWNER_FILE_LIMIT = 100 * MB; // also the Workers free plan request body cap
const GUEST_FILE_LIMIT = 25 * MB;
const GUEST_WINDOW = 30 * 60 * 1000;
const SLUG = /^[a-z0-9][a-z0-9-]{2,47}$/;
const PREFIX = /^[a-z0-9]{8,64}$/;
const IDX = /^\d{1,4}$/;

const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

export default {
  async fetch(req, env, ctx) {
    // No R2 binding: use Backblaze B2 through its S3 API instead.
    if (!env.FILES && env.B2_KEY_ID) env = { ...env, FILES: b2Bucket(env) };
    const cors = corsHeaders(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const res = await route(req, env, ctx);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const status = e.status || 500;
      if (status === 500) console.error(e);
      return json({ error: status === 500 ? 'Server error' : e.message }, status, cors);
    }
  }
};

async function route(req, env) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/').filter(Boolean);

  if (parts[0] === 'f') {
    const [, slug, prefix, idx] = parts;
    if (!slug || !SLUG.test(slug) || (prefix && !PREFIX.test(prefix)) || (idx && !IDX.test(idx))) throw err(400, 'Bad path');
    const full = prefix && idx;
    if ((req.method === 'GET' || req.method === 'HEAD') && full) return serve(req, env, slug, `${slug}/${prefix}/${idx}`, url);
    if (req.method === 'PUT' && full) return upload(req, env, slug, `${slug}/${prefix}/${idx}`);
    if (req.method === 'DELETE') {
      await requireOwner(req, env, slug);
      const n = await deletePrefix(env, `${slug}/${prefix ? prefix + '/' : ''}${prefix && idx ? idx : ''}`, prefix && idx);
      return json({ deleted: n });
    }
  }
  if (parts[0] === 'r') return requestRoute(req, env, parts.slice(1));
  if (parts[0] === 'copy' && req.method === 'POST') {
    const { slug, from, to } = await req.json().catch(() => ({}));
    if (!SLUG.test(slug || '') || !PREFIX.test(from || '') || !PREFIX.test(to || '')) throw err(400, 'Bad request');
    await requireOwner(req, env, slug);
    let n = 0, cursor;
    do {
      const list = await env.FILES.list({ prefix: `${slug}/${from}/`, cursor });
      for (const o of list.objects) {
        const src = await env.FILES.get(o.key);
        if (!src) continue;
        await env.FILES.put(o.key.replace(`${slug}/${from}/`, `${slug}/${to}/`), src.body, { httpMetadata: src.httpMetadata, customMetadata: src.customMetadata });
        n++;
      }
      cursor = list.truncated ? list.cursor : undefined;
    } while (cursor);
    return json({ copied: n });
  }
  if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'tapdrop-files' });
  throw err(404, 'Not found');
}

// ---------- reads ----------
async function serve(req, env, slug, key, url, checked = false) {
  if (!checked) {
    const drop = await getDrop(env, slug);
    if (drop === 'expired') throw err(410, 'This link has expired');
    if (!drop) throw err(404, 'Not found');
  }

  const range = req.headers.get('range');
  const obj = req.method === 'HEAD'
    ? await env.FILES.head(key)
    : await env.FILES.get(key, { range: range ? req.headers : undefined, onlyIf: req.headers });
  if (!obj) throw err(404, 'Not found');

  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag);
  h.set('accept-ranges', 'bytes');
  h.set('cache-control', 'private, max-age=300');
  h.set('x-content-type-options', 'nosniff');
  const name = obj.customMetadata?.name || 'file';
  const type = h.get('content-type') || '';
  // Never render HTML/SVG from our origin: hand those back as downloads.
  const risky = /html|svg|xml|javascript/i.test(type);
  const disp = url.searchParams.get('dl') || risky ? 'attachment' : 'inline';
  h.set('content-disposition', `${disp}; filename*=UTF-8''${encodeURIComponent(name)}`);
  if (risky && !url.searchParams.get('dl')) h.set('content-type', 'text/plain; charset=utf-8');

  if (req.method === 'HEAD') { h.set('content-length', String(obj.size)); return new Response(null, { headers: h }); }
  if (!('body' in obj)) return new Response(null, { status: 304, headers: h }); // onlyIf precondition
  if (range && obj.range) {
    const { offset = 0, length = obj.size - offset } = obj.range;
    h.set('content-range', `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    h.set('content-length', String(length));
    return new Response(obj.body, { status: 206, headers: h });
  }
  h.set('content-length', String(obj.size));
  return new Response(obj.body, { headers: h });
}

// ---------- writes ----------
async function upload(req, env, slug, key) {
  const size = Number(req.headers.get('content-length') || 0);
  if (!size) throw err(411, 'Missing file size');
  const uid = await userId(req, env);
  const drop = await getDrop(env, slug, req.headers.get('authorization'));
  if (!drop || drop === 'expired') throw err(404, 'Link not found');

  if (uid && drop.ownerUid === uid) {
    if (size > OWNER_FILE_LIMIT) throw err(413, 'Files can be up to 100 MB each.');
  } else if (!drop.ownerUid && !drop.ready && Date.now() - (drop.createdAt || 0) < GUEST_WINDOW) {
    if (size > GUEST_FILE_LIMIT) throw err(413, 'Without an account, files can be up to 25 MB. Sign in for 100 MB.');
  } else {
    throw err(403, 'Not allowed');
  }

  const name = decodeURIComponent(req.headers.get('x-file-name') || 'file').slice(0, 200);
  const type = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100);
  const obj = await env.FILES.put(key, req.body, {
    httpMetadata: { contentType: type },
    customMetadata: { name, slug, owner: drop.ownerUid || '' },
    size
  });
  return json({ key, size: obj.size });
}

async function deletePrefix(env, prefix, exact) {
  if (exact) { await env.FILES.delete(prefix); return 1; }
  let n = 0, cursor;
  do {
    const list = await env.FILES.list({ prefix, cursor });
    const keys = list.objects.map((o) => o.key);
    if (keys.length) { await env.FILES.delete(keys); n += keys.length; }
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);
  return n;
}

// ---------- file requests ("send me a file" links) ----------
// Bytes live at _req/{id}/{key}. Slugs cannot start with "_", so this never clashes with links.
const REQUEST_MAX_FILES = 200;
async function requestRoute(req, env, [id, key]) {
  if (!id || !SLUG.test(id) || (key && !PREFIX.test(key))) throw err(400, 'Bad path');
  const objKey = `_req/${id}/${key || ''}`;

  if (req.method === 'PUT' && key) {
    const size = Number(req.headers.get('content-length') || 0);
    if (!size) throw err(411, 'Missing file size');
    if (size > OWNER_FILE_LIMIT) throw err(413, 'Each file can be up to 100 MB.');
    const r = await getRequest(env, id);
    if (!r) throw err(404, 'This link does not exist.');
    if (!r.open) throw err(403, 'This link is not taking files any more.');
    if ((r.count || 0) >= REQUEST_MAX_FILES) throw err(403, 'This link is full.');
    if (await env.FILES.head(objKey)) throw err(409, 'Already sent');
    const name = decodeURIComponent(req.headers.get('x-file-name') || 'file').slice(0, 200);
    const type = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100);
    const obj = await env.FILES.put(objKey, req.body, {
      httpMetadata: { contentType: type },
      customMetadata: { name, slug: `_req/${id}`, owner: r.ownerUid || '' },
      size
    });
    return json({ key, size: obj.size });
  }

  // Everything else is for the owner of the request.
  const uid = await userId(req, env);
  if (!uid) throw err(401, 'Sign in first.');
  const r = await getRequest(env, id);
  if (r && r.ownerUid !== uid) throw err(403, 'Not allowed');
  if (!r) {
    // Request doc already deleted: only its owner's files may go.
    const list = await env.FILES.list({ prefix: `_req/${id}/`, limit: 1, include: ['customMetadata'] });
    const o = list.objects[0];
    if (o && o.customMetadata?.owner !== uid) throw err(403, 'Not allowed');
  }

  if ((req.method === 'GET' || req.method === 'HEAD') && key) {
    if (!r) throw err(404, 'Not found');
    return serve(req, env, null, objKey, new URL(req.url), true);
  }
  if (req.method === 'DELETE') {
    const n = await deletePrefix(env, objKey, !!key);
    return json({ deleted: n });
  }
  throw err(404, 'Not found');
}

async function getRequest(env, id) {
  const u = `${env.FIRESTORE_URL || 'https://firestore.googleapis.com'}/v1/projects/${env.FIREBASE_PROJECT}/databases/(default)/documents/requests/${id}`;
  const r = await fetch(u);
  if (r.status === 404) return null;
  if (!r.ok) throw err(502, 'Could not check this link right now.');
  return fields((await r.json()).fields || {});
}

// ---------- auth + metadata ----------
async function userId(req, env) {
  const m = (req.headers.get('authorization') || '').match(/^Bearer (.+)$/);
  if (!m) return null;
  try {
    const { payload } = await jwtVerify(m[1], JWKS, {
      issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT}`,
      audience: env.FIREBASE_PROJECT
    });
    return payload.sub || null;
  } catch {
    throw err(401, 'Please sign in again.');
  }
}

async function requireOwner(req, env, slug) {
  const uid = await userId(req, env);
  if (!uid) throw err(401, 'Sign in first.');
  const drop = await getDrop(env, slug, req.headers.get('authorization'));
  // A deleted drop doc is fine: the owner deletes files right before/after it.
  if (drop && drop !== 'expired' && drop.ownerUid !== uid) throw err(403, 'Not allowed');
  if (drop === 'expired') throw err(403, 'Not allowed');
  if (!drop) {
    // Doc already gone: only allow deleting objects this user uploaded.
    const list = await env.FILES.list({ prefix: `${slug}/`, limit: 1, include: ['customMetadata'] });
    const o = list.objects[0];
    if (o && o.customMetadata?.owner !== uid) throw err(403, 'Not allowed');
  }
  return uid;
}

// Reads drops/{slug} through the Firestore REST API, so the same security rules apply:
// an expired link is unreadable unless the caller is its owner.
// Small in-memory cache so video seeking does not cost a Firestore read per request.
const cache = new Map();
async function getDrop(env, slug, authorization) {
  const ck = authorization ? null : slug;
  const hit = ck && cache.get(ck);
  if (hit && hit.t > Date.now() - 30_000) return hit.v;

  const u = `${env.FIRESTORE_URL || 'https://firestore.googleapis.com'}/v1/projects/${env.FIREBASE_PROJECT}/databases/(default)/documents/drops/${slug}`;
  const r = await fetch(u, { headers: authorization ? { authorization } : {} });
  let v;
  if (r.status === 404) v = null;
  else if (r.status === 403) v = 'expired';
  else if (!r.ok) throw err(502, 'Could not check this link right now.');
  else {
    const d = fields((await r.json()).fields || {});
    const expired = (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views > d.maxViews)
      || (d.maxDownloads && (d.downloadCount || 0) >= d.maxDownloads);
    v = expired && !authorization ? 'expired' : d;
  }
  // Links with a download limit are never cached, so a burned link stops at once.
  if (ck && v !== null && !(v !== 'expired' && v.maxDownloads)) cache.set(ck, { t: Date.now(), v });
  if (cache.size > 500) cache.clear();
  return v;
}

function fields(f) {
  const out = {};
  for (const [k, v] of Object.entries(f)) {
    if ('stringValue' in v) out[k] = v.stringValue;
    else if ('integerValue' in v) out[k] = Number(v.integerValue);
    else if ('doubleValue' in v) out[k] = v.doubleValue;
    else if ('booleanValue' in v) out[k] = v.booleanValue;
    else if ('nullValue' in v) out[k] = null;
  }
  return out;
}

// ---------- helpers ----------
function corsHeaders(req, env) {
  const origin = req.headers.get('origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin) || /^https:\/\/tapdrop[a-z0-9-]*\.vercel\.app$/.test(origin);
  return {
    'access-control-allow-origin': ok ? origin : allowed[0] || '*',
    'access-control-allow-methods': 'GET, HEAD, PUT, POST, DELETE, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type, x-file-name, range',
    'access-control-expose-headers': 'content-length, content-range, content-disposition, etag',
    'access-control-max-age': '86400',
    vary: 'origin'
  };
}
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const err = (status, message) => Object.assign(new Error(message), { status });
