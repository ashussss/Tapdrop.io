import React, { useState } from 'react';
import {
  Zap, Upload, Link2, IndianRupee, Lock, Clock, Shield, Check, X, Copy,
  FileText, Palette, GraduationCap, Code2, ChevronDown, Sparkles,
} from 'lucide-react';
import { config } from './config.js';

const LIME = '#C6FF00';

function upiLink(amount, note) {
  const p = new URLSearchParams({ pa: config.upiId, pn: config.upiName, am: String(amount), cu: 'INR', tn: note });
  return `upi://pay?${p.toString()}`;
}

function PayModal({ plan, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!plan) return null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(config.upiId); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-zinc-800 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black">{plan.name}</h3>
          <button onClick={onClose} aria-label="Close" className="text-zinc-400 hover:text-white"><X size={20} /></button>
        </div>
        {config.upiId ? (
          <>
            <p className="mt-2 text-sm text-zinc-400">Pay <span className="text-white font-bold">₹{plan.amount}</span> by UPI. After paying, send the screenshot{config.contactEmail ? <> to <a className="underline" href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></> : ''} and we activate your account within a few hours.</p>
            <a href={upiLink(plan.amount, plan.note)} className="mt-5 block text-center rounded-2xl py-3 font-black text-zinc-950" style={{ background: LIME }}>Open UPI app</a>
            <button onClick={copy} className="mt-3 w-full flex items-center justify-center gap-2 rounded-2xl py-3 border border-zinc-700 text-sm">
              <Copy size={16} /> {copied ? 'Copied!' : config.upiId}
            </button>
          </>
        ) : (
          <p className="mt-3 text-sm text-zinc-400">Payments open very soon.{config.contactEmail ? <> Email <a className="underline" href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a> to reserve this price.</> : ' Check back shortly.'}</p>
        )}
      </div>
    </div>
  );
}

