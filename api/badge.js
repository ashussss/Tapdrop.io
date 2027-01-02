// GET /api/badge?slug=...  ->  { badge } : does this link show "Powered by TapDrop"?
// Free accounts and guests: yes. Pro, paid or from an invite: no. The plan is looked up when the link is opened,
// so upgrading clears the badge from links that were sent earlier too.
// Calls with ?testimonials go to _testimonials.js, which explains why.
import { readDoc, readPlan, hasPro } from './_plans.js';
import * as testimonials from './_testimonials.js';

const only = (handler) => (request) => (new URL(request.url).searchParams.has('testimonials') ? handler(request) : new Response(null, { status: 405 }));
export const POST = only(testimonials.POST);
export const PATCH = only(testimonials.PATCH);
export const DELETE = only(testimonials.DELETE);

export async function GET(request) {
  const query = new URL(request.url).searchParams;
  if (query.has('testimonials')) return testimonials.GET(request);
  const slug = query.get('slug') || '';
  if (!/^[a-z0-9][a-z0-9-]{2,47}$/.test(slug)) return Response.json({ badge: true }, { status: 400 });
  try {
    const owner = (await readDoc(`drops/${slug}`)).data?.ownerUid;
    const badge = !owner || !hasPro((await readPlan(owner)).data);
    // Kept at Vercel's edge, so a popular link does not read the database on every open.
    return Response.json({ badge }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } });
  } catch (e) {
    console.error('badge failed', e);
    return Response.json({ error: 'Try again' }, { status: 502 });
  }
}
