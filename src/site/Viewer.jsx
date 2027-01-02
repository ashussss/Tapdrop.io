import React, { useEffect, useState } from 'react';
import { Lock, Download, Clock, FileQuestion, Loader2, Hourglass, Flame, Check, FileIcon } from 'lucide-react';
import { openDrop, kindOf, takeDownload, downloadsLeft } from '../lib/store.js';
import { Link } from '../lib/router.jsx';
import { useAuth } from '../lib/auth.jsx';
import { savedPayment } from '../lib/paid.js';
import { LogoMark } from './ui.jsx';
import { useLang } from '../i18n/index.jsx';
import { LangRow } from './LangSwitch.jsx';
import Paywall, { Dispute } from './Paywall.jsx';
import PoweredBy from './PoweredBy.jsx';

// Every state of a shared link (file, password, countdown, paywall) gets the same footer.
export default function Viewer({ slug }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1"><Opened slug={slug} /></main>
      <PoweredBy slug={slug} />
      <LangRow className="justify-center px-4 pb-8 text-xs" />
    </div>
  );
}

function Opened({ slug }) {
  const [state, setState] = useState({ status: 'loading' });
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { ready, user } = useAuth();
  const { t, to, files, size, locale } = useLang();

  useEffect(() => {
    document.querySelector('meta[name=robots]')?.setAttribute('content', 'noindex, nofollow');
    if (!ready) return; // wait for sign-in state so the seller skips their own paywall
    // A buyer who already paid on this device goes straight to the file.
    openDrop(slug, undefined, { unlocked: !!savedPayment(slug) }).then((r) => { setState(r); if (r.drop?.title) document.title = `${r.drop.title} · Tapdrop`; });
  }, [slug, ready, user?.uid]);

  const { status, drop } = state;
  if (status === 'timelocked') return <Countdown drop={drop} onOpen={() => openDrop(slug, undefined, { unlocked: !!savedPayment(slug) }).then(setState)} />;
  if (status === 'loading') return <Shell><Loader2 className="mx-auto animate-spin text-lime" /></Shell>;
  if (status === 'missing') return (
    <Shell>
      <FileQuestion className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">{t('Link not found')}</h1>
      <p className="mt-2 text-zinc-400">{t('It may have been deleted, or the address has a typo.')}</p>
      <Link to={to('/')} className="btn-lime mt-6">{t('Share your own file')}</Link>
    </Shell>
  );
  if (status === 'expired') return (
    <Shell>
      <Clock className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">{t('This file is not available anymore')}</h1>
      <p className="mt-2 text-zinc-400">{t('Its time ran out, or it was already downloaded as many times as the sender allowed. Ask the sender for a new link.')}</p>
    </Shell>
  );
  if (status === 'paywall') return <Paywall slug={slug} drop={drop} onUnlocked={setState} />;
  if (status === 'locked' || status === 'wrong') return (
    <Shell>
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime text-ink"><Lock /></div>
      <h1 className="mt-4 font-display text-2xl font-bold text-white">{t('This file is password protected')}</h1>
      <form className="mt-6 space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true); setErr('');
        const r = await openDrop(slug, pw);
        setBusy(false);
        if (r.status === 'ok') setState(r); else setErr(r.status === 'wrong' ? t('Wrong password.') : t('Could not open this link.'));
      }}>
        <input type="password" autoFocus className="inp-box" placeholder={t('Password')} value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn-lime w-full py-3" disabled={busy}>{busy ? t('Checking…') : t('Unlock')}</button>
        {err && <p className="text-sm text-red-400">{err}</p>}
      </form>
    </Shell>
  );

  if (drop.maxDownloads) return <LimitedDrop drop={drop} />;

  const total = drop.files.reduce((a, f) => a + f.size, 0);
  const album = drop.files.length > 1;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white break-all">{drop.title}</h1>
          <p className="text-sm text-zinc-500">{files(drop.files.length)} · {size(total)} · {t('shared {date}', { date: new Date(drop.createdAt).toLocaleDateString(locale) })}</p>
          {drop.version > 1 && drop.updatedAt && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 text-xs font-semibold text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />{t('Latest version · updated {when}', { when: new Date(drop.updatedAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) })}
            </p>
          )}
        </div>
        {!album && drop.files[0]?.url && <a href={drop.files[0].downloadUrl || drop.files[0].url} download={drop.files[0].name} className="btn-lime"><Download size={16} />{t('Download')}</a>}
      </div>
      <div className={`mt-6 ${album ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : ''}`}>
        {drop.files.map((f, i) => <FileView key={i} f={f} album={album} />)}
      </div>
      {drop.isPaid && <Dispute drop={drop} className="mt-6" />}
    </div>
  );
}

