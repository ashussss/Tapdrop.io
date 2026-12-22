import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Trash2, Eye, Lock, Clock, ExternalLink, RefreshCw, Plus, QrCode, LogOut, Crown, Flame, Download, IndianRupee, ChevronDown } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { listMyDrops, deleteDrop, replaceFiles, linkFor, updateDrop, dropPayments, setDropPrice } from '../lib/store.js';
import { fmtUsd, fmtInr, toInr, cleanPrice, validUpi } from '../lib/paid.js';
import { Link, navigate } from '../lib/router.jsx';
import UploadWidget from './UploadWidget.jsx';
import ReceivedFiles from './ReceivedFiles.jsx';
import { Qr, fmtBytes } from './ui.jsx';
import { SUPPORT_EMAIL } from './content.js';

const ago = (t) => {
  if (!t) return 'never';
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};

export default function Dashboard({ query }) {
  const { user, ready, logout, plan } = useAuth();
  const [drops, setDrops] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const wanted = query.get('plan');
  const load = () => listMyDrops(user, setDrops).then(setDrops);
  useEffect(() => { if (ready) load(); }, [ready, user]);

  const totalViews = (drops || []).reduce((a, d) => a + (d.views || 0), 0);
  const used = (drops || []).reduce((a, d) => a + d.files.reduce((x, f) => x + f.size, 0), 0);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-white">My links</h1>
          <p className="text-zinc-400 text-sm mt-1">{user ? `Signed in as ${user.email}` : 'Links made in this browser. Sign in to see them on any device.'}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowNew(!showNew)} className="btn-lime"><Plus size={16} />New link</button>
          {user ? <button onClick={() => logout().then(() => navigate('/'))} className="btn-ghost"><LogOut size={16} />Log out</button> : <Link to="/login" className="btn-ghost">Log in</Link>}
        </div>
      </div>

      {wanted && (
        <div className="mt-6 rounded-3xl border border-lime/40 bg-lime/5 p-6">
          <p className="font-display text-xl font-bold text-white flex items-center gap-2"><Crown size={18} className="text-lime" />You picked {wanted === 'lifetime' ? 'Lifetime' : `Pro (${wanted})`}</p>
          <p className="mt-2 text-zinc-300 text-sm">Online checkout is being switched on. Write to <a className="text-lime underline" href={`mailto:${SUPPORT_EMAIL}?subject=Upgrade%20to%20${wanted}`}>{SUPPORT_EMAIL}</a> and we will upgrade your account by hand today.</p>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[['Links', drops?.length ?? '–'], ['Total opens', totalViews], ['Storage used', fmtBytes(used)], ['Plan', plan === 'free' ? 'Free · 1 GB' : 'Pro · 10 GB']].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-line bg-surface p-5"><p className="text-xs uppercase tracking-widest text-zinc-500">{l}</p><p className="mt-1 font-display text-2xl font-bold text-white">{v}</p></div>
        ))}
      </div>

      {showNew && <div className="mt-6 max-w-xl"><UploadWidget /></div>}

      <div className="mt-8 space-y-3">
        {drops === null && <p className="text-zinc-500">Loading…</p>}
        {drops?.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line p-12 text-center">
            <p className="text-zinc-300">No links yet.</p>
            <button onClick={() => setShowNew(true)} className="btn-lime mt-4">Share your first file</button>
          </div>
        )}
        {drops?.map((d) => <Row key={d.slug} d={d} onChange={load} />)}
      </div>

      <ReceivedFiles />
    </section>
  );
}

