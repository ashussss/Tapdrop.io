import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, X, Loader2, FileQuestion, Lock, CheckCircle2, FileIcon } from 'lucide-react';
import { getRequest, sendToRequest, REQUEST_FILE_LIMIT } from '../lib/requests.js';
import { Link } from '../lib/router.jsx';
import { LogoMark, fmtBytes } from './ui.jsx';

// /request/{id}: the page a person opens to send a file to whoever asked for it.
// No account needed. They can only add files here, never see anyone else's.
export default function RequestPage({ id }) {
  const [state, setState] = useState({ status: 'loading' });
  const [files, setFiles] = useState([]);
  const [from, setFrom] = useState('');
  const [note, setNote] = useState('');
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(null);
  const inputRef = useRef();
  const arrived = useRef(0); // files that got there, also from a try that failed halfway

  useEffect(() => {
    document.querySelector('meta[name=robots]')?.setAttribute('content', 'noindex, nofollow');
    getRequest(id).then((r) => { setState(r); if (r.req?.title) document.title = `${r.req.title} · Tapdrop`; });
  }, [id]);

  const add = (list) => {
    const empty = list.find((f) => !f.size);
    setErr(empty ? `"${empty.name}" is empty, so it was left out.` : '');
    setFiles((prev) => [...prev, ...list.filter((f) => f.size)]);
  };
  const tooBig = files.find((f) => f.size > REQUEST_FILE_LIMIT);

  async function send() {
    if (busy) return;
    setErr('');
    if (!files.length) return setErr('First pick a file.');
    if (tooBig) return setErr(`"${tooBig.name}" is too big. Each file can be up to ${fmtBytes(REQUEST_FILE_LIMIT)}.`);
    setBusy(true); setProgress(0);
    try {
      await sendToRequest(id, files, { from, note }, setProgress, (f) => {
        arrived.current += 1;
        setFiles((prev) => prev.filter((x) => x !== f)); // so trying again does not send it twice
      });
      setSent(arrived.current);
      arrived.current = 0;
      setFiles([]); setNote('');
    } catch (e) {
      setErr(e.message || 'Something went wrong. Try again.');
    }
    setBusy(false);
  }

  const { status, req } = state;
  if (status === 'loading') return <Shell><Loader2 className="mx-auto animate-spin text-lime" /></Shell>;
  if (status === 'missing') return (
    <Shell>
      <FileQuestion className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">This link does not work</h1>
      <p className="mt-2 text-zinc-400">Maybe it was deleted, or a letter is missing. Ask the person to send it again.</p>
    </Shell>
  );
  if (status === 'closed' || status === 'full') return (
    <Shell>
      <Lock className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">This link is closed</h1>
      <p className="mt-2 text-zinc-400">{req?.ownerName || 'The person'} is not taking files here any more. Ask them for a new link.</p>
    </Shell>
  );

  const who = req.ownerName || 'Someone';

  if (sent) return (
    <Shell>
      <CheckCircle2 className="mx-auto text-lime" size={56} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">Done! Your file got there ✅</h1>
      <p className="mt-2 text-zinc-400">{who} can see {sent > 1 ? `your ${sent} files` : 'your file'} now. You can close this page.</p>
      <button className="btn-ghost mt-6" onClick={() => setSent(null)}>Send another file</button>
    </Shell>
  );

  return (
    <Shell wide>
      <p className="text-sm text-zinc-500">{who} is asking you for a file</p>
      <h1 className="mt-1 font-display text-3xl md:text-4xl font-extrabold text-white break-words">{req.title}</h1>
      {req.message && (
        <div className="mx-auto mt-5 max-w-md rounded-2xl rounded-tl-sm border border-line bg-surface px-4 py-3 text-left">
          <p className="text-xs text-zinc-500">{who} says:</p>
          <p className="mt-1 text-zinc-100 whitespace-pre-line break-words">{req.message}</p>
        </div>
      )}

      <div
        className={`mt-6 rounded-3xl border-2 border-dashed p-8 transition cursor-pointer ${drag ? 'border-lime bg-lime/5' : 'border-line hover:border-lime/60'}`}
        onClick={() => !busy && inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!busy) add([...e.dataTransfer.files]); }}
      >
        <UploadCloud className="mx-auto text-lime" size={40} />
        <p className="mt-3 font-display text-2xl font-bold text-white">Drop your file here 👇</p>
        <p className="mt-1 text-sm text-zinc-400">Or tap here to pick one. Up to 100 MB each.</p>
        <input ref={inputRef} type="file" multiple className="sr-only" onChange={(e) => { add([...e.target.files]); e.target.value = ''; }} />
      </div>

      {files.length > 0 && (
        <ul className="mt-4 space-y-2 text-left">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2">
              <FileIcon size={16} className="text-zinc-500 shrink-0" />
              <span className="flex-1 truncate text-sm text-white">{f.name}</span>
              <span className={`text-xs ${f.size > REQUEST_FILE_LIMIT ? 'text-red-400' : 'text-zinc-500'}`}>{fmtBytes(f.size)}</span>
              {!busy && <button aria-label="Remove" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-zinc-500 hover:text-white"><X size={16} /></button>}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid gap-3 text-left">
        <input className="inp-box" maxLength={80} placeholder="Your name (so they know it's from you)" value={from} onChange={(e) => setFrom(e.target.value)} />
        <textarea className="inp-box" rows={2} maxLength={500} placeholder="Want to say something? (you can skip this)" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <button className="btn-lime mt-4 w-full py-3 text-base" disabled={busy} onClick={send}>
        {busy ? <><Loader2 size={18} className="animate-spin" />Sending… {Math.round(progress * 100)}%</> : `Send ${files.length > 1 ? `${files.length} files` : 'file'}`}
      </button>
      {busy && <div className="mt-2 h-2 rounded-full bg-line overflow-hidden"><div className="h-full bg-lime transition-all" style={{ width: `${progress * 100}%` }} /></div>}
      {err && <p className="mt-3 text-sm text-red-400">{err}</p>}

      <p className="mt-6 text-xs text-zinc-500">Only {who} can see what you send. No account needed.</p>
    </Shell>
  );
}

function Shell({ children, wide }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-4 py-4"><Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-white"><LogoMark size={26} />Tapdrop</Link></header>
      <main className="flex-1 grid place-items-center px-4 pb-16">
        <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-md'} text-center`}>{children}</div>
      </main>
      <footer className="pb-8 text-center">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-zinc-300 hover:border-lime">
          <LogoMark size={18} />Made with Tapdrop · ask for files free
        </Link>
      </footer>
    </div>
  );
}
