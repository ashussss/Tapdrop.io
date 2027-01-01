import React, { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';
import { upiFor, startCheckout, openBilling, CARD_CHECKOUT, PAID_PLANS } from '../lib/pay.js';
import { fmtInr, isMobile } from '../lib/paid.js';
import { useAuth } from '../lib/auth.jsx';
import { Link } from '../lib/router.jsx';
import { Qr } from './ui.jsx';
import { PLANS, SUPPORT_EMAIL } from './content.js';

const mail = (subject, body) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const box = 'mt-6 rounded-3xl border border-lime/40 bg-lime/5 p-6';

/** Shown on the dashboard after someone picks a paid plan. */
export default function Upgrade({ wanted, user }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!PAID_PLANS.includes(wanted)) return null;
  const { name, price } = PLANS[wanted];
  const upi = upiFor(wanted, user?.uid);
  const paid = mail(`I paid for ${name}`, `Payment reference: \nAccount code: ${user?.uid}\nAccount email: ${user?.email}`);
  const ask = mail(`Upgrade to ${name}`, `Account code: ${user?.uid}\nAccount email: ${user?.email}`);
  const pay = async () => {
    setBusy(true); setErr('');
    try { await startCheckout(wanted); } catch (e) { setErr(e.message); setBusy(false); }
  };

  return (
    <div className={box}>
      <p className="font-display text-xl font-bold text-white flex items-center gap-2"><Crown size={18} className="text-lime" />{name}, ${price}{wanted === 'lifetime' ? ' once' : wanted === 'yearly' ? ' a year' : ' a month'}</p>
      {!user ? (
        <p className="mt-2 text-sm text-zinc-300"><Link to={`/signup?plan=${wanted}`} className="text-lime underline">Sign in first</Link>, so we know which account to upgrade.</p>
      ) : (CARD_CHECKOUT || upi) ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            {CARD_CHECKOUT && <button onClick={pay} disabled={busy} className="btn-lime">{busy ? 'Opening checkout…' : `Pay $${price}`}</button>}
            {upi && (
              <div className="flex items-center gap-4">
                {!isMobile() && <Qr value={upi.href} size={132} />}
                <div className="text-sm text-zinc-300">
                  <p>In India: <b className="text-white">{fmtInr(upi.inr)}</b> by UPI</p>
                  <p className="mt-1 break-all">{upi.id}</p>
                  {isMobile() && <a href={upi.href} className="btn-ghost mt-3">Open UPI app</a>}
                </div>
              </div>
            )}
          </div>
          {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
          {CARD_CHECKOUT && <p className="mt-4 text-sm text-zinc-300">Secure checkout by Dodo Payments. Your plan switches on by itself.</p>}
          {upi && <p className="mt-2 text-sm text-zinc-300">Paid by UPI? <a className="text-lime underline" href={paid}>Email us the payment reference</a>. We check it by hand and switch your account on within 24 hours.</p>}
        </>
      ) : (
        <p className="mt-2 text-sm text-zinc-300">Card checkout is not open yet. <a className="text-lime underline" href={ask}>Email {SUPPORT_EMAIL}</a> and we will send you a way to pay.</p>
      )}
    </div>
  );
}

/** Instead of the pay button, for someone who came to buy but has the plan already (a New Year gift, for example). */
export function AlreadyPaid({ wanted, plan }) {
  if (!PAID_PLANS.includes(wanted)) return null;
  return (
    <div className={box}>
      <p className="font-display text-xl font-bold text-white flex items-center gap-2"><Crown size={18} className="text-lime" />{plan === 'lifetime' ? 'You already have Lifetime' : 'You already have Pro'}</p>
      <p className="mt-2 text-sm text-zinc-300">{plan === 'lifetime' ? 'There is nothing to pay. It is on for this account and never renews.' : 'There is nothing to pay now. To change or cancel it, use Manage billing above.'}</p>
    </div>
  );
}

/** Where Dodo sends people back to. The webhook can land a few seconds after they do. */
export function PaymentReturn({ paid, status }) {
  const { plan, isPaid, refreshPlan } = useAuth();
  const [late, setLate] = useState(false);
  const failed = status === 'failed' || status === 'cancelled';
  const on = paid === 'lifetime' ? plan === 'lifetime' : isPaid;

  useEffect(() => {
    if (on || failed) return;
    let n = 0;
    const t = setInterval(async () => {
      await refreshPlan();
      if (++n >= 20) { clearInterval(t); setLate(true); }
    }, 3000);
    return () => clearInterval(t);
  }, [on, failed]);

  return (
    <div className={box}>
      <p className="text-zinc-200">
        {on ? 'Payment received. Your paid plan is on.'
          : failed ? <>The payment did not go through. <Link to={`/dashboard?plan=${paid}`} className="text-lime underline">Try again</Link></>
          : late ? `Your plan is not on yet. Bank payments can take a while. If money left your account and the plan stays off, write to ${SUPPORT_EMAIL}.`
          : 'Checking your payment…'}
      </p>
    </div>
  );
}

/** "Manage billing" for people with a subscription or a past purchase. */
export function BillingButton() {
  const [msg, setMsg] = useState('');
  return (
    <>
      <button className="btn-ghost" onClick={async () => {
        setMsg('');
        try { if (await openBilling() === 'emailed') setMsg('We emailed you a billing link.'); }
        catch (e) { setMsg(e.message); }
      }}>Manage billing</button>
      {msg && <span className="self-center text-xs text-zinc-400">{msg}</span>}
    </>
  );
}
