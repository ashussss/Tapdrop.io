// Sends the emails in _mails.js to everyone with an account (confirmed address) and everyone on
// the newsletter list. api/newsletter.js calls it: once a day from a Vercel cron, and right after
// someone makes an account.
//   CRON_SECRET     Vercel sends it with the daily call
//   MAIL_SECRET     signs unsubscribe links; changing it breaks the links in emails already sent
//   MAIL_LIVE       '1' to really send. Without it a run only logs how many it would send.
//   MAIL_DAILY_MAX  default 200; Brevo's free plan stops at 300 a day for the whole account
// Server-only documents:
//   mails/{sha256 of the address}   { step, at, unsub }  emails had, time of the last one, time they left
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { readDoc, readPlan, commit, isPaid, listAccounts } from './_plans.js';
import { MAILS } from './_mails.js';

const SITE = 'https://tapdrop.me';
const DAY = 24 * 60 * 60 * 1000;
const SLACK = 6 * 60 * 60 * 1000; // the daily run is not to the minute, and a welcome goes out at any hour
const RUN_MS = 45 * 1000;         // stop before Vercel does; the rest goes out tomorrow

const clean = (email) => email.trim().toLowerCase();
const idOf = (email) => createHash('sha256').update(clean(email)).digest('hex');
const pathOf = (email) => `mails/${idOf(email)}`;
export const mailReady = () => !!(process.env.MAIL_SECRET && process.env.BREVO_API_KEY && process.env.FIREBASE_SERVICE_ACCOUNT);
export const mailLive = () => process.env.MAIL_LIVE === '1' && mailReady();

// ---------- Unsubscribe links ----------
const sign = (e) => createHmac('sha256', process.env.MAIL_SECRET).update(`unsubscribe:${e}`).digest('base64url');
export const leaveUrl = (email) => {
  const e = Buffer.from(clean(email)).toString('base64url');
  return `${SITE}/api/newsletter?leave=${e}.${sign(e)}`;
};
/** The address an unsubscribe token was made for, or null. */
export function readLeave(token) {
  const [e, sig = ''] = String(token).split('.');
  if (!process.env.MAIL_SECRET) return null;
  const want = Buffer.from(sign(e)), got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got) ? Buffer.from(e, 'base64url').toString() : null;
}

// ---------- Brevo ----------
async function brevo(path, body) {
  const r = await fetch(`https://api.brevo.com/v3/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body && JSON.stringify(body)
  });
  if (!r.ok) throw Object.assign(new Error(`Brevo answered ${r.status}`), { status: r.status, detail: (await r.text()).slice(0, 200) });
  return r.json().catch(() => ({}));
}

async function newsletterReaders() {
  const list = Number(process.env.BREVO_LIST_ID), out = [];
  for (let offset = 0; list; offset += 500) {
    const { contacts = [] } = await brevo(`contacts/lists/${list}/contacts?limit=500&offset=${offset}`);
    out.push(...contacts.filter((c) => c.email && !c.emailBlacklisted).map((c) => ({ email: clean(c.email) })));
    if (contacts.length < 500) break;
  }
  return out;
}

// ---------- What one email looks like ----------
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ADDRESS = 'TapDrop, #13 14th Cross 16th Main, BTM 2nd Stage, Bangalore 560076, India';

function linkOf(mail) {
  const u = new URL(mail.button[1], SITE);
  if (u.origin === SITE) {
    u.searchParams.set('utm_source', 'email');
    u.searchParams.set('utm_medium', 'email');
    u.searchParams.set('utm_campaign', mail.id);
  }
  return u.href;
}

// Names come from the person's Google account. Only a plain first name is used.
export const firstName = (name) => (/^[\p{L}\p{M}'-]{2,20}$/u.exec((name || '').trim().split(/\s+/)[0]) || [''])[0];

export function render(mail, { name, uid, leave }) {
  const hi = firstName(name) ? `Hi ${firstName(name)},` : 'Hi,';
  const why = uid ? 'You\'re getting this because you have a TapDrop account.' : 'You\'re getting this because you asked for TapDrop updates at tapdrop.me.';
  const url = linkOf(mail);
  const P = 'margin:0 0 16px;';
  const body = mail.body.map((b) => (Array.isArray(b)
    ? `<ul style="margin:0 0 16px;padding-left:20px;">${b.map((x) => `<li style="margin:0 0 6px;">${esc(x)}</li>`).join('')}</ul>`
    : `<p style="${P}">${esc(b)}</p>`)).join('\n');
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(mail.subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(mail.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;font-family:Arial,Helvetica,sans-serif;color:#27272a;">
<tr><td style="background:#0A0A0C;border-radius:16px 16px 0 0;padding:28px 32px;">
<p style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#ffffff;">tap<span style="color:#C6FF00;">drop</span></p>
<h1 style="margin:0;font-size:28px;line-height:1.2;color:#ffffff;">${esc(mail.title)}</h1>
</td></tr>
<tr><td style="padding:28px 32px;font-size:16px;line-height:1.6;">
<p style="${P}">${esc(hi)}</p>
${body}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background:#C6FF00;border-radius:999px;"><a href="${esc(url)}" style="display:inline-block;padding:14px 28px;font-weight:bold;color:#0A0A0C;text-decoration:none;">${esc(mail.button[0])}</a></td></tr></table>
<p style="margin:0;">Ashu<br>TapDrop</p>
</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.6;color:#71717a;">${why}<br>${ADDRESS}<br><a href="${esc(leave)}" style="color:#71717a;">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
  const textContent = [hi, ...mail.body.map((b) => (Array.isArray(b) ? b.map((x) => `- ${x}`).join('\n') : b)), `${mail.button[0]}: ${url}`, 'Ashu\nTapDrop', `--\n${why}\n${ADDRESS}\nUnsubscribe: ${leave}`].join('\n\n');
  return { subject: mail.subject, htmlContent, textContent };
}

// ---------- Who gets what ----------
/** The number of the email this person should get now, or -1. */
export function nextMail(state, { uid, paid }, now = Date.now()) {
  if (state?.unsub) return -1;
  let i = state?.step || 0;
  while (MAILS[i]?.freeOnly && (!uid || paid)) i++;
  if (!MAILS[i]) return -1;
  return !state?.at || now - state.at >= MAILS[i].days * DAY - SLACK ? i : -1;
}

/**
 * Sends one person the email that is due. Answers 'sent' | 'due' (not live) | 'no' | 'busy'.
 * The step is saved before sending and put back if sending fails, so nobody gets an email twice.
 */
async function mailTo(person, { live }) {
  const path = pathOf(person.email);
  const { data: state, version } = await readDoc(path);
  let i = nextMail(state, { ...person, paid: false });
  if (i < 0) return 'no';
  if (MAILS[i].freeOnly) i = nextMail(state, { ...person, paid: isPaid((await readPlan(person.uid)).data) });
  if (i < 0) return 'no';
  if (!live) return 'due';
  const fields = ['step', 'at'];
  try {
    await commit([{ path, data: { step: i + 1, at: Date.now() }, version, fields }]);
  } catch (e) {
    if (e.conflict) return 'busy'; // the daily run and a fresh sign-up met, or they just unsubscribed
    throw e;
  }
  const leave = leaveUrl(person.email);
  try {
    await brevo('smtp/email', {
      sender: { name: 'Ashu from TapDrop', email: 'hello@tapdrop.me' },
      replyTo: { email: 'hello@tapdrop.me' },
      to: [{ email: person.email }],
      headers: { 'List-Unsubscribe': `<${leave}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      tags: ['signup-emails', MAILS[i].id],
      ...render(MAILS[i], { ...person, leave })
    });
  } catch (e) {
    // Only when Brevo said no: after a lost connection the email may be on its way.
    if (e.status) {
      const now = await readDoc(path);
      await commit([{ path, data: { step: state?.step, at: state?.at }, version: now.version, fields }]);
    }
    throw e;
  }
  return 'sent';
}

