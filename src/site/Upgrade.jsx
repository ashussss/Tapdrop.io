import React from 'react';
import { Crown } from 'lucide-react';
import { waysToPay, PAID_PLANS } from '../lib/pay.js';
import { fmtInr, isMobile } from '../lib/paid.js';
import { Link } from '../lib/router.jsx';
import { Qr } from './ui.jsx';
import { PLANS, SUPPORT_EMAIL } from './content.js';

/** Shown on the dashboard after someone picks a paid plan. */
export default function Upgrade({ wanted, user }) {
  if (!PAID_PLANS.includes(wanted)) return null;
  const { name, price } = PLANS[wanted];
  const { link, upi } = waysToPay(wanted, user?.uid);
  const mail = (subject, body) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const paid = mail(`I paid for ${name}`, `Payment reference: \nAccount code: ${user?.uid}\nAccount email: ${user?.email}`);
  const ask = mail(`Upgrade to ${name}`, `Account code: ${user?.uid}\nAccount email: ${user?.email}`);

  return (
    <div className="mt-6 rounded-3xl border border-lime/40 bg-lime/5 p-6">
      <p className="font-display text-xl font-bold text-white flex items-center gap-2"><Crown size={18} className="text-lime" />{name}, ${price}{wanted === 'lifetime' ? ' once' : wanted === 'yearly' ? ' a year' : ' a month'}</p>
      {!user ? (
        <p className="mt-2 text-sm text-zinc-300"><Link to={`/signup?plan=${wanted}`} className="text-lime underline">Sign in first</Link>, so we know which account to upgrade.</p>
      ) : (link || upi) ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            {link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn-lime">Pay ${price}</a>}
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
          <p className="mt-4 text-sm text-zinc-300">Paid? <a className="text-lime underline" href={paid}>Email us the payment reference</a>. We check each payment by hand and switch your account on within 24 hours.</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-zinc-300">Card checkout is not open yet. <a className="text-lime underline" href={ask}>Email {SUPPORT_EMAIL}</a> and we will send you a way to pay.</p>
      )}
      {user && <p className="mt-3 text-xs text-zinc-500 break-all">Your account code: {user.uid}</p>}
    </div>
  );
}
