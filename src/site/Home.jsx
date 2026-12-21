import React, { useEffect, useState } from 'react';
import { ArrowRight, Bot, Terminal, Sparkles, ShieldCheck, Zap, Smartphone, Check, Lock, Eye, Presentation, Briefcase, GraduationCap, Globe, Images, Link2, Bell, UploadCloud, Copy, Quote, DollarSign, FileStack, Infinity as InfinityIcon } from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import { Section, Faq, PricingCards, FinalCta, Qr } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { SITE_URL, CONTROLS, SHARE_TABS, JOBS, AUDIENCES, STEPS, HOME_FAQ, SCENARIOS } from './content.js';

const FORMATS = ['PDF', 'JPG', 'PNG', 'HEIC', 'MP4', 'MOV', 'MP3', 'WAV', 'DOCX', 'PPTX', 'XLSX', 'CSV', 'JSON', 'HTML', 'ZIP', 'TXT', 'MD', 'WEBP', 'GIF', 'M4A', 'JS', 'PY', 'SVG', 'WEBM'];

export default function Home() {
  return (
    <>
      <Hero />
      <ProofBar />
      <FormatStrip />
      <FormatGrid />
      <ShareTabs />
      <FactsBar />
      <Controls />
      <Tracking />
      <Jobs />
      <Audiences />
      <HowItWorks />
      <InAction />
      <ForAi />
      <Scenarios />
      <Section id="pricing" eyebrow="Pricing" title="Free until you need more">
        <PricingCards />
      </Section>
      <Faq items={HOME_FAQ} />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_0%,rgba(198,255,0,.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 grid-dots opacity-40" />
      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 md:pt-20 grid gap-12 lg:grid-cols-[1.05fr_1fr] items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-zinc-300"><Sparkles size={12} className="text-lime" />Passwords, expiry & open tracking free on every plan</p>
          <h1 className="mt-5 font-display text-[44px] leading-[1] md:text-7xl font-extrabold tracking-tight text-white">
            Drop a file.<br /><span className="text-lime">Send a link.</span><br />Done in seconds.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-zinc-400">Tapdrop turns PDFs, photos, videos, voice notes and any other file into a short link and QR code. People open it in their browser in one tap, no app or account needed.</p>
          <ul className="mt-6 grid gap-2 text-sm text-zinc-300 sm:grid-cols-3">
            <li className="flex items-center gap-2"><Zap size={16} className="text-lime" />Live in seconds</li>
            <li className="flex items-center gap-2"><Smartphone size={16} className="text-lime" />Opens on any phone</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-lime" />You control access</li>
          </ul>
        </div>
        <UploadWidget />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pb-16">
        <figure className="rounded-[28px] border border-line bg-surface p-2 shadow-[0_40px_120px_-40px_rgba(198,255,0,.35)]">
          <video
            className="w-full aspect-video rounded-[22px] bg-ink"
            src="/tapdrop-explainer.mp4"
            poster="/tapdrop-explainer-poster.jpg"
            autoPlay muted loop playsInline controls preload="metadata"
            aria-label="TapDrop explainer: burn links, download limits, time-lock, same-link file replace, file requests, secure ZIP, secrets and selling files on UPI"
          />
          <figcaption className="px-3 py-2 text-xs text-zinc-500">90-second tour: burn links, download limits, time-lock, replace a file on the same link, file requests, secure ZIP, secret messages and selling files on UPI.</figcaption>
        </figure>
      </div>
    </section>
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

function ShareTabs() {
  const [t, setT] = useState(SHARE_TABS[0].id);
  const cur = SHARE_TABS.find((x) => x.id === t);
  return (
    <Section eyebrow="Any format" title="What are you sending today?" sub="Over 40 file types preview right in the browser. Everything else downloads in one tap.">
      <div className="flex flex-wrap gap-2 mb-6">
        {SHARE_TABS.map((x) => (
          <button key={x.id} onClick={() => setT(x.id)} className={`rounded-full px-4 py-2 text-sm font-medium border transition ${t === x.id ? 'bg-lime text-ink border-lime' : 'border-line text-zinc-300 hover:border-zinc-500'}`}>{x.label}</button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] rounded-3xl border border-line bg-surface p-8">
        <div>
          <h3 className="font-display text-2xl font-bold text-white">{cur.label}</h3>
          <p className="mt-3 text-zinc-400 text-lg">{cur.blurb}</p>
          <Link to={cur.to} className="mt-6 inline-flex items-center gap-1 text-lime font-semibold">Learn more <ArrowRight size={16} /></Link>
        </div>
        <div className="space-y-5">
          <div className="flex flex-wrap content-start gap-2">
            {cur.formats.map((f) => <span key={f} className="rounded-xl bg-ink border border-line px-4 py-3 font-mono text-sm text-white">{f}</span>)}
          </div>
          <ul className="space-y-2.5">
            {(TAB_POINTS[cur.id] || []).map((p) => (
              <li key={p} className="flex gap-2.5 text-sm text-zinc-300"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime/15"><Check size={12} className="text-lime" /></span>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Controls() {
  const [a, setA] = useState(CONTROLS[0].id);
  const cur = CONTROLS.find((c) => c.id === a);
  return (
    <Section eyebrow="Control" title="Five controls. All of them free." sub="The things you would pay extra for elsewhere come with every Tapdrop link.">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-2">
          {CONTROLS.map((c) => (
            <button key={c.id} onClick={() => setA(c.id)} className={`w-full text-left rounded-2xl border p-5 transition ${a === c.id ? 'border-lime bg-lime/5' : 'border-line bg-surface hover:border-zinc-600'}`}>
              <div className="flex items-center justify-between"><h3 className="font-semibold text-white">{c.title}</h3><span className="text-[10px] font-bold uppercase tracking-wider text-lime">Free</span></div>
              <p className={`text-sm text-zinc-400 mt-1 ${a === c.id ? 'block' : 'hidden md:block'}`}>{c.d}</p>
            </button>
          ))}
        </div>
        <div className="rounded-3xl border border-line bg-gradient-to-br from-surface to-ink p-8 grid place-items-center min-h-[320px]">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-ink p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-zinc-500">{cur.title}</p>
            {cur.id === 'qr' ? <div className="mt-4"><Qr value={SITE_URL} size={150} /></div> : <p className="mt-4 font-mono text-xl text-lime break-all">{cur.demo}</p>}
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
    <Section eyebrow="Use it for" title="One tool, six jobs people pay for">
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
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-lime">See how it works <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

function Audiences() {
  return (
    <Section eyebrow="Who it is for" title="Made for people who send work">
      <div className="grid gap-4 md:grid-cols-4">
        {AUDIENCES.map((a) => (
          <div key={a.t} className="rounded-3xl bg-surface border border-line p-6">
            <h3 className="font-display text-lg font-bold text-white">{a.t}</h3>
            <p className="mt-2 text-sm text-zinc-400">{a.d}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-zinc-400">Planning a wedding, party or school trip? <Link to="/wedding-photos" className="text-lime underline">Share every photo as one album with a QR code</Link>.</p>
    </Section>
  );
}

export function HowItWorks() {
  return (
    <Section eyebrow="How it works" title="Three steps, no learning curve">
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className="rounded-3xl border border-line bg-surface p-7">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-lime font-display font-extrabold text-ink">{i + 1}</span>
            <h3 className="mt-5 font-display text-xl font-bold text-white">{s.t}</h3>
            <p className="mt-2 text-zinc-400">{s.d}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-zinc-500">Free gives you 1 GB of storage. Pro gives you 10 GB, from $2.42 a month billed yearly.</p>
    </Section>
  );
}

function ForAi() {
  return (
    <Section>
      <div className="grid gap-8 md:grid-cols-2 rounded-[32px] border border-line bg-surface p-8 md:p-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">For AI assistants & developers</p>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white">Let your AI hand you a link</h2>
          <p className="mt-4 text-zinc-400">Built a page with Claude, ChatGPT or Cursor? Save it as one HTML file and drop it on Tapdrop to get a live link you can send to a client in seconds.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/docs/developers" className="btn-lime">Developer docs</Link>
            <Link to="/html-hosting" className="btn-ghost">Host an HTML page</Link>
          </div>
        </div>
        <div className="rounded-2xl bg-ink border border-line p-5 font-mono text-sm text-zinc-300 space-y-3">
          <p className="flex items-center gap-2 text-zinc-500"><Bot size={14} />you → assistant</p>
          <p>"Build me a one-page pricing mockup as a single HTML file."</p>
          <p className="flex items-center gap-2 text-zinc-500"><Terminal size={14} />then</p>
          <p className="text-lime">drop mockup.html on tapdrop → /d/pricing-mockup</p>
        </div>
      </div>
    </Section>
  );
}

function Scenarios() {
  return (
    <Section eyebrow="In practice" title="What a Tapdrop link replaces" sub="Three everyday workflows, start to finish.">
      <div className="grid gap-4 md:grid-cols-3">
        {SCENARIOS.map((s) => (
          <figure key={s.who} className="flex flex-col rounded-3xl border border-line bg-surface p-6 transition hover:border-zinc-600">
            <Quote size={22} className="text-lime" />
            <p className="mt-4 flex-1 text-zinc-200 leading-relaxed">{s.what}</p>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-lime/15 font-display font-bold text-lime">{s.who[0]}</span>
              <span className="text-sm font-semibold text-white">{s.who}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

// ---------- New sections ----------
const TAB_POINTS = {
  docs: ['Opens as a page, not a download', 'Password and expiry on every plan', 'Replace the file, keep the link'],
  photos: ['Original quality, never compressed', 'One album link and one QR for everyone', 'Guests need no app or login'],
  media: ['Plays right in the browser', 'No 25 MB email limit', 'Record a voice note in the tab'],
  sites: ['Single HTML file goes live instantly', 'Perfect for AI-built mockups', 'Kill the page when the deal is done'],
  data: ['CSV previews as a table', 'JSON and code in monospace', 'ZIPs download in one tap']
};

function ProofBar() {
  const items = [
    [DollarSign, '$0 to start, no card'],
    [Smartphone, 'Opens on any phone'],
    [ShieldCheck, 'Password, expiry, view limits'],
    [Bell, 'See every open'],
    [InfinityIcon, 'Links stay live while you want']
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10">
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-zinc-400">
        {items.map(([I, t]) => <li key={t} className="inline-flex items-center gap-2"><I size={15} className="text-lime" />{t}</li>)}
      </ul>
    </div>
  );
}

const GRID = [
  ['PDF', 'Reads inline'], ['JPG', 'Full quality'], ['MP4', 'Streams'], ['DOCX', 'One-tap open'],
  ['PPTX', 'Deck link'], ['XLSX', 'Download'], ['CSV', 'Table preview'], ['MP3', 'Plays inline'],
  ['WAV', 'Plays inline'], ['ZIP', 'One-tap download'], ['HTML', 'Live page'], ['JSON', 'Code view'],
  ['MD', 'Text preview'], ['SVG', 'Sharp at any size'], ['HEIC', 'iPhone photos'], ['MOV', 'Streams']
];

function FormatGrid() {
  return (
    <Section eyebrow="Any file" title="Any file becomes one clean link" sub="Drop it in, get a short link. If the browser can show it, your viewer sees it instantly. If not, it downloads in one tap.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {GRID.map(([ext, what], i) => (
          <div key={ext} className={`group rounded-2xl border border-line p-4 transition hover:-translate-y-1 hover:border-lime ${i % 5 === 0 ? 'bg-lime/[.06]' : 'bg-surface'}`}>
            <p className="font-display text-xl font-extrabold text-white group-hover:text-lime">.{ext.toLowerCase()}</p>
            <p className="mt-1 text-xs text-zinc-500">{what}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function FactsBar() {
  const facts = [['40+', 'file types preview in the browser'], ['1 GB', 'free storage, 10 GB on Pro'], ['0', 'apps your viewer installs'], ['5', 'link controls, all free']];
  return (
    <div className="border-y border-line bg-surface/60">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
        {facts.map(([n, l]) => (
          <div key={l} className="text-center">
            <dt className="font-display text-4xl md:text-5xl font-extrabold text-lime">{n}</dt>
            <dd className="mt-1 text-sm text-zinc-400">{l}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const OPENS = [3, 7, 4, 12, 9, 15, 6];

function Tracking() {
  const [hover, setHover] = useState(5);
  const max = Math.max(...OPENS);
  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">View tracking</p>
          <h2 className="font-display text-3xl md:text-[44px] leading-[1.05] font-extrabold tracking-tight text-white">Know the moment it opens</h2>
          <p className="mt-4 text-lg text-zinc-400">Stop sending “just checking if you saw it” messages. Every link counts its opens and shows when the last one happened, so you call at the right time.</p>
          <ul className="mt-6 space-y-2.5 text-zinc-300">
            {['Open count on every link', 'Last opened time', 'Optional cap: the link dies after N opens', 'Free plan included'].map((t) => (
              <li key={t} className="flex gap-2.5"><Check size={18} className="text-lime shrink-0" />{t}</li>
            ))}
          </ul>
          <a href="#tools" className="btn-ghost mt-8">Try the view tracker <ArrowRight size={14} /></a>
        </div>
        <div className="min-w-0 rounded-3xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500">acme-proposal.pdf</p>
              <p className="font-display text-3xl font-extrabold text-white">{OPENS.reduce((a, b) => a + b, 0)} <span className="text-base font-medium text-zinc-500">opens this week</span></p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 text-xs text-lime"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />Opened 2 min ago</span>
          </div>
          <div className="mt-8 flex h-48 items-end gap-3" onMouseLeave={() => setHover(5)}>
            {OPENS.map((v, i) => (
              <button key={DAYS[i]} type="button" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} className="group relative flex h-full flex-1 flex-col justify-end items-center gap-2" aria-label={`${DAYS[i]}: ${v} opens`}>
                {hover === i && <span className="absolute -top-1 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-ink">{v}</span>}
                <span className={`w-full rounded-t-lg transition-all ${hover === i ? 'bg-lime' : 'bg-zinc-700'}`} style={{ height: `${(v / max) * 80}%` }} />
                <span className="text-[11px] text-zinc-500">{DAYS[i]}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-600">Sample data. Your dashboard shows your real numbers.</p>
        </div>
      </div>
    </Section>
  );
}

function InAction() {
  const host = SITE_URL.replace(/^https?:\/\//, '');
  return (
    <Section eyebrow="See it in action" title="From file to link in about ten seconds">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="min-w-0 rounded-3xl border border-line bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">1 · Drop</p>
          <div className="mt-4 grid place-items-center rounded-2xl border-2 border-dashed border-lime/40 bg-ink py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-lime text-ink"><UploadCloud size={22} /></span>
            <p className="mt-3 font-semibold text-white">wedding-album (48 photos)</p>
            <div className="mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-zinc-800"><div className="h-full w-3/4 rounded-full bg-lime" /></div>
            <p className="mt-2 text-xs text-zinc-500">Uploading… 75%</p>
          </div>
        </div>
        <div className="min-w-0 rounded-3xl border border-line bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">2 · Share</p>
          <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl bg-ink py-8 px-4 text-center sm:flex-row sm:text-left sm:px-6">
            <Qr value={`${SITE_URL}/d/riya-wedding`} size={120} />
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime"><Check size={16} />Your link is ready</p>
              <p className="mt-2 truncate rounded-lg border border-line px-3 py-2 font-mono text-sm text-white">{host}/d/riya-wedding</p>
              <p className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-400"><span className="inline-flex items-center gap-1"><Copy size={12} />Copy</span>·<span className="inline-flex items-center gap-1"><Lock size={12} />Password on</span>·<span className="inline-flex items-center gap-1"><Eye size={12} />Tracking on</span></p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-8 text-center"><a href="#upload" className="btn-lime">Try it with your file <ArrowRight size={14} /></a></div>
    </Section>
  );
}
