import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Check, Lock, Presentation, Briefcase, GraduationCap, Globe, Images, Link2, Quote, FileStack, RefreshCw, Infinity as InfinityIcon, Volume2, Chrome } from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import { Section, Faq, PricingCards, FinalCta, Qr } from './ui.jsx';
import { NewYearBar } from './NewYear.jsx';
import { Link } from '../lib/router.jsx';
import { track } from '../lib/analytics.js';
import { useLang } from '../i18n/index.jsx';
import { langGuides, LANG_PAGES } from './lang/index.js';
import { LangCards } from './lang/LangPage.jsx';
import { SITE_URL, CHROME_STORE_URL, CONTROLS, JOBS, STEPS, HOME_FAQ, PAINS, DEFINITION, PAGES, PLANS } from './content.js';

const FORMATS = ['PDF', 'JPG', 'PNG', 'HEIC', 'MP4', 'MOV', 'MP3', 'WAV', 'DOCX', 'PPTX', 'XLSX', 'CSV', 'JSON', 'HTML', 'ZIP', 'TXT', 'MD', 'WEBP', 'GIF', 'M4A', 'JS', 'PY', 'SVG', 'WEBM'];

// Other languages get the same page, with their own guides in place of the parts that lead to English pages.
export default function Home() {
  const { lang, t, faqs } = useLang();
  const en = lang === 'en';
  return (
    <>
      <NewYearBar />
      <Hero />
      <FormatStrip />
      <WhatIsIt />
      <Problems />
      <HowItWorks />
      <Controls />
      <Tracking />
      {en ? <Jobs /> : <Section eyebrow={t('Guides')} title={t('Step-by-step guides')}><LangCards /></Section>}
      <Section id="pricing" eyebrow={t('Pricing')} title={t('Free until you need more')}>
        <PricingCards />
      </Section>
      <Faq items={faqs(HOME_FAQ)} />
      <FinalCta />
    </>
  );
}

// The AI feature page in this language.
const aiPath = (lang) => (lang === 'en' ? '/features/ai-suggestions' : LANG_PAGES.find((p) => p.l.code === lang && p.k === 'f:ai-suggestions').path);

function Hero() {
  const { t, lang } = useLang();
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_0%,rgba(198,255,0,.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 grid-dots opacity-40" />
      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 md:pt-20 grid gap-12 lg:grid-cols-[1.05fr_1fr] items-center">
        <div>
          <Link to={aiPath(lang)} className="inline-flex items-center gap-2 rounded-full border border-lime/40 bg-surface px-3 py-1 text-xs text-zinc-300 hover:border-lime hover:text-white"><Sparkles size={12} className="shrink-0 text-lime" />{t('New: AI suggests the title, note and link name')}<ArrowRight size={12} className="shrink-0" /></Link>
          <h1 className="mt-5 font-display text-[44px] leading-[1] md:text-7xl font-extrabold tracking-tight text-white">
            {t('Send the link once.')}<br />{t('{fix} any time.', { fix: <span className="text-lime">{t('Fix the file')}</span> })}
          </h1>
          <p className="mt-6 max-w-lg text-lg text-zinc-400">{t('Most file links are frozen the moment you hit send. A Tapdrop link isn\'t: swap the file and the same link and printed QR open the new version. No expiry timer, no sign-in for the person opening it.')}</p>
          <ul className="mt-6 grid gap-2 text-sm text-zinc-300 sm:grid-cols-3">
            <li className="flex items-center gap-2"><RefreshCw size={16} className="text-lime" />{t('Same link, new file')}</li>
            <li className="flex items-center gap-2"><InfinityIcon size={16} className="text-lime" />{t('No countdown on links')}</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-lime" />{t('Your email stays hidden')}</li>
          </ul>
          <ChromeStoreButton className="mt-8 hidden lg:inline-flex" />
        </div>
        <div className="min-w-0">
          <UploadWidget />
          {/* Phones can't install it, so on small screens it sits under the uploader instead of pushing it down. */}
          <ChromeStoreButton className="mt-6 inline-flex lg:hidden" />
        </div>
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pb-16">
        <figure className="rounded-[28px] border border-line bg-surface p-2 shadow-[0_40px_120px_-40px_rgba(198,255,0,.35)]">
          <ExplainerVideo />
        </figure>
      </div>
    </section>
  );
}

