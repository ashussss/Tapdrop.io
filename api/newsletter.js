// POST /api/newsletter { email }  ->  { ok: true }. Adds the address to the TapDrop list in Brevo.
//   BREVO_API_KEY    from Brevo: Settings, SMTP & API, API keys. Server only, never a VITE_ variable.
//   BREVO_LIST_ID    number of the TapDrop list in Brevo
// The emails that follow a sign-up are here too (see _mail.js), because Vercel's free plan has room for
// 12 functions and they are nearly used up:
//   POST /api/newsletter  with a sign-in token     the welcome email, right after making an account
//   GET  /api/newsletter  with CRON_SECRET         the daily run
//   GET  /api/newsletter?leave=...                 page with an Unsubscribe button
//   POST /api/newsletter?leave=...                 unsubscribes (the button, or the one in Gmail)
import { accountFrom } from './_referrals.js';
import { mailReady, readLeave, leave, comeBack, sendDue, welcome } from './_mail.js';

export const maxDuration = 60;
const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/;

const page = (title, body, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | TapDrop</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0A0A0C;color:#fff;font-family:Arial,Helvetica,sans-serif;text-align:center;"><main style="padding:24px;max-width:420px;"><h1 style="font-size:28px;">${title}</h1>${body}</main></body></html>`,
{ status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
const BAD_LINK = () => page('This link does not work', '<p>Open the Unsubscribe link from the email again, or write to hello@tapdrop.me and we will take you off.</p>', 400);

export async function GET(request) {
  const token = new URL(request.url).searchParams.get('leave');
  // Mail scanners open every link, so opening this page changes nothing. The button does.
  if (token) return readLeave(token)
    ? page('Stop TapDrop emails?', '<p style="color:#a1a1aa;line-height:1.5;">Your account and your links stay as they are.</p><form method="post"><button style="margin-top:12px;padding:14px 28px;border:0;border-radius:999px;background:#C6FF00;color:#0A0A0C;font-weight:bold;font-size:16px;cursor:pointer;">Unsubscribe</button></form>')
    : BAD_LINK();
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Not allowed', { status: 401 });
  if (!mailReady()) return new Response('Not set up', { status: 503 });
  try {
    return Response.json(await sendDue());
  } catch (e) {
    console.error('mail run failed', e.message, e.detail || '');
    return new Response('Failed', { status: 502 });
  }
}

async function unsubscribe(token) {
  const email = readLeave(token);
  if (!email) return BAD_LINK();
  try {
    await leave(email);
    return page('You\'re unsubscribed', '<p style="color:#a1a1aa;line-height:1.5;">No more tips or news from us. Your account and links still work.</p>');
  } catch (e) {
    console.error('unsubscribe failed', e.message, e.detail || '');
    return page('That did not work', '<p>Try again in a minute, or write to hello@tapdrop.me.</p>', 502);
  }
}

export async function POST(request) {
  const token = new URL(request.url).searchParams.get('leave');
  if (token) return unsubscribe(token);
  if (request.headers.get('authorization')) {
    try {
      const account = await accountFrom(request);
      if (!account) return Response.json({ error: 'Sign in first.' }, { status: 401 });
      return Response.json({ result: await welcome(account) });
    } catch (e) {
      console.error('welcome failed', e.message, e.detail || '');
      return Response.json({ error: 'That did not work.' }, { status: 502 }); // the daily run tries again
    }
  }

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
    if (r.ok) {
      // Someone who left and signs up again wants the emails back.
      if (mailReady()) await comeBack(email).catch((e) => console.error('newsletter: could not undo unsubscribe', e.message));
      return Response.json({ ok: true });
    }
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
