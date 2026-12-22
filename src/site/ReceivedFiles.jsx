import React, { useEffect, useState } from 'react';
import { Inbox, Plus, Copy, Check, QrCode, Download, Trash2, ChevronDown, ChevronUp, Loader2, Lock, Unlock } from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import {
  createRequest, myRequests, requestFiles, requestLink, setRequestOpen, deleteRequest,
  deleteRequestFile, downloadRequestFile, requestsReady
} from '../lib/requests.js';
import { Link } from '../lib/router.jsx';
import { Qr, fmtBytes } from './ui.jsx';

const when = (t) => (t ? new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');

// Dashboard section: make "send me a file" links and get the files people send.
export default function ReceivedFiles() {
  const { user, ready } = useAuth();
  const [list, setList] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const load = () => myRequests().then(setList).catch(() => setList([]));
  useEffect(() => { if (ready && user) load(); }, [ready, user]);

  return (
    <div id="received" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-white flex items-center gap-2"><Inbox className="text-lime" />Files sent to you</h2>
          <p className="text-zinc-400 text-sm mt-1">Need a file from someone? Make a link, send it to them, and their file shows up here.</p>
        </div>
        {user && <button onClick={() => setShowNew(!showNew)} className="btn-lime"><Plus size={16} />Ask for a file</button>}
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-3 text-sm">
        {['Make a link and say what you need.', 'Send the link to the person (WhatsApp, email, anywhere).', 'They drop the file. It shows up right here.'].map((t, i) => (
          <li key={i} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lime font-bold text-ink">{i + 1}</span>
            <span className="text-zinc-300">{t}</span>
          </li>
        ))}
      </ol>

      {!user && ready && (
        <div className="mt-4 rounded-3xl border border-dashed border-line p-8 text-center">
          <p className="text-zinc-300">Log in so the files people send can come to you.</p>
          <Link to="/login" className="btn-lime mt-4">Log in free</Link>
        </div>
      )}
      {user && !requestsReady() && <p className="mt-4 text-sm text-amber-300">File storage is not set up on this site yet, so links can't take files.</p>}

      {user && showNew && <NewRequest onDone={(r) => { setShowNew(false); setList((l) => [r, ...(l || [])]); }} />}

      {user && (
        <div className="mt-6 space-y-3">
          {list === null && <p className="text-zinc-500">Loading…</p>}
          {list?.length === 0 && !showNew && (
            <div className="rounded-3xl border border-dashed border-line p-10 text-center">
              <p className="text-zinc-300">Nobody has sent you anything yet, because you haven't asked yet. 🙂</p>
              <button onClick={() => setShowNew(true)} className="btn-lime mt-4">Ask for your first file</button>
            </div>
          )}
          {list?.map((r) => <RequestRow key={r.id} r={r} onChange={load} />)}
        </div>
      )}
    </div>
  );
}

function NewRequest({ onDone }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { onDone(await createRequest({ title, message })); }
    catch (x) { setErr(x.message || 'Could not make the link. Try again.'); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="mt-6 max-w-xl rounded-3xl border border-lime/40 bg-surface p-6 space-y-3">
      <label className="block">
        <span className="text-sm font-semibold text-white">What do you need?</span>
        <input className="inp-box mt-1" required maxLength={120} placeholder="For example: Your resume" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-white">A short note for them <span className="font-normal text-zinc-500">(you can skip this)</span></span>
        <textarea className="inp-box mt-1" rows={3} maxLength={500} placeholder="For example: Hi! Please send me your resume as a PDF." value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <button className="btn-lime w-full py-3" disabled={busy}>{busy ? 'Making your link…' : 'Make my link'}</button>
      {err && <p className="text-sm text-red-400">{err}</p>}
    </form>
  );
}

function RequestRow({ r, onChange }) {
  const url = requestLink(r.id);
  const [open, setOpen] = useState(r.count > 0);
  const [files, setFiles] = useState(null);
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState('');
  const loadFiles = () => requestFiles(r.id).then(setFiles).catch(() => setFiles([]));
  useEffect(() => { if (open && files === null) loadFiles(); }, [open]);

  const act = async (label, fn) => { setBusy(label); try { await fn(); } catch (e) { alert(e.message); } setBusy(''); };

  return (
    <div className={`rounded-2xl border bg-surface p-4 md:p-5 ${r.open ? 'border-line' : 'border-line opacity-70'}`}>
      <div className="flex flex-wrap items-center gap-4">
        <button className="flex-1 min-w-[200px] text-left" onClick={() => setOpen(!open)}>
          <p className="font-semibold text-white truncate flex items-center gap-2">{r.title}{open ? <ChevronUp size={16} className="text-zinc-500" /> : <ChevronDown size={16} className="text-zinc-500" />}</p>
          <p className="text-sm text-lime truncate">/request/{r.id}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {r.count || 0} file{r.count === 1 ? '' : 's'} came in{r.lastAt ? ` · last one ${when(r.lastAt)}` : ''}
            {!r.open && <span className="ml-2 text-amber-300">· Closed, not taking files</span>}
          </p>
        </button>
        <div className="flex flex-wrap gap-1.5">
          <IconBtn title="Copy link" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>{copied ? <Check size={16} /> : <Copy size={16} />}</IconBtn>
          <IconBtn title="QR code" onClick={() => setQr(!qr)}><QrCode size={16} /></IconBtn>
          <IconBtn title={r.open ? 'Stop taking files' : 'Start taking files again'} onClick={() => act('toggle', async () => { await setRequestOpen(r.id, !r.open); await onChange(); })}>
            {busy === 'toggle' ? <Loader2 size={16} className="animate-spin" /> : r.open ? <Unlock size={16} /> : <Lock size={16} />}
          </IconBtn>
          <IconBtn title="Delete link and its files" danger onClick={() => confirm(`Delete "${r.title}" and every file people sent to it? This can't be undone.`) && act('del', async () => { await deleteRequest(r.id); await onChange(); })}>
            {busy === 'del' ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
          </IconBtn>
        </div>
      </div>
      {qr && <div className="mt-4 flex justify-center"><Qr value={url} size={160} download={`request-${r.id}`} /></div>}
      {open && (
        <div className="mt-4 border-t border-line pt-4">
          {files === null && <p className="text-sm text-zinc-500">Loading…</p>}
          {files?.length === 0 && <p className="text-sm text-zinc-400">Nothing yet. Send the link to the person and wait for their file. 📬</p>}
          <ul className="space-y-2">
            {files?.map((f) => (
              <li key={f.fid} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ink px-3 py-2">
                <div className="flex-1 min-w-[180px]">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-zinc-500">{fmtBytes(f.size)} · from {f.from || 'someone'} · {when(f.createdAt)}</p>
                  {f.note && <p className="mt-1 text-xs text-zinc-300 italic break-words">"{f.note}"</p>}
                </div>
                <button className="btn-ghost !py-1.5" disabled={!!busy} onClick={() => act(`dl${f.fid}`, () => downloadRequestFile(r.id, f))}>
                  {busy === `dl${f.fid}` ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}Download
                </button>
                <IconBtn title="Delete this file" danger onClick={() => confirm(`Delete "${f.name}"?`) && act(`rm${f.fid}`, async () => { await deleteRequestFile(r.id, f); await loadFiles(); })}>
                  {busy === `rm${f.fid}` ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </IconBtn>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const IconBtn = ({ children, title, onClick, danger }) => (
  <button title={title} aria-label={title} onClick={onClick} className={`grid h-9 w-9 place-items-center rounded-xl border border-line bg-ink text-zinc-300 hover:text-white ${danger ? 'hover:border-red-500 hover:text-red-400' : 'hover:border-lime'}`}>{children}</button>
);
