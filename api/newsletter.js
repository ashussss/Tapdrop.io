// POST /api/newsletter { email }  ->  { ok: true }. Adds the address to the TapDrop list in Brevo.
//   BREVO_API_KEY    from Brevo: Settings, SMTP & API, API keys. Server only, never a VITE_ variable.
//   BREVO_LIST_ID    number of the TapDrop list in Brevo
const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/;

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  // The form has a hidden "website" box. People never see it, so a filled one is a bot.
  if (body?.website) return Response.json({ ok: true });
  if (email.length > 254 || !EMAIL.test(email)) {
    return Response.json({ error: 'Check the email address and try again.' }, { status: 400 });
  }

  const key = process.env.BREVO_API_KEY;
  const list = Number(process.env.BREVO_LIST_ID);
  if (!key || !list) return Response.json({ error: 'Sign-up is not open yet.' }, { status: 503 });

  try {
    const r = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      // updateEnabled: someone Brevo already knows is added to this list instead of refused.
      body: JSON.stringify({ email, listIds: [list], updateEnabled: true })
    });
    if (r.ok) return Response.json({ ok: true });
    const { code, message } = await r.json().catch(() => ({}));
    console.error('newsletter: Brevo answered', r.status, code, message);
    if (r.status === 400 && /email/i.test(message || '')) {
      return Response.json({ error: 'Check the email address and try again.' }, { status: 400 });
    }
  } catch (e) {
    console.error('newsletter failed', e);
  }
  return Response.json({ error: 'That did not work. Try again in a minute.' }, { status: 502 });
}
