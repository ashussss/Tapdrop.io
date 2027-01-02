import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Lock, Eye, Timer, Link2, Copy, Check, Download, RefreshCw, Search } from 'lucide-react';
import { cleanSlug, slugTaken, dropStats } from '../lib/store.js';
import { SITE_URL } from './content.js';

// Five small, fully client-side tools that live in the footer.
// Each works on its own; the view tracker reads the public link API.

const TOOLS = [
  { id: 'qr', label: 'QR code', icon: QrCode },
  { id: 'password', label: 'Password', icon: Lock },
  { id: 'tracker', label: 'View tracker', icon: Eye },
  { id: 'expiry', label: 'Link expiry', icon: Timer },
  { id: 'slug', label: 'Custom link name', icon: Link2 }
];

const origin = () => (typeof window !== 'undefined' ? window.location.origin : SITE_URL);

function useCopy() {
  const [done, setDone] = useState(false);
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      t.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 1500);
  };
  return [done, copy];
}

function CopyBtn({ text, disabled }) {
  const [done, copy] = useCopy();
  return (
    <button type="button" disabled={disabled || !text} onClick={() => copy(text)} className="btn-lime shrink-0 disabled:opacity-40 disabled:pointer-events-none">
      {done ? <Check size={14} /> : <Copy size={14} />}{done ? 'Copied' : 'Copy'}
    </button>
  );
}

const input = 'w-full rounded-xl border border-line bg-ink px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-lime';

// ---------- QR code generator ----------
function QrTool() {
  const [text, setText] = useState(SITE_URL);
  const [fg, setFg] = useState('#0A0A0C');
  const [bg, setBg] = useState('#FFFFFF');
  const [size, setSize] = useState(512);
  const [src, setSrc] = useState('');
  const [svg, setSvg] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    const v = text.trim();
    if (!v) { setSrc(''); setSvg(''); setErr(''); return; }
    let alive = true;
    const opts = { width: size, margin: 2, errorCorrectionLevel: 'M', color: { dark: fg, light: bg } };
    Promise.all([QRCode.toDataURL(v, opts), QRCode.toString(v, { ...opts, type: 'svg' })])
      .then(([png, s]) => { if (alive) { setSrc(png); setSvg(s); setErr(''); } })
      .catch(() => { if (alive) { setSrc(''); setSvg(''); setErr('That text is too long for a QR code.'); } });
    return () => { alive = false; };
  }, [text, fg, bg, size]);
  const svgHref = svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : '';
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_auto] items-start">
      <div className="space-y-3">
        <label className="block text-xs text-zinc-500">Link or text
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1500} className={`${input} mt-1 resize-none`} placeholder="https://…" />
        </label>
        <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
          <label className="flex items-center gap-2">Dots <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-7 w-9 rounded bg-transparent" /></label>
          <label className="flex items-center gap-2">Background <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-7 w-9 rounded bg-transparent" /></label>
          <label className="flex items-center gap-2">Size
            <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="rounded-lg border border-line bg-ink px-2 py-1 text-white">
              {[256, 512, 1024, 2048].map((s) => <option key={s} value={s}>{s}px</option>)}
            </select>
          </label>
        </div>
        {err && <p className="text-sm text-red-400">{err}</p>}
        <div className="flex flex-wrap gap-2">
          <a href={src || undefined} download="tapdrop-qr.png" className={`btn-lime ${src ? '' : 'opacity-40 pointer-events-none'}`}><Download size={14} />PNG</a>
          <a href={svgHref || undefined} download="tapdrop-qr.svg" className={`btn-ghost ${svgHref ? '' : 'opacity-40 pointer-events-none'}`}><Download size={14} />SVG</a>
        </div>
      </div>
      <div className="grid place-items-center rounded-2xl border border-line p-2 w-40 h-40 mx-auto" style={{ background: bg }}>
        {src ? <img src={src} alt="Generated QR code" className="w-full h-full" /> : <QrCode className="text-zinc-400" />}
      </div>
    </div>
  );
}

