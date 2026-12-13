// Tapdrop link metadata API.
//   GET    /api/drops?slug=x[&view=1]        public view (password: header x-drop-password)
//   GET    /api/drops?mine=1                  links of the signed-in user (Bearer Firebase ID token)
//   GET    /api/drops?slug=x&exists=1         slug availability
//   POST   /api/drops                          create
//   PATCH  /api/drops?slug=x                   update (x-edit-key or owner token)
//   DELETE /api/drops?slug=x                   delete (x-edit-key or owner token)
import { metaPath, userPath, readJson, writeJson, removeBlobs, uidFrom, body, send, pwHash, sha, newKey, safeEq, publicView, ownerView } from './_lib.js';

const SLUG = /^[a-z0-9][a-z0-9-]{2,47}$/;
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const randomSlug = () => Array.from({ length: 7 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
const cleanFiles = (files = []) =>
  files.filter((f) => typeof f.url === 'string' && /\.blob\.vercel-storage\.com\//.test(f.url))
    .map((f) => ({ name: String(f.name).slice(0, 200), size: Number(f.size) || 0, type: String(f.type || '').slice(0, 100), url: f.url }));

async function canEdit(req, d) {
  const key = req.headers['x-edit-key'];
  if (key && d.editKeyHash && safeEq(sha(key), d.editKeyHash)) return true;
  const uid = await uidFrom(req);
  return !!uid && uid === d.ownerUid;
}

async function addToUser(uid, slug, remove = false) {
  if (!uid) return;
  const u = (await readJson(userPath(uid))) || { slugs: [] };
  u.slugs = remove ? u.slugs.filter((s) => s !== slug) : [slug, ...u.slugs.filter((s) => s !== slug)].slice(0, 2000);
  await writeJson(userPath(uid), u);
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const slug = (url.searchParams.get('slug') || '').toLowerCase();
  try {
    if (req.method === 'GET') {
      if (url.searchParams.get('mine')) {
        const uid = await uidFrom(req);
        if (!uid) return send(res, 401, { error: 'Sign in first' });
        const u = (await readJson(userPath(uid))) || { slugs: [] };
        const drops = (await Promise.all(u.slugs.slice(0, 300).map((s) => readJson(metaPath(s))))).filter(Boolean);
        return send(res, 200, { drops: drops.map(ownerView) });
      }
      if (!SLUG.test(slug)) return send(res, 404, { error: 'Not found' });
      const d = await readJson(metaPath(slug));
      if (url.searchParams.get('exists')) return send(res, 200, { exists: !!d });
      if (!d) return send(res, 404, { error: 'Not found' });
      if (url.searchParams.get('owner')) {
        if (!(await canEdit(req, d))) return send(res, 403, { error: 'Not yours' });
        return send(res, 200, ownerView(d));
      }
      const expired = (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews);
      if (expired) return send(res, 410, { error: 'Expired', title: d.title });
      const pw = req.headers['x-drop-password'];
      const unlocked = !d.passwordHash || (pw && safeEq(pwHash(pw), d.passwordHash));
      if (d.passwordHash && pw && !unlocked) return send(res, 401, { error: 'Wrong password' });
      if (unlocked && url.searchParams.get('view')) {
        d.views = (d.views || 0) + 1;
        d.lastViewedAt = Date.now();
        await writeJson(metaPath(slug), d);
      }
      return send(res, 200, publicView(d, unlocked));
    }

    if (req.method === 'POST') {
      const b = await body(req);
      const files = cleanFiles(b.files);
      if (!files.length) return send(res, 400, { error: 'No files' });
      let s = b.slug ? String(b.slug).toLowerCase() : '';
      if (s && !SLUG.test(s)) return send(res, 400, { error: 'Link names use 3-48 letters, numbers or dashes.' });
      if (s && (await readJson(metaPath(s)))) return send(res, 409, { error: `"${s}" is taken. Try another name.` });
      if (!s) { do { s = randomSlug(); } while (await readJson(metaPath(s))); }
      const uid = await uidFrom(req);
      const editKey = newKey();
      const d = {
        slug: s,
        title: String(b.title || files[0].name).slice(0, 200),
        kind: ['file', 'album', 'voice'].includes(b.kind) ? b.kind : files.length > 1 ? 'album' : 'file',
        passwordHash: b.password ? pwHash(String(b.password)) : null,
        expiresAt: Number(b.expiresAt) || null,
        maxViews: Number(b.maxViews) || null,
        views: 0,
        lastViewedAt: null,
        createdAt: Date.now(),
        ownerUid: uid,
        editKeyHash: sha(editKey),
        storage: 'cloud',
        files
      };
      await writeJson(metaPath(s), d);
      await addToUser(uid, s);
      return send(res, 201, { ...ownerView(d), editKey });
    }

    if (req.method === 'PATCH' || req.method === 'DELETE') {
      const d = await readJson(metaPath(slug));
      if (!d) return send(res, 404, { error: 'Not found' });
      if (!(await canEdit(req, d))) return send(res, 403, { error: 'Not allowed' });
      if (req.method === 'DELETE') {
        await removeBlobs([...d.files.map((f) => f.url), metaPath(slug)]);
        await addToUser(d.ownerUid, slug, true);
        return send(res, 200, { ok: true });
      }
      const b = await body(req);
      if ('password' in b) d.passwordHash = b.password ? pwHash(String(b.password)) : null;
      if ('expiresAt' in b) d.expiresAt = Number(b.expiresAt) || null;
      if ('maxViews' in b) d.maxViews = Number(b.maxViews) || null;
      if ('title' in b) d.title = String(b.title).slice(0, 200);
      if (Array.isArray(b.files)) {
        const nf = cleanFiles(b.files);
        if (!nf.length) return send(res, 400, { error: 'No files' });
        const gone = d.files.filter((f) => !nf.some((n) => n.url === f.url)).map((f) => f.url);
        await removeBlobs(gone);
        d.files = nf;
        d.kind = nf.length > 1 ? 'album' : d.kind === 'album' ? 'file' : d.kind;
      }
      await writeJson(metaPath(slug), d);
      return send(res, 200, ownerView(d));
    }
    send(res, 405, { error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Server error' });
  }
}
