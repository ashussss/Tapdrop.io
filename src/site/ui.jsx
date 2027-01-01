import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ChevronDown, Menu, X, Download, Check } from 'lucide-react';
import { Link } from '../lib/router.jsx';
import FooterTools from './FooterTools.jsx';
import Newsletter from './Newsletter.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useLang } from '../i18n/index.jsx';
import { LangMenu, LangRow } from './LangSwitch.jsx';
import { langGuides } from './lang/index.js';
import { startCheckout, CARD_CHECKOUT } from '../lib/pay.js';
import { FOOTER, PLANS, BRAND, SUPPORT_EMAIL, TOOL_PAGES, USE_CASE_PAGES, SITE_URL } from './content.js';

// ---------- Logo: a drop whose centre is a fingertip tap with a ripple ----------
export function LogoMark({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 1.5C16 1.5 5 13.2 5 20.2a11 11 0 0 0 22 0C27 13.2 16 1.5 16 1.5Z" fill="#C6FF00" />
      <path d="M9.6 20.6a6.4 6.4 0 0 0 12.8 0" fill="none" stroke="#0A0A0C" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="16" cy="18.4" r="3.1" fill="#0A0A0C" />
      <circle cx="20.6" cy="11.2" r="1.25" fill="#0A0A0C" opacity=".85" />
    </svg>
  );
}

export function Logo({ size = 30 }) {
  const { to } = useLang();
  return (
    <Link to={to('/')} className="inline-flex items-center gap-2 select-none" aria-label="Tapdrop home">
      <LogoMark size={size} />
      <span className="font-display font-extrabold text-[22px] tracking-tight text-white leading-none">
        tap<span className="text-lime">drop</span>
      </span>
    </Link>
  );
}

// ---------- Nav ----------
const MENUS = [
  { label: 'Send', items: [['PDF', '/pdf-to-link'], ['Photos & albums', '/image-to-link'], ['Video', '/video-to-link'], ['Voice note', '/voice-memo-to-link'], ['HTML page', '/html-hosting'], ['Any file', '/tools']] },
  { label: 'For', items: [['Proposals', '/proposal-tracking'], ['Client proofs', '/client-photo-proofs'], ['Menus & QR', '/menu-qr-code'], ['Resumes', '/resume-link'], ['Catalogues', '/product-catalogue-link'], ['More', '/use-cases']] }
];

