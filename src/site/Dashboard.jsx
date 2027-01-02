import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, X, Trash2, Eye, Lock, Clock, ExternalLink, RefreshCw, Plus, QrCode, LogOut, Flame, Download, IndianRupee, ChevronDown } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { listMyDrops, deleteDrop, replaceFiles, linkFor, updateDrop, dropPayments, setDropPrice, dropGuest, quotaFor } from '../lib/store.js';
import { fmtInr, fmtPrice, cleanPrice, validUpi, split, orderCode, savedSeller, saveSeller, FEE_PCT, MAX_PRICE_INR } from '../lib/paid.js';
import { Link, navigate } from '../lib/router.jsx';
import UploadWidget from './UploadWidget.jsx';
import ReceivedFiles from './ReceivedFiles.jsx';
import MyPage from './MyPage.jsx';
import Upgrade, { PaymentReturn, BillingButton } from './Upgrade.jsx';
import InviteCard from './Referral.jsx';
import { CARD_CHECKOUT, PAID_PLANS } from '../lib/pay.js';
import { Qr, fmtBytes } from './ui.jsx';

const ago = (t) => {
  if (!t) return 'never';
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};

export default function Dashboard({ query }) {
  const { user, ready, logout, plan, isPaid, isPro } = useAuth();
  const [drops, setDrops] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const wanted = query.get('plan');
  const paid = query.get('paid'); // back from checkout
  const load = () => listMyDrops(user, (early) => setDrops((now) => now ?? (early.length ? early : null))).then(setDrops);
  useEffect(() => { if (ready) load(); }, [ready, user]);

  const totalViews = (drops || []).reduce((a, d) => a + (d.views || 0), 0);
  const used = (drops || []).reduce((a, d) => a + d.files.reduce((x, f) => x + f.size, 0), 0);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-white">My links</h1>
          <p className="text-zinc-400 text-sm mt-1">{user ? `Signed in as ${user.email}` : 'Links made in this browser. Log in before you make a link, and you can change it later from any device.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {CARD_CHECKOUT && user && isPaid && <BillingButton />}
          <Link to="/batch-qr" className="btn-ghost"><QrCode size={16} />Batch QR</Link>
          <button onClick={() => setShowNew(!showNew)} className="btn-lime"><Plus size={16} />New link</button>
          {user ? <button onClick={() => logout().then(() => navigate('/'))} className="btn-ghost"><LogOut size={16} />Log out</button> : <Link to="/login" className="btn-ghost">Log in</Link>}
        </div>
      </div>

      {ready && wanted && (!isPaid || (wanted === 'lifetime' && plan !== 'lifetime')) && <Upgrade wanted={wanted} user={user} />}
      {ready && user && PAID_PLANS.includes(paid) && <PaymentReturn paid={paid} status={query.get('status')} />}

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[['Links', drops?.length ?? '–'], ['Total opens', totalViews], ['Storage used', fmtBytes(used)], ['Plan', plan === 'free' ? 'Free · 1 GB' : plan === 'trial' ? 'Free Pro days' : 'Pro · 10 GB']].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-line bg-surface p-5"><p className="text-xs uppercase tracking-widest text-zinc-500">{l}</p><p className="mt-1 font-display text-2xl font-bold text-white">{v}</p></div>
        ))}
      </div>

      {ready && user && <MyPage drops={drops} />}
      {ready && user && <InviteCard />}

      {showNew && <div className="mt-6 max-w-xl"><UploadWidget /></div>}

      <div className="mt-8 space-y-3">
        {drops === null && <p className="text-zinc-500">Loading…</p>}
        {drops?.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line p-12 text-center">
            <p className="text-zinc-300">No links yet.</p>
            <button onClick={() => setShowNew(true)} className="btn-lime mt-4">Share your first file</button>
          </div>
        )}
        {drops?.map((d) => <Row key={d.slug} d={d} userName={user?.name} quota={quotaFor(isPro)} onChange={load} />)}
      </div>

      <ReceivedFiles />
    </section>
  );
}

