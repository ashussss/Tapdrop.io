import React, { useEffect, useState } from 'react';
import { Lock, Download, Clock, FileQuestion, Loader2, Hourglass } from 'lucide-react';
import { openDrop, kindOf } from '../lib/store.js';
import { Link } from '../lib/router.jsx';
import { LogoMark, fmtBytes } from './ui.jsx';

export default function Viewer({ slug }) {
  const [state, setState] = useState({ status: 'loading' });
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.querySelector('meta[name=robots]')?.setAttribute('content', 'noindex, nofollow');
    openDrop(slug).then((r) => { setState(r); if (r.drop?.title) document.title = `${r.drop.title} · Tapdrop`; });
  }, [slug]);

  const { status, drop } = state;
  if (status === 'timelocked') return <Countdown drop={drop} onOpen={() => openDrop(slug).then(setState)} />;
  if (status === 'loading') return <Shell><Loader2 className="mx-auto animate-spin text-lime" /></Shell>;
  if (status === 'missing') return (
    <Shell>
      <FileQuestion className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">Link not found</h1>
      <p className="mt-2 text-zinc-400">It may have been deleted, or the address has a typo.</p>
      <Link to="/" className="btn-lime mt-6">Share your own file</Link>
    </Shell>
  );
  if (status === 'expired') return (
    <Shell>
      <Clock className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">This link has expired</h1>
      <p className="mt-2 text-zinc-400">Ask the sender for a fresh one.</p>
    </Shell>
  );
  if (status === 'locked' || status === 'wrong') return (
    <Shell>
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime text-ink"><Lock /></div>
      <h1 className="mt-4 font-display text-2xl font-bold text-white">This file is password protected</h1>
      <form className="mt-6 space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true); setErr('');
        const r = await openDrop(slug, pw);
        setBusy(false);
        if (r.status === 'ok') setState(r); else setErr(r.status === 'wrong' ? 'Wrong password.' : 'Could not open this link.');
      }}>
        <input type="password" autoFocus className="inp-box" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn-lime w-full py-3" disabled={busy}>{busy ? 'Checking…' : 'Unlock'}</button>
        {err && <p className="text-sm text-red-400">{err}</p>}
      </form>
    </Shell>
  );

  const total = drop.files.reduce((a, f) => a + f.size, 0);
  const album = drop.files.length > 1;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white break-all">{drop.title}</h1>
          <p className="text-sm text-zinc-500">{drop.files.length} file{album ? 's' : ''} · {fmtBytes(total)} · shared {new Date(drop.createdAt).toLocaleDateString()}</p>
          {drop.version > 1 && drop.updatedAt && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 text-xs font-semibold text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />Latest version · updated {new Date(drop.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          )}
        </div>
        {!album && drop.files[0]?.url && <a href={drop.files[0].downloadUrl || drop.files[0].url} download={drop.files[0].name} className="btn-lime"><Download size={16} />Download</a>}
      </div>
      <div className={`mt-6 ${album ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : ''}`}>
        {drop.files.map((f, i) => <FileView key={i} f={f} album={album} />)}
      </div>
      <div className="mt-12 text-center">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-zinc-300 hover:border-lime">
          <LogoMark size={18} />Shared with Tapdrop · send your own file free
        </Link>
      </div>
    </div>
  );
}

