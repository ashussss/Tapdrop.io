// Testimonials, in the Firestore collection testimonials/{id}, which only the server can read or write:
//   name, role, text, photo_url (a small data: URL, optional), approved, created_at, approved_at (ms)
// GET    /api/badge?testimonials            ->  { items }  approved ones, for the home page
// POST   /api/badge?testimonials {...}      ->  { ok }     from the form at /testimonial; waits for approval
// With the header "X-Admin-Secret: <ADMIN_SECRET>" (URL-encoded, as headers take no accents), for /admin/testimonials:
// GET    /api/badge?testimonials&all=1    ->  { items }  waiting and approved
// PATCH  /api/badge?testimonials { id, approved }
// DELETE /api/badge?testimonials { id }
// api/badge.js passes these on, because Vercel's free plan allows 12 functions and a file of its own
// would be one too many.
import { randomBytes } from 'crypto';
import { sha, safeEq } from './_lib.js';
import { commit, readDoc, findDocs, countDocs, deleteDoc } from './_plans.js';

const COLLECTION = 'testimonials';
const SHOWN = 12;
const MAX_WAITING = 200; // the form is open to anyone, so a bot must not be able to fill the database
const MAX_PHOTO = 60000;
const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

const answer = (data, status = 200, cache = 'no-store') => Response.json(data, { status, headers: { 'Cache-Control': cache } });
const no = (status, error) => answer({ error }, status);
const failed = (e) => {
  console.error('testimonials failed', e);
  return no(502, 'Something went wrong. Try again in a minute.');
};
const newest = (key) => (a, b) => (b[key] || 0) - (a[key] || 0);

/** A refusal, or null when the admin password is right. */
function refuse(request) {
  const secret = process.env.ADMIN_SECRET || '';
  if (secret.length < 16) return no(503, 'Set ADMIN_SECRET (16 characters or more) in Vercel and redeploy.');
  return safeEq(sha(request.headers.get('x-admin-secret') || ''), sha(encodeURIComponent(secret))) ? null : no(401, 'Wrong password.');
}

export async function GET(request) {
  const all = new URL(request.url).searchParams.has('all');
  const refused = all && refuse(request);
  if (refused) return refused;
  try {
    const approved = (await findDocs(COLLECTION, 'approved', true, 200)).sort(newest('approved_at'));
    if (all) {
      const waiting = (await findDocs(COLLECTION, 'approved', false, MAX_WAITING)).sort(newest('created_at'));
      return answer({ items: [...waiting, ...approved] });
    }
    const items = approved.slice(0, SHOWN).map(({ id, name, role, text, photo_url }) => ({ id, name, role, text, photo_url }));
    // Vercel keeps this answer for a minute, so a new approval shows up within about that long.
    return answer({ items }, 200, 'public, max-age=0, s-maxage=60');
  } catch (e) { return failed(e); }
}

const line = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');

export async function POST(request) {
  const b = await request.json().catch(() => null);
  // The form has a hidden "website" box. People never see it, so a filled one is a bot.
  if (b?.website) return answer({ ok: true });
  const name = line(b?.name), role = line(b?.role), text = line(b?.text), photo = b?.photo || null;
  if (!name || name.length > 60) return no(400, 'Add your name, up to 60 characters.');
  if (role.length > 80) return no(400, 'Keep your role under 80 characters.');
  if (text.length < 20 || text.length > 500) return no(400, 'Write between 20 and 500 characters.');
  if (photo && (typeof photo !== 'string' || photo.length > MAX_PHOTO || !PHOTO.test(photo))) return no(400, 'That photo did not work. Try another one.');
  if (b.consent !== true) return no(400, 'Tick the box so we may show your words.');
  try {
    if ((await countDocs(COLLECTION, 'approved', false, MAX_WAITING)) >= MAX_WAITING) return no(503, 'We have a lot to read right now. Try again in a few days.');
    await commit([{
      path: `${COLLECTION}/${randomBytes(12).toString('hex')}`,
      data: { name, role, text, ...(photo && { photo_url: photo }), approved: false, created_at: Date.now() },
      version: null
    }]);
    return answer({ ok: true });
  } catch (e) { return failed(e); }
}

// Runs an admin action on one testimonial.
async function change(request, action) {
  const refused = refuse(request);
  if (refused) return refused;
  const b = await request.json().catch(() => null);
  if (!/^[a-f0-9]{24}$/.test(b?.id)) return no(400, 'Unknown testimonial.');
  const path = `${COLLECTION}/${b.id}`;
  try {
    const { data, version } = await readDoc(path);
    if (!data) return no(404, 'This one is already deleted.');
    await action(path, version, b);
    return answer({ ok: true });
  } catch (e) { return failed(e); }
}

export const PATCH = (request) => change(request, (path, version, b) => {
  const approved = b.approved === true;
  return commit([{ path, version, data: { approved, approved_at: approved ? Date.now() : null } }]);
});
export const DELETE = (request) => change(request, (path) => deleteDoc(path));