function Row({ d, userName, quota, onChange }) {
  const url = linkFor(d.slug);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  const appendRef = useRef();
  const burned = d.maxDownloads && (d.downloadCount || 0) >= d.maxDownloads;
  const expired = (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews) || burned;
  const size = d.files.reduce((a, f) => a + f.size, 0);

  const pick = (append) => (e) => {
    const files = [...e.target.files];
    e.target.value = ''; // so the same file can be picked again after an edit
    if (files.length) act(() => replaceFiles(d, files, append, quota));
  };
  const act = async (fn) => { setBusy(true); try { await fn(); await onChange(); } catch (e) { alert(e.message); } setBusy(false); };

  return (
    <div className={`rounded-2xl border bg-surface p-4 md:p-5 ${expired ? 'border-red-500/30 opacity-70' : 'border-line'}`}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <p className="font-semibold text-white truncate">{d.title}</p>
          <a href={url} target="_blank" rel="noreferrer" className="text-sm text-lime hover:underline">/d/{d.slug}</a>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-500">
            <span>{d.files.length} file{d.files.length > 1 ? 's' : ''} · {fmtBytes(size)}</span>
            {d.hasPassword && <span className="inline-flex items-center gap-1"><Lock size={11} />Password</span>}
            {d.expiresAt && <span className="inline-flex items-center gap-1"><Clock size={11} />{Date.now() > d.expiresAt ? 'Expired' : `Expires ${new Date(d.expiresAt).toLocaleDateString()}`}</span>}
            {d.maxViews && <span>{d.views}/{d.maxViews} opens</span>}
            {d.version > 1 && <span className="text-lime">v{d.version} · updated {ago(d.updatedAt)}</span>}
            {d.unlocksAt && <span className={Date.now() < d.unlocksAt ? 'text-lime' : ''}>{Date.now() < d.unlocksAt ? `🔒 Opens ${new Date(d.unlocksAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : '🔓 Unlocked'}</span>}
            {d.maxDownloads === 1 && <span className="inline-flex items-center gap-1 text-orange-300"><Flame size={11} />{burned ? 'Burned (downloaded once)' : 'Burn link, not downloaded yet'}</span>}
            {d.maxDownloads > 1 && <span className="inline-flex items-center gap-1"><Download size={11} />{d.downloadCount || 0}/{d.maxDownloads} downloads{burned ? ' · used up' : ''}</span>}
            {d.storage === 'local' && <span className="text-amber-300">This browser only</span>}
            {d.guest && <span>Made without an account, so it cannot be changed</span>}
            {d.isPaid && <span className="inline-flex items-center gap-1 text-lime"><IndianRupee size={11} />Selling for {fmtPrice(d)}</span>}
          </div>
        </div>
        <div className="text-center px-3">
          <p className="font-display text-2xl font-bold text-white inline-flex items-center gap-1"><Eye size={16} className="text-zinc-500" />{d.views || 0}</p>
          <p className="text-[11px] text-zinc-500">last {ago(d.lastViewedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <IconBtn title="Copy link" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>{copied ? <Check size={16} /> : <Copy size={16} />}</IconBtn>
          <IconBtn title="QR code" onClick={() => setQr(!qr)}><QrCode size={16} /></IconBtn>
          <IconBtn title="Open" onClick={() => window.open(url, '_blank')}><ExternalLink size={16} /></IconBtn>
          {d.guest ? (
            <IconBtn title="Take off this list (the link keeps working)" onClick={() => act(async () => dropGuest(d.slug))}><X size={16} /></IconBtn>
          ) : <>
          <IconBtn title="Replace file (same link)" onClick={() => fileRef.current.click()}><RefreshCw size={16} className={busy ? 'animate-spin' : ''} /></IconBtn>
          <IconBtn title="Add files" onClick={() => appendRef.current.click()}><Plus size={16} /></IconBtn>
          {d.storage !== 'local' && <IconBtn title={d.isPaid ? 'Change price' : 'Sell on UPI'} onClick={() => {
            const v = prompt(d.isPaid
              ? `Price in rupees (now ${fmtPrice(d)}). TapDrop's fee is ${FEE_PCT}%. Leave empty to stop selling:`
              : `Sell this link. Price in rupees (for example 99). TapDrop's fee is ${FEE_PCT}%:`, d.isPaid ? String(d.priceInr) : '');
            if (v === null || (!v.trim() && !d.isPaid)) return;
            if (!v.trim()) return act(() => setDropPrice(d, null));
            const priceInr = cleanPrice(v);
            if (!priceInr) return alert(`Price must be whole rupees, from ₹1 to ${fmtInr(MAX_PRICE_INR)}.`);
            const saved = savedSeller();
            const upi = prompt('UPI ID you get paid on:', d.sellerUpi || saved.sellerUpi);
            if (upi === null) return;
            if (!validUpi(upi)) return alert('That does not look like a UPI ID (name@bank).');
            const seller = { sellerUpi: upi.trim(), sellerName: d.sellerName || saved.sellerName || userName || '', sellerContact: d.sellerContact ?? saved.sellerContact };
            saveSeller(seller);
            act(() => setDropPrice(d, { priceInr, ...seller }));
          }}><IndianRupee size={16} /></IconBtn>}
          <IconBtn title="Password" onClick={() => {
            const pw = prompt(d.hasPassword ? 'New password (leave empty to remove):' : 'Set a password:');
            if (pw === null) return;
            act(() => updateDrop(d, { password: pw }));
          }}><Lock size={16} /></IconBtn>
          <IconBtn title="Delete" danger onClick={() => confirm(`Delete /d/${d.slug}? Anyone with the link will lose access.`) && act(() => deleteDrop(d))}><Trash2 size={16} /></IconBtn>
          <input ref={fileRef} type="file" className="sr-only" onChange={pick(false)} />
          <input ref={appendRef} type="file" multiple className="sr-only" onChange={pick(true)} />
          </>}
        </div>
      </div>
      {qr && <div className="mt-4 flex justify-center"><Qr value={url} size={160} download={d.slug} /></div>}
      {(d.isPaid || d.price) && d.storage !== 'local' && !d.guest && <Payments d={d} />}
    </div>
  );
}

