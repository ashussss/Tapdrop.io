import React, { useState } from 'react';
import { Check, ArrowRight, Minus, RefreshCw } from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import ZipStudio from './ZipStudio.jsx';
import { HowItWorks } from './Home.jsx';
import { Section, Faq, PricingCards, FinalCta, Qr } from './ui.jsx';
import { Link, navigate } from '../lib/router.jsx';
import { useAuth, authError } from '../lib/auth.jsx';
import {
  PAGES, CONTROLS, HOME_FAQ, FACTS, LEGAL, USE_CASE_PAGES, TOOL_PAGES, COMPARE_PAGES, pageFaq, SUPPORT_EMAIL, UPDATED, PLANS, questionFor, SITE_URL
} from './content.js';

// ---------- Landing template (tools, use cases, compare, hosting) ----------
export function Landing({ page }) {
  const related = PAGES.filter((p) => p.kind === page.kind && p.path !== page.path).slice(0, 6);
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_80%_0%,rgba(198,255,0,.13),transparent_60%)]" />
        <div className={`relative mx-auto max-w-6xl px-4 pt-12 pb-14 grid gap-10 items-center ${page.zipTool ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-2'}`}>
          <div>
            <nav className="text-xs text-zinc-500 mb-4" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-white">Home</Link> / <Link to={hubFor(page.kind)} className="hover:text-white">{hubName(page.kind)}</Link> / <span className="text-zinc-300">{page.nav}</span>
            </nav>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">{page.h1}</h1>
            <p className="mt-5 text-lg text-zinc-400">{page.sub}</p>
            <ul className="mt-6 space-y-2">
              {page.points.map((p) => <li key={p} className="flex gap-2 text-zinc-200"><Check className="text-lime shrink-0" size={20} />{p}</li>)}
            </ul>
          </div>
          {page.zipTool ? <ZipStudio /> : page.qrTool ? <QrTool /> : <UploadWidget initialTab={page.tab || 'upload'} accept={page.accept} compact />}
        </div>
      </section>

      {/* Quick answer block for answer engines */}
      <Section className="!py-10">
        <div className="rounded-3xl border border-line bg-surface p-7 md:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-lime">Short version · checked {UPDATED}</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-white">{questionFor(page)}</h2>
          <p className="mt-3 text-lg text-zinc-300 leading-relaxed">{page.answer}</p>
        </div>
      </Section>

      {page.later && (
        <Section className="!py-6">
          <div className="grid gap-6 rounded-3xl border border-lime/30 bg-lime/[.04] p-7 md:grid-cols-[auto_1fr] md:items-center md:p-9">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-ink"><RefreshCw size={22} /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">When it changes after you send it</p>
              <p className="mt-2 font-display text-2xl font-bold text-white">{page.later}</p>
            </div>
          </div>
        </Section>
      )}

      {page.kind === 'compare' && <CompareTable rival={page.rival} />}

      {page.zipTool ? <ZipCompare /> : <HowItWorks />}

      <Section eyebrow="Free plan too" title="The other switches">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CONTROLS.map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-semibold text-white">{c.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{c.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Pricing" title="Pay for space, not for features"><PricingCards compact /></Section>
      <Faq items={pageFaq(page)} title={`Asked about ${page.nav.toLowerCase()}`} />

      {related.length > 0 && (
        <Section eyebrow="Nearby" title="Similar pages">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link key={r.path} to={r.path} className="rounded-2xl border border-line bg-surface p-5 hover:border-lime">
                <p className="font-semibold text-white">{r.h1}</p>
                <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{r.sub}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}
      <FinalCta />
    </>
  );
}