// A link with a download limit. No previews here: getting the file in any way uses up a download.
function LimitedDrop({ drop }) {
  const { t, files, size } = useLang();
  const [left, setLeft] = useState(downloadsLeft(drop));
  const [phase, setPhase] = useState('ready'); // ready | busy | done | gone
  const [err, setErr] = useState('');
  const burn = drop.maxDownloads === 1;
  const total = drop.files.reduce((a, f) => a + f.size, 0);

  async function go() {
    setPhase('busy'); setErr('');
    try {
      const r = await takeDownload(drop);
      if (r.gone) { setLeft(0); return setPhase('gone'); }
      for (const f of r.files) {
        const a = document.createElement('a');
        a.href = f.url; a.download = f.name;
        document.body.appendChild(a); a.click(); a.remove();
        await new Promise((res) => setTimeout(res, 400)); // browsers drop clicks that come too fast
      }
      setTimeout(() => r.files.forEach((f) => URL.revokeObjectURL(f.url)), 60_000);
      setLeft(r.left);
      setPhase('done');
    } catch (e) {
      setErr(t(e.message || 'Something went wrong. Try again.'));
      setPhase('ready');
    }
  }

  if (phase === 'gone') return (
    <Shell>
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-orange-500/15 text-orange-300"><Flame size={28} /></div>
      <h1 className="mt-4 font-display text-3xl font-bold text-white">{t('This file is not available anymore')}</h1>
      <p className="mt-2 text-zinc-400">{t('Someone already used the last download. Ask the sender for a new link.')}</p>
    </Shell>
  );

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      {burn ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-sm font-semibold text-orange-200"><Flame size={15} />{t('Burn link')}</span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3 py-1 text-sm font-semibold text-lime"><Download size={15} />{left === 1 ? t('1 download left') : t('{n} downloads left', { n: left })}</span>
      )}
      <h1 className="mt-4 font-display text-2xl md:text-3xl font-extrabold text-white break-all">{drop.title}</h1>
      <p className="text-sm text-zinc-500">{files(drop.files.length)} · {size(total)}</p>

      <ul className="mt-5 space-y-1.5 text-left">
        {drop.files.map((f, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-sm">
            <FileIcon size={16} className="text-lime shrink-0" />
            <span className="truncate flex-1 text-zinc-200">{f.name}</span>
            <span className="text-zinc-500 text-xs">{size(f.size)}</span>
          </li>
        ))}
      </ul>

      {phase === 'done' ? (
        <div className="mt-6 rounded-2xl border border-lime/40 bg-surface p-5">
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-lime text-ink"><Check size={20} /></div>
          <p className="mt-2 font-display text-lg font-bold text-white">{t('Done! Check your Downloads folder.')}</p>
          <p className="mt-1 text-sm text-zinc-400">
            {left === 0
              ? (burn ? t('This link has now burned. Nobody can open it again, not even you.') : t('That was the last download. This link has now stopped working.'))
              : left === 1 ? t('1 download left for other people.') : t('{n} downloads left for other people.', { n: left })}
          </p>
        </div>
      ) : (
        <>
          <div className={`mt-6 rounded-2xl border p-4 text-sm ${burn ? 'border-orange-500/40 bg-orange-500/5 text-orange-100' : 'border-line bg-surface text-zinc-300'}`}>
            {burn
              ? <p><b>{t('Opens only once, then it is gone forever.')}</b> {t('When you tap Download, you get the file and this link stops working for everyone. Keep the file safe.')}</p>
              : <p>{t('This link works for {total} in total, and {left} left. Each time someone downloads, one is used up.', { total: <b>{t('{n} downloads', { n: drop.maxDownloads })}</b>, left: t(left === 1 ? '{n} is' : '{n} are', { n: <b>{left}</b> }) })}</p>}
          </div>
          <button onClick={go} disabled={phase === 'busy'} className={`mt-4 w-full py-3.5 text-base ${burn ? 'btn-lime !bg-orange-500 !text-white' : 'btn-lime'}`}>
            {phase === 'busy' ? <><Loader2 size={16} className="animate-spin" />{t('Getting your file…')}</> : burn ? <><Flame size={16} />{t('Download (only once)')}</> : <><Download size={16} />{t('Download')}</>}
          </button>
          {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        </>
      )}
      {drop.isPaid && <Dispute drop={drop} className="mt-4" />}

    </div>
  );
}

