import React, { useEffect, useState } from 'react';
import { Mail, Phone, Globe, UserPlus, FileText, Lock, IndianRupee, Loader2, FileQuestion, ArrowRight } from 'lucide-react';
import { openPage, webAddress } from '../lib/profile.js';
import { dropStats } from '../lib/store.js';
import { Link } from '../lib/router.jsx';
import { LogoMark, Qr } from './ui.jsx';

// vCard so "Save contact" adds the person to the phone book.
function vcard(p, url) {
  const v = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, ' ').replace(/([,;])/g, '\\$1');
  return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${v(p.name)}`, `N:;${v(p.name)};;;`, p.headline && `TITLE:${v(p.headline)}`,
    p.email && `EMAIL:${v(p.email)}`, p.phone && `TEL:${v(p.phone)}`, p.website && `URL:${v(p.website)}`, `URL:${url}`, 'END:VCARD']
    .filter(Boolean).join('\r\n');
}

// /u/{name}
export default function PublicPage({ handle }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    document.querySelector('meta[name=robots]')?.setAttribute('content', 'noindex, nofollow');
    (async () => {
      const page = await openPage(handle);
      if (!page) return alive && setState({ status: 'missing' });
      const slugs = [page.profile.featured, ...(page.profile.links || [])].filter((s) => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{2,47}$/.test(s));
      // Only the owner's own links that still work.
      const found = await Promise.all(slugs.map((s) => dropStats(s).then((r) => (r.status === 'ok' && !r.d.expired && r.d.ready && r.d.ownerUid === page.ownerUid ? r.d : null))));
      if (!alive) return;
      document.title = `${page.profile.name} · Tapdrop`;
      setState({ status: 'ok', ...page, files: found.filter(Boolean) });
    })().catch(() => alive && setState({ status: 'error' }));
    return () => { alive = false; };
  }, [handle]);

  if (state.status === 'loading') return <Frame><Loader2 className="mx-auto animate-spin text-lime" /></Frame>;
  if (state.status !== 'ok') return (
    <Frame>
      <FileQuestion className="mx-auto text-zinc-500" size={40} />
      <h1 className="mt-4 font-display text-3xl font-bold text-white">{state.status === 'error' ? 'This page did not load' : 'This page does not exist'}</h1>
      <p className="mt-2 text-zinc-400">{state.status === 'error' ? 'Check your connection and refresh.' : 'Check the spelling, or ask for the link again.'}</p>
    </Frame>
  );

  const p = state.profile;
  const site = webAddress(p.website);
  const url = window.location.origin + window.location.pathname;
  const featured = state.files.find((d) => d.slug === p.featured);
  const rest = state.files.filter((d) => d.slug !== p.featured);
  const saveContact = () => {
    const href = URL.createObjectURL(new Blob([vcard(p, url)], { type: 'text/vcard' }));
    Object.assign(document.createElement('a'), { href, download: `${handle}.vcf` }).click();
    setTimeout(() => URL.revokeObjectURL(href), 10000);
  };

  return (
    <Frame>
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-lime font-display text-3xl font-extrabold text-ink">{[...p.name][0]?.toUpperCase()}</div>
      <h1 className="mt-4 break-words font-display text-3xl font-extrabold text-white">{p.name}</h1>
      {p.headline && <p className="mt-1 break-words text-zinc-400">{p.headline}</p>}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {p.email && <a className="btn-ghost" href={`mailto:${p.email}`}><Mail size={16} />Email</a>}
        {p.phone && <a className="btn-ghost" href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}><Phone size={16} />Call</a>}
        {site && <a className="btn-ghost" href={site} target="_blank" rel="noopener noreferrer nofollow ugc"><Globe size={16} />Website</a>}
        <button className="btn-ghost" onClick={saveContact}><UserPlus size={16} />Save contact</button>
      </div>
      {featured && (
        <Link to={`/d/${featured.slug}`} className="mt-6 flex items-center gap-3 rounded-2xl bg-lime p-5 text-left font-bold text-ink hover:brightness-110">
          <FileText className="shrink-0" /><span className="min-w-0 flex-1 break-words">{featured.title}</span><ArrowRight className="shrink-0" />
        </Link>
      )}
      <ul className="mt-3 space-y-3">
        {rest.map((d) => (
          <li key={d.slug}>
            <Link to={`/d/${d.slug}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left text-white hover:border-lime">
              {d.hasPassword ? <Lock size={18} className="shrink-0 text-zinc-400" /> : d.isPaid ? <IndianRupee size={18} className="shrink-0 text-lime" /> : <FileText size={18} className="shrink-0 text-lime" />}
              <span className="min-w-0 flex-1 break-words">{d.title}</span>
              <ArrowRight size={16} className="shrink-0 text-zinc-500" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center"><Qr value={url} size={140} /></div>
      <p className="mt-2 text-xs text-zinc-500">Scan to open this page on another phone</p>
    </Frame>
  );
}

function Frame({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="grid flex-1 place-items-center px-4 py-10"><div className="w-full max-w-md text-center">{children}</div></main>
      <footer className="pb-8 text-center">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-zinc-300 hover:border-lime">
          <LogoMark size={18} />Made with Tapdrop · make your own page
        </Link>
      </footer>
    </div>
  );
}