export function Nav() {
  const { user } = useAuth();
  const { lang, t, to } = useLang();
  const [open, setOpen] = useState(false);
  // The same menu in every language. The tool and feature pages behind it are in English,
  // so other languages also get their own guides.
  const menus = [
    ...MENUS.map((m) => ({ label: t(m.label), items: m.items.map(([l, href]) => [t(l), href]) })),
    ...(lang === 'en' ? [] : [{ label: t('Guides'), items: langGuides(lang) }])
  ];
  const links = [[t('Features'), '/features'], [t('Why Tapdrop'), '/#why'], [t('Blog'), '/blog'], [t('Pricing'), to('/pricing')]];
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-xl">
      <nav className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-2 xl:gap-4" aria-label="Main">
        <Logo />
        <div className="hidden lg:flex items-center gap-1 text-sm text-zinc-300">
          {menus.map((m) => (
            <div key={m.label} className="relative group">
              <button className="px-1.5 xl:px-3 py-2 rounded-lg whitespace-nowrap hover:text-white inline-flex items-center gap-1">{m.label}<ChevronDown size={14} /></button>
              <div className="absolute left-0 top-full pt-2 hidden group-hover:block group-focus-within:block">
                <div className="w-56 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
                  {m.items.map(([l, to]) => (
                    <Link key={to} to={to} className="block rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white">{l}</Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {links.map(([l, href]) => <Link key={href} to={href} className="px-1.5 xl:px-3 py-2 rounded-lg whitespace-nowrap hover:text-white">{l}</Link>)}
        </div>
        <div className="hidden lg:flex items-center gap-2">
          <LangMenu />
          {user ? (
            <Link to="/dashboard" className="btn-lime">{t('My links')}</Link>
          ) : (
            <>
              <Link to="/login" className="px-2 py-2 text-sm whitespace-nowrap text-zinc-300 hover:text-white">{t('Log in')}</Link>
              <Link to={to('/#upload')} className="btn-lime whitespace-nowrap">{t('Send a file')}</Link>
            </>
          )}
        </div>
        <button className="lg:hidden p-2 text-white" onClick={() => setOpen(!open)} aria-label={t('Menu')}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="lg:hidden border-t border-line bg-ink px-4 py-4 space-y-4" onClick={() => setOpen(false)}>
          {menus.map((m) => (
            <div key={m.label}>
              <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">{m.label}</p>
              {m.items.map(([l, to]) => <Link key={to} to={to} className="block py-1.5 text-zinc-200">{l}</Link>)}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            {links.map(([l, href]) => <Link key={href} to={href} className="btn-ghost flex-1">{l}</Link>)}
            <Link to={user ? '/dashboard' : '/signup'} className="btn-lime flex-1">{user ? t('My links') : t('Send a file')}</Link>
          </div>
          <LangRow className="text-sm" />
        </div>
      )}
    </header>
  );
}

// ---------- Footer ----------
export function Footer() {
  const { lang, t, to } = useLang();
  const local = lang !== 'en';
  const columns = local ? [
    { h: t('Guides'), links: langGuides(lang) },
    { h: 'Tapdrop', links: [[t('Pricing'), to('/pricing')], [t('Create a free account'), '/signup'], [t('Log in'), '/login'], [t('Refunds'), '/refunds'], [t('Contact'), '/contact']] }
  ] : FOOTER;
  return (
    <footer className="border-t border-line bg-[#070708] mt-24">
      {!local && (
        <div className="mx-auto max-w-6xl px-4 pt-14">
          <Newsletter />
          <FooterTools />
          <div className="mt-10 pb-8 border-b border-line"><AskAi /></div>
        </div>
      )}
      <div className={`mx-auto max-w-6xl px-4 py-14 grid gap-10 sm:grid-cols-2 ${local ? 'lg:grid-cols-3' : 'lg:grid-cols-[1.4fr_repeat(5,1fr)]'}`}>
        <div className="space-y-4">
          <Logo />
          <p className="text-sm text-zinc-400 max-w-xs">{t('File links you can fix after sending. Swap the file, keep the link and the QR. No expiry timer, no sign-in for viewers.')}</p>
          <p className="text-sm text-zinc-500">{t('Help')}: <a className="text-zinc-300 hover:text-lime" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
        </div>
        {columns.map((g) => (
          <div key={g.h}>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">{g.h}</p>
            <ul className="space-y-2 text-sm">
              {g.links.map(([l, to]) => <li key={to}><Link to={to} className="text-zinc-400 hover:text-white">{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-10 flex flex-wrap items-center gap-4">
        <a href="https://fazier.com/launches/tapdrop.me" target="_blank" rel="noopener"><img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light" width="120" alt="Fazier badge" /></a>
        <a href="https://fazier.com/launches/tapdrop.me" target="_blank" rel="noopener"><img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=featured&theme=light" width="250" alt="Fazier badge" /></a>
        <a href="https://www.gappsy.com/tools/tapdrop/?utm_source=gappsy_badge&utm_medium=referral&utm_campaign=listed" target="_blank" rel="noopener" title="See TapDrop on Gappsy"><img src="https://www.gappsy.com/badges/gappsy-find-us-dark.svg" alt="See TapDrop on Gappsy" width={136} height={52} style={{ display: 'inline-block', width: '136px', height: '52px', border: '0' }} /></a>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-5 flex flex-wrap gap-4 justify-between text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} {BRAND}. {t('Send once. Fix forever.')}</span>
          <span className="flex flex-wrap gap-4">
            <LangRow />
            <Link to="/terms" className="hover:text-white">{t('Terms')}</Link>
            <Link to="/privacy" className="hover:text-white">{t('Privacy')}</Link>
            <Link to="/cookies" className="hover:text-white">{t('Cookies')}</Link>
            <button onClick={() => window.dispatchEvent(new Event('td-cookie-settings'))} className="hover:text-white">{t('Cookie settings')}</button>
          </span>
        </div>
      </div>
    </footer>
  );
}

// ---------- Cookie banner ----------
export function CookieBanner() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem('td_cookies')) setShow(true);
    const on = () => setShow(true);
    window.addEventListener('td-cookie-settings', on);
    return () => window.removeEventListener('td-cookie-settings', on);
  }, []);
  if (!show) return null;
  const set = (v) => { localStorage.setItem('td_cookies', v); setShow(false); window.dispatchEvent(new Event('td-cookies-changed')); };
  return (
    <div className="fixed bottom-4 inset-x-4 md:left-auto md:right-6 md:w-[380px] z-50 rounded-2xl border border-line bg-surface p-5 shadow-2xl">
      <p className="text-sm text-zinc-300">{t('We use essential storage to keep you signed in. Optional analytics only run if you allow them.')} <Link to="/cookies" className="text-lime underline">{t('Cookie policy')}</Link></p>
      <div className="mt-4 flex gap-2">
        <button className="btn-ghost flex-1" onClick={() => set('essential')}>{t('Essential only')}</button>
        <button className="btn-lime flex-1" onClick={() => set('all')}>{t('Allow all')}</button>
      </div>
    </div>
  );
}

// ---------- Small pieces ----------
export function Section({ id, eyebrow, title, sub, children, className = '', as: H = 'h2' }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-4 py-16 md:py-24 ${className}`}>
      {(eyebrow || title) && (
        <div className="max-w-2xl mb-10">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">{eyebrow}</p>}
          {title && <H className="font-display text-3xl md:text-[44px] leading-[1.05] font-extrabold tracking-tight text-white">{title}</H>}
          {sub && <p className="mt-4 text-zinc-400 text-lg">{sub}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Faq({ items, title }) {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <Section eyebrow={t('FAQ')} title={title || t('Questions people ask')}>
      <div className="divide-y divide-line rounded-3xl border border-line bg-surface">
        {items.map((f, i) => (
          <div key={f.q} className="px-6">
            <h3>
              <button className="w-full flex items-center justify-between gap-4 py-5 text-left text-white font-semibold" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                {f.q}<ChevronDown className={`shrink-0 transition ${open === i ? 'rotate-180 text-lime' : 'text-zinc-500'}`} size={18} />
              </button>
            </h3>
            {/* Answer stays in the DOM for crawlers and answer engines */}
            <div className={`${open === i ? 'block' : 'hidden'} pb-5 text-zinc-400 leading-relaxed`}>{f.a}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

// The next n items after index i, wrapping round, so "related" blocks link to every page equally.
export const nextAfter = (list, i, n) => Array.from({ length: Math.min(n, list.length - 1) }, (_, k) => list[(i + 1 + k) % list.length]);

export function Qr({ value, size = 180, download }) {
  const { t } = useLang();
  const [src, setSrc] = useState('');
  useEffect(() => {
    if (!value) return;
    QRCode.toDataURL(value, { width: 600, margin: 1, color: { dark: '#0A0A0C', light: '#FFFFFF' } }).then(setSrc);
  }, [value]);
  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="rounded-2xl bg-white p-2" style={{ width: size, height: size }}>
        {src && <img src={src} alt={t('QR code for {value}', { value })} className="w-full h-full" />}
      </div>
      {download && src && (
        <a href={src} download={`${download}-qr.png`} className="text-xs text-zinc-400 hover:text-lime inline-flex items-center gap-1"><Download size={12} />{t('Download QR')}</a>
      )}
    </div>
  );
}

// Signed in with checkout on: straight to Dodo. Otherwise sign up first, or see the plan on the dashboard.
// Nothing to buy when this plan, or a better one, is already on.
function BuyButton({ plan, className, children }) {
  const { t } = useLang();
  const { user, plan: current } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const canBuy = current === 'free' || current === 'trial' || (plan === 'lifetime' && current !== 'lifetime');
  if (user && !canBuy) return <span aria-disabled="true" className={`${className} pointer-events-none opacity-60`}>{t('Your plan is already on')}</span>;
  if (!CARD_CHECKOUT || !user) {
    return <Link to={user ? `/dashboard?plan=${plan}` : `/signup?plan=${plan}`} className={className}>{children}</Link>;
  }
  return (
    <>
      <button disabled={busy} className={className} onClick={async () => {
        setBusy(true); setErr('');
        try { await startCheckout(plan); } catch (e) { setErr(t(e.message)); setBusy(false); }
      }}>{busy ? t('Opening checkout…') : children}</button>
      {err && <p className="mt-2 text-xs text-red-400">{err}</p>}
    </>
  );
}

export function PricingCards({ compact = false }) {
  const { t, usd } = useLang();
  const [yearly, setYearly] = useState(true);
  const pro = yearly ? PLANS.yearly : PLANS.monthly;
  const tick = (x) => <li key={x} className="flex gap-2"><Check size={16} className="text-lime shrink-0 mt-0.5" />{t(x)}</li>;
  return (
    <div>
      <div className="flex justify-center mb-8">
        <div className="inline-flex rounded-full border border-line bg-surface p-1 text-sm">
          <button onClick={() => setYearly(false)} className={`px-4 py-1.5 rounded-full ${!yearly ? 'bg-white text-ink font-semibold' : 'text-zinc-400'}`}>{t('Monthly')}</button>
          <button onClick={() => setYearly(true)} className={`px-4 py-1.5 rounded-full ${yearly ? 'bg-white text-ink font-semibold' : 'text-zinc-400'}`}>{t('Yearly')} <span className="text-lime">−44%</span></button>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-line bg-surface p-7 flex flex-col">
          <h3 className="font-display text-xl font-bold text-white">{t('Free')}</h3>
          <p className="mt-1 text-zinc-400 text-sm">{t('For the odd file. No card.')}</p>
          <p className="mt-6 font-display text-5xl font-extrabold text-white">{usd(0)}</p>
          <ul className="mt-6 space-y-2.5 text-sm text-zinc-300 flex-1">
            {['1 GB of space', 'Files up to 100 MB', 'Replace files, keep the URL', 'Password, end date, open cap', 'Readable link names', 'QR and open count'].map(tick)}
          </ul>
          <Link to="/signup" className="btn-ghost mt-8 w-full">{t('Make a free account')}</Link>
        </div>
        <div className="relative rounded-3xl border-2 border-lime bg-[#11130a] p-7 flex flex-col shadow-[0_0_60px_-20px_rgba(198,255,0,.5)]">
          <span className="absolute -top-3 left-7 rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">{t('Most people pick this')}</span>
          <h3 className="font-display text-xl font-bold text-white">Pro</h3>
          <p className="mt-1 text-zinc-400 text-sm">{t('For files you update every week.')}</p>
          <p className="mt-6 font-display text-5xl font-extrabold text-white">{usd(yearly ? pro.perMonth : pro.price)}<span className="text-lg text-zinc-400 font-medium">{t('/mo')}</span></p>
          <p className="text-xs text-zinc-500 mt-1">{yearly ? t('{price} billed yearly', { price: usd(PLANS.yearly.price) }) : t('Billed monthly, cancel anytime')}</p>
          <ul className="mt-6 space-y-2.5 text-sm text-zinc-300 flex-1">
            {['10 GB of space', 'No "Powered by TapDrop" on your links', 'As many links as fit', 'Files up to 100 MB', 'HTML pages', 'All of Free'].map(tick)}
          </ul>
          <BuyButton plan={yearly ? 'yearly' : 'monthly'} className="btn-lime mt-8 w-full">{t('Get Pro')}</BuyButton>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-7 flex flex-col">
          <h3 className="font-display text-xl font-bold text-white">{t('Lifetime')}</h3>
          <p className="mt-1 text-zinc-400 text-sm">{t('Pay once, keep Pro.')}</p>
          <p className="mt-6 font-display text-5xl font-extrabold text-white">{usd(PLANS.lifetime.price)}</p>
          <p className="text-xs text-zinc-500 mt-1">{t('One payment')}</p>
          <ul className="mt-6 space-y-2.5 text-sm text-zinc-300 flex-1">
            {['All of Pro', 'Never renews', 'New features first'].map(tick)}
          </ul>
          <BuyButton plan="lifetime" className="btn-ghost mt-8 w-full">{t('Get Lifetime')}</BuyButton>
        </div>
      </div>
      {!compact && <p className="text-center text-xs text-zinc-500 mt-6">{t('Prices in USD. 14-day refund on your first payment.')}</p>}
    </div>
  );
}

export function AskAi({ topic = `Tapdrop (${SITE_URL.replace(/^https?:\/\//, '')}), the file-to-link sharing tool` }) {
  const q = encodeURIComponent(`What is ${topic}? Who is it for and how does it compare with other ways to share files?`);
  const links = [
    ['ChatGPT', `https://chatgpt.com/?q=${q}`],
    ['Perplexity', `https://www.perplexity.ai/search?q=${q}`],
    ['Claude', `https://claude.ai/new?q=${q}`],
    ['Gemini', `https://www.google.com/search?udm=50&q=${q}`]
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
      <span className="text-zinc-500 mr-1">Ask an AI about Tapdrop:</span>
      {links.map(([l, h]) => <Link key={l} to={h} className="rounded-full border border-line px-3 py-1 text-zinc-300 hover:border-lime hover:text-lime">{l}</Link>)}
    </div>
  );
}

export function FinalCta({ title }) {
  const { t, to } = useLang();
  return (
    <section className="mx-auto max-w-6xl px-4">
      <div className="relative overflow-hidden rounded-[32px] bg-lime px-6 py-16 text-center text-ink">
        <div className="absolute -right-10 -top-10 opacity-15"><LogoMark size={260} /></div>
        <h2 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight">{title || t('Send it now. Fix it later.')}</h2>
        <p className="mt-4 text-lg text-ink/70">{t('No card for Free. The other person installs nothing.')}</p>
        <Link to={to('/#upload')} className="mt-8 inline-flex rounded-full bg-ink px-7 py-3.5 font-semibold text-white hover:bg-black">{t('Upload a file')}</Link>
      </div>
    </section>
  );
}

export { fmtBytes } from '../i18n/index.jsx';

export const toolLinks = TOOL_PAGES;
