import React, { useEffect, useRef, useState } from 'react';
import { Lock, KeyRound, Flame, Timer, Copy, Check, Share2, Paperclip, X, Loader2, Download, ShieldCheck, MessageCircle, Puzzle } from 'lucide-react';
import { Section, Faq, fmtBytes } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { SECRET } from './content.js';
import { createSecret, openSecret, keyFromHash, EXPIRY, MAX_TEXT, MAX_FILE } from '../lib/secret.js';

const SAFETY_ICONS = [Lock, KeyRound, Flame, Timer];

// ---------- /secret: make a secret + explain the feature ----------
export function SecretPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_80%_0%,rgba(198,255,0,.13),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-14 grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <nav className="text-xs text-zinc-500 mb-4" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-white">Home</Link> / <span className="text-zinc-300">Send a secret</span>
            </nav>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-zinc-300"><Flame size={12} className="text-lime" />Free · no sign-up · self-destructs</p>
            <h1 className="mt-4 font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">Send a secret that disappears after reading</h1>
            <p className="mt-5 text-lg text-zinc-400">Type a message, get a link, send it. Your friend opens it once, then it is gone forever. Nobody else can read it. Not even us.</p>
            <ul className="mt-6 space-y-2 text-zinc-200">
              <li className="flex gap-2"><Check className="text-lime shrink-0" size={20} />Opens one time only, then it is deleted</li>
              <li className="flex gap-2"><Check className="text-lime shrink-0" size={20} />Locked in your browser before it is sent</li>
              <li className="flex gap-2"><Check className="text-lime shrink-0" size={20} />No account for you or for them</li>
            </ul>
          </div>
          <SecretForm />
        </div>
      </section>

      <Section eyebrow="How it works" title="Three steps. Then poof.">
        <ol className="grid gap-4 md:grid-cols-3">
          {SECRET.steps.map((s, i) => (
            <li key={s.t} className="rounded-3xl border border-line bg-surface p-7">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-lime font-display font-extrabold text-ink">{i + 1}</span>
              <h3 className="mt-5 font-display text-xl font-bold text-white">{s.t}</h3>
              <p className="mt-2 text-zinc-400">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Why it is safe" title="We keep the box. You keep the key." sub="Think of a locked box. Tapdrop only ever holds the locked box. The key is hidden inside your link, so only the person with the link can open it.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECRET.safety.map((c, i) => {
            const Icon = SAFETY_ICONS[i];
            return (
              <div key={c.t} className="rounded-2xl border border-line bg-surface p-5">
                <Icon className="text-lime" size={22} />
                <h3 className="mt-3 font-semibold text-white">{c.t}</h3>
                <p className="mt-2 text-sm text-zinc-400">{c.d}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Who it is for" title="Anyone with something to keep quiet">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECRET.audiences.map((a) => (
            <div key={a.t} className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-semibold text-white">{a.t}</h3>
              <p className="mt-2 text-sm text-zinc-400">{a.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Use it for" title="Little secrets people send every day">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECRET.uses.map((u) => (
            <div key={u.t} className="rounded-2xl border border-line bg-surface p-5">
              <p className="font-semibold text-white">{u.t}</p>
              <p className="text-sm text-zinc-400 mt-1">{u.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Faq items={SECRET.faq} title="Secret questions (not so secret answers)" />

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-3xl border border-line bg-surface p-8 md:p-12 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white">Got a secret? Send it the safe way.</h2>
          <a href="#make" className="btn-lime mt-6 px-6 py-3" onClick={(e) => { e.preventDefault(); document.getElementById('secret-text')?.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Type your secret 🤫</a>
        </div>
      </section>
    </>
  );
}

function SecretForm() {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [expiry, setExpiry] = useState('7d');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [made, setMade] = useState(null);
  const fileRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try { setMade(await createSecret({ text, file, expiry })); setText(''); setFile(null); }
    catch (x) { setErr(x.message || 'Something went wrong. Try again.'); }
    setBusy(false);
  };

  if (made) return <SecretMade made={made} onAgain={() => setMade(null)} />;

  return (
    <form id="make" onSubmit={submit} className="rounded-[28px] border border-line bg-surface p-6">
      <label htmlFor="secret-text" className="block font-display text-xl font-bold text-white">Type your secret 🤫</label>
      <textarea
        id="secret-text"
        className="inp-box mt-3 min-h-[170px] resize-y"
        placeholder="Like a Wi-Fi password, a door code or a surprise plan…"
        value={text}
        maxLength={MAX_TEXT}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {file ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-zinc-200 max-w-full">
            <Paperclip size={14} className="text-lime shrink-0" /><span className="truncate">{file.name}</span><span className="text-zinc-500 shrink-0">{fmtBytes(file.size)}</span>
            <button type="button" aria-label="Remove file" onClick={() => setFile(null)} className="text-zinc-500 hover:text-white"><X size={14} /></button>
          </span>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-lime">
            <Paperclip size={14} />Add a small file (up to {fmtBytes(MAX_FILE)})
          </button>
        )}
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => {
          const f = e.target.files?.[0]; e.target.value = '';
          if (!f) return;
          if (f.size > MAX_FILE) { setErr(`That file is too big. Secrets can carry files up to ${fmtBytes(MAX_FILE)}.`); return; }
          setErr(''); setFile(f);
        }} />
        <span className="text-xs text-zinc-600">{text.length.toLocaleString()} / {MAX_TEXT.toLocaleString()}</span>
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm text-zinc-400 mb-2">If nobody opens it, self-destruct in:</legend>
        <div className="flex flex-wrap gap-2">
          {EXPIRY.map((o) => (
            <label key={o.id} className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm ${expiry === o.id ? 'border-lime bg-lime/10 text-white' : 'border-line text-zinc-400 hover:text-white'}`}>
              <input type="radio" name="expiry" value={o.id} checked={expiry === o.id} onChange={() => setExpiry(o.id)} className="sr-only" />{o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <button className="btn-lime mt-6 w-full py-3 text-base" disabled={busy || (!text.trim() && !file)}>
        {busy ? <><Loader2 size={16} className="animate-spin" />Locking it up…</> : <><Lock size={16} />Get a secret link</>}
      </button>
      {err && <p className="mt-3 text-sm text-red-400" role="alert">{err}</p>}
      <p className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500"><ShieldCheck size={13} className="text-lime" />Locked on your device with AES-256. We never see the key.</p>
    </form>
  );
}

function SecretMade({ made, onAgain }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(made.url); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const until = EXPIRY.find((e) => Math.abs(made.expiresAt - Date.now() - e.ms) < 60e3)?.label;
  return (
    <div className="rounded-[28px] border border-lime/50 bg-surface p-6" aria-live="polite">
      <p className="text-4xl">🎉</p>
      <h2 className="mt-2 font-display text-2xl font-bold text-white">Your secret link is ready.</h2>
      <p className="mt-1 text-zinc-400">Share it. It disappears after one read.</p>
      <div className="mt-5 flex items-center gap-2 rounded-2xl border border-line bg-ink p-2 pl-4">
        <input readOnly value={made.url} onFocus={(e) => e.target.select()} className="inp text-zinc-200" aria-label="Your secret link" />
        <button onClick={copy} className="btn-lime px-4 py-2 shrink-0">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="btn-ghost" href={`https://wa.me/?text=${encodeURIComponent('I sent you a secret 🤫 It can be opened only once: ' + made.url)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} />WhatsApp</a>
        {typeof navigator !== 'undefined' && navigator.share && <button className="btn-ghost" onClick={() => navigator.share({ url: made.url, title: 'A secret for you 🤫' }).catch(() => {})}><Share2 size={14} />Share</button>}
        <button className="btn-ghost" onClick={onAgain}>Make another</button>
      </div>
      <ul className="mt-5 space-y-1.5 text-sm text-zinc-400">
        <li>🙈 Do not open it yourself. That would use up the one read.</li>
        {until && <li>⏳ If nobody opens it, it self-destructs in {until}.</li>}
        <li>🔑 The key is inside the link, so send the whole link.</li>
      </ul>
    </div>
  );
}

// ---------- /secret/:id#key=… : read once ----------
export function SecretRead({ id }) {
  const [key] = useState(() => keyFromHash());
  const [state, setState] = useState({ status: key ? 'ready' : 'badkey' });
  const [copied, setCopied] = useState(false);
  const [fileUrl, setFileUrl] = useState('');

  useEffect(() => {
    document.title = 'Someone sent you a secret 🤫 · Tapdrop';
    document.querySelector('meta[name=robots]')?.setAttribute('content', 'noindex, nofollow');
  }, []);
  useEffect(() => {
    if (!state.file) return;
    const u = URL.createObjectURL(state.file); setFileUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [state.file]);

  const reveal = async () => {
    setState({ status: 'opening' });
    const r = await openSecret(id, key);
    // The key has done its job; take it out of the address bar and history.
    if (r.status === 'ok' || r.status === 'gone') window.history.replaceState({}, '', window.location.pathname);
    setState(r);
  };

  const { status } = state;
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 md:py-24 text-center">
      {(status === 'ready' || status === 'opening') && (
        <>
          <p className="text-6xl">🤫</p>
          <h1 className="mt-4 font-display text-3xl md:text-5xl font-extrabold text-white">Someone sent you a secret</h1>
          <p className="mt-4 text-lg text-zinc-400">You can read it only once. When you open it, it gets deleted forever.</p>
          <button onClick={reveal} disabled={status === 'opening'} className="btn-lime mt-8 px-7 py-3.5 text-base">
            {status === 'opening' ? <><Loader2 size={16} className="animate-spin" />Unlocking…</> : <><KeyRound size={16} />Show me the secret</>}
          </button>
          <p className="mt-4 text-xs text-zinc-500">Make sure nobody is peeking at your screen. 👀</p>
        </>
      )}

      {status === 'ok' && (
        <>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime">Here is your secret 👇</p>
          {state.text && (
            <div className="mt-5 rounded-3xl border border-lime/50 bg-surface p-6 md:p-8 text-left">
              <p className="whitespace-pre-wrap break-words text-xl md:text-2xl text-white leading-relaxed">{state.text}</p>
            </div>
          )}
          {state.file && fileUrl && (
            <div className="mt-4 rounded-3xl border border-line bg-surface p-5 text-left">
              {state.file.type.startsWith('image/') && <img src={fileUrl} alt={state.file.name} className="mb-4 max-h-80 mx-auto rounded-xl" />}
              <a href={fileUrl} download={state.file.name} className="btn-ghost"><Download size={14} />Save {state.file.name} ({fmtBytes(state.file.size)})</a>
            </div>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {state.text && <button className="btn-lime" onClick={async () => { await navigator.clipboard.writeText(state.text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy it'}</button>}
          </div>
          <div className="mt-8 rounded-2xl border border-line p-4 text-sm text-zinc-400">
            <p className="flex items-center justify-center gap-2 font-semibold text-white"><Flame size={16} className="text-lime" />This message will now be deleted.</p>
            <p className="mt-1">It is already gone from our servers. Copy it now if you need it. Once you leave this page, nobody can open it again.</p>
          </div>
          <Link to="/secret" className="mt-8 inline-block text-sm text-zinc-400 hover:text-lime underline">Send a secret of your own</Link>
        </>
      )}

      {status === 'gone' && (
        <>
          <p className="text-6xl">🔒</p>
          <h1 className="mt-4 font-display text-3xl md:text-5xl font-extrabold text-white">Too late! This secret is gone.</h1>
          <p className="mt-4 text-lg text-zinc-400">It was already read, or its timer ran out. Secrets open only once, then they vanish for good.</p>
          <Link to="/secret" className="btn-lime mt-8 px-6 py-3">Send your own secret 🤫</Link>
        </>
      )}

      {status === 'badkey' && (
        <>
          <Puzzle className="mx-auto text-zinc-500" size={48} />
          <h1 className="mt-4 font-display text-3xl md:text-4xl font-extrabold text-white">This link is missing a piece</h1>
          <p className="mt-4 text-lg text-zinc-400">The secret key at the end of the link is missing or broken. Ask the sender to copy the whole link again. Do not worry, the secret was not opened.</p>
          <Link to="/secret" className="btn-ghost mt-8">What is Send a Secret?</Link>
        </>
      )}

      {status === 'error' && (
        <>
          <p className="text-6xl">📡</p>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-white">We could not reach the secret</h1>
          <p className="mt-4 text-lg text-zinc-400">Check your internet and try again. The secret has not been opened yet.</p>
          <button onClick={reveal} className="btn-lime mt-8">Try again</button>
        </>
      )}
    </section>
  );
}
