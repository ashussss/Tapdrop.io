import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, Mic, Images, X, Lock, Clock, Eye, Link2, Copy, Check, ExternalLink, Square, Share2, Loader2, FileIcon, CalendarClock, Flame, Hash, Download, Infinity as InfinityIcon, IndianRupee, User, MessageCircle, Sparkles, Type, StickyNote } from 'lucide-react';
import { useAuth, authError } from '../lib/auth.jsx';
import { createDrop, cleanSlug, slugTaken, linkFor, FILE_LIMIT, GUEST_LIMIT, quotaFor, storageUsed, isCloud } from '../lib/store.js';
import { Link } from '../lib/router.jsx';
import { Qr } from './ui.jsx';
import { useLang } from '../i18n/index.jsx';
import { auth } from '../lib/firebase.js';
import { suggest, useAiOn } from '../lib/suggest.js';
import { PRICE_PRESETS, MAX_PRICE_INR, FEE_PCT, split, fmtInr, fmtPrice, validUpi, cleanPrice, contactLink, savedSeller, saveSeller } from '../lib/paid.js';

const EXPIRY = [
  ['never', 'Never'], ['1h', '1 hour'], ['1d', '1 day'], ['7d', '7 days'], ['30d', '30 days']
];
const EXP_MS = { '1h': 3600e3, '1d': 864e5, '7d': 6048e5, '30d': 2592e6 };

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in the viewer's own time zone.
const toLocalInput = (ms) => {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60e3);
  return d.toISOString().slice(0, 16);
};
export const fmtWhen = (ms, locale) => new Date(ms).toLocaleString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function UploadWidget({ initialTab = 'upload', accept, compact = false, initialFiles }) {
  const { user, isPro, google, login, signup } = useAuth();
  const { t, to, size, locale } = useLang();
  const [tab, setTab] = useState(initialTab);
  const [files, setFiles] = useState(() => initialFiles || []);
  const [drag, setDrag] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [thinking, setThinking] = useState(false);
  const aiOn = useAiOn(files.length > 0 && tab !== 'voice');
  const filesNow = useRef(files);
  filesNow.current = files;
  const [password, setPassword] = useState('');
  const [expiry, setExpiry] = useState('never');
  const [maxViews, setMaxViews] = useState('');
  const [unlock, setUnlock] = useState(''); // "" = opens right away
  // Download limit: 'none' (anyone, any number of times), 'once' (burn link) or 'some' (pick a number).
  const [dlMode, setDlMode] = useState('none');
  const [dlCount, setDlCount] = useState('5');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [askAuth, setAskAuth] = useState(false);
  const [sell, setSell] = useState(false);
  const [price, setPrice] = useState('99');
  const [seller, setSeller] = useState({ sellerUpi: '', sellerName: '', sellerContact: '' });
  useEffect(() => { setSeller(savedSeller()); }, []);
  useEffect(() => { if (user?.name) setSeller((s) => (s.sellerName ? s : { ...s, sellerName: user.name })); }, [user?.name]);
  const inputRef = useRef();

  // Paste screenshots / files with Ctrl+V
  useEffect(() => {
    const onPaste = (e) => {
      if (result || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const pasted = [...(e.clipboardData?.files || [])];
      if (pasted.length) { e.preventDefault(); add(pasted); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const add = (list) => {
    setErr('');
    let arr = [...list];
    if (tab === 'album') arr = arr.filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    setFiles((prev) => (tab === 'upload' && !compact ? [...prev, ...arr] : [...prev, ...arr]));
  };

  const total = files.reduce((a, f) => a + f.size, 0);
  const quota = quotaFor(isPro);
  const overFree = total > quota;
  const overPro = files.some((f) => f.size > FILE_LIMIT);

  // Fills in title, note and link name. The person can change them before making the link.
  async function askAi() {
    if (thinking) return;
    setErr('');
    if (!user && !auth?.currentUser) return setAskAuth('ai');
    setAskAuth(false);
    setThinking(true);
    try {
      const s = await suggest(files);
      // If a picked name is taken, a number at the end usually is not.
      let slug = cleanSlug(s.slug);
      if (slug.length < 3) slug = '';
      for (let i = 2; slug && i < 6 && (await slugTaken(slug)); i++) slug = `${cleanSlug(s.slug)}-${i}`;
      if (filesNow.current !== files) return; // other files by now
      setTitle(s.title); setNote(s.note);
      if (slug) setName(slug);
    } catch (e) {
      setErr(e.code === 'limit' ? t('That is a lot of suggestions. Try again in an hour.') : t('No suggestion this time. You can type your own.'));
    } finally {
      setThinking(false);
    }
  }

  async function publish(skipAuth = false) {
    if (busy) return;
    setErr('');
    if (!files.length) return setErr(t('Add a file first.'));
    if (overPro) return setErr(t('Each file can be at most {max} for now.', { max: size(FILE_LIMIT) }));
    if (overFree) return setErr(t('Your {plan} plan holds {quota} in total. This upload is {size}.', { plan: isPro ? 'Pro' : t('Free'), quota: size(quota), size: size(total) }));
    let paid = null;
    if (sell) {
      const priceInr = cleanPrice(price);
      if (!priceInr) return setErr(t('Set a price in whole rupees, from ₹1 to {max}.', { max: fmtInr(MAX_PRICE_INR) }));
      if (!validUpi(seller.sellerUpi)) return setErr(t('Enter the UPI ID you want to be paid on, like yourname@okaxis.'));
      if (seller.sellerContact.trim() && !contactLink(seller.sellerContact)) return setErr(t('For buyer contact, enter an email address or a WhatsApp number, or leave it empty.'));
      paid = { priceInr, sellerUpi: seller.sellerUpi.trim(), sellerName: seller.sellerName, sellerContact: seller.sellerContact };
    }
    const signedIn = user || auth?.currentUser;
    if (!signedIn && !skipAuth) return setAskAuth(true);
    setAskAuth(false);
    if (paid && !signedIn) return setErr(t('Sign in to sell a file. Your account is where you see who paid.'));
    if (!user && total > GUEST_LIMIT) return setErr(t('Without an account a link can hold {max}. Sign in free to use your {quota} of storage.', { max: size(GUEST_LIMIT), quota: size(quota) }));
    if (signedIn) {
      try {
        const used = await storageUsed();
        if (used + total > quota) {
          const sizes = { used: size(used), quota: size(quota), size: size(total) };
          return setErr(isPro
            ? t('You are using {used} of your {quota}. This upload needs {size} more. Delete old links or upgrade.', sizes)
            : t('You are using {used} of your {quota}. This upload needs {size} more. Delete old links or upgrade to Pro (10 GB).', sizes));
        }
      } catch { /* if the check fails, let the upload try */ }
    }
    const unlocksAt = unlock ? new Date(unlock).getTime() : null;
    if (unlocksAt && unlocksAt <= Date.now() + 60e3) return setErr(t('That time has already passed. Pick a time later than now, or leave it empty.'));
    const expiresAt = EXP_MS[expiry] ? Date.now() + EXP_MS[expiry] : null;
    if (unlocksAt && expiresAt && expiresAt <= unlocksAt) return setErr(t('This link would expire before it opens. Pick a longer "Expires" time.'));
    const maxDownloads = dlMode === 'once' ? 1 : dlMode === 'some' ? Math.floor(Number(dlCount)) : null;
    if (dlMode === 'some' && !(maxDownloads >= 1 && maxDownloads <= 10000)) return setErr(t('Type how many downloads you want to allow (a number from 1 to 10000).'));
    let slug = cleanSlug(name);
    if (name && slug.length < 3) return setErr(t('Link names need at least 3 letters or numbers.'));
    setBusy(true);
    try {
      if (slug && (await slugTaken(slug))) { setBusy(false); return setErr(t('"{name}" is taken. Try another name.', { name: slug })); }
      const drop = await createDrop(files, {
        slug: slug || undefined,
        kind: tab === 'voice' ? 'voice' : files.length > 1 ? 'album' : 'file',
        title: title.trim() || (tab === 'voice' ? t('Voice note') : undefined),
        note: note.trim() || null,
        password: paid ? null : password || null,
        paid,
        expiresAt,
        unlocksAt,
        maxViews: !maxDownloads && Number(maxViews) > 0 ? Number(maxViews) : null,
        maxDownloads
      }, setProgress);
      if (paid) saveSeller(paid);
      setResult(drop);
    } catch (e) {
      setErr(t(e.message || 'Upload failed. Try again.'));
    }
    setBusy(false);
  }

  function reset() {
    setFiles([]); setName(''); setTitle(''); setNote(''); setPassword(''); setExpiry('never'); setMaxViews(''); setDlMode('none'); setDlCount('5'); setUnlock(''); setSell(false); setResult(null); setProgress(0); setErr('');
  }

  if (result) return <ResultCard drop={result} onAgain={reset} />;

  return (
    <div id="upload" className="relative w-full rounded-[28px] border border-line bg-surface/90 p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] scroll-mt-24">
      <div className="flex gap-1 rounded-2xl bg-ink p-1 text-sm" role="tablist">
        {[['upload', 'Upload', UploadCloud], ['voice', 'Voice note', Mic], ['album', 'Album', Images]].map(([id, l, I]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setFiles([]); setTitle(''); setNote(''); }} className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 font-medium transition ${tab === id ? 'bg-white text-ink' : 'text-zinc-400 hover:text-white'}`}>
            <I size={16} />{t(l)}
          </button>
        ))}
      </div>

      <div className="p-3">
        {tab === 'voice' ? (
          <VoiceRecorder onDone={(f) => setFiles([f])} />
        ) : (
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
            className={`flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed cursor-pointer transition px-4 ${compact ? 'py-8' : 'py-12'} ${drag ? 'border-lime bg-lime/5' : 'border-line hover:border-zinc-600'}`}
          >
            <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-lime text-ink">{tab === 'album' ? <Images /> : <UploadCloud />}</div>
            <p className="font-display text-lg font-bold text-white">{tab === 'album' ? t('Drop photos for one album link') : t('Drop files here')}</p>
            <p className="text-sm text-zinc-400 mt-1">{t('or {choose} · paste with Ctrl+V', { choose: <span className="text-lime underline">{t('choose from your device')}</span> })}</p>
            <p className="text-xs text-zinc-500 mt-3">{t('PDF, images, video, audio, docs, code, CSV, ZIP, HTML · Free 1 GB · Pro 10 GB')}</p>
            <input ref={inputRef} type="file" multiple className="sr-only" accept={tab === 'album' ? 'image/*,video/*' : accept} onChange={(e) => add(e.target.files)} />
          </label>
        )}

        {files.length > 0 && (
          <div className="mt-4 space-y-4">
            <ul className="max-h-40 overflow-auto space-y-1.5">
              {files.map((f, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-ink px-3 py-2 text-sm">
                  <FileIcon size={16} className="text-lime shrink-0" />
                  <span className="truncate flex-1 text-zinc-200">{f.name}</span>
                  <span className="text-zinc-500 text-xs">{size(f.size)}</span>
                  <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={t('Remove')} className="text-zinc-500 hover:text-white"><X size={14} /></button>
                </li>
              ))}
            </ul>
            {aiOn && tab !== 'voice' && (
              <div>
                <button type="button" onClick={askAi} disabled={thinking} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-lime/40 bg-lime/10 px-3 py-2.5 text-sm font-semibold text-lime transition hover:bg-lime/20 disabled:opacity-60">
                  {thinking ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}{thinking ? t('Reading your file…') : t('Suggest a title, note and link name with AI')}
                </button>
                <p className="mt-1 px-1 text-xs text-zinc-500">{t('Tapping this sends the file name and a small part of the file to Claude, an AI by Anthropic.')}</p>
              </div>
            )}
            <div className="grid gap-2 sm:grid-cols-2 text-sm">
              <Field icon={Type} label={t('Title (optional)')}>
                <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={files.length === 1 ? files[0].name : t('What is this?')} className="inp" />
              </Field>
              <Field icon={StickyNote} label={t('Note (optional)')}>
                <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder={t('One line about what is inside')} className="inp" />
              </Field>
              {(title || note) && <p className="sm:col-span-2 px-1 text-xs text-zinc-500">{t('The title and note are not private. Keep secrets out of them, even if you set a password.')}</p>}
              <Field icon={Link2} label={t('Link name (optional)')}>
                <div className="flex items-center"><span className="text-zinc-500">/d/</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('my-proposal')} className="inp pl-1" /></div>
              </Field>
              {sell ? (
                <div className="rounded-xl border border-line bg-ink px-3 py-2 text-xs text-zinc-500 flex items-center">
                  {t('Paid links cannot have a password. Paying unlocks the file.')}
                </div>
              ) : (
                <Field icon={Lock} label={t('Password (optional)')}>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('Leave empty for none')} className="inp" />
                </Field>
              )}
              <Field icon={Clock} label={t('Expires')}>
                <select value={expiry} onChange={(e) => setExpiry(e.target.value)} className="inp bg-transparent">
                  {EXPIRY.map(([v, l]) => <option key={v} value={v} className="bg-ink">{t(l)}</option>)}
                </select>
              </Field>
              {dlMode === 'none' ? (
                <Field icon={Eye} label={t('Max opens (optional)')}>
                  <input type="number" min="1" value={maxViews} onChange={(e) => setMaxViews(e.target.value)} placeholder={t('Unlimited')} className="inp" />
                </Field>
              ) : (
                <div className="rounded-xl border border-line bg-ink px-3 py-2 text-xs text-zinc-500 flex items-center">
                  {t('Opening the page is free. Only downloads are counted.')}
                </div>
              )}
              <div className="sm:col-span-2">
                <Field icon={CalendarClock} label={t('When should this file open? (optional)')}>
                  <div className="flex items-center gap-2">
                    <input type="datetime-local" value={unlock} min={toLocalInput(Date.now())} onChange={(e) => setUnlock(e.target.value)} className="inp [color-scheme:dark]" aria-describedby="unlock-help" />
                    {unlock && <button type="button" onClick={(e) => { e.preventDefault(); setUnlock(''); }} className="shrink-0 text-xs text-zinc-400 hover:text-white underline">{t('Clear')}</button>}
                  </div>
                </Field>
                <p id="unlock-help" className="mt-1 px-1 text-xs text-zinc-500">
                  {unlock ? t('🔒 People can open the link now, but they only see a countdown. The file shows up on {when}.', { when: <span className="text-lime">{fmtWhen(new Date(unlock).getTime(), locale)}</span> }) : t('Leave it empty and the file opens right away.')}
                </p>
              </div>
            </div>
            <DownloadLimit mode={dlMode} setMode={setDlMode} count={dlCount} setCount={setDlCount} />
            <SellBox sell={sell} setSell={setSell} price={price} setPrice={setPrice} seller={seller} setSeller={setSeller} signedIn={!!user} />
            {overFree && (
              <p className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-3 py-2 text-sm text-amber-200">
                {t('{size} is over your {quota} plan. {pro} gives you 10 GB.', { size: size(total), quota: size(quota), pro: <Link to={to('/pricing')} className="underline font-semibold">Pro</Link> })}
              </p>
            )}
          </div>
        )}

        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}

        {busy ? (
          <div className="mt-4">
            <div className="h-2 rounded-full bg-ink overflow-hidden"><div className="h-full bg-lime transition-all" style={{ width: `${Math.max(4, progress * 100)}%` }} /></div>
            <p className="mt-2 text-center text-sm text-zinc-400 inline-flex w-full justify-center items-center gap-2"><Loader2 size={14} className="animate-spin" />{t('Uploading… {pct}%', { pct: Math.round(progress * 100) })}</p>
          </div>
        ) : (
          <button onClick={() => publish()} disabled={!files.length} className="btn-lime w-full mt-4 py-3.5 text-base disabled:opacity-40 disabled:cursor-not-allowed">
            {files.length ? (sell ? t('Make my paid link') : t('Make my link')) : t('Add a file first')}
          </button>
        )}
      </div>

      {askAuth === 'ai' && <AuthPrompt ai onClose={() => setAskAuth(false)} google={google} login={login} signup={signup} after={askAi} />}
      {askAuth === true && <AuthPrompt onClose={() => setAskAuth(false)} onGuest={() => publish(true)} google={google} login={login} signup={signup} after={() => publish(true)} />}
    </div>
  );
}

// "How many times can people download it?" Three big, plain choices.
function DownloadLimit({ mode, setMode, count, setCount }) {
  const { t } = useLang();
  const n = Math.floor(Number(count)) || 0;
  const choices = [
    ['none', 'No limit', InfinityIcon],
    ['once', 'Just once', Flame],
    ['some', 'Pick a number', Hash]
  ];
  return (
    <div className={`rounded-xl border px-3 py-3 ${mode === 'once' ? 'border-orange-500/50 bg-orange-500/5' : 'border-line bg-ink'}`}>
      <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-500"><Download size={12} />{t('How many times can people download it?')}</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={t('Download limit')}>
        {choices.map(([id, label, I]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            onClick={() => setMode(id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition ${
              mode === id
                ? id === 'once' ? 'bg-orange-500 text-white' : 'bg-lime text-ink'
                : 'border border-line text-zinc-300 hover:text-white hover:border-zinc-500'
            }`}
          >
            <I size={15} />{t(label)}
          </button>
        ))}
      </div>
      {mode === 'some' && (
        <div className="mt-2 flex items-center gap-2">
          <input type="number" min="1" max="10000" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className="inp-box !w-24 !py-1.5 text-center" aria-label={t('Number of downloads')} />
          <span className="text-sm text-zinc-300">{n === 1 ? t('download') : t('downloads')}</span>
        </div>
      )}
      <p className={`mt-2 text-sm ${mode === 'once' ? 'text-orange-200' : 'text-zinc-400'}`}>
        {mode === 'none' && t('Anyone with the link can download it, as many times as they want.')}
        {mode === 'once' && t('Burn link: the first person to download it gets it. Then the link stops working forever, for everyone.')}
        {mode === 'some' && (n < 1 ? t('Type a number, like 5.') : n === 1 ? t('The link works for 1 download. After that, it stops working.') : t('The link works for {n} downloads. After that, it stops working.', { n }))}
      </p>
    </div>
  );
}

function SellBox({ sell, setSell, price, setPrice, seller, setSeller, signedIn }) {
  const { t } = useLang();
  const inr = cleanPrice(price);
  const custom = !PRICE_PRESETS.map(String).includes(String(price));
  const { fee, net } = split(inr || 0);
  const field = (k) => ({ value: seller[k], onChange: (e) => setSeller({ ...seller, [k]: e.target.value }), className: 'inp' });
  return (
    <div className={`rounded-2xl border p-3 text-sm transition ${sell ? 'border-lime/50 bg-lime/5' : 'border-line bg-ink'}`}>
      <label className="flex items-center justify-between gap-3 cursor-pointer">
        <span>
          <span className="flex items-center gap-1.5 font-semibold text-white"><IndianRupee size={14} className="text-lime" />{t('Sell this file (optional)')}</span>
          <span className="block text-xs text-zinc-400 mt-0.5">{t('Buyers pay you on UPI, then the file unlocks.')}{!signedIn && ` ${t('Needs a free account.')}`}</span>
        </span>
        <input type="checkbox" checked={sell} onChange={(e) => setSell(e.target.checked)} className="h-5 w-5 accent-[#C6FF00]" />
      </label>
      {sell && (
        <div className="mt-3">
          <div className="flex flex-wrap gap-1.5">
            {PRICE_PRESETS.map((p) => (
              <button key={p} type="button" onClick={() => setPrice(String(p))} className={`rounded-xl px-4 py-2 font-semibold transition ${String(price) === String(p) ? 'bg-lime text-ink' : 'bg-surface border border-line text-zinc-300 hover:text-white'}`}>{fmtInr(p)}</button>
            ))}
            <label className={`flex items-center rounded-xl px-3 border bg-surface ${custom ? 'border-lime' : 'border-line'}`}>
              <span className="text-zinc-500">₹</span>
              <input type="number" min="1" max={MAX_PRICE_INR} step="1" inputMode="numeric" value={custom ? price : ''} onChange={(e) => setPrice(e.target.value)} placeholder={t('Custom')} aria-label={t('Price in rupees')} className="w-20 bg-transparent py-2 pl-1 text-white outline-none" />
            </label>
          </div>
          {inr ? (
            <dl className="mt-3 rounded-xl bg-ink px-3 py-2 text-zinc-400">
              <div className="flex justify-between py-0.5"><dt>{t('Buyer pays')}</dt><dd className="text-white">{fmtInr(inr)}</dd></div>
              <div className="flex justify-between py-0.5"><dt>{t('TapDrop fee ({pct}%)', { pct: FEE_PCT })}</dt><dd>− {fmtInr(fee)}</dd></div>
              <div className="mt-1 flex justify-between border-t border-line pt-1.5 font-semibold text-white"><dt>{t('You keep')}</dt><dd className="text-lime">{fmtInr(net)}</dd></div>
            </dl>
          ) : <p className="mt-2 text-xs text-zinc-400">{t('Type a price in whole rupees, up to {max}.', { max: fmtInr(MAX_PRICE_INR) })}</p>}
          <p className="mt-2 text-xs text-zinc-500">{t('The buyer\'s full payment lands in your UPI account. The fee is settled with you separately.')}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field icon={IndianRupee} label={t('Your UPI ID (you get paid here)')}><input {...field('sellerUpi')} placeholder="yourname@okaxis" autoComplete="off" /></Field>
            </div>
            <Field icon={User} label={t('Your name (buyers see it)')}><input {...field('sellerName')} maxLength={60} placeholder="Asha's Notes" /></Field>
            <Field icon={MessageCircle} label={t('Buyer contact (optional)')}><input {...field('sellerContact')} maxLength={100} placeholder={t('Email or WhatsApp')} /></Field>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ icon: I, label, children }) {
  return (
    <label className="block rounded-xl border border-line bg-ink px-3 py-2">
      <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-500"><I size={12} />{label}</span>
      {children}
    </label>
  );
}

function AuthPrompt({ ai, onClose, onGuest, google, login, signup, after }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [mode, setMode] = useState('signup');
  const { t } = useLang();
  const [e, setE] = useState('');
  const go = async (fn) => { setE(''); try { await fn(); after(); } catch (x) { setE(t(authError(x))); } };
  return (
    <div className="absolute inset-0 z-10 grid place-items-center rounded-[28px] bg-ink/90 backdrop-blur p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 relative">
        <button onClick={onClose} className="absolute right-3 top-3 text-zinc-500 hover:text-white" aria-label={t('Close')}><X size={18} /></button>
        <h3 className="font-display text-xl font-bold text-white">{ai ? t('Sign in to use AI suggestions') : t('Save it to your account')}</h3>
        <p className="text-sm text-zinc-400 mt-1">{t('Free. Lets you track opens and edit the link from any device.')}</p>
        <button onClick={() => go(google)} className="btn-ghost w-full mt-5">{t('Continue with Google')}</button>
        <div className="my-4 text-center text-xs text-zinc-500">{t('or with email')}</div>
        <input className="inp-box" placeholder={t('you@email.com')} value={email} onChange={(x) => setEmail(x.target.value)} />
        <input className="inp-box mt-2" type="password" placeholder={t('Password')} value={pw} onChange={(x) => setPw(x.target.value)} />
        <button onClick={() => go(() => (mode === 'signup' ? signup(email, pw) : login(email, pw)))} className="btn-lime w-full mt-3">{mode === 'signup' ? (ai ? t('Create account') : t('Create account & publish')) : ai ? t('Log in') : t('Log in & publish')}</button>
        <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')} className="mt-2 w-full text-xs text-zinc-400 hover:text-white">{mode === 'signup' ? t('Have an account? Log in') : t('New here? Create an account')}</button>
        {e && <p className="mt-2 text-xs text-red-400">{e}</p>}
        {!ai && <button onClick={onGuest} className="mt-4 w-full text-sm text-zinc-300 underline">{t('Skip, publish without an account')}</button>}
      </div>
    </div>
  );
}

function VoiceRecorder({ onDone }) {
  const { t } = useLang();
  const [rec, setRec] = useState(null);
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState('');
  const [err, setErr] = useState('');
  const chunks = useRef([]);
  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);
  async function start() {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = mr.mimeType || 'audio/webm';
        const blob = new Blob(chunks.current, { type });
        const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
        const file = new File([blob], `voice-note-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.${ext}`, { type });
        setUrl(URL.createObjectURL(blob));
        onDone(file);
      };
      mr.start();
      setSecs(0);
      setRec(mr);
    } catch {
      setErr(t('Microphone access was blocked. Allow it in your browser and try again.'));
    }
  }
  const stop = () => { rec.stop(); setRec(null); };
  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <div className="rounded-2xl border-2 border-dashed border-line py-10 flex flex-col items-center text-center">
      <button onClick={rec ? stop : start} className={`grid h-20 w-20 place-items-center rounded-full transition ${rec ? 'bg-red-500 animate-pulse' : 'bg-lime hover:scale-105'} text-ink`} aria-label={rec ? t('Stop recording') : t('Start recording')}>
        {rec ? <Square fill="currentColor" /> : <Mic size={30} />}
      </button>
      <p className="mt-3 font-display text-lg font-bold text-white">{rec ? t('Recording {time}', { time: mm }) : url ? t('Recorded. Ready to share.') : t('Tap to record a voice note')}</p>
      {url && !rec && <audio controls src={url} className="mt-3 w-full max-w-xs" />}
      {err && <p className="mt-2 text-sm text-red-400">{err}</p>}
    </div>
  );
}