// ---------- Password generator + strength ----------
const SETS = { lower: 'abcdefghijkmnopqrstuvwxyz', upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ', num: '23456789', sym: '!@#$%&*?-_+=' };
function genPassword(len, opt) {
  const pool = Object.keys(SETS).filter((k) => opt[k]).map((k) => SETS[k]).join('') || SETS.lower;
  const r = crypto.getRandomValues(new Uint32Array(len));
  return Array.from(r, (x) => pool[x % pool.length]).join('');
}
export function strength(pw) {
  if (!pw) return { score: 0, label: 'Type or generate one', bits: 0 };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 20;
  const bits = Math.round(pw.length * Math.log2(pool || 1));
  const score = bits < 28 ? 1 : bits < 45 ? 2 : bits < 64 ? 3 : 4;
  return { score, bits, label: ['', 'Weak', 'Okay', 'Strong', 'Very strong'][score] };
}
function PasswordTool() {
  const [len, setLen] = useState(14);
  const [opt, setOpt] = useState({ lower: true, upper: true, num: true, sym: false });
  const [pw, setPw] = useState(() => (typeof window !== 'undefined' ? genPassword(14, { lower: true, upper: true, num: true, sym: false }) : ''));
  useEffect(() => { setPw(genPassword(len, opt)); }, [len, opt]);
  const s = strength(pw);
  const colors = ['bg-zinc-700', 'bg-red-500', 'bg-amber-400', 'bg-lime', 'bg-lime'];
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={pw} onChange={(e) => setPw(e.target.value)} className={`${input} font-mono`} aria-label="Password" spellCheck={false} />
        <button type="button" onClick={() => setPw(genPassword(len, opt))} className="btn-ghost shrink-0" aria-label="New password"><RefreshCw size={14} /></button>
        <CopyBtn text={pw} />
      </div>
      <div>
        <div className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${s.score >= i ? colors[s.score] : 'bg-zinc-800'}`} />)}</div>
        <p className="mt-1.5 text-xs text-zinc-500">{s.label}{s.bits ? ` · about ${s.bits} bits` : ''}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
        <label className="flex items-center gap-2">Length <input type="range" min={6} max={40} value={len} onChange={(e) => setLen(Number(e.target.value))} className="accent-[#C6FF00]" /> <span className="w-5 text-white">{len}</span></label>
        {[['lower', 'a-z'], ['upper', 'A-Z'], ['num', '0-9'], ['sym', '!@#']].map(([k, l]) => (
          <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={opt[k]} onChange={(e) => setOpt({ ...opt, [k]: e.target.checked })} className="accent-[#C6FF00]" />{l}</label>
        ))}
      </div>
      <p className="text-xs text-zinc-500">Generated in your browser, never sent anywhere. Use it to lock a Tapdrop link: paste it in the Password field when you upload.</p>
    </div>
  );
}

// ---------- View tracker ----------
export function slugFromInput(v = '') {
  const t = v.trim();
  const m = t.match(/\/d\/([^/?#\s]+)/);
  const name = m ? m[1] : t;
  try { return cleanSlug(decodeURIComponent(name)); } catch { return cleanSlug(name); }
}
const ago = (ms) => {
  if (!ms) return 'never';
  const s = Math.max(1, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} days ago`;
};
function TrackerTool() {
  const [v, setV] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const check = async (e) => {
    e.preventDefault();
    const slug = slugFromInput(v);
    if (slug.length < 3) { setState({ status: 'error', msg: 'Paste a Tapdrop link like tapdrop.me/d/your-name.' }); return; }
    setState({ status: 'loading' });
    try {
      const r = await dropStats(slug);
      if (r.status === 'missing') return setState({ status: 'error', msg: `No link called "${slug}" was found.` });
      if (r.status !== 'ok') return setState({ status: 'error', msg: r.msg || 'Could not check that link right now.' });
      setState({ status: 'ok', slug, d: r.d });
    } catch {
      setState({ status: 'error', msg: 'Could not reach Tapdrop. Check your connection and try again.' });
    }
  };
  const d = state.d;
  return (
    <div className="space-y-4">
      <form onSubmit={check} className="flex gap-2">
        <input value={v} onChange={(e) => setV(e.target.value)} className={input} placeholder={`${origin().replace(/^https?:\/\//, '')}/d/your-link`} aria-label="Tapdrop link" />
        <button className="btn-lime shrink-0" disabled={state.status === 'loading'}><Search size={14} />{state.status === 'loading' ? 'Checking' : 'Check'}</button>
      </form>
      {state.status === 'error' && <p className="text-sm text-red-400">{state.msg}</p>}
      {state.status === 'ok' && (
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ['Status', d.expired ? 'Expired' : d.hasPassword ? 'Live · locked' : 'Live'],
            ['Opens', d.expired ? '—' : `${d.views || 0}${d.maxViews ? ` / ${d.maxViews}` : ''}`],
            ...(d.maxDownloads ? [['Downloads', `${d.downloadCount || 0} / ${d.maxDownloads}`]] : []),
            ['Last opened', d.expired ? '—' : ago(d.lastViewedAt)],
            ['Expires', d.expired ? 'Already' : d.expiresAt ? new Date(d.expiresAt).toLocaleDateString() : 'Never']
          ].map(([k, val]) => (
            <div key={k} className="rounded-xl border border-line bg-ink p-3">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">{k}</p>
              <p className="mt-1 font-display text-lg font-bold text-white">{val}</p>
            </div>
          ))}
          {d.title && <p className="sm:col-span-4 text-xs text-zinc-500 truncate">“{d.title}” · {origin()}/d/{state.slug}</p>}
        </div>
      )}
      {state.status === 'idle' && <p className="text-xs text-zinc-500">Paste any Tapdrop link to see how many times it was opened and when. Checking does not count as an open.</p>}
    </div>
  );
}

