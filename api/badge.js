// GET /api/badge?slug=...  ->  { badge } : does this link show "Powered by TapDrop"?
// Free accounts and guests: yes. Pro, paid or from an invite: no. The plan is looked up when the link is opened,
// so upgrading clears the badge from links that were sent earlier too.
import { readDoc, readPlan, hasPro } from './_plans.js';

export async function GET(request) {
  const slug = new URL(request.url).searchParams.get('slug') || '';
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