function ZipCompare() {
  const rows = [
    ['No install, any device with a browser', true, false, true],
    ['AES-256 password protection', true, true, false],
    ['Hides file names inside the archive', 'Vault', 'RAR only', false],
    ['Detects any tampering (authenticated AES-GCM)', 'Vault', false, false],
    ['600,000-round password stretching', 'Vault', false, false],
    ['Risk report before unpacking (zip bomb, Zip Slip, fake .pdf.exe)', true, false, false],
    ['Strips file dates, adds SHA-256 integrity list', true, false, false],
    ['Strong password generator built in', true, false, false],
    ['Share as a link with QR in one tap', true, false, false],
    ['Free', true, 'Trial', true]
  ];
  const cell = (v) => v === true ? <Check className="mx-auto text-lime" size={18} /> : v === false ? <Minus className="mx-auto text-zinc-600" size={18} /> : <span className="text-xs text-zinc-300">{v}</span>;
  return (
    <Section eyebrow="Why it is different" title="Secure ZIP vs WinRAR vs the built-in zipper">
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface text-zinc-300">
            <tr><th className="text-left p-4">Feature</th><th className="p-4 text-lime">Tapdrop Secure ZIP</th><th className="p-4">WinRAR</th><th className="p-4">Windows / macOS built-in</th></tr>
          </thead>
          <tbody>
            {rows.map(([f, ...v]) => (
              <tr key={f} className="border-t border-line"><td className="p-4 text-zinc-300">{f}</td>{v.map((x, i) => <td key={i} className="p-4 text-center">{cell(x)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-zinc-500">WinRAR hides names only in .rar archives, not in ZIPs. Built-in zippers on Windows and macOS cannot add a password from the right-click menu. Checked December 2026.</p>
    </Section>
  );
}

const hubFor = (k) => (k === 'usecase' ? '/use-cases' : k === 'compare' ? '/compare' : '/tools');
const hubName = (k) => (k === 'usecase' ? 'Use cases' : k === 'compare' ? 'Compare' : 'Tools');

function CompareTable({ rival }) {
  const rows = [
    ['Recipients view in the browser without signing in', true, 'Depends on settings'],
    ['Password on the free plan', true, 'Varies by plan'],
    ['Expiry date and max-open limits', true, 'Varies by plan'],
    ['Open tracking on the free plan', true, 'Varies by plan'],
    ['QR code generated for every link', true, rival === 'LinkInSeconds'],
    ['Swap the file, URL and QR unchanged', true, 'Varies'],
    ['Viewer sees "latest version" stamp after an update', true, false],
    ['No default expiry timer on free links', true, 'Varies by plan'],
    ['Your name and email hidden from viewers', true, 'Varies'],
    ['Record a voice note in the browser', true, rival === 'LinkInSeconds' ? 'Varies' : false]
  ];
  const cell = (v) => (v === true ? <Check className="text-lime mx-auto" size={18} /> : v === false ? <Minus className="text-zinc-600 mx-auto" size={18} /> : <span className="text-zinc-400 text-xs">{v}</span>);
  return (
    <Section eyebrow="Side by side" title={`Tapdrop vs ${rival}`} sub={`${rival} is good at what it was built for. This is about sending a file that may change; check ${rival}'s current plans for exact limits.`}>
      <div className="overflow-x-auto rounded-3xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface text-zinc-300"><tr><th className="text-left p-4">Feature</th><th className="p-4 text-lime">Tapdrop</th><th className="p-4">{rival}</th></tr></thead>
          <tbody>{rows.map(([f, a, b]) => <tr key={f} className="border-t border-line"><td className="p-4 text-zinc-200">{f}</td><td className="p-4 text-center">{cell(a)}</td><td className="p-4 text-center">{cell(b)}</td></tr>)}</tbody>
        </table>
      </div>
    </Section>
  );
}

function QrTool() {
  const [v, setV] = useState(SITE_URL);
  return (
    <div className="rounded-[28px] border border-line bg-surface p-6 text-center">
      <label className="block text-left text-sm text-zinc-400 mb-2" htmlFor="qr-in">URL or text</label>
      <input id="qr-in" className="inp-box" value={v} onChange={(e) => setV(e.target.value)} placeholder="https://…" />
      <div className="mt-6 flex justify-center">{v ? <Qr value={v} size={220} download="tapdrop" /> : <p className="text-zinc-500">Type something to get a QR</p>}</div>
      <p className="mt-4 text-xs text-zinc-500">Need a QR that opens a file? <Link to="/#upload" className="text-lime underline">Upload the file</Link> and grab its QR.</p>
    </div>
  );
}

// ---------- Hubs ----------
export function Hub({ kind }) {
  const list = kind === 'usecase' ? USE_CASE_PAGES : kind === 'compare' ? COMPARE_PAGES : TOOL_PAGES;
  const title = kind === 'usecase' ? 'Files that change after you send them' : kind === 'compare' ? 'Where Tapdrop is different' : 'Every file type, fixable after sending';
  return (
    <>
      <Section eyebrow={hubName(kind)} title={title}>
        <h1 className="sr-only">{title}</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <Link key={p.path} to={p.path} className="group rounded-3xl border border-line bg-surface p-6 hover:border-lime">
              <h2 className="font-display text-xl font-bold text-white">{p.h1}</h2>
              <p className="mt-2 text-sm text-zinc-400">{p.sub}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-lime">Open <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      </Section>
      <FinalCta />
    </>
  );
}

// ---------- Pricing ----------
export function Pricing() {
  const faq = HOME_FAQ.filter((f) => /cost|die|private|WeTransfer/i.test(f.q)).concat([
    { q: 'If I stop paying, do my links break?', a: 'No. Links you already sent keep working. New uploads just have to fit inside the Free 1 GB.' },
    { q: 'How do I stop Pro?', a: 'Turn it off from your account. Pro stays on until the end of the period you paid for.' },
    { q: 'What if Pro is not for me?', a: 'Write to us within 14 days of your first payment and we refund all of it.' }
  ]);
  return (
    <>
      <Section className="text-center">
        <h1 className="font-display text-5xl md:text-6xl font-extrabold text-white tracking-tight">Every control is free. You pay for space.</h1>
        <p className="mt-4 text-lg text-zinc-400">Replace, password, end date, QR and open count are on Free. Pro is for when you need 10 GB.</p>
        <div className="mt-12 text-left"><PricingCards /></div>
      </Section>
      <Section title="Free vs Pro, line by line">
        <div className="overflow-x-auto rounded-3xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface"><tr><th className="p-4 text-left text-zinc-300">Feature</th><th className="p-4 text-zinc-300">Free</th><th className="p-4 text-lime">Pro</th></tr></thead>
            <tbody>
              {[['Price', '$0', `$${PLANS.monthly.price}/mo or $${PLANS.yearly.price}/yr`], ['Storage', '1 GB', '10 GB'], ['Max file size', '100 MB', '100 MB'], ['Links', 'Unlimited within 1 GB', 'Unlimited within 10 GB'], ['Replace file, keep URL', '✓', '✓'], ['Password, end date, open cap', '✓', '✓'], ['Readable link names', '✓', '✓'], ['QR codes', '✓', '✓'], ['Open count', '✓', '✓'], ['Photo galleries', '✓', '✓'], ['HTML page hosting', '—', '✓']].map(([a, b, c]) => (
                <tr key={a} className="border-t border-line"><td className="p-4 text-zinc-200">{a}</td><td className="p-4 text-center text-zinc-400">{b}</td><td className="p-4 text-center text-white">{c}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Faq items={faq} title="About paying" />
    </>
  );
}

export function FaqPage() {
  const all = [...HOME_FAQ, ...pageFaq({ faqThing: 'file' }).slice(3)];
  return (
    <>
      <Section className="!pb-0"><h1 className="font-display text-5xl font-extrabold text-white">Questions, answered</h1><p className="mt-3 text-zinc-400">Fixing sent files, privacy, limits and price.</p></Section>
      <Faq items={all} title="The full list" />
      <FinalCta />
    </>
  );
}

export function About() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">About Tapdrop</h1>
      <div className="mt-6 max-w-3xl space-y-5 text-lg text-zinc-300 leading-relaxed">
        <p>Every file-sharing tool treats "send" as the end. In real life it is the middle: the quote gets revised, the deck gets new numbers, the menu gets new prices, and the link you sent is now wrong.</p>
        <p>Tapdrop is built for that. You send a URL once, and you can keep replacing the file behind it. The person on the other end always lands on the latest version, sees when it was updated, never signs in, and never sees your email.</p>
      </div>
      <h2 className="mt-12 font-display text-2xl font-bold text-white">The facts</h2>
      <ul className="mt-4 max-w-3xl space-y-2 text-zinc-300">
        {FACTS.map((f) => <li key={f} className="flex gap-2"><Check className="text-lime shrink-0 mt-1" size={16} />{f}</li>)}
      </ul>
      <p className="mt-8 text-zinc-400">Contact: <a className="text-lime" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </Section>
  );
}

export function Contact() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">Contact us</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[['Help with a link', 'Tell us the link and what went wrong.'], ['Billing & plans', 'Upgrades, refunds and invoices.'], ['Report abuse', 'Flag a link that breaks our rules.']].map(([t, d]) => (
          <a key={t} href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t)}`} className="rounded-3xl border border-line bg-surface p-6 hover:border-lime">
            <h2 className="font-display text-xl font-bold text-white">{t}</h2>
            <p className="mt-2 text-zinc-400">{d}</p>
            <p className="mt-4 text-lime text-sm">{SUPPORT_EMAIL}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}

export function Developers() {
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">Tapdrop for developers & AI assistants</h1>
      <p className="mt-4 max-w-3xl text-lg text-zinc-400">Use Tapdrop as the "send it to someone" step at the end of any workflow: an AI assistant that writes an HTML page, a script that exports a report, or a build that produces a ZIP.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-7">
          <h2 className="font-display text-2xl font-bold text-white">From an AI assistant</h2>
          <ol className="mt-4 space-y-2 text-zinc-300 list-decimal pl-5">
            <li>Ask Claude, ChatGPT or Cursor for a single self-contained HTML file.</li>
            <li>Save it and drop it on <Link to="/html-hosting" className="text-lime underline">Tapdrop</Link>.</li>
            <li>Give it a link name like <code className="text-lime">/d/launch-page</code> and send it.</li>
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-7">
          <h2 className="font-display text-2xl font-bold text-white">HTTP API & MCP server</h2>
          <p className="mt-4 text-zinc-300">A three-call upload API (create, upload, publish) and an MCP server for assistants are in private beta.</p>
          <pre className="mt-4 rounded-xl bg-ink border border-line p-4 text-xs text-zinc-300 overflow-x-auto">{`POST /api/v1/drops          → { slug, uploadUrl }
PUT  {uploadUrl}  <file>
POST /api/v1/drops/{slug}/publish → { url }`}</pre>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=API%20beta`} className="btn-lime mt-5">Request beta access</a>
        </div>
      </div>
    </Section>
  );
}

export function Legal({ path }) {
  const l = LEGAL[path];
  return (
    <Section>
      <h1 className="font-display text-5xl font-extrabold text-white">{l.title}</h1>
      <p className="mt-2 text-sm text-zinc-500">Last updated {UPDATED}</p>
      <div className="mt-10 max-w-3xl space-y-8">
        {l.body.map(([h, t]) => (
          <div key={h}><h2 className="font-display text-xl font-bold text-white">{h}</h2><p className="mt-2 text-zinc-300 leading-relaxed">{t}</p></div>
        ))}
      </div>
    </Section>
  );
}

// ---------- Auth ----------
export function AuthPage({ mode, query }) {
  const { google, login, signup, reset, user } = useAuth();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(() => (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('td_auth_err')) || '');
  const [note, setNote] = useState('');
  const plan = query.get('plan');
  const done = () => {
    navigate(plan ? `/dashboard?plan=${plan}` : '/dashboard');
  };
  const go = async (fn) => { setErr(''); try { await fn(); done(); } catch (e) { setErr(authError(e)); } };
  if (user) { setTimeout(() => navigate(plan ? `/dashboard?plan=${plan}` : '/dashboard', { replace: true })); }
  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <h1 className="font-display text-4xl font-extrabold text-white text-center">{mode === 'signup' ? 'Make a free account' : 'Log back in'}</h1>
      {plan && <p className="mt-3 text-center text-sm text-lime">You picked {plan === 'lifetime' ? 'Lifetime' : `Pro ${plan}`}. Sign in to continue.</p>}
      <div className="mt-8 rounded-3xl border border-line bg-surface p-7">
        <button onClick={() => go(google)} className="btn-ghost w-full">Continue with Google</button>
        <div className="my-5 text-center text-xs text-zinc-500">or</div>
        <form onSubmit={(e) => { e.preventDefault(); go(() => (mode === 'signup' ? signup(email, pw) : login(email, pw))); }} className="space-y-3">
          <input className="inp-box" type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <input className="inp-box" type="password" required placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          <button className="btn-lime w-full py-3">{mode === 'signup' ? 'Create account' : 'Log in'}</button>
        </form>
        {mode === 'login' && <button onClick={async () => { try { await reset(email); setNote('Reset email sent.'); } catch (e) { setErr(authError(e)); } }} className="mt-3 w-full text-xs text-zinc-400 hover:text-white">Forgot password?</button>}
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        {note && <p className="mt-3 text-sm text-lime">{note}</p>}
      </div>
      <p className="mt-6 text-center text-sm text-zinc-400">
        {mode === 'signup' ? <>Have an account? <Link to={`/login${plan ? `?plan=${plan}` : ''}`} className="text-lime">Log in</Link></> : <>New to Tapdrop? <Link to="/signup" className="text-lime">Create a free account</Link></>}
      </p>
      <p className="mt-2 text-center text-xs text-zinc-500">By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
    </section>
  );
}

export function NotFound() {
  return (
    <Section className="text-center">
      <h1 className="font-display text-6xl font-extrabold text-white">404</h1>
      <p className="mt-3 text-zinc-400">This page dropped off the map.</p>
      <Link to="/" className="btn-lime mt-8">Back home</Link>
    </Section>
  );
}