function Row({ d, onChange }) {
  const url = linkFor(d.slug);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  const appendRef = useRef();
  const burned = d.maxDownloads && (d.downloadCount || 0) >= d.maxDownloads;
  const expired = (d.expiresAt && Date.now() > d.expiresAt) || (d.maxViews && d.views >= d.maxViews) || burned;
  const size = d.files.reduce((a, f) => a + f.size, 0);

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
            {d.isPaid && <span className="inline-flex items-center gap-1 text-lime"><IndianRupee size={11} />Selling for {fmtUsd(d.price)} ({fmtInr(d.priceInr)})</span>}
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
          <IconBtn title="Replace file (same link)" onClick={() => fileRef.current.click()}><RefreshCw size={16} className={busy ? 'animate-spin' : ''} /></IconBtn>
          <IconBtn title="Add files" onClick={() => appendRef.current.click()}><Plus size={16} /></IconBtn>
          {d.storage !== 'local' && !d.guest && <IconBtn title={d.isPaid ? 'Change price' : 'Sell on UPI'} onClick={() => {
            const v = prompt(d.isPaid ? `Price in USD (now ${fmtUsd(d.price)}). Leave empty to stop selling:` : 'Sell this link. Price in USD (for example 5):', d.isPaid ? String(d.price) : '5');
            if (v === null) return;
            if (!v.trim()) return act(() => setDropPrice(d, null));
            const usd = cleanPrice(v);
            if (!usd) return alert('Price must be between $0.01 and $500.');
            let upi = d.sellerUpi || localStorage.getItem('td_seller_upi') || '';
            upi = prompt('UPI ID you get paid on:', upi);
            if (upi === null) return;
            if (!validUpi(upi)) return alert('That does not look like a UPI ID (name@bank).');
            localStorage.setItem('td_seller_upi', upi.trim());
            act(() => setDropPrice(d, { price: usd, priceInr: toInr(usd), sellerUpi: upi.trim(), sellerName: d.sellerName || '' }));
          }}><IndianRupee size={16} /></IconBtn>}
          <IconBtn title="Password" onClick={() => {
            const pw = prompt(d.hasPassword ? 'New password (leave empty to remove):' : 'Set a password:');
            if (pw === null) return;
            act(() => updateDrop(d, { password: pw }));
          }}><Lock size={16} /></IconBtn>
          <IconBtn title="Delete" danger onClick={() => confirm(`Delete /d/${d.slug}? Anyone with the link will lose access.`) && act(() => deleteDrop(d))}><Trash2 size={16} /></IconBtn>
          <input ref={fileRef} type="file" className="sr-only" onChange={(e) => e.target.files.length && act(() => replaceFiles(d, [...e.target.files]))} />
          <input ref={appendRef} type="file" multiple className="sr-only" onChange={(e) => e.target.files.length && act(() => replaceFiles(d, [...e.target.files], true))} />
        </div>
      </div>
      {qr && <div className="mt-4 flex justify-center"><Qr value={url} size={160} download={d.slug} /></div>}
      {(d.isPaid || d.price) && d.storage !== 'local' && !d.guest && <Payments d={d} />}
    </div>
  );
}

// Payments buyers recorded for a paid link. TRUST-BASED: these are what buyers typed,
// not bank-confirmed, so the seller should match each reference with their UPI app.
function Payments({ d }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { dropPayments(d.slug).then(setList).catch(() => setList([])); }, [d.slug]);
  const sum = (list || []).reduce((a, p) => a + (p.amountInr || 0), 0);
  return (
    <div className="mt-4 rounded-xl border border-line bg-ink">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-4 py-2.5 text-sm">
        <span className="text-zinc-300">
          <IndianRupee size={13} className="inline -mt-0.5 text-lime" /> {list === null ? 'Loading payments…' : `${list.length} payment${list.length === 1 ? '' : 's'} recorded · ${fmtInr(sum)}`}
        </span>
        <ChevronDown size={16} className={`text-zinc-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && list && (
        <div className="border-t border-line px-4 py-3 text-sm">
          {list.length === 0 ? <p className="text-zinc-500">No payments yet. Share the link to start selling.</p> : (
            <>
              <div className="overflow-auto">
                <table className="w-full text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-zinc-500"><tr><th className="py-1 pr-4">UPI reference</th><th className="py-1 pr-4">Buyer UPI</th><th className="py-1 pr-4">Amount</th><th className="py-1">When</th></tr></thead>
                  <tbody>
                    {list.map((p) => (
                      <tr key={p.txn} className="border-t border-line/60 text-zinc-200">
                        <td className="py-1.5 pr-4 font-mono">{p.txn}</td>
                        <td className="py-1.5 pr-4">{p.buyerUpi}</td>
                        <td className="py-1.5 pr-4">{fmtInr(p.amountInr)}</td>
                        <td className="py-1.5 text-zinc-500 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-amber-200/80">These are what buyers typed. Check each reference against your UPI app or bank statement.</p>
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
