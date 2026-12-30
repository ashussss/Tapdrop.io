import React, { useEffect, useState } from 'react';
import { ExternalLink, Copy, Check, Download, Nfc, Trash2, Contact, ChevronDown } from 'lucide-react';
import { myPage, savePage, deletePage, pageLink, cleanHandle, webAddress, MAX_PAGE_LINKS } from '../lib/profile.js';
import { qrPng } from '../lib/qrzip.js';
import { Qr } from './ui.jsx';

const EMPTY = { name: '', headline: '', email: '', phone: '', website: '', featured: null, links: [] };

// A print-ready visiting card: 3.5 x 2 inches at 600 dpi.
async function cardPng(p, url) {
  await document.fonts?.ready;
  const c = Object.assign(document.createElement('canvas'), { width: 2100, height: 1200 });
  const g = c.getContext('2d');
  g.fillStyle = '#0A0A0C'; g.fillRect(0, 0, 2100, 1200);
  const img = new Image();
  img.src = await qrPng(url, 800);
  await img.decode();
  g.fillStyle = '#FFFFFF'; g.fillRect(1180, 200, 800, 800);
  g.drawImage(img, 1180, 200, 800, 800);
  const line = (text, y, size, color, weight = 500) => {
    if (!text) return;
    g.fillStyle = color;
    let s = size;
    do { g.font = `${weight} ${s}px Manrope, system-ui, sans-serif`; s -= 4; } while (g.measureText(text).width > 960 && s > 28);
    g.fillText(text, 130, y, 960);
  };
  line(p.name, 380, 130, '#FFFFFF', 800);
  line(p.headline, 480, 62, '#C6FF00');
  line(p.phone, 720, 56, '#D4D4D8');
  line(p.email, 810, 56, '#D4D4D8');
  line(url.replace(/^https?:\/\//, ''), 900, 56, '#D4D4D8');
  line('Scan for my latest files', 1090, 44, '#71717A');
  return c.toDataURL('image/png');
}

export default function MyPage({ drops }) {
  const [open, setOpen] = useState(() => window.location.hash === '#my-page');
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(null); // { handle, profile }
  const [handle, setHandle] = useState('');
  const [p, setP] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    myPage().then((r) => {
      if (r) { setSaved(r); setHandle(r.handle); setP({ ...EMPTY, ...r.profile }); }
      setLoaded(true);
    }).catch(() => setErr('Could not load your page. Refresh to try again.'));
  }, []);

  const set = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setMsg(''); };
  const url = saved ? pageLink(saved.handle) : '';
  const links = p.links || [];
  const choices = (drops || []).filter((d) => d.storage !== 'local' && !d.guest);
  const toggle = (slug) => { setMsg(''); setP({ ...p, links: links.includes(slug) ? links.filter((s) => s !== slug) : [...links, slug].slice(0, MAX_PAGE_LINKS) }); };

  const act = async (fn) => { setBusy(true); setErr(''); setMsg(''); try { await fn(); } catch (e) { setErr(e.message || 'Something went wrong. Try again.'); } setBusy(false); };

  const save = (e) => {
    e.preventDefault();
    if (p.website.trim() && !webAddress(p.website)) return setErr('That website address does not look right.');
    act(async () => {
      const r = await savePage(saved?.handle || handle.replace(/-+$/, ''), p);
      setSaved(r); setHandle(r.handle); setP({ ...EMPTY, ...r.profile }); setMsg('Saved. Your page is live.');
    });
  };

  const writeNfc = () => act(async () => {
    setMsg('Hold the NFC tag to the back of your phone…');
    await new window.NDEFReader().write({ records: [{ recordType: 'url', data: url }] });
    setMsg('Written. Tap the tag with a phone to open your page.');
  });

  const downloadCard = () => act(async () => {
    Object.assign(document.createElement('a'), { href: await cardPng(saved.profile, url), download: `${saved.handle}-card.png` }).click();
  });

  return (
    <div id="my-page" className="mt-6 rounded-2xl border border-line bg-surface">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 p-5 text-left">
        <Contact className="shrink-0 text-lime" />
        <span className="flex-1">
          <span className="block font-semibold text-white">My page and business card</span>
          <span className="block text-sm text-zinc-400">{saved ? url.replace(/^https?:\/\//, '') : 'One link and QR that shows your resume, portfolio and files.'}</span>
        </span>
        <ChevronDown size={18} className={`text-zinc-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-line p-5">
          {!loaded ? <p className="text-zinc-500">{err || 'Loading…'}</p> : (
            <div className="grid gap-8 md:grid-cols-[1fr_auto]">
              <form onSubmit={save} className="space-y-3">
                <label className="block text-xs text-zinc-500">Page address{saved ? ' (fixed, so printed QR codes keep working)' : ''}
                  <span className="inp-box mt-1 flex items-center">
                    <span className="text-zinc-500">/u/</span>
                    <input value={handle} disabled={!!saved} onChange={(e) => setHandle(cleanHandle(e.target.value))} placeholder="your-name" className="inp pl-1 disabled:text-zinc-500" />
                  </span>
                </label>
                {[['name', 'Your name', 60], ['headline', 'What you do (optional)', 140], ['email', 'Email to show (optional)', 100], ['phone', 'Phone to show (optional)', 30], ['website', 'Website or LinkedIn (optional)', 200]].map(([k, label, max]) => (
                  <input key={k} aria-label={label} placeholder={label} maxLength={max} type={k === 'email' ? 'email' : 'text'} value={p[k]} onChange={set(k)} className="inp-box" />
                ))}
                <label className="block text-xs text-zinc-500">Main file, shown first (resume or portfolio)
                  <select value={p.featured || ''} onChange={(e) => { setP({ ...p, featured: e.target.value || null }); setMsg(''); }} className="inp-box mt-1">
                    <option value="">None</option>
                    {choices.map((d) => <option key={d.slug} value={d.slug}>{d.title}</option>)}
                  </select>
                </label>
                <fieldset>
                  <legend className="text-xs text-zinc-500">Other files to show. Only the ticked ones are public here.</legend>
                  <div className="mt-1 max-h-48 space-y-1 overflow-auto">
                    {choices.filter((d) => d.slug !== p.featured).map((d) => (
                      <label key={d.slug} className="flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm text-zinc-200">
                        <input type="checkbox" checked={links.includes(d.slug)} onChange={() => toggle(d.slug)} className="accent-[#C6FF00]" />
                        <span className="truncate">{d.title}</span>
                      </label>
                    ))}
                    {!choices.length && <p className="text-sm text-zinc-500">Upload a file with “New link” and it will show up here.</p>}
                  </div>
                </fieldset>
                <p className="text-xs text-zinc-500">To update your resume, press “Replace file” on it below. The QR and card stay the same.</p>
                <button disabled={busy} className="btn-lime">{saved ? 'Save changes' : 'Create my page'}</button>
                {msg && <p role="status" className="text-sm text-lime">{msg}</p>}
                {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
              </form>
              {saved && (
                <div className="flex flex-col items-center gap-3">
                  <Qr value={url} size={180} download={saved.handle} />
                  <p className="text-xs text-zinc-500">{saved.views ?? 0} visits</p>
                  <div className="flex w-48 flex-col gap-2">
                    <a href={url} target="_blank" rel="noreferrer" className="btn-ghost"><ExternalLink size={16} />Open page</a>
                    <button type="button" className="btn-ghost" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy link'}</button>
                    <button type="button" disabled={busy} className="btn-ghost" onClick={downloadCard}><Download size={16} />Printable card</button>
                    {'NDEFReader' in window && <button type="button" disabled={busy} className="btn-ghost" onClick={writeNfc}><Nfc size={16} />Write NFC tag</button>}
                    <button type="button" disabled={busy} className="btn-ghost" onClick={() => confirm(`Delete your page /u/${saved.handle}? Printed cards with this QR will stop working.`) && act(async () => { await deletePage(saved.handle); setSaved(null); setHandle(''); setP(EMPTY); })}><Trash2 size={16} />Delete page</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
