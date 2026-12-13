import React, { useEffect, useState } from 'react';
import { ArrowRight, Bot, Terminal, Sparkles, ShieldCheck, Zap, Smartphone } from 'lucide-react';
import UploadWidget from './UploadWidget.jsx';
import { Section, Faq, PricingCards, FinalCta, Qr } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { globalStats } from '../lib/store.js';
import { CONTROLS, SHARE_TABS, JOBS, AUDIENCES, STEPS, HOME_FAQ, SCENARIOS } from './content.js';

const FORMATS = ['PDF', 'JPG', 'PNG', 'HEIC', 'MP4', 'MOV', 'MP3', 'WAV', 'DOCX', 'PPTX', 'XLSX', 'CSV', 'JSON', 'HTML', 'ZIP', 'TXT', 'MD', 'WEBP', 'GIF', 'M4A', 'JS', 'PY', 'SVG', 'WEBM'];

export default function Home() {
  return (
    <>
      <Hero />
      <FormatStrip />
      <ShareTabs />
      <Controls />
      <Jobs />
      <Audiences />
      <HowItWorks />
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
  const [stats, setStats] = useState(null);
  useEffect(() => { globalStats().then(setStats).catch(() => {}); }, []);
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
          {stats && stats.links > 0 && (
            <p className="mt-6 text-sm text-zinc-500"><span className="text-white font-semibold">{stats.links.toLocaleString()}</span> links shared so far</p>
          )}
        </div>
        <UploadWidget />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pb-16">
        <figure className="rounded-[28px] border border-line bg-surface p-2 shadow-[0_40px_120px_-40px_rgba(198,255,0,.35)]">
          <video
            className="w-full aspect-video rounded-[22px] bg-ink"
            src="/tapdrop-teaser.mp4"
            poster="/tapdrop-teaser-poster.jpg"
            autoPlay muted loop playsInline controls preload="metadata"
            aria-label="Tapdrop teaser: drop a file, get a link, share it anywhere"
          />
          <figcaption className="px-3 py-2 text-xs text-zinc-500">42-second tour: drop a file, set expiry, get a live link, send it by chat, email or QR.</figcaption>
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
        <div className="flex flex-wrap content-start gap-2">
          {cur.formats.map((f) => <span key={f} className="rounded-xl bg-ink border border-line px-4 py-3 font-mono text-sm text-white">{f}</span>)}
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
            {cur.id === 'qr' ? <div className="mt-4"><Qr value="https://tapdrop-dusky.vercel.app" size={150} /></div> : <p className="mt-4 font-mono text-xl text-lime break-all">{cur.demo}</p>}
            <div className="mt-5 h-2 rounded-full bg-surface overflow-hidden"><div className="h-full w-2/3 bg-lime" /></div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Jobs() {
  return (
    <Section eyebrow="Use it for" title="One tool, six everyday jobs">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {JOBS.map((j, i) => (
          <Link key={j.t} to={j.to} className="group rounded-3xl border border-line bg-surface p-6 hover:border-lime transition">
            <span className="font-mono text-xs text-zinc-500">0{i + 1}</span>
            <h3 className="mt-3 font-display text-xl font-bold text-white">{j.t}</h3>
            <p className="mt-2 text-zinc-400">{j.d}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-lime opacity-0 group-hover:opacity-100 transition">Open guide <ArrowRight size={14} /></span>
          </Link>
        ))}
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
      <p className="mt-6 text-sm text-zinc-500">Free covers 5 MB of uploads. Bigger files need Pro, from $4 a month billed yearly.</p>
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
    <Section eyebrow="In practice" title="What a Tapdrop link replaces">
      <div className="grid gap-4 md:grid-cols-3">
        {SCENARIOS.map((s) => (
          <figure key={s.who} className="rounded-3xl border border-line bg-surface p-6">
            <figcaption className="text-xs uppercase tracking-widest text-lime">{s.who}</figcaption>
            <p className="mt-3 text-zinc-200">{s.what}</p>
          </figure>
        ))}
      </div>
    </Section>
  );
}
