// Makes TapDrop links without an account. Same data shape as src/lib/cloud.js on the site:
// keep the two in step, and keep both inside what firestore.rules allows a guest to do.
// The Firestore REST API is used instead of the Firebase SDK to keep the extension small.

/* global __FILES_URL__, __FIRESTORE_URL__, __SITE_URL__ -- filled in by scripts/build-extension.mjs */
export const SITE = __SITE_URL__;
const DOCS = `${__FIRESTORE_URL__}/v1/projects/tapdropio/databases/(default)/documents/drops`;

export const GUEST_LIMIT = 25 * 1024 * 1024; // per link, same as the site
const CLAIM_WINDOW = 25 * 60 * 1000; // the file server accepts guest uploads for 30 minutes

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const randomKey = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => ALPHA[x % ALPHA.length]).join('');

export const linkFor = (slug) => `${SITE}/d/${slug}`;
export const cleanSlug = (s = '') => s.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

async function passwordPrefix(slug, pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`tapdrop:${slug}:${pw}`));
  return 'p' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

// ---------- Firestore REST values ----------
export function toValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  if (typeof v === 'object') return { mapValue: { fields: toFields(v) } };
  return { stringValue: String(v) };
}
const toFields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, toValue(v)]));

async function firestore(url, options) {
  let r;
  try { r = await fetch(url, options); }
  catch { throw new Error('You look offline. Check the connection and try again.'); }
  return r;
}

// ---------- making a link ----------
function putFile(slug, prefix, i, file, onBytes) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); // fetch has no upload progress
    x.open('PUT', `${__FILES_URL__}/f/${slug}/${prefix}/${i}`);
    x.setRequestHeader('content-type', file.type || 'application/octet-stream');
    x.setRequestHeader('x-file-name', encodeURIComponent(file.name.slice(0, 200)));
    x.upload.onprogress = (e) => onBytes(e.loaded);
    x.onload = () => {
      if (x.status >= 200 && x.status < 300) return resolve();
      let msg = `Upload failed (${x.status}). Try again.`;
      try { msg = JSON.parse(x.responseText).error || msg; } catch { /* not JSON */ }
      reject(new Error(msg));
    };
    x.onerror = () => reject(new Error('Upload failed. Check the connection and try again.'));
    x.send(file);
  });
}

// A name we took whose upload then failed. Trying again must not say "taken".
let claim = null;

/** opts: { slug?, password?, expiresAt?, maxDownloads? } */
export async function createLink(files, opts, onProgress) {
  const base = (slug, prefix) => ({
    slug,
    title: (files.length === 1 ? files[0].name : `${files.length} files`).slice(0, 200),
    kind: files.length > 1 ? 'album' : 'file',
    hasPassword: !!opts.password,
    key: opts.password ? null : prefix,
    isPaid: false, price: null, priceInr: null, currency: null, feePct: null, sellerUpi: null, sellerName: null, sellerContact: null,
    expiresAt: opts.expiresAt || null,
    maxViews: null,
    maxDownloads: opts.maxDownloads || null,
    downloadCount: 0,
    lastDownloadedAt: null,
    unlocksAt: null,
    views: 0,
    lastViewedAt: null,
    createdAt: Date.now(),
    ownerUid: null,
    files: [],
    ready: false
  });
  const json = (method, d) => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: toFields(d) }) });

  let slug, prefix, drop;
  const reuse = claim && Date.now() - claim.createdAt < CLAIM_WINDOW && (!opts.slug || opts.slug === claim.slug);
  for (let attempt = 0; ; attempt++) {
    slug = reuse ? claim.slug : opts.slug || randomKey(7);
    prefix = opts.password ? await passwordPrefix(slug, opts.password) : randomKey(24);
    drop = base(slug, prefix);
    if (reuse) { drop.createdAt = claim.createdAt; break; }
    const r = await firestore(`${DOCS}?documentId=${slug}`, json('POST', drop));
    if (r.ok) { claim = { slug, createdAt: drop.createdAt }; break; }
    // 409: exists. 403: exists too, or the rules refused it.
    const taken = r.status === 409 || r.status === 403;
    if (taken && opts.slug) throw new Error(`"${slug}" is taken. Try another name.`);
    if (!taken || attempt >= 4) throw new Error('TapDrop could not make a link right now. Try again in a minute.');
  }

  const total = files.reduce((a, f) => a + f.size, 0);
  let done = 0;
  for (const [i, f] of files.entries()) {
    await putFile(slug, prefix, i, f, (b) => onProgress(Math.min(0.99, (done + b) / total)));
    done += f.size;
  }
  const finished = {
    ...drop,
    ready: true,
    files: files.map((f, i) => ({ name: f.name.slice(0, 200), size: f.size, type: f.type.slice(0, 100), r2: true, idx: i }))
  };
  const r = await firestore(`${DOCS}/${slug}`, json('PATCH', finished));
  if (!r.ok) throw new Error('The file was sent, but the link could not be saved. Try again.');
  claim = null;
  onProgress(1);
  return finished;
}

/** { opens } for a live link, { gone: true } when it expired or was used up, null when it can't be checked. */
export async function linkStats(slug) {
  try {
    const r = await fetch(`${DOCS}/${slug}`);
    if (r.status === 403 || r.status === 404) return { gone: true };
    if (!r.ok) return null;
    return { opens: Number((await r.json()).fields?.views?.integerValue || 0) };
  } catch { return null; }
}
