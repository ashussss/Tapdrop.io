// New Year gift: the line above the home page, the box on Pricing, and the news on the dashboard.
// To end it, remove the three places that use these components.
import React, { useEffect, useState } from 'react';
import { Gift, ArrowRight } from 'lucide-react';
import { useAuth, authError } from '../lib/auth.jsx';
import { Link } from '../lib/router.jsx';
import { useSpotsLeft, claimGift } from '../lib/gift.js';
import { GIFT_SPOTS } from '../lib/gift-rules.js';
import { sendConfirmEmail } from '../lib/referral.js';
import { useLang } from '../i18n/index.jsx';
import { PLANS, SUPPORT_EMAIL } from './content.js';

export function NewYearBar() {
  const { t, to } = useLang();
  const left = useSpotsLeft();
  return (
    <Link to={to('/pricing#new-year')} className="group block bg-lime text-ink">
      <span className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 text-center text-sm font-semibold">
        <span>🎉 {left === 0
          ? t('New Year gift: refer one friend who pays and get Lifetime free.')
          : t('New Year gift: the first {n} new accounts get Lifetime free.', { n: GIFT_SPOTS })}</span>
        {left > 0 && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-lime">{t('Spots left: {n}', { n: left })}</span>}
        <span className="inline-flex items-center gap-1 underline underline-offset-4">{t('See the gift')}<ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></span>
      </span>
    </Link>
  );
}

export function NewYearOffer() {
  const { t, usd } = useLang();
  const { user } = useAuth();
  const left = useSpotsLeft();
  const gone = left === 0;
  return (
    <div id="new-year" className="mt-10 scroll-mt-24 rounded-3xl border-2 border-lime bg-lime/5 p-6 text-left md:p-8">
      <p className="flex items-center gap-2 text-sm font-semibold text-lime"><Gift size={18} />{t('New Year gift')}</p>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">{t('First {n} new accounts: Lifetime free', { n: GIFT_SPOTS })}</h2>
          <p className="mt-2 text-zinc-300">{gone ? t('All {n} are taken. Thank you! The second way is still open.', { n: GIFT_SPOTS }) : t('Normally {price}. Make an account and confirm your email. Lifetime switches on by itself, no card needed.', { price: usd(PLANS.lifetime.price) })}</p>
          {!gone && (
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link to={user ? '/dashboard' : '/signup'} className="btn-lime">{user ? t('My links') : t('Create a free account')}</Link>
              {left > 0 && <span className="text-sm font-semibold text-white">{t('Spots left: {n}', { n: left })}</span>}
            </div>
          )}
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-white">{t('Refer one friend who pays: Lifetime free')}</h2>
          <p className="mt-2 text-zinc-300">{t('Send a friend the invite link from your dashboard. When they buy any paid plan, email {mail} from your account address. We check it and switch your Lifetime on.', { mail: <a className="text-lime underline" href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('My friend bought a plan')}`}>{SUPPORT_EMAIL}</a> })}</p>
        </div>
      </div>
      <p className="mt-6 text-xs text-zinc-500">{t('The first gift is for accounts made from 31 December 2026, one per person. Spots go in the order people confirm their email and open their dashboard.')}</p>
    </div>
  );
}

/** On the dashboard: takes a spot for a new account and says how it went. */
export function NewYearGift() {
  const { user, plan, refreshPlan } = useAuth();
  const [got, setGot] = useState(null);
  const [mail, setMail] = useState('');
  useEffect(() => {
    let on = true;
    claimGift().catch(() => null).then((r) => { // on a failure it is tried again next time
      if (!on) return;
      setGot(r);
      if (r?.result === 'ok') refreshPlan();
    });
    return () => { on = false; };
  }, [user.uid]);
  const box = 'mt-6 rounded-2xl border border-lime/40 bg-lime/5 p-5 text-sm text-zinc-200';
  if (got?.result === 'ok') return <p className={box}>🎉 Happy New Year! You are number {got.no} of {GIFT_SPOTS}. Lifetime is on, and it never renews.</p>;
  if (got?.result === 'verify') {
    const send = async () => {
      try { await sendConfirmEmail(); setMail('Sent. Open the link in that email, then come back to this page and refresh it.'); } catch (e) { setMail(authError(e)); }
    };
    return (
      <div className={box}>
        <p>🎉 One step left for free Lifetime: confirm that {user.email} is yours. The first {GIFT_SPOTS} new accounts get it.</p>
        {mail ? <p className="mt-2 text-lime">{mail}</p> : <button onClick={send} className="btn-lime mt-3">Send me the email</button>}
      </div>
    );
  }
  if (plan === 'lifetime') return null;
  return <p className={box}>🎉 New Year gift: {got?.result === 'gone' && `the ${GIFT_SPOTS} free spots are taken, but there is a second way. `}invite one friend with your link below. When they buy any paid plan, email <a className="text-lime underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> from this address and we switch on Lifetime for you, free.</p>;
}