function ChromeStoreButton({ className = '' }) {
  const { t } = useLang();
  return (
    <a
      href={CHROME_STORE_URL}
      target="_blank"
      rel="noopener"
      onClick={() => track('chrome_store_click')}
      className={`${className} items-center gap-3 rounded-2xl border border-line bg-surface py-2.5 pl-4 pr-5 text-white transition hover:border-lime`}
    >
      <Chrome size={28} className="shrink-0 text-lime" aria-hidden="true" />
      <span className="text-left leading-tight">
        <span className="block text-xs text-zinc-400">{t('Available in the')}</span>{' '}
        <span className="block font-semibold">Chrome Web Store</span>
      </span>
    </a>
  );
}

// Browsers only autoplay muted video, so the voice needs one tap. The button restarts the film with sound.
function ExplainerVideo() {
  const { t } = useLang();
  const video = useRef(null);
  const [muted, setMuted] = useState(true);
  // The film is several MB: fetch and play it only once it is on screen.
  useEffect(() => {
    const v = video.current;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      v.play().catch(() => {});
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const playWithSound = () => {
    const v = video.current;
    v.muted = false;
    v.volume = 1;
    v.currentTime = 0;
    v.play().catch(() => {});
  };
  return (
    <>
      <video
        ref={video}
        className="w-full aspect-video rounded-[22px] bg-ink"
        src="/tapdrop-explainer.mp4"
        poster="/tapdrop-explainer-poster.jpg"
        muted loop playsInline controls preload="none"
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        aria-label="TapDrop in one minute, with voice: turn a file into a link, swap the file, one-time links, download limits, time-lock, file requests, secure ZIP, secret messages and selling files on UPI"
      />
      <figcaption className="flex flex-col items-start gap-3 px-3 py-3 text-xs text-zinc-500 sm:flex-row-reverse sm:items-center sm:justify-between">
        {muted && (
          <button type="button" onClick={playWithSound} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-lime px-4 py-2 text-sm font-semibold text-ink hover:brightness-110">
            <Volume2 size={16} />{t('Play with sound')}
          </button>
        )}
        <span>{t('One-minute tour: one-time links, download limits, time-lock, replace a file on the same link, file requests, secure ZIP, secret messages and selling files on UPI.')}</span>
      </figcaption>
    </>
  );
}

const POPULAR = ['/pdf-to-link', '/image-to-link', '/video-to-link', '/pdf-to-qr-code', '/large-file-transfer', '/password-protected-pdf', '/image-to-url', '/pdf-to-url', '/video-to-url', '/html-hosting', '/secure-zip', '/qr-code-generator'];

const pill = 'inline-block rounded-full border border-line px-3.5 py-1.5 text-zinc-300 hover:border-lime hover:text-white';

function WhatIsIt() {
  const { lang, t } = useLang();
  const links = lang === 'en'
    ? [...POPULAR.map((x) => PAGES.find((p) => p.path === x)).map((p) => [p.nav, p.path]), ['Sell files with UPI', '/features/upi-paid-links']]
    : langGuides(lang);
  return (
    <Section className="!pb-0">
      <div className="rounded-3xl border border-line bg-surface p-7 md:p-9">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">{t('What is Tapdrop?')}</h2>
        <p className="mt-3 max-w-3xl text-lg text-zinc-300 leading-relaxed">{t(DEFINITION)}</p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {links.map(([label, href]) => <li key={href}><Link to={href} className={pill}>{label}</Link></li>)}
        </ul>
      </div>
    </Section>
  );
}

function FormatStrip() {
  return (
    <div className="border-y border-line bg-surface/50 py-5 overflow-hidden">
      <div className="flex gap-3 animate-marquee whitespace-nowrap w-max">
        {[...FORMATS, ...FORMATS].map((f, i) => (
          <span key={i} className="rounded-lg border border-line bg-ink px-3 py-1 font-mono text-xs text-zinc-400">.{f.toLowerCase()}</span>
        ))}
      </div>
    </div>
  );
}

function Controls() {
  const { t } = useLang();
  const [a, setA] = useState(CONTROLS[0].id);
  const cur = CONTROLS.find((c) => c.id === a);
  return (
    <Section eyebrow={t('Also on every link')} title={t('Password, expiry, QR, tracking')} sub={t('The usual controls, free on every plan. Most file links stop here; ours is where it starts.')}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-2">
          {CONTROLS.map((c) => (
            <button key={c.id} onClick={() => setA(c.id)} className={`w-full text-left rounded-2xl border p-5 transition ${a === c.id ? 'border-lime bg-lime/5' : 'border-line bg-surface hover:border-zinc-600'}`}>
              <div className="flex items-center justify-between"><h3 className="font-semibold text-white">{t(c.title)}</h3><span className="text-[10px] font-bold uppercase tracking-wider text-lime">{t('Free')}</span></div>
              <p className={`text-sm text-zinc-400 mt-1 ${a === c.id ? 'block' : 'hidden md:block'}`}>{t(c.d)}</p>
            </button>
          ))}
        </div>
        <div className="rounded-3xl border border-line bg-gradient-to-br from-surface to-ink p-8 grid place-items-center min-h-[320px]">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-ink p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-zinc-500">{t(cur.title)}</p>
            {cur.id === 'qr' ? <div className="mt-4"><Qr value={SITE_URL} size={150} /></div> : <p className="mt-4 font-mono text-xl text-lime break-all">{t(cur.demo)}</p>}
            <div className="mt-5 h-2 rounded-full bg-surface overflow-hidden"><div className="h-full w-2/3 bg-lime" /></div>
          </div>
        </div>
      </div>
    </Section>
  );
}

const JOB_META = [
  { icon: Images, badge: 'Locked till paid', dot: false, slug: 'proofs-riya-wedding' },
  { icon: FileStack, badge: 'Opened 4 min ago', dot: true, slug: 'acme-proposal' },
  { icon: Presentation, badge: '3 opens · 2 investors', dot: true, slug: 'seed-deck' },
  { icon: Briefcase, badge: 'Always live', dot: true, slug: 'ashu-portfolio' },
  { icon: GraduationCap, badge: 'QR on the board', dot: false, slug: 'class-9-notes' },
  { icon: Globe, badge: 'Live page', dot: true, slug: 'launch-page' }
];

function Jobs() {
  const host = SITE_URL.replace(/^https?:\/\//, '');
  return (
    <Section eyebrow="Where it saves you" title="Files that change after you send them">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {JOBS.map((j, i) => {
          const m = JOB_META[i] || JOB_META[0];
          const I = m.icon;
          return (
            <Link key={j.t} to={j.to} className="group flex min-w-0 flex-col rounded-3xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:border-lime">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-ink text-lime"><I size={20} /></span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] text-zinc-300">
                  {m.dot ? <span className="h-1.5 w-1.5 rounded-full bg-lime" /> : <Lock size={11} />}{m.badge}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-white">{j.t}</h3>
              <p className="mt-2 text-zinc-400 flex-1">{j.d}</p>
              <p className="mt-5 flex items-center gap-2 rounded-xl border border-line bg-ink px-3 py-2 font-mono text-xs text-zinc-400 truncate"><Link2 size={12} className="shrink-0" />{host}/d/{m.slug}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-lime">Show me <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

export function HowItWorks({ title, steps = STEPS }) {
  const { t, usd } = useLang();
  return (
    <Section eyebrow={t('The flow')} title={title || t('Send once. Fix forever.')}>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.t} className="rounded-3xl border border-line bg-surface p-7">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-lime font-display font-extrabold text-ink">{i + 1}</span>
            <h3 className="mt-5 font-display text-xl font-bold text-white">{t(s.t)}</h3>
            <p className="mt-2 text-zinc-400">{t(s.d)}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-zinc-500">{t('1 GB free. 10 GB on Pro, from {price} a month when paid yearly.', { price: usd(PLANS.yearly.perMonth) })}</p>
    </Section>
  );
}

function Problems() {
  const { t } = useLang();
  return (
    <Section id="why" eyebrow={t('Why Tapdrop')} title={t('Four things that go wrong after you hit send')} sub={t('Pulled from what people complain about on Reddit, Dropbox and Adobe forums and review sites. Each one is fixed by default here.')}>
      <div className="grid gap-4 md:grid-cols-2">
        {PAINS.map((p) => (
          <article key={p.pain} className="rounded-3xl border border-line bg-surface p-7">
            <p className="font-display text-xl font-bold leading-snug text-zinc-200"><Quote size={16} className="mb-2 text-zinc-600" />{t(p.pain)}</p>
            <p className="mt-4 flex gap-2 text-zinc-300"><Check size={18} className="mt-0.5 shrink-0 text-lime" />{t(p.fix)}</p>
            <p className="mt-4 text-xs text-zinc-600">{t(p.src)}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const OPENS = [3, 7, 4, 12, 9, 15, 6];

function Tracking() {
  const { lang, t } = useLang();
  const [hover, setHover] = useState(5);
  const max = Math.max(...OPENS);
  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">{t('Open counter')}</p>
          <h2 className="font-display text-3xl md:text-[44px] leading-[1.05] font-extrabold tracking-tight text-white">{t('Did they look at it yet?')}</h2>
          <p className="mt-4 text-lg text-zinc-400">{t('Skip the “did you get my file?” text. Each link counts how often it was opened and when the latest open was, so your follow-up lands at the right moment.')}</p>
          <ul className="mt-6 space-y-2.5 text-zinc-300">
            {['Running count per link', 'Time of the latest open', 'Optional cap: off after N opens', 'On Free as well'].map((x) => (
              <li key={x} className="flex gap-2.5"><Check size={18} className="text-lime shrink-0" />{t(x)}</li>
            ))}
          </ul>
          {lang === 'en' && <a href="#tools" className="btn-ghost mt-8">Check a link's opens <ArrowRight size={14} /></a>}
        </div>
        <div className="min-w-0 rounded-3xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500">acme-proposal.pdf</p>
              <p className="font-display text-3xl font-extrabold text-white">{OPENS.reduce((a, b) => a + b, 0)} <span className="text-base font-medium text-zinc-500">{t('opens this week')}</span></p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 text-xs text-lime"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />{t('Opened 2 min ago')}</span>
          </div>
          <div className="mt-8 flex h-48 items-end gap-3" onMouseLeave={() => setHover(5)}>
            {OPENS.map((v, i) => (
              <button key={DAYS[i]} type="button" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} className="group relative flex h-full flex-1 flex-col justify-end items-center gap-2" aria-label={t('{day}: {n} opens', { day: t(DAYS[i]), n: v })}>
                {hover === i && <span className="absolute -top-1 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-ink">{v}</span>}
                <span className={`w-full rounded-t-lg transition-all ${hover === i ? 'bg-lime' : 'bg-zinc-700'}`} style={{ height: `${(v / max) * 80}%` }} />
                <span className="text-[11px] text-zinc-500">{t(DAYS[i])}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-600">{t('Sample data. Your dashboard shows your real numbers.')}</p>
        </div>
      </div>
    </Section>
  );
}
