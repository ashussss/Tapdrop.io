import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Link } from '../lib/router.jsx';
import { track } from '../lib/analytics.js';

// Shown once VITE_NEWSLETTER is set, so the form never appears before Brevo is connected.
const OPEN = !!import.meta.env.VITE_NEWSLETTER;

export default function Newsletter() {
  const [state, setState] = useState('idle'); // idle | busy | done
  const [err, setErr] = useState('');
  if (!OPEN) return null;

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState('busy'); setErr('');
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      setState('done');
      track('newsletter_signup');
    } catch (e2) {
      setErr((e2 instanceof TypeError ? '' : e2.message) || 'That did not work. Try again in a minute.');
      setState('idle');
    }
  };

  return (
    <section aria-labelledby="newsletter-title" className="mb-10 grid gap-6 rounded-3xl border border-line bg-surface p-6 md:grid-cols-2 md:items-center md:p-8">
      <div>
        <h2 id="newsletter-title" className="font-display text-2xl font-bold text-white">Hear when something new lands</h2>
        <p className="mt-2 text-sm text-zinc-400">New Tapdrop features and tips, by email. Unsubscribe in one click.</p>
      </div>
      <div>
        {state === 'done' ? (
          <p role="status" className="flex items-center gap-2 font-semibold text-white"><Check size={18} className="shrink-0 text-lime" />You're on the list. Thanks!</p>
        ) : (
          <form onSubmit={submit}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" aria-label="Email address" aria-describedby="newsletter-note" className="inp-box min-w-0 flex-1" />
              <button disabled={state === 'busy'} className="btn-lime shrink-0 disabled:opacity-60">{state === 'busy' ? 'Adding…' : 'Get updates'}</button>
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            {err && <p role="alert" className="mt-2 text-sm text-red-400">{err}</p>}
            <p id="newsletter-note" className="mt-2 text-xs text-zinc-500">We use your address only for these emails. <Link to="/privacy" className="underline hover:text-white">Privacy</Link></p>
          </form>
        )}
      </div>
    </section>
  );
}