/** Right after someone makes an account. Does nothing if they already had an email. */
export async function welcome({ uid, email, emailVerified, name }) {
  if (!mailLive() || !email || !emailVerified) return 'no';
  if ((await readDoc(pathOf(email))).data) return 'no';
  return mailTo({ uid, email: clean(email), name }, { live: true });
}

/** The daily run. */
export async function sendDue() {
  const live = mailLive(), ends = Date.now() + RUN_MS, max = Number(process.env.MAIL_DAILY_MAX) || 200;
  // An account wins over the same address on the newsletter list.
  const people = new Map((await newsletterReaders()).map((p) => [p.email, p]));
  for (const a of await listAccounts()) if (a.email && a.emailVerified) people.set(clean(a.email), { ...a, email: clean(a.email) });
  // In a new order each day, so a run that is cut short does not always miss the same people.
  const queue = [...people.values()].map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const count = { live, people: queue.length, sent: 0, due: 0, no: 0, busy: 0, failed: 0 };
  let started = 0;
  const worker = async () => {
    while (queue.length && Date.now() < ends && started < max) {
      started++;
      const p = queue.pop();
      let r = 'failed';
      try { r = await mailTo(p, { live }); } catch (e) { console.error('mail failed', idOf(p.email).slice(0, 8), e.message, e.detail || ''); }
      count[r]++;
      if (r === 'no' || r === 'busy') started--; // only real tries count towards the daily maximum
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  count.left = queue.length;
  console.log('mail run', JSON.stringify(count));
  return count;
}

// ---------- Leaving and coming back ----------
async function setUnsub(email, unsub) {
  const path = pathOf(email);
  for (let tries = 0; ; tries++) {
    const { data, version } = await readDoc(path);
    if (!unsub && !data?.unsub) return;
    try { return await commit([{ path, data: { unsub }, version, fields: ['unsub'] }]); }
    catch (e) { if (!e.conflict || tries > 3) throw e; }
  }
}

export async function leave(email) {
  await setUnsub(email, Date.now());
  // Off the newsletter list too. Not blocked in Brevo, because that account also serves another business.
  const list = Number(process.env.BREVO_LIST_ID);
  if (list) await brevo(`contacts/lists/${list}/contacts/remove`, { emails: [clean(email)] }).catch((e) => { if (e.status !== 400 && e.status !== 404) throw e; });
}
export const comeBack = (email) => setUnsub(email, null);