// Sales of a paid link. TRUST-BASED: each row is a buyer who tapped "I've paid", not
// bank-confirmed, so the seller should match each order code with their UPI app.
// Older sales have the UPI reference the buyer typed instead of an order code.
function Payments({ d }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { dropPayments(d.slug).then(setList).catch(() => setList([])); }, [d.slug]);
  const net = (p) => split(p.amountInr || 0, p.feePct || 0).net;
  const sum = (list || []).reduce((a, p) => a + (p.amountInr || 0), 0);
  const kept = (list || []).reduce((a, p) => a + net(p), 0);
  return (
    <div className="mt-4 rounded-xl border border-line bg-ink">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-4 py-2.5 text-sm">
        <span className="text-zinc-300">
          <IndianRupee size={13} className="inline -mt-0.5 text-lime" /> {list === null ? 'Loading sales…' : `${list.length} sale${list.length === 1 ? '' : 's'} · ${fmtInr(sum)}${kept < sum ? ` · you keep ${fmtInr(kept)}` : ''}`}
        </span>
        <ChevronDown size={16} className={`text-zinc-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && list && (
        <div className="border-t border-line px-4 py-3 text-sm">
          {list.length === 0 ? <p className="text-zinc-500">No sales yet. Share the link to start selling.</p> : (
            <>
              <div className="overflow-auto">
                <table className="w-full text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-zinc-500"><tr><th className="py-1 pr-4">Order</th><th className="py-1 pr-4">Paid</th><th className="py-1 pr-4">You keep</th><th className="py-1">When</th></tr></thead>
                  <tbody>
                    {list.map((p) => (
                      <tr key={p.id || p.txn} className="border-t border-line/60 text-zinc-200">
                        <td className="py-1.5 pr-4"><span className="font-mono">{p.txn || orderCode(p.id)}</span>{p.buyerUpi && <span className="block text-xs text-zinc-500">{p.buyerUpi}</span>}</td>
                        <td className="py-1.5 pr-4">{fmtInr(p.amountInr)}</td>
                        <td className="py-1.5 pr-4">{fmtInr(net(p))}</td>
                        <td className="py-1.5 text-zinc-500 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-amber-200/80">Buyers unlock the file by tapping "I've paid". Look for each order code in the payment notes in your UPI app.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const IconBtn = ({ children, title, onClick, danger }) => (
  <button title={title} aria-label={title} onClick={onClick} className={`grid h-9 w-9 place-items-center rounded-xl border border-line bg-ink text-zinc-300 hover:text-white ${danger ? 'hover:border-red-500 hover:text-red-400' : 'hover:border-lime'}`}>{children}</button>
);