function FileView({ f, album }) {
  const k = kindOf(f.type, f.name);
  const [text, setText] = useState(null);
  useEffect(() => {
    if (!f.url || !['text', 'csv', 'html'].includes(k)) return;
    fetch(f.url).then((r) => r.text()).then((t) => setText(t.slice(0, 400000))).catch(() => setText(false));
  }, [f.url]);
  const box = 'rounded-2xl border border-line bg-surface overflow-hidden';
  const dl = <a href={f.downloadUrl || f.url} download={f.name} className="text-xs text-zinc-400 hover:text-lime inline-flex items-center gap-1"><Download size={12} />{f.name} · {fmtBytes(f.size)}</a>;

  if (!f.url) return <div className={`${box} p-6 text-zinc-400`}>File unavailable.</div>;
  if (k === 'image') return (
    <figure className={box}>
      <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={f.name} className={`w-full ${album ? 'aspect-square object-cover' : 'max-h-[80vh] object-contain bg-black'}`} loading="lazy" /></a>
      <figcaption className="p-2.5">{dl}</figcaption>
    </figure>
  );
  if (k === 'video') return <div className={box}><video src={f.url} controls playsInline className="w-full max-h-[80vh] bg-black" /><div className="p-2.5">{dl}</div></div>;
  if (k === 'audio') return (
    <div className={`${box} p-6`}>
      <div className="flex items-center gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lime"><LogoMark size={30} /></div><p className="font-semibold text-white break-all">{f.name}</p></div>
      <audio src={f.url} controls className="mt-4 w-full" /><div className="mt-2">{dl}</div>
    </div>
  );
  if (k === 'pdf') return <div className={box}><iframe title={f.name} src={f.url} className="w-full h-[80vh] bg-white" /><div className="p-2.5">{dl}</div></div>;
  if (k === 'html' && text) return <div className={box}><iframe title={f.name} srcDoc={text} sandbox="allow-scripts allow-forms allow-popups" className="w-full h-[80vh] bg-white" /><div className="p-2.5">{dl}</div></div>;
  if (k === 'csv' && text) {
    const rows = text.trim().split(/\r?\n/).slice(0, 500).map((r) => r.split(f.name.endsWith('.tsv') ? '\t' : ','));
    return (
      <div className={box}>
        <div className="overflow-auto max-h-[75vh]"><table className="text-sm w-full">{rows.map((r, i) => <tr key={i} className={i ? 'border-t border-line' : 'bg-ink font-semibold'}>{r.map((c, j) => <td key={j} className="px-3 py-1.5 text-zinc-200 whitespace-nowrap">{c}</td>)}</tr>)}</table></div>
        <div className="p-2.5">{dl}</div>
      </div>
    );
  }
  if (k === 'text' && text) return <div className={box}><pre className="p-5 text-sm text-zinc-200 overflow-auto max-h-[75vh] font-mono whitespace-pre-wrap">{text}</pre><div className="p-2.5 border-t border-line">{dl}</div></div>;
  return (
    <div className={`${box} p-8 text-center`}>
      <p className="font-mono text-lime text-sm uppercase">.{f.name.split('.').pop()}</p>
      <p className="mt-2 font-semibold text-white break-all">{f.name}</p>
      <p className="text-sm text-zinc-500">{fmtBytes(f.size)}</p>
      <a href={f.downloadUrl || f.url} download={f.name} className="btn-lime mt-5"><Download size={16} />Download</a>
    </div>
  );
}

// Shown while a time-locked link is not open yet. Ticks every second and opens the file
// by itself when the time comes, without a page refresh.
function Countdown({ drop, onOpen }) {
  const [now, setNow] = useState(Date.now());
  const left = Math.max(0, drop.unlocksAt - now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    document.title = 'Not yet! 🔒 · Tapdrop';
    if (left > 0) return;
    // Time's up. Ask again; if the server's clock is a few seconds behind, try again shortly.
    onOpen();
    const t = setInterval(onOpen, 4000);
    return () => clearInterval(t);
  }, [left > 0]);

  const s = Math.floor(left / 1000);
  const parts = [['days', Math.floor(s / 86400)], ['hours', Math.floor(s / 3600) % 24], ['minutes', Math.floor(s / 60) % 60], ['seconds', s % 60]];
  const when = new Date(drop.unlocksAt).toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-lime text-ink text-3xl" aria-hidden>🔒</div>
      <h1 className="mt-5 font-display text-3xl md:text-4xl font-extrabold text-white">Not yet!</h1>
      <p className="mt-3 text-lg text-zinc-300">This file opens on<br /><span className="font-semibold text-lime">{when}</span></p>
      {left > 0 ? (
        <>
          <p className="mt-8 inline-flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-500"><Hourglass size={14} />Opens in</p>
          <div className="mt-3 grid grid-cols-4 gap-2" role="timer" aria-live="off">
            {parts.map(([label, n]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface py-4">
                <div className="font-display text-3xl md:text-4xl font-extrabold text-white tabular-nums">{String(n).padStart(2, '0')}</div>
                <div className="mt-1 text-xs text-zinc-500">{label}</div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-400">Keep this page open. The file will show up here by itself when the time comes. No need to refresh.</p>
        </>
      ) : (
        <p className="mt-8 inline-flex items-center gap-2 text-zinc-300"><Loader2 size={16} className="animate-spin text-lime" />It's time! Opening your file…</p>
      )}
      <div className="mt-12">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-zinc-300 hover:border-lime">
          <LogoMark size={18} />Shared with Tapdrop · send your own file free
        </Link>
      </div>
    </div>
  );
}

const Shell = ({ children }) => <div className="mx-auto max-w-sm px-4 py-24 text-center">{children}</div>;
