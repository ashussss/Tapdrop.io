import React, { useEffect, useRef, useState } from 'react';
import {
  FolderPlus, FilePlus, X, Lock, ShieldCheck, ShieldAlert, ShieldX, Download, Loader2, KeyRound, Eye, EyeOff,
  RefreshCw, Copy, Check, Link2, FileArchive, ScanSearch, Package, FolderOpen
} from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import { fmtBytes } from './ui.jsx';
import {
  createArchive, passwordStrength, generatePassword, isVault, openVault, scanArchive, extractEntry, canExtract, downloadBlob, sanitizePath
} from '../lib/securezip.js';

const MODES = [
  { id: 'vault', title: 'Tapdrop Vault', tag: 'Strongest', d: 'AES-256-GCM. File names hidden too. Any tampering is detected. Opens free on this page.' },
  { id: 'aes', title: 'AES-256 ZIP', tag: 'Works everywhere', d: 'Standard .zip that opens in 7-Zip, WinRAR, WinZip and Keka with the password.' },
  { id: 'none', title: 'No password', tag: '', d: 'Plain .zip with safe file names and an integrity list.' }
];
const LEVELS = [['Fast', 1], ['Balanced', 6], ['Smallest', 9]];

export default function ZipStudio() {
  const [tab, setTab] = useState('create');
  // warm the zip engine so the tool keeps working if the connection drops
  useEffect(() => { import('@zip.js/zip.js').catch(() => {}); }, []);
  return (
    <div className="rounded-[28px] border border-line bg-surface p-4 md:p-6 shadow-2xl shadow-black/40">
      <div className="flex gap-1 rounded-2xl bg-ink p-1 text-sm font-semibold">
        {[['create', 'Create', ' secure ZIP', Package], ['open', 'Open & scan', ' a ZIP', ScanSearch]].map(([id, l, more, I]) => (
          <button key={id} onClick={() => setTab(id)} className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 ${tab === id ? 'bg-lime text-ink' : 'text-zinc-400 hover:text-white'}`}>
            <I size={16} />{l}<span className="hidden sm:inline">{more}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500"><ShieldCheck size={14} className="text-lime" />Runs 100% in your browser. Your files and password never leave this device.</p>
      <div className="mt-4">{tab === 'create' ? <Create /> : <Open />}</div>
    </div>
  );
}

// Walk dropped folders (Chrome, Edge, Firefox, Safari all support webkitGetAsEntry)
async function readDrop(dt) {
  const items = [...(dt.items || [])].map((i) => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
  if (!items.length) return [...dt.files].map((f) => ({ file: f, path: f.name }));
  const out = [];
  const walk = async (entry, prefix) => {
    if (entry.isFile) {
      const file = await new Promise((res, rej) => entry.file(res, rej));
      out.push({ file, path: prefix + file.name });
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise((res, rej) => reader.readEntries(res, rej));
        for (const e of batch) await walk(e, `${prefix}${entry.name}/`);
      } while (batch.length);
    }
  };
  for (const e of items) await walk(e, '');
  return out;
}

function Create() {
  const [items, setItems] = useState([]);
  const [drag, setDrag] = useState(false);
  const [mode, setMode] = useState('vault');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [level, setLevel] = useState(6);
  const [stripMeta, setStripMeta] = useState(true);
  const [manifest, setManifest] = useState(true);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState([0, '']);
  const [err, setErr] = useState('');
  const [result, setResult] = useState(null);
  const [share, setShare] = useState(false);
  const [copied, setCopied] = useState('');
  const fileRef = useRef();
  const dirRef = useRef();

  const add = (list) => {
    setErr(''); setResult(null);
    setItems((prev) => {
      const keys = new Set(prev.map((p) => p.path + p.file.size));
      return [...prev, ...list.filter((i) => !keys.has(i.path + i.file.size))];
    });
    if (!name && list[0]) setName(list[0].path.split('/')[0].replace(/\.[^.]+$/, ''));
  };
  const total = items.reduce((a, i) => a + i.file.size, 0);
  const strength = passwordStrength(pw);
  const needsPw = mode !== 'none';

  async function build() {
    setErr('');
    if (!items.length) return setErr('Add files or a folder first.');
    if (needsPw && pw.length < 8) return setErr('Use a password of at least 8 characters.');
    if (needsPw && pw !== pw2) return setErr('The two passwords do not match.');
    setBusy(true);
    try {
      const r = await createArchive(items, { mode, password: needsPw ? pw : '', level, stripMeta, manifest, name: name || 'archive', onProgress: (p, l) => setProgress([p, l]) });
      setResult(r);
    } catch (e) {
      setErr(e.message || 'Could not create the archive.');
    } finally {
      setBusy(false);
    }
  }

  const copy = (t, k) => { navigator.clipboard?.writeText(t); setCopied(k); setTimeout(() => setCopied(''), 1500); };

  if (result && share) {
    const file = new File([result.blob], result.name, { type: result.blob.type });
    return (
      <div>
        <button onClick={() => setShare(false)} className="text-sm text-zinc-400 hover:text-white mb-3">← Back to my archive</button>
        <UploadWidget compact initialFiles={[file]} />
        <p className="mt-3 text-xs text-zinc-500">Send the password separately (a call or another app), never in the same message as the link.</p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-lime/40 bg-lime/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-white"><ShieldCheck className="text-lime" size={20} />{result.name} is ready</p>
          <p className="mt-1 text-sm text-zinc-400">
            {fmtBytes(result.blob.size)} · {items.length} file{items.length > 1 ? 's' : ''} ·{' '}
            {mode === 'vault' ? 'AES-256-GCM vault, names hidden' : mode === 'aes' ? 'AES-256 encrypted ZIP' : 'No password'}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => downloadBlob(result.blob, result.name)} className="btn-lime py-3 inline-flex items-center justify-center gap-2"><Download size={18} />Download</button>
            <button onClick={() => setShare(true)} className="btn-ghost py-3 inline-flex items-center justify-center gap-2"><Link2 size={18} />Share as Tapdrop link</button>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-ink p-4 text-sm">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">SHA-256 fingerprint of the archive</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 break-all text-xs text-zinc-300">{result.sha256}</code>
            <button onClick={() => copy(result.sha256, 'hash')} className="text-zinc-400 hover:text-white" aria-label="Copy fingerprint">{copied === 'hash' ? <Check size={16} /> : <Copy size={16} />}</button>
          </div>
          <p className="mt-2 text-xs text-zinc-500">Share this with the receiver. If the fingerprint of what they get matches, nobody changed the file on the way.</p>
        </div>
        {mode === 'vault' && <p className="text-xs text-zinc-500">To open a .tdz, the receiver drops it on <b className="text-zinc-300">tapdrop → Secure ZIP → Open &amp; scan</b> and types the password. Free, no account.</p>}
        {mode === 'aes' && <p className="text-xs text-zinc-500">Windows' built-in "Extract all" and macOS Archive Utility cannot open AES ZIPs. Use 7-Zip, WinRAR, WinZip, Keka or this page.</p>}
        <button onClick={() => { setResult(null); }} className="text-sm text-zinc-400 hover:text-white">← Change settings</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={async (e) => { e.preventDefault(); setDrag(false); add(await readDrop(e.dataTransfer)); }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${drag ? 'border-lime bg-lime/5' : 'border-line'}`}
      >
        <FileArchive className="mx-auto text-lime" size={34} />
        <p className="mt-2 font-semibold text-white">Drop files or whole folders here</p>
        <p className="text-sm text-zinc-500">Folder structure is kept. No size cap except your device's memory.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button onClick={() => fileRef.current.click()} className="btn-ghost px-4 py-2 text-sm inline-flex items-center gap-2"><FilePlus size={16} />Add files</button>
          <button onClick={() => dirRef.current.click()} className="btn-ghost px-4 py-2 text-sm inline-flex items-center gap-2"><FolderPlus size={16} />Add folder</button>
        </div>
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => { add([...e.target.files].map((f) => ({ file: f, path: f.name }))); e.target.value = ''; }} />
        <input ref={dirRef} type="file" multiple hidden webkitdirectory="" directory="" onChange={(e) => { add([...e.target.files].map((f) => ({ file: f, path: f.webkitRelativePath || f.name }))); e.target.value = ''; }} />
      </div>

      {items.length > 0 && (
        <div>
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
            <span>{items.length} file{items.length > 1 ? 's' : ''} · {fmtBytes(total)}</span>
            <button onClick={() => setItems([])} className="hover:text-white">Clear all</button>
          </div>
          <ul className="max-h-44 overflow-auto space-y-1 rounded-xl bg-ink p-2">
            {items.map((it, i) => (
              <li key={it.path + i} className="flex items-center gap-2 px-2 py-1 text-sm">
                <span className="truncate flex-1 text-zinc-200" title={sanitizePath(it.path)}>{sanitizePath(it.path)}</span>
                <span className="text-xs text-zinc-500">{fmtBytes(it.file.size)}</span>
                <button onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-zinc-500 hover:text-white" aria-label="Remove"><X size={14} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className={`text-left rounded-2xl border p-3 transition ${mode === m.id ? 'border-lime bg-lime/5' : 'border-line hover:border-zinc-600'}`}>
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold text-white text-sm">{m.title}</span>
              {m.tag && <span className={`text-[10px] rounded-full px-2 py-0.5 ${m.id === 'vault' ? 'bg-lime text-ink' : 'bg-zinc-800 text-zinc-300'}`}>{m.tag}</span>}
            </span>
            <span className="mt-1 block text-xs text-zinc-400 leading-snug">{m.d}</span>
          </button>
        ))}
      </div>

      {needsPw && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <label className="flex-1 flex items-center gap-2 rounded-xl border border-line bg-ink px-3 py-2">
              <KeyRound size={16} className="text-zinc-500" />
              <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password (8+ characters)" autoComplete="new-password" className="inp" />
              <button onClick={() => setShow(!show)} className="text-zinc-500 hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </label>
            <button onClick={() => { const g = generatePassword(); setPw(g); setPw2(g); setShow(true); }} className="btn-ghost px-3 text-sm inline-flex items-center gap-1.5" title="Generate a strong password"><RefreshCw size={15} />Generate</button>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-line bg-ink px-3 py-2">
            <Lock size={16} className="text-zinc-500" />
            <input type={show ? 'text' : 'password'} value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Type it again" autoComplete="new-password" className="inp" />
            {pw2 && (pw === pw2 ? <Check size={16} className="text-lime" /> : <X size={16} className="text-red-400" />)}
          </label>
          {pw && (
            <div className="flex items-center gap-3">
              <div className="flex-1 grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((s) => <div key={s} className={`h-1.5 rounded-full ${strength.score >= s ? ['', 'bg-red-500', 'bg-amber-400', 'bg-lime', 'bg-lime'][strength.score] : 'bg-zinc-800'}`} />)}
              </div>
              <span className="text-xs text-zinc-400 w-32 text-right">{strength.label} · ~{strength.bits} bits</span>
              {show && <button onClick={() => copy(pw, 'pw')} className="text-zinc-400 hover:text-white" aria-label="Copy password">{copied === 'pw' ? <Check size={15} /> : <Copy size={15} />}</button>}
            </div>
          )}
          <p className="text-xs text-zinc-500">There is no reset. If the password is lost, the files are gone for good. That is the point.</p>
        </div>
      )}

      <details className="rounded-2xl border border-line bg-ink px-4 py-3 text-sm">
        <summary className="cursor-pointer text-zinc-300 font-semibold">Advanced options</summary>
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-500">Archive name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="archive" className="inp border border-line rounded-lg px-2 py-1.5 mt-1" />
          </label>
          <div>
            <span className="text-xs text-zinc-500">Compression</span>
            <div className="mt-1 flex gap-1">
              {LEVELS.map(([l, v]) => <button key={v} onClick={() => setLevel(v)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold ${level === v ? 'bg-lime text-ink' : 'bg-surface text-zinc-400'}`}>{l}</button>)}
            </div>
            <p className="mt-1 text-xs text-zinc-500">Photos, videos and other already-packed files are stored as-is, so they are not slowed down.</p>
          </div>
          <label className="flex items-start gap-2"><input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} className="mt-1 accent-[#C6FF00]" /><span><span className="text-zinc-200">Hide file dates</span><span className="block text-xs text-zinc-500">Removes when each file was made or edited, so the archive leaks less about you.</span></span></label>
          <label className="flex items-start gap-2"><input type="checkbox" checked={manifest} onChange={(e) => setManifest(e.target.checked)} className="mt-1 accent-[#C6FF00]" /><span><span className="text-zinc-200">Add SHA-256 integrity list</span><span className="block text-xs text-zinc-500">Adds SHA256SUMS.txt so anyone can prove no file was swapped or corrupted.</span></span></label>
        </div>
      </details>

      {err && <p className="text-sm text-red-400">{err}</p>}
      {busy ? (
        <div>
          <div className="h-2 rounded-full bg-ink overflow-hidden"><div className="h-full bg-lime transition-all" style={{ width: `${Math.max(3, progress[0] * 100)}%` }} /></div>
          <p className="mt-2 text-center text-sm text-zinc-400 inline-flex w-full justify-center items-center gap-2 truncate"><Loader2 size={14} className="animate-spin shrink-0" /><span className="truncate">{progress[1]} · {Math.round(progress[0] * 100)}%</span></p>
        </div>
      ) : (
        <button onClick={build} disabled={!items.length} className="btn-lime w-full py-3.5 text-base inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
          <Lock size={18} />{mode === 'vault' ? 'Create Vault (.tdz)' : mode === 'aes' ? 'Create AES-256 ZIP' : 'Create ZIP'}
        </button>
      )}
    </div>
  );
}

const VERDICT = {
  safe: { I: ShieldCheck, c: 'border-lime/40 bg-lime/5', t: 'text-lime', h: 'Looks clean', d: 'No Zip Slip paths, zip bombs, fake extensions or programs found.' },
  caution: { I: ShieldAlert, c: 'border-amber-400/40 bg-amber-400/5', t: 'text-amber-300', h: 'Check before opening', d: 'Nothing clearly malicious, but a few things deserve a look.' },
  danger: { I: ShieldX, c: 'border-red-500/50 bg-red-500/5', t: 'text-red-400', h: 'Risky archive', d: 'This archive contains things often used in attacks.' }
};

function Open() {
  const [file, setFile] = useState(null);
  const [needPw, setNeedPw] = useState(false);
  const [vault, setVault] = useState(false);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [report, setReport] = useState(null);
  const [drag, setDrag] = useState(false);
  const ref = useRef();

  async function pick(f) {
    if (!f) return;
    setFile(f); setReport(null); setErr(''); setPw('');
    const v = await isVault(f);
    setVault(v);
    if (v) { setNeedPw(true); return; }
    setNeedPw(false);
    await scan(f, '');
  }

  async function scan(blob, password) {
    setBusy('Scanning');
    setErr('');
    try {
      const r = await scanArchive(blob, password);
      setReport(r);
      if (r.encrypted && !password) setNeedPw(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy('');
    }
  }

  async function unlock() {
    setErr('');
    if (vault) {
      setBusy('Checking password (600,000 rounds, takes a second)');
      try {
        const inner = await openVault(file, pw);
        await scan(inner, '');
        setNeedPw(false);
      } catch (e) {
        setErr(e.message); setBusy('');
      }
    } else {
      // prove the password on the smallest file before saying it worked
      const probe = report?.entries.filter((e) => canExtract(e) && e.encrypted).sort((a, b) => a.size - b.size)[0];
      if (!probe) return setNeedPw(false);
      setBusy('Checking password');
      try {
        await extractEntry(probe, pw);
        setNeedPw(false);
      } catch {
        setErr('Wrong password for this ZIP.');
      } finally {
        setBusy('');
      }
    }
  }

  async function save(item) {
    setErr('');
    const bad = item.flags.some(([l]) => l === 'danger');
    if (bad && !window.confirm(`"${item.safeName}" was flagged as risky:\n\n${item.flags.map(([, t]) => '• ' + t).join('\n')}\n\nSave it anyway?`)) return;
    setBusy(`Extracting ${item.safeName}`);
    try {
      const b = await extractEntry(item, report.encrypted ? pw : '');
      downloadBlob(b, item.safeName.split('/').pop());
    } catch (e) {
      setErr(/password/i.test(e.message) ? 'Wrong password for this ZIP.' : e.message);
    } finally {
      setBusy('');
    }
  }

  async function saveAll() {
    if (!window.showDirectoryPicker) return setErr('Saving to a folder needs Chrome or Edge on desktop. Use the download buttons instead.');
    let root;
    try { root = await window.showDirectoryPicker({ mode: 'readwrite' }); } catch { return; }
    const ok = report.entries.filter((e) => canExtract(e) && !e.flags.some(([l]) => l === 'danger'));
    try {
      for (let i = 0; i < ok.length; i++) {
        const it = ok[i];
        setBusy(`Extracting ${i + 1}/${ok.length}: ${it.safeName}`);
        const parts = it.safeName.split('/');
        let dir = root;
        for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: true });
        const fh = await dir.getFileHandle(parts.at(-1), { create: true });
        const w = await fh.createWritable();
        await w.write(await extractEntry(it, report.encrypted ? pw : ''));
        await w.close();
      }
      const skipped = report.entries.filter((e) => !e.dir).length - ok.length;
      setErr(skipped ? `Done. ${skipped} risky item${skipped > 1 ? 's were' : ' was'} skipped; download those one by one if you trust them.` : '');
    } catch (e) {
      setErr(/password/i.test(e.message) ? 'Wrong password for this ZIP.' : e.message);
    } finally {
      setBusy('');
    }
  }

  const v = report && VERDICT[report.verdict];
  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        onClick={() => ref.current.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${drag ? 'border-lime bg-lime/5' : 'border-line hover:border-zinc-600'}`}
      >
        <ScanSearch className="mx-auto text-lime" size={34} />
        <p className="mt-2 font-semibold text-white">{file ? file.name : 'Drop a .zip or .tdz to check it'}</p>
        <p className="text-sm text-zinc-500">{file ? fmtBytes(file.size) : 'Scans for zip bombs, Zip Slip, fake extensions and hidden programs before anything is unpacked.'}</p>
        <input ref={ref} type="file" accept=".zip,.tdz,application/zip" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      </div>

      {needPw && (
        <div className="flex gap-2">
          <label className="flex-1 flex items-center gap-2 rounded-xl border border-line bg-ink px-3 py-2">
            <KeyRound size={16} className="text-zinc-500" />
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && unlock()} placeholder={vault ? 'Vault password' : 'ZIP password'} autoComplete="off" className="inp" />
          </label>
          <button onClick={unlock} disabled={!pw || !!busy} className="btn-lime px-4 disabled:opacity-40">Unlock</button>
        </div>
      )}

      {busy && <p className="text-sm text-zinc-400 inline-flex items-center gap-2"><Loader2 size={14} className="animate-spin" />{busy}…</p>}
      {err && <p className="text-sm text-red-400">{err}</p>}

      {report && (
        <>
          <div className={`rounded-2xl border p-4 ${v.c}`}>
            <p className={`flex items-center gap-2 font-semibold ${v.t}`}><v.I size={20} />{v.h}</p>
            <p className="mt-1 text-sm text-zinc-300">{v.d}</p>
            {report.issues.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm">
                {report.issues.map((i, k) => <li key={k} className={i.level === 'danger' ? 'text-red-300' : 'text-amber-200'}>• <b>{i.title}.</b> {i.detail}</li>)}
              </ul>
            )}
            <p className="mt-2 text-xs text-zinc-500">
              {report.entries.filter((e) => !e.dir).length} files · unpacks to {fmtBytes(report.total)}
              {vault ? ' · Vault verified: not changed since it was sealed' : report.encrypted ? (report.zipCrypto ? ' · weak ZipCrypto lock' : ' · AES encrypted') : ''}
            </p>
          </div>
          <ul className="max-h-72 overflow-auto rounded-xl bg-ink p-2 space-y-1">
            {report.entries.filter((e) => !e.dir).map((it, i) => {
              const lvl = it.flags.some(([l]) => l === 'danger') ? 'danger' : it.flags.length ? 'caution' : 'ok';
              return (
                <li key={i} className={`rounded-lg px-2 py-1.5 text-sm ${lvl === 'danger' ? 'bg-red-500/10' : lvl === 'caution' ? 'bg-amber-400/10' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className="truncate flex-1 text-zinc-200" title={it.name}>{it.safeName}</span>
                    <span className="text-xs text-zinc-500">{fmtBytes(it.size)}</span>
                    {canExtract(it)
                      ? <button onClick={() => save(it)} disabled={!!busy} className="text-zinc-400 hover:text-lime disabled:opacity-40" aria-label={`Download ${it.safeName}`}><Download size={15} /></button>
                      : <span className="text-[10px] text-red-300">blocked</span>}
                  </div>
                  {it.flags.map(([l, t], k) => <p key={k} className={`text-xs ${l === 'danger' ? 'text-red-300' : 'text-amber-200'}`}>{t}</p>)}
                </li>
              );
            })}
          </ul>
          <button onClick={saveAll} disabled={!!busy} className="btn-ghost w-full py-3 inline-flex items-center justify-center gap-2 disabled:opacity-40"><FolderOpen size={18} />Extract safe files to a folder</button>
        </>
      )}
    </div>
  );
}
