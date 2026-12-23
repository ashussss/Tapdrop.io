import React, { useMemo, useState } from 'react';
import { ShoppingBag, Smartphone, FileIcon, Loader2, ShieldCheck, Copy, Check, Download, ArrowLeft } from 'lucide-react';
import { payForDrop, newOrderId } from '../lib/store.js';
import { upiLink, isMobile, fmtInr, savePayment, orderId, orderCode, contactLink } from '../lib/paid.js';
import { Qr, LogoMark, fmtBytes } from './ui.jsx';

// Product page for a paid link: file info and price, then a UPI QR / deep link, then
// "I've paid" unlocks the file. TRUST-BASED for now: the tap is recorded, not checked
// with a bank (see src/lib/cloud.js).
export default function Paywall({ slug, drop, onUnlocked }) {
  const [paying, setPaying] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const mobile = useMemo(isMobile, []);
  const id = useMemo(() => orderId(slug, newOrderId), [slug]);
  const link = upiLink({ sellerUpi: drop.sellerUpi, payeeName: drop.sellerName, amountInr: drop.priceInr, code: orderCode(id) });
  const total = drop.files.reduce((a, f) => a + (f.size || 0), 0);
  const amount = fmtInr(drop.priceInr);

  async function unlock() {
    setErr('');
    setBusy(true);
    try {
      const r = await payForDrop(slug, id);
      savePayment(slug, id);
      if (r.status !== 'ok') throw new Error('Your payment is noted, but the file could not be opened. Refresh the page.');
      onUnlocked(r);
    } catch (x) {
      setErr(x.message || 'Could not unlock. Try again.');
      setBusy(false);
    }
  }

  const copyUpi = async () => { await navigator.clipboard.writeText(drop.sellerUpi); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-[28px] border border-line bg-surface p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime text-ink"><ShoppingBag /></div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold text-white break-words">{drop.title}</h1>
            {drop.sellerName && <p className="text-sm text-zinc-300 break-words">Sold by {drop.sellerName}</p>}
            <p className="text-sm text-zinc-500">{drop.files.length} file{drop.files.length > 1 ? 's' : ''} · {fmtBytes(total)}</p>
          </div>
        </div>

        {!paying ? (
          <>
            <ul className="mt-5 max-h-48 overflow-auto space-y-1.5">
              {drop.files.map((f, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-ink px-3 py-2 text-sm">
                  <FileIcon size={15} className="text-lime shrink-0" />
                  <span className="truncate flex-1 text-zinc-200">{f.name}</span>
                  <span className="text-zinc-500 text-xs">{fmtBytes(f.size)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-baseline justify-between">
              <span className="text-sm text-zinc-400">Price</span>
              <span className="font-display text-4xl font-extrabold text-white">{amount}</span>
            </div>
            <button onClick={() => setPaying(true)} className="btn-lime w-full mt-4 py-3.5 text-base"><Download size={18} />Buy & Download</button>
            <p className="mt-3 text-center text-xs text-zinc-500">Pay with GPay, PhonePe, Paytm or any UPI app. No account needed.</p>
          </>
        ) : (
          <>
            <button onClick={() => setPaying(false)} className="mt-5 inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={14} />Back</button>
            <h2 className="mt-3 font-semibold text-white">1. Pay {amount} on UPI</h2>
            {mobile && (
              <a href={link} className="btn-lime w-full mt-3 py-3.5 text-base"><Smartphone size={18} />Pay {amount} in your UPI app</a>
            )}
            <div className="mt-3 flex flex-col items-center">
              {mobile && <p className="mb-2 text-xs text-zinc-500">Paying from another phone? Scan this:</p>}
              <Qr value={link} size={mobile ? 150 : 200} />
              {!mobile && <p className="mt-2 text-sm text-zinc-400">Scan with GPay, PhonePe, Paytm or BHIM</p>}
            </div>
            <button onClick={copyUpi} className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-zinc-300 hover:border-lime">
              {copied ? <Check size={14} className="shrink-0" /> : <Copy size={14} className="shrink-0" />}<span className="truncate">Pays to {drop.sellerUpi}</span>
            </button>
            <p className="mt-2 text-center text-xs text-zinc-500">Order <span className="font-mono text-zinc-300">{orderCode(id)}</span>. Keep it in the payment note so the seller can find your payment.</p>

            <h2 className="mt-6 font-semibold text-white">2. Get your file</h2>
            <button onClick={unlock} className={`w-full mt-3 py-3.5 text-base ${mobile ? 'btn-ghost' : 'btn-lime'}`} disabled={busy}>
              {busy ? <><Loader2 size={16} className="animate-spin" />Unlocking…</> : <><Check size={18} />I've paid</>}
            </button>
            {err && <p className="mt-2 text-sm text-red-400">{err}</p>}
            <p className="mt-4 flex gap-2 text-xs text-zinc-500">
              <ShieldCheck size={14} className="shrink-0 mt-0.5" />
              Money goes straight to the seller's UPI ID. The seller checks each order against their bank.
            </p>
          </>
        )}
        <Dispute drop={drop} className="mt-4 border-t border-line pt-4" />
      </div>
      <p className="mt-8 text-center text-sm text-zinc-500 inline-flex w-full justify-center items-center gap-2"><LogoMark size={16} />Sell your own files on UPI with Tapdrop</p>
    </div>
  );
}

/** "Payment disputed? Contact seller." The seller chooses the contact; without one we can only point to the sender. */
export function Dispute({ drop, className = '' }) {
  const href = contactLink(drop.sellerContact);
  return (
    <p className={`text-center text-xs text-zinc-500 ${className}`}>
      Payment disputed?{' '}
      {href
        ? <a href={href} target="_blank" rel="noreferrer" className="text-zinc-300 underline hover:text-lime">Contact seller</a>
        : 'Contact the seller who sent you this link.'}
    </p>
  );
}
