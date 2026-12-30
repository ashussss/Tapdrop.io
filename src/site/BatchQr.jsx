import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, X, Loader2, Check, Download, FileIcon, ExternalLink } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { createDrop, linkFor, storageUsed, quotaFor, FILE_LIMIT, GUEST_LIMIT } from '../lib/store.js';
import { qrZip } from '../lib/qrzip.js';
import { Link } from '../lib/router.jsx';
import { Section, fmtBytes } from './ui.jsx';

export const BATCH_MAX = 50;

// /batch-qr: many files in, one link and one QR each, all QRs out as a ZIP.
export default function BatchQr() {
  const { user, ready, isPro } = useAuth();
  const [items, setItems] = useState([]); // { id, file, url, progress, error }
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState('');
  const nextId = useRef(0);

  const made = items.filter((x) => x.url);
  const waiting = items.filter((x) => !x.url);
  const patch = (id, p) => setItems((list) => list.map((x) => (x.id === id ? { ...x, ...p } : x)));

  // Leaving mid-upload would lose the list of links.
  useEffect(() => {
    if (!busy) return;
    const stop = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', stop);
    return () => window.removeEventListener('beforeunload', stop);
  }, [busy]);

  const add = (list) => {
    if (busy) return;
    const all = [...list];
    const usable = all.filter((f) => f.size > 0 && f.size <= FILE_LIMIT);
    const room = BATCH_MAX - items.length;
    setErr(usable.length < all.length ? `Empty files and files over ${fmtBytes(FILE_LIMIT)} were left out.`
      : usable.length > room ? `One batch holds ${BATCH_MAX} files. The extra ones were left out.` : '');
    setItems((prev) => [...prev, ...usable.slice(0, room).map((file) => ({ id: nextId.current++, file, url: null, progress: 0, error: '' }))]);
  };

  async function run() {
    if (busy || !waiting.length) return;
    setErr('');
    const size = waiting.reduce((a, x) => a + x.file.size, 0);
    if (!user && size + made.reduce((a, x) => a + x.file.size, 0) > GUEST_LIMIT) {
      return setErr(`Without an account one batch can hold ${fmtBytes(GUEST_LIMIT)}. Log in free for 1 GB.`);
    }
    setBusy(true);
    if (user) {
      try {
        const used = await storageUsed();
        const quota = quotaFor(isPro);
        if (used + size > quota) { setBusy(false); return setErr(`You are using ${fmtBytes(used)} of your ${fmtBytes(quota)}. These files need ${fmtBytes(size)} more.`); }
      } catch { /* if the check fails, let the upload try */ }
    }
    for (const item of waiting) {
      patch(item.id, { error: '', progress: 0.01 });
      try {
        const drop = await createDrop([item.file], {}, (p) => patch(item.id, { progress: p }));
        patch(item.id, { url: linkFor(drop.slug), progress: 1 });
      } catch (e) {
        patch(item.id, { error: e.message || 'Upload failed.', progress: 0 });
      }
    }
    setBusy(false);
  }

  async function download() {
    setZipping(true); setErr('');
    try {
      const blob = await qrZip(made.map((x) => ({ name: x.file.name, url: x.url })));
      const href = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href, download: 'tapdrop-qr-codes.zip' }).click();
      setTimeout(() => URL.revokeObjectURL(href), 10000);
    } catch { setErr('Could not make the ZIP. Try again.'); }
    setZipping(false);
  }

  return (
    <Section as="h1" eyebrow="Batch QR generator" title="Many files in, one QR code each" sub="Drop up to 50 files. Every file gets its own link and QR code, and you download all the codes as one ZIP." className="!max-w-3xl">
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={`flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed p-10 text-center ${drag ? 'border-lime bg-lime/5' : 'border-line hover:border-lime/60'}`}
      >
        <UploadCloud className="text-lime" size={40} />
        <span className="mt-3 font-display text-2xl font-bold text-white">Drop your files here</span>
        <span className="mt-1 text-sm text-zinc-400">or tap to pick them. Up to {fmtBytes(FILE_LIMIT)} each.</span>
        <input type="file" multiple className="sr-only" disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </label>
      {ready && !user && <p className="mt-3 text-sm text-zinc-500">Without an account a batch holds {fmtBytes(GUEST_LIMIT)}. <Link to="/login" className="text-lime underline">Log in</Link> first to replace a file later and keep its printed QR.</p>}

      {items.length > 0 && (
        <ul className="mt-5 space-y-2">
          {items.map((x) => (
            <li key={x.id} className="rounded-xl border border-line bg-surface px-3 py-2">
              <div className="flex items-center gap-3 text-sm">
                {x.url ? <Check size={16} className="shrink-0 text-lime" /> : x.progress ? <Loader2 size={16} className="shrink-0 animate-spin text-lime" /> : <FileIcon size={16} className="shrink-0 text-zinc-500" />}
                <span className="flex-1 truncate text-white">{x.file.name}</span>
                <span className="text-xs text-zinc-500">{fmtBytes(x.file.size)}</span>
                {x.url && <a href={x.url} target="_blank" rel="noreferrer" aria-label={`Open the link for ${x.file.name}`} className="text-zinc-400 hover:text-lime"><ExternalLink size={16} /></a>}
                {!x.url && !busy && <button aria-label={`Remove ${x.file.name}`} onClick={() => setItems(items.filter((y) => y.id !== x.id))} className="text-zinc-500 hover:text-white"><X size={16} /></button>}
              </div>
              {x.error && <p className="mt-1 text-xs text-red-400">{x.error}</p>}
            </li>
          ))}
        </ul>
      )}

      {err && <p role="alert" className="mt-4 text-sm text-red-400">{err}</p>}
      {items.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
          {waiting.length > 0 && <button onClick={run} disabled={busy || !ready} className="btn-lime">{busy ? `Making ${made.length + 1} of ${items.length}…` : `Make ${waiting.length} QR code${waiting.length > 1 ? 's' : ''}`}</button>}
          {made.length > 0 && !busy && <button onClick={download} disabled={zipping} className={waiting.length ? 'btn-ghost' : 'btn-lime'}><Download size={16} />{zipping ? 'Packing…' : `Download ${made.length} QR code${made.length > 1 ? 's' : ''} (ZIP)`}</button>}
          {!busy && <button onClick={() => { setItems([]); setErr(''); }} className="btn-ghost">Start again</button>}
        </div>
      )}
      {made.length > 0 && !busy && <p className="mt-3 text-sm text-zinc-500">The ZIP also has links.csv with every file name and link. Your links are in <Link to="/dashboard" className="text-lime underline">My links</Link>.</p>}
    </Section>
  );
}