// ---------- Expiry calculator ----------
const pad = (n) => String(n).padStart(2, '0');
const toLocalInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
function ExpiryTool() {
  const [at, setAt] = useState(() => toLocalInput(new Date(Date.now() + 7 * 864e5)));
  const [opens, setOpens] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const target = new Date(at).getTime();
  const left = Number.isFinite(target) ? target - now : NaN;
  const parts = useMemo(() => {
    if (!(left > 0)) return null;
    const s = Math.floor(left / 1000);
    return [[Math.floor(s / 86400), 'days'], [Math.floor((s % 86400) / 3600), 'hrs'], [Math.floor((s % 3600) / 60), 'min'], [s % 60, 'sec']];
  }, [left]);
  const quick = (days) => setAt(toLocalInput(new Date(Date.now() + days * 864e5)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[['1 hour', 1 / 24], ['1 day', 1], ['7 days', 7], ['30 days', 30]].map(([l, d]) => (
          <button key={l} type="button" onClick={() => quick(d)} className="rounded-full border border-line px-3 py-1 text-xs text-zinc-300 hover:border-lime hover:text-lime">{l}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-zinc-500">Link dies at
          <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className={`${input} mt-1 [color-scheme:dark]`} />
        </label>
        <label className="text-xs text-zinc-500">…or after this many opens (optional)
          <input type="number" min={1} max={100000} value={opens} onChange={(e) => setOpens(e.target.value.replace(/\D/g, '').slice(0, 6))} className={`${input} mt-1`} placeholder="e.g. 25" />
        </label>
      </div>
      {parts ? (
        <div className="flex flex-wrap items-end gap-3">
          {parts.map(([n, l]) => (
            <div key={l} className="rounded-xl border border-line bg-ink px-3 py-2 text-center min-w-[64px]">
              <p className="font-display text-2xl font-extrabold text-lime tabular-nums">{n}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">{l}</p>
            </div>
          ))}
          <p className="text-xs text-zinc-500 pb-1">until {new Date(target).toLocaleString()}{opens ? `, or after ${opens} opens, whichever is first` : ''}.</p>
        </div>
      ) : (
        <p className="text-sm text-amber-400">{Number.isFinite(target) ? 'That time has already passed. Pick a time in the future.' : 'Pick a date and time.'}</p>
      )}
      <p className="text-xs text-zinc-500">Set the same values in “Link rules” when you upload and the link switches itself off on time.</p>
    </div>
  );
}

// ---------- Custom link name ----------
function SlugTool() {
  const [raw, setRaw] = useState('');
  const slug = cleanSlug(raw);
  const [state, setState] = useState('idle');
  useEffect(() => {
    if (slug.length < 3) { setState('idle'); return; }
    setState('checking');
    let alive = true;
    const t = setTimeout(async () => {
      try { const taken = await slugTaken(slug); if (alive) setState(taken ? 'taken' : 'free'); }
      catch { if (alive) setState('unknown'); }
    }, 400);
    return () => { alive = false; clearTimeout(t); };
  }, [slug]);
  const url = `${origin()}/d/${slug || 'your-name'}`;
  const msg = {
    idle: ['text-zinc-500', 'Use 3 to 48 letters, numbers or dashes.'],
    checking: ['text-zinc-400', 'Checking…'],
    free: ['text-lime', 'Available. Use it in the “Link name” field when you upload.'],
    taken: ['text-red-400', 'Already taken. Try adding a word or a year.'],
    unknown: ['text-zinc-400', 'Could not check right now, it will be checked again on upload.']
  }[state];
  return (
    <div className="space-y-4">
      <input value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={80} className={input} placeholder="Acme Proposal March" aria-label="Link name" />
      <div className="flex gap-2 items-center rounded-xl border border-line bg-ink px-3.5 py-2.5">
        <Link2 size={14} className="text-zinc-500 shrink-0" />
        <span className="font-mono text-sm text-zinc-300 truncate flex-1">{url}</span>
        <CopyBtn text={url} disabled={state !== 'free'} />
      </div>
      <p className={`text-xs ${msg[0]}`}>{msg[1]}</p>
    </div>
  );
}

const PANELS = { qr: QrTool, password: PasswordTool, tracker: TrackerTool, expiry: ExpiryTool, slug: SlugTool };

export default function FooterTools() {
  const [tab, setTab] = useState('qr');
  const Panel = PANELS[tab];
  return (
    <div id="tools" className="rounded-[28px] border border-line bg-surface p-5 md:p-7 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">Free tools</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-white">Try the link controls right here</h2>
        </div>
        <p className="text-xs text-zinc-500">No sign-up. Runs in your browser.</p>
      </div>
      <div role="tablist" className="flex gap-2 overflow-x-auto pb-1 mb-5 -mx-1 px-1">
        {TOOLS.map(({ id, label, icon: I }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition ${tab === id ? 'border-lime bg-lime text-ink font-semibold' : 'border-line text-zinc-300 hover:border-zinc-500'}`}>
            <I size={14} />{label}
          </button>
        ))}
      </div>
      <div role="tabpanel"><Panel /></div>
    </div>
  );
}
