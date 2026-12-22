import React, { useMemo, useState } from 'react';
import { IndianRupee, Smartphone, FileIcon, Loader2, ShieldCheck, Copy, Check } from 'lucide-react';
import { payForDrop } from '../lib/store.js';
import { upiLink, isMobile, fmtUsd, fmtInr, validTxn, cleanTxn, validUpi, saveTxn } from '../lib/paid.js';
import { Qr, LogoMark, fmtBytes } from './ui.jsx';

// Paid link screen: file info, a UPI deep link / QR, then the buyer types the UPI
// reference to unlock. TRUST-BASED for now: the reference is recorded, not checked
// with a bank (see src/lib/cloud.js).
export default function Paywall({ slug, drop, onUnlocked }) {
  const [txn, setTxn] = useState('');
  const [buyerUpi, setBuyerUpi] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const mobile = useMemo(isMobile, []);
  const link = upiLink({ sellerUpi: drop.sellerUpi, payeeName: drop.sellerName || 'TapDrop', amountInr: drop.priceInr, slug });
  const total = drop.files.reduce((a, f) => a + (f.size || 0), 0);

  async function unlock(e) {
    e.preventDefault();
    setErr('');
    const t = cleanTxn(txn);
    if (!validTxn(t)) return setErr('The UPI reference (UTR) is the 12-digit number your UPI app shows after paying.');
    if (!validUpi(buyerUpi)) return setErr('Enter the UPI ID you paid from, like yourname@oksbi.');
    setBusy(true);
    try {
      const r = await payForDrop(slug, { txn: t, buyerUpi });
      if (r.status !== 'ok') throw new Error('Payment saved, but the file could not be opened. Refresh the page.');
      saveTxn(slug, t);
      onUnlocked(r);
    } catch (x) {
      setErr(x.message || 'Could not unlock. Try again.');
    }
    setBusy(false);
  }

  const copyUpi = async () => { await navigator.clipboard.writeText(drop.sellerUpi); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-[28px] border border-line bg-surface p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime text-ink"><IndianRupee /></div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold text-white break-words">{drop.title}</h1>
            <p className="text-sm text-zinc-400">{drop.files.length} file{drop.files.length > 1 ? 's' : ''} · {fmtBytes(total)}{drop.sellerName ? ` · by ${drop.sellerName}` : ''}</p>
          </div>
        </div>

        <ul className="mt-4 max-h-36 overflow-auto space-y-1.5">
          {drop.files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl bg-ink px-3 py-2 text-sm">
              <FileIcon size={15} className="text-lime shrink-0" />
              <span className="truncate flex-1 text-zinc-200">{f.name}</span>
              <span className="text-zinc-500 text-xs">{fmtBytes(f.size)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-2xl bg-ink p-4 text-center">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Price</p>
          <p className="font-display text-4xl font-extrabold text-white">{fmtUsd(drop.price)}</p>
          <p className="text-sm text-zinc-400">Pay {fmtInr(drop.priceInr)} with any UPI app</p>
        </div>

        <h2 className="mt-6 font-semibold text-white">1. Pay {fmtInr(drop.priceInr)} on UPI</h2>
        {mobile && (
          <a href={link} className="btn-lime w-full mt-3 py-3.5 text-base"><Smartphone size={18} />Pay via UPI app</a>
        )}
        <div className={`mt-3 flex flex-col items-center ${mobile ? 'opacity-90' : ''}`}>
          {mobile && <p className="mb-2 text-xs text-zinc-500">Paying from another phone? Scan this:</p>}
          <Qr value={link} size={mobile ? 150 : 200} />
          {!mobile && <p className="mt-2 text-sm text-zinc-400">Scan with GPay, PhonePe, Paytm or BHIM</p>}
        </div>
        <button onClick={copyUpi} className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-zinc-300 hover:border-lime">
          {copied ? <Check size={14} /> : <Copy size={14} />}Pays to {drop.sellerUpi}
        </button>

        <h2 className="mt-6 font-semibold text-white">2. Unlock the file</h2>
        <form onSubmit={unlock} className="mt-3 space-y-2">
          <input inputMode="numeric" className="inp-box" placeholder="UPI reference / UTR (12 digits)" value={txn} onChange={(e) => setTxn(e.target.value)} />
          <input className="inp-box" placeholder="Your UPI ID (you paid from)" autoComplete="off" value={buyerUpi} onChange={(e) => setBuyerUpi(e.target.value)} />
          <button className="btn-lime w-full py-3" disabled={busy}>{busy ? <><Loader2 size={16} className="animate-spin" />Unlocking…</> : 'I have paid, unlock'}</button>
          {err && <p className="text-sm text-red-400">{err}</p>}
        </form>
        <p className="mt-4 flex gap-2 text-xs text-zinc-500">
          <ShieldCheck size={14} className="shrink-0 mt-0.5" />
          Money goes straight to the seller's UPI. The seller sees every reference and UPI ID entered here and can match it with their bank. Each reference unlocks once.
        </p>
      </div>
      <p className="mt-8 text-center text-sm text-zinc-500 inline-flex w-full justify-center items-center gap-2"><LogoMark size={16} />Sell your own files on UPI with Tapdrop</p>
    </div>
  );
}