// Cells can hold commas, quotes and line breaks when they are in "quotes".
function csvRows(text, sep, max) {
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length && rows.length <= max; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && !cell) quoted = true;
    else if (c === sep) { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  return rows.slice(0, max);
}

function FileView({ f, album }) {
  const k = kindOf(f.type, f.name);
  const svg = f.type === 'image/svg+xml';
  const [broken, setBroken] = useState(false); // a picture this browser can't show, like HEIC in Chrome
  const { t, size } = useLang();
  const [text, setText] = useState(null);
  useEffect(() => {
    if (!f.url || !(svg || ['text', 'csv', 'html'].includes(k))) return;
    fetch(f.url).then((r) => r.text()).then((t) => setText(svg ? t : t.slice(0, 400000))).catch(() => setText(false));
  }, [f.url]);
  const box = 'rounded-2xl border border-line bg-surface overflow-hidden';
  const dl = <a href={f.downloadUrl || f.url} download={f.name} className="text-xs text-zinc-400 hover:text-lime inline-flex items-center gap-1"><Download size={12} />{f.name} · {size(f.size)}</a>;

  if (!f.url) return <div className={`${box} p-6 text-zinc-400`}>{t('File unavailable.')}</div>;
  // The file server sends SVGs as plain text, because they can hold scripts. Inside <img> they can't run.
  if (svg && text && !broken) return (
    <figure className={box}>
      <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`} alt={f.name} onError={() => setBroken(true)} className={`w-full bg-white ${album ? 'aspect-square object-contain' : 'max-h-[80vh] object-contain'}`} />
      <figcaption className="p-2.5">{dl}</figcaption>
    </figure>
  );
  if (k === 'image' && !svg && !broken) return (
    <figure className={box}>
      <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt={f.name} onError={() => setBroken(true)} className={`w-full ${album ? 'aspect-square object-cover' : 'max-h-[80vh] object-contain bg-black'}`} loading="lazy" /></a>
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
    const rows = csvRows(text.trim(), /\.tsv$/i.test(f.name) ? '\t' : ',', 500);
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
      <p className="text-sm text-zinc-500">{size(f.size)}</p>
      <a href={f.downloadUrl || f.url} download={f.name} className="btn-lime mt-5"><Download size={16} />{t('Download')}</a>
    </div>
  );
}

// Shown while a time-locked link is not open yet. Ticks every second and opens the file
// by itself when the time comes, without a page refresh.
function Countdown({ drop, onOpen }) {
  const { t, locale } = useLang();
  const [now, setNow] = useState(Date.now());
  const left = Math.max(0, drop.unlocksAt - now);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    document.title = `${t('Not yet!')} 🔒 · Tapdrop`;
    if (left > 0) return;
    // Time's up. Ask again; if the server's clock is a few seconds behind, try again shortly.
    onOpen();
    const retry = setInterval(onOpen, 4000);
    return () => clearInterval(retry);
  }, [left > 0]);

  const s = Math.floor(left / 1000);
  const parts = [['days', Math.floor(s / 86400)], ['hours', Math.floor(s / 3600) % 24], ['minutes', Math.floor(s / 60) % 60], ['seconds', s % 60]];
  const when = new Date(drop.unlocksAt).toLocaleString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-lime text-ink text-3xl" aria-hidden>🔒</div>
      <h1 className="mt-5 font-display text-3xl md:text-4xl font-extrabold text-white">{t('Not yet!')}</h1>
      <p className="mt-3 text-lg text-zinc-300">{t('This file opens on')}<br /><span className="font-semibold text-lime">{when}</span></p>
      {left > 0 ? (
        <>
          <p className="mt-8 inline-flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-500"><Hourglass size={14} />{t('Opens in')}</p>
          <div className="mt-3 grid grid-cols-4 gap-2" role="timer" aria-live="off">
            {parts.map(([label, n]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface py-4">
                <div className="font-display text-3xl md:text-4xl font-extrabold text-white tabular-nums">{String(n).padStart(2, '0')}</div>
                <div className="mt-1 text-xs text-zinc-500">{t(label)}</div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-400">{t('Keep this page open. The file will show up here by itself when the time comes. No need to refresh.')}</p>
        </>
      ) : (
        <p className="mt-8 inline-flex items-center gap-2 text-zinc-300"><Loader2 size={16} className="animate-spin text-lime" />{t('It\'s time! Opening your file…')}</p>
      )}
    </div>
  );
}

const Shell = ({ children }) => <div className="mx-auto max-w-sm px-4 py-24 text-center">{children}</div>;