function Btn({ children, onClick, href, primary, className = '' }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black transition hover:scale-[1.02] ${primary ? 'text-zinc-950' : 'border border-zinc-700 text-white hover:border-zinc-500'} ${className}`;
  const style = primary ? { background: LIME } : undefined;
  return href
    ? <a href={href} target="_blank" rel="noreferrer" className={cls} style={style}>{children}</a>
    : <button onClick={onClick} className={cls} style={style}>{children}</button>;
}

const faqs = [
  ['What is a Paid Drop?', 'Upload a file (notes, presets, code, ebook), set a price and share one link. Buyers pay by UPI or card and get the download instantly. You keep 90%.'],
  ['What does the lifetime deal include?', 'Every Pro feature, forever, for a one-time payment. The early-bird price is only for the first 100 users and goes up after that.'],
  ['How do payouts work?', 'Payments go through Razorpay. Your earnings are settled to your bank account or UPI.'],
  ['Is my file safe?', 'Drops can be password protected and set to expire. Paid files unlock only after payment.'],
];

export default function App() {
  const [plan, setPlan] = useState(null);
  const [open, setOpen] = useState(0);
  const { prices } = config;

  const buy = (key) => {
    const link = key === 'lifetime' ? config.lifetimeLink : config.proLink;
    if (link) { window.open(link, '_blank', 'noopener'); return; }
    setPlan(key === 'lifetime'
      ? { name: 'Lifetime Pro (early-bird)', amount: prices.lifetime, note: 'TapDrop Lifetime' }
      : { name: 'Pro (monthly)', amount: prices.pro, note: 'TapDrop Pro' });
  };
  const waitlist = config.waitlistUrl || (config.contactEmail ? `mailto:${config.contactEmail}?subject=Paid%20Drops%20early%20access` : undefined);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-5 py-5">
        <a href="#" className="text-2xl font-black tracking-tight">Tap<span style={{ color: LIME }}>Drop</span></a>
        <div className="hidden sm:flex items-center gap-6 text-sm text-zinc-400">
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#paid" className="hover:text-white">Paid Drops</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </div>
        <Btn primary onClick={() => buy('lifetime')}>Get Lifetime</Btn>
      </nav>

      {/* Hero */}
      <header className="max-w-4xl mx-auto px-5 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 px-4 py-1.5 text-xs text-zinc-300">
          <Sparkles size={14} style={{ color: LIME }} /> Early-bird: Lifetime Pro at ₹{prices.lifetime} for the first 100 users
        </div>
        <h1 className="mt-6 text-5xl sm:text-7xl font-black tracking-tight leading-[1.02]">
          Drop anything.<br /><span style={{ color: LIME }}>Get paid.</span>
        </h1>
        <p className="mt-6 text-lg text-zinc-400 max-w-2xl mx-auto">
          Share files, code and links in one tap. Or put a price on them and sell your notes, presets and templates with a single link.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Btn primary onClick={() => buy('lifetime')}><Zap size={16} /> Lock ₹{prices.lifetime} lifetime</Btn>
          {waitlist && <Btn href={waitlist}><IndianRupee size={16} /> Start selling (creator early access)</Btn>}
        </div>
      </header>

      {/* How it works */}
      <section id="how" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-3xl font-black text-center">Three taps. Done.</h2>
        <div className="mt-10 grid sm:grid-cols-3 gap-4">
          {[
            [Upload, 'Drop', 'Drag in a file, paste code or a link.'],
            [Link2, 'Share', 'Get a short link. Send it on WhatsApp, Insta, anywhere.'],
            [IndianRupee, 'Earn', 'Optional: set a price. Buyers pay, you get paid.'],
          ].map(([Icon, t, d], i) => (
            <div key={t} className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-950" style={{ background: LIME }}><Icon size={20} /></span>
                <span className="text-xs text-zinc-500 font-bold">STEP {i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl font-black">{t}</h3>
              <p className="mt-1 text-zinc-400 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Paid drops */}
      <section id="paid" className="max-w-6xl mx-auto px-5 py-16">
        <div className="rounded-[2rem] border border-zinc-800 bg-gradient-to-br from-zinc-900 to-black p-8 sm:p-12 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-bold tracking-widest" style={{ color: LIME }}>PAID DROPS</p>
            <h2 className="mt-3 text-4xl font-black leading-tight">Turn any file into a product.</h2>
            <p className="mt-4 text-zinc-400">No website, no store setup. Set a price from ₹19, share the link, and buyers unlock the download after paying by UPI or card. You keep 90% of every sale.</p>
            {waitlist && <Btn href={waitlist} primary className="mt-6">Join creator early access</Btn>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[[GraduationCap, 'Class notes & PYQs'], [Palette, 'Lightroom presets'], [Code2, 'Code & templates'], [FileText, 'Ebooks & guides']].map(([Icon, t]) => (
              <div key={t} className="rounded-2xl border border-zinc-800 p-5">
                <Icon size={22} style={{ color: LIME }} />
                <p className="mt-3 text-sm font-bold">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-3xl font-black text-center">Simple pricing</h2>
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          <div className="rounded-3xl border border-zinc-800 p-7">
            <h3 className="font-black text-lg">Free</h3>
            <p className="mt-2 text-4xl font-black">₹0</p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-300">
              {['100 MB per drop', 'Links expire in 24 hours', 'Paid Drops (10% fee)'].map((f) => <li key={f} className="flex gap-2"><Check size={16} className="text-zinc-500" />{f}</li>)}
            </ul>
          </div>
          <div className="rounded-3xl border border-zinc-800 p-7">
            <h3 className="font-black text-lg">Pro</h3>
            <p className="mt-2 text-4xl font-black">₹{prices.pro}<span className="text-base text-zinc-500 font-bold">/month</span></p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-300">
              {[[Upload, '2 GB per drop'], [Clock, 'Links that never expire'], [Lock, 'Password-protected drops'], [Link2, 'Custom links, no branding'], [IndianRupee, 'Paid Drops (5% fee)']].map(([I, f]) => <li key={f} className="flex gap-2"><I size={16} style={{ color: LIME }} />{f}</li>)}
            </ul>
            <Btn onClick={() => buy('pro')} className="mt-7 w-full">Go Pro</Btn>
          </div>
          <div className="rounded-3xl p-7 relative border-2" style={{ borderColor: LIME }}>
            <span className="absolute -top-3 left-7 rounded-full px-3 py-1 text-[11px] font-black text-zinc-950" style={{ background: LIME }}>EARLY-BIRD</span>
            <h3 className="font-black text-lg">Lifetime Pro</h3>
            <p className="mt-2 text-4xl font-black">₹{prices.lifetime} <span className="text-base text-zinc-500 line-through font-bold">₹{prices.lifetimeRegular}</span></p>
            <p className="text-xs text-zinc-400 mt-1">One-time. First 100 users only.</p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-300">
              {['Everything in Pro, forever', 'Paid Drops at 5% fee, forever', 'Early access to new features', 'Founding member badge'].map((f) => <li key={f} className="flex gap-2"><Shield size={16} style={{ color: LIME }} />{f}</li>)}
            </ul>
            <Btn primary onClick={() => buy('lifetime')} className="mt-7 w-full">Get lifetime access</Btn>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-5 py-16">
        <h2 className="text-3xl font-black text-center">Questions</h2>
        <div className="mt-8 space-y-3">
          {faqs.map(([q, a], i) => (
            <div key={q} className="rounded-2xl border border-zinc-800">
              <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between p-5 text-left font-bold">
                {q}<ChevronDown size={18} className={`transition ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="px-5 pb-5 -mt-2 text-sm text-zinc-400">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-900 py-10 text-center text-sm text-zinc-500">
        <p className="font-black text-white">Tap<span style={{ color: LIME }}>Drop</span></p>
        <p className="mt-2">© {new Date().getFullYear()} TapDrop{config.contactEmail ? <> · <a className="hover:text-white" href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></> : null}</p>
      </footer>

      <PayModal plan={plan} onClose={() => setPlan(null)} />
    </div>
  );
}