export function ResultCard({ drop, onAgain }) {
  const { t, files, locale } = useLang();
  const url = linkFor(drop.slug);
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <div className="rounded-[28px] border border-lime/40 bg-surface p-6 text-center">
      <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-lime text-ink"><Check /></div>
      <h3 className="font-display text-2xl font-extrabold text-white">{t('Your link is live')}</h3>
      <p className="text-sm text-zinc-400">{[
        files(drop.files.length),
        drop.hasPassword && t('password on'),
        drop.isPaid && t('selling for {price}, you keep {net}', { price: fmtPrice(drop), net: fmtInr(split(drop.priceInr).net) }),
        drop.expiresAt && t('expires {date}', { date: new Date(drop.expiresAt).toLocaleDateString(locale) }),
        drop.maxViews && t('{n} opens max', { n: drop.maxViews })
      ].filter(Boolean).join(' · ')}</p>
      {drop.unlocksAt && <p className="mt-2 text-sm text-lime">{t('🔒 Locked until {when}. Share the link now. It opens by itself at that time.', { when: fmtWhen(drop.unlocksAt, locale) })}</p>}
      {drop.maxDownloads === 1 && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-sm font-medium text-orange-200"><Flame size={14} />{t('Burn link: works for 1 download, then gone forever')}</p>
      )}
      {drop.maxDownloads > 1 && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3 py-1 text-sm font-medium text-lime"><Download size={14} />{t('Works for {n} downloads', { n: drop.maxDownloads })}</p>
      )}
      <div className="mt-5 flex items-center gap-2 rounded-2xl border border-line bg-ink p-2 pl-4">
        <span className="truncate text-left flex-1 text-white font-medium">{url.replace(/^https?:\/\//, '')}</span>
        <button onClick={copy} className="btn-lime px-4 py-2">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? t('Copied') : t('Copy')}</button>
      </div>
      <div className="mt-5 flex justify-center"><Qr value={url} size={170} download={drop.slug} /></div>
      <div className="mt-5 grid grid-cols-3 gap-2 text-sm">
        <a href={url} target="_blank" rel="noreferrer" className="btn-ghost"><ExternalLink size={14} />{t('Open')}</a>
        <a href={`https://wa.me/?text=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className="btn-ghost">WhatsApp</a>
        <button onClick={() => (navigator.share ? navigator.share({ url, title: drop.title }) : copy())} className="btn-ghost"><Share2 size={14} />{t('Share')}</button>
      </div>
      {!isCloud() && (
        <p className="mt-4 rounded-xl bg-amber-400/10 border border-amber-400/30 px-3 py-2 text-xs text-amber-200">Cloud storage is offline right now, so this link opens only in this browser. It will sync once cloud storage is switched on.</p>
      )}
      <div className="mt-4 flex justify-center gap-4 text-sm">
        <button onClick={onAgain} className="text-zinc-300 hover:text-white underline">{t('Share another file')}</button>
        <Link to="/dashboard" className="text-lime underline">{t('See all my links')}</Link>
      </div>
    </div>
  );
}
