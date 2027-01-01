import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Download, X } from 'lucide-react';
import { toBytes, fromBytes, num, size, transferSeconds, duration, videoBytes, bitrateFor, directLink } from '../lib/fileMath.js';

// The working part of the calculator pages (programmatic/calculators.js). They start with
// an example filled in, so the prerendered page already shows an answer.
const field = 'mt-1 w-full rounded-xl border border-line bg-ink px-3.5 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-lime';
const value = (s) => { const n = parseFloat(String(s).replace(',', '.')); return n > 0 ? n : NaN; };

const Card = ({ children }) => <div className="rounded-[28px] border border-line bg-surface p-6 md:p-7 space-y-5">{children}</div>;
const Field = ({ label, children }) => <label className="block text-sm text-zinc-400">{label}{children}</label>;
const NumberIn = (p) => <input type="number" inputMode="decimal" min="0" step="any" className={field} {...p} onChange={(e) => p.onChange(e.target.value)} />;
const Pick = ({ options, ...p }) => <select className={field} {...p} onChange={(e) => p.onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
const Answer = ({ label, children, note }) => (
  <div className="rounded-2xl border border-lime/30 bg-lime/[.04] p-5" aria-live="polite">
    <p className="text-sm text-zinc-400">{label}</p>
    <p className="mt-1 font-display text-3xl font-extrabold text-lime">{children || 'Type a number'}</p>
    {note && <p className="mt-2 text-sm text-zinc-400">{note}</p>}
  </div>
);
const Chips = ({ options, active, onPick }) => (
  <div className="flex flex-wrap gap-2">
    {options.map(([v, l]) => <button key={v} type="button" aria-pressed={String(active) === String(v)} onClick={() => onPick(String(v))} className={`rounded-full border px-3 py-1 text-xs ${String(active) === String(v) ? 'border-lime text-lime' : 'border-line text-zinc-300 hover:border-lime'}`}>{l}</button>)}
  </div>
);

function TransferTime() {
  const [n, setN] = useState('1');
  const [unit, setUnit] = useState('GB');
  const [mbps, setMbps] = useState('50');
  const bytes = toBytes(value(n), unit);
  const speed = value(mbps);
  const best = duration(transferSeconds(bytes, speed));
  return (
    <Card>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <Field label="File size"><NumberIn value={n} onChange={setN} /></Field>
        <Field label="Unit"><Pick value={unit} onChange={setUnit} options={['MB', 'GB', 'TB'].map((u) => [u, u])} /></Field>
      </div>
      <Field label="Speed in Mbps (download speed to receive, upload speed to send)"><NumberIn value={mbps} onChange={setMbps} /></Field>
      <Chips active={mbps} onPick={setMbps} options={[[10, '10'], [40, '40'], [50, '50'], [100, '100'], [300, '300'], [1000, '1 Gbps']]} />
      <Answer label="Expect about" note={best && `Perfect connection: ${best}. ${num(speed)} Mbps moves ${num(speed / 8)} MB every second.`}>{best && duration(transferSeconds(bytes, speed, 0.15))}</Answer>
      <p className="text-xs text-zinc-500">The main figure adds 15% for Wi-Fi and network overhead.</p>
    </Card>
  );
}

// Limits are for one file on a free account. Sources are listed under the table on the page.
const FITS = [['iCloud Mail attachment', 20, 'MB'], ['Discord, free account', 20, 'MB'], ['Gmail attachment', 25, 'MB'], ['Tapdrop link, free account', 100, 'MB'], ['Slack', 1, 'GB'], ['Telegram, free account', 2, 'GB'], ['WhatsApp, sent as a document', 2, 'GB']];
function SizeConverter() {
  const [n, setN] = useState('500');
  const [from, setFrom] = useState('MB');
  const bytes = toBytes(value(n), from);
  const to = from === 'GB' ? 'MB' : 'GB';
  return (
    <Card>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <Field label="Size"><NumberIn value={n} onChange={setN} /></Field>
        <Field label="Unit"><Pick value={from} onChange={setFrom} options={['KB', 'MB', 'GB', 'TB'].map((u) => [u, u])} /></Field>
      </div>
      <Answer label={`In ${to}`} note={bytes ? `Counted the 1,024 way, as Windows does: ${num(fromBytes(toBytes(value(n), from, 1024), to, 1024), 4)} ${to}.` : ''}>{bytes ? `${num(fromBytes(bytes, to), 4)} ${to}` : ''}</Answer>
      <div>
        <p className="text-sm font-semibold text-white">Will a file this size fit?</p>
        <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-sm text-zinc-300 sm:grid-cols-2">
          {FITS.map(([name, max, u]) => {
            const ok = bytes <= toBytes(max, u);
            return <li key={name} className="flex items-start gap-2">{ok ? <Check size={16} className="mt-0.5 shrink-0 text-lime" aria-label="Fits" /> : <X size={16} className="mt-0.5 shrink-0 text-zinc-500" aria-label="Too big" />}<span>{name} <span className="text-zinc-500">({max} {u})</span></span></li>;
          })}
        </ul>
      </div>
    </Card>
  );
}

const QUALITY = [['5', '720p, 5 Mbps'], ['8', '1080p, 8 Mbps'], ['16', '1440p, 16 Mbps'], ['40', '4K, 40 Mbps']];
function VideoSize() {
  const [min, setMin] = useState('3');
  const [mbps, setMbps] = useState('8');
  const [max, setMax] = useState('100');
  const secs = value(min) * 60;
  const bytes = videoBytes(secs, value(mbps), 128);
  const fit = bitrateFor(toBytes(value(max), 'MB'), secs, 128);
  return (
    <Card>
      <Field label="Length in minutes"><NumberIn value={min} onChange={setMin} /></Field>
      <Field label="Video bitrate in Mbps"><NumberIn value={mbps} onChange={setMbps} /></Field>
      <Chips active={mbps} onPick={setMbps} options={QUALITY} />
      <Answer label="File size" note="Includes stereo sound at 128 kbps.">{bytes ? size(bytes) : ''}</Answer>
      <Field label="Or: make it fit under this many MB"><NumberIn value={max} onChange={setMax} /></Field>
      <p className="text-sm text-zinc-300" aria-live="polite">{Number.isFinite(fit) ? (fit > 0 ? <>Export at <strong className="text-lime">{num(fit, 1)} Mbps</strong> or lower.{fit < 2 && ' That will look soft at 1080p, so drop to 720p or trim the clip.'}</> : 'Too small for a clip this long. Trim it first.') : 'Type a length and a size.'}</p>
    </Card>
  );
}

function DirectLink() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const out = text.trim() ? directLink(text) : null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(out.url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* the address is on screen to copy by hand */ }
  };
  return (
    <Card>
      <Field label="Paste a Google Drive, Dropbox, SharePoint or GitHub file link"><input className={field} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://drive.google.com/file/d/…/view" spellCheck={false} autoComplete="off" /></Field>
      <div aria-live="polite">
        {!out && <p className="flex items-center gap-2 text-sm text-zinc-500"><ArrowRight size={14} />The direct link shows up here.</p>}
        {out?.error && <p className="text-sm text-amber-400">{out.error}</p>}
        {out?.url && (
          <div className="rounded-2xl border border-lime/30 bg-lime/[.04] p-5">
            <p className="text-sm text-zinc-400">{out.service}, direct link</p>
            <p className="mt-1 break-all font-mono text-sm text-white">{out.url}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={copy} className="btn-lime">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy'}</button>
              <a href={out.url} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost"><Download size={14} />Test it</a>
            </div>
            {out.note && <p className="mt-3 text-sm text-zinc-400">{out.note}</p>}
          </div>
        )}
      </div>
      <p className="text-xs text-zinc-500">Runs in your browser. The link you paste is not sent to us.</p>
    </Card>
  );
}

const CALCS = { time: TransferTime, size: SizeConverter, video: VideoSize, direct: DirectLink };
export default function Calculator({ id }) {
  const Calc = CALCS[id];
  return <Calc />;
}
