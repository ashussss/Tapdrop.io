import React, { useEffect, useState } from 'react';
import { Gift, Copy, Check } from 'lucide-react';
import { useAuth, authError } from '../lib/auth.jsx';
import { Link } from '../lib/router.jsx';
import { myInvite, claimInvite, sendConfirmEmail, inviteLink, saveCode, REF_DAYS } from '../lib/referral.js';
import { Section } from './ui.jsx';

const day = (ms) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

/** /ref/{code}: where an invited friend lands. */
export function InvitePage({ code }) {
  const { user } = useAuth();
  useEffect(() => { if (/^[a-z0-9]{8}$/.test(code)) saveCode(code); }, [code]);
  return (
    <Section className="text-center">
      <Gift className="mx-auto text-lime" size={44} />
      <h1 className="mt-5 font-display text-4xl md:text-6xl font-extrabold text-white tracking-tight">A friend gave you {REF_DAYS} days of Pro</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-400">Turn any file into a link you can fix after sending. Make a free account and you both get {REF_DAYS} days with 10 GB and no "Powered by TapDrop" on your links.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={user ? '/dashboard' : '/signup'} className="btn-lime px-6 py-3">{user ? 'Go to my links' : 'Get my free days'}</Link>
        <Link to="/" className="btn-ghost px-6 py-3">See how it works</Link>
      </div>
      <p className="mt-6 text-xs text-zinc-500">No card needed. For new accounts with a confirmed email address. After {REF_DAYS} days you go back to Free and your links keep working.</p>
    </Section>
  );
}

const CLAIMED = {
  ok: `Your ${REF_DAYS} days of Pro are on. Your friend got ${REF_DAYS} days too.`,
  old: 'Invite links are for new accounts, so no days were added this time. You can still invite friends below.',
  used: 'This account has already used an invite.',
  self: 'That is your own invite link. Send it to a friend.',
  unknown: 'That invite link does not work. Ask your friend to send it again.'
};

/** On the dashboard: uses a waiting invite, then shows this person's own invite link. */
export default function InviteCard() {
  const { user, refreshPlan } = useAuth();
  const [invite, setInvite] = useState(null);
  const [claimed, setClaimed] = useState(null);
  const [mail, setMail] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let on = true;
    (async () => {
      const r = await claimInvite().catch(() => null); // stays saved, tried again next time
      if (!on) return;
      setClaimed(r);
      if (r === 'ok') refreshPlan();
      const i = await myInvite().catch(() => null);
      if (on) setInvite(i);
    })();
    return () => { on = false; };
  }, [user.uid]);

  const url = invite && inviteLink(invite.code);
  const confirm = async () => {
    try { await sendConfirmEmail(); setMail('Sent. Open the link in that email, then come back to this page and refresh it.'); }
    catch (e) { setMail(authError(e)); }
  };

  return (
    <>
      {claimed === 'verify' && (
        <div className="mt-6 rounded-2xl border border-lime/40 bg-lime/5 p-5 text-sm text-zinc-200">
          <p>One step left for your {REF_DAYS} days of Pro: confirm that {user.email} is yours.</p>
          {mail ? <p className="mt-2 text-lime">{mail}</p> : <button onClick={confirm} className="btn-lime mt-3">Send me the email</button>}
        </div>
      )}
      {CLAIMED[claimed] && <p className="mt-6 rounded-2xl border border-lime/40 bg-lime/5 p-5 text-sm text-zinc-200">{CLAIMED[claimed]}</p>}
      {invite && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-5">
          <Gift className="shrink-0 text-lime" size={26} />
          <div className="min-w-[220px] flex-1">
            <p className="font-semibold text-white">Invite a friend. You both get {REF_DAYS} days of Pro.</p>
            <p className="mt-0.5 text-sm text-zinc-400">
              {invite.count === 0 ? `Counts when they make a new account and confirm their email. Up to ${invite.max} friends.`
                : invite.count >= invite.max ? `${invite.count} friends joined. You have earned all your free days; new friends still get theirs.`
                : `${invite.count} of ${invite.max} friends joined.`}
              {invite.bonusUntil > Date.now() && ` Free Pro days until ${day(invite.bonusUntil)}.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-lime" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy invite link'}
            </button>
            <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`I use TapDrop to send files as a link I can fix later. Join with this and we both get ${REF_DAYS} days of Pro: ${url}`)}`}>WhatsApp</a>
          </div>
        </div>
      )}
    </>
  );
}
