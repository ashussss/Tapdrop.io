import React, { useEffect, useState } from 'react';
import { auth } from '../lib/firebase.js';
import { useAuth, authError } from '../lib/auth.jsx';
import { Link } from '../lib/router.jsx';
import { PLANS, SUPPORT_EMAIL } from './content.js';

/** Where AppSumo sends buyers: make an account (or use an old one) and enter the code. */
export default function Redeem({ query }) {
  const { user, ready, plan, google, login, signup, logout, refreshPlan } = useAuth();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  // Read after mount: the page is prerendered without a query.
  useEffect(() => { setCode(query.get('code') || ''); }, []);

  const redeem = async (signIn) => {
    setBusy(true); setErr('');
    try {
      if (signIn) await signIn();
      const r = await fetch('/api/redeem', {
        method: 'POST',
        headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
      setDone(true);
      refreshPlan().catch(() => {});
    } catch (e) { setErr(authError(e)); }
    setBusy(false);
  };
  // New buyers get an account; people who already have one are logged in to it.
  const byEmail = async () => {
    try { await signup(email, pw); } catch (e) {
      if (!String(e.code).includes('email-already-in-use')) throw e;
      await login(email, pw);
    }
  };
  const submit = (e) => { e.preventDefault(); redeem(user ? null : byEmail); };
  const withGoogle = () => (code.trim() ? redeem(google) : setErr('Enter your code first.'));

  if (done) {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-extrabold text-white">Lifetime is on</h1>
        <p className="mt-3 text-zinc-300">{user?.email} now has {PLANS.lifetime.storage} of space, with nothing more to pay.</p>
        <Link to="/dashboard" className="btn-lime mt-8">Make your first link</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <h1 className="font-display text-4xl font-extrabold text-white text-center">Redeem your Tapdrop code</h1>
      <p className="mt-3 text-center text-sm text-zinc-300">Bought Tapdrop on AppSumo? Enter your code to switch on Lifetime.</p>
      <form onSubmit={submit} className="mt-8 space-y-3 rounded-3xl border border-line bg-surface p-7">
        <label className="block text-sm text-zinc-300">Your code
          <input className="inp-box mt-1 uppercase" required value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
        {user ? (
          <p className="text-sm text-zinc-300">For the account <b className="text-white">{user.email}</b>. <button type="button" onClick={logout} className="text-lime underline">Use another</button></p>
        ) : (
          <>
            <label className="block text-sm text-zinc-300">Email
              <input className="inp-box mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="block text-sm text-zinc-300">Password
              <input className="inp-box mt-1" type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
            </label>
            <p className="text-xs text-zinc-400">Already have an account? Use its email and password.</p>
          </>
        )}
        <button disabled={busy || !ready} className="btn-lime w-full py-3">{busy ? 'Switching on…' : 'Switch on Lifetime'}</button>
        {!user && <button type="button" disabled={busy || !ready} onClick={withGoogle} className="btn-ghost w-full">Use my Google account instead</button>}
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        {user && plan === 'lifetime' && <p className="text-sm text-lime">This account already has Lifetime.</p>}
      </form>
      <p className="mt-6 text-center text-sm text-zinc-400">Stuck? Write to <a href={`mailto:${SUPPORT_EMAIL}`} className="text-lime">{SUPPORT_EMAIL}</a>.</p>
      <p className="mt-2 text-center text-xs text-zinc-500">By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>. New accounts get a few tips by email, then one a week. Unsubscribe in one click.</p>
    </section>
  );
}
