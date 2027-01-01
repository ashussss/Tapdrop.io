import React from 'react';
import {
  ArrowRight, Check, X, Link2, Flame, Users, Hourglass, Inbox, Lock, CalendarClock, FileArchive, IndianRupee, RefreshCw, QrCode, KeyRound, Contact, Sparkles
} from 'lucide-react';
import { Section, Faq, FinalCta, nextAfter } from '../ui.jsx';
import RelatedLinks from '../RelatedLinks.jsx';
import { Link } from '../../lib/router.jsx';
import { useLang } from '../../i18n/index.jsx';
import { featuresIn, fullPage } from '../lang/packs.js';
import { hubPath, langPage } from '../lang/index.js';
import { FEATURES, featurePath, STATUS_LABEL } from './data.js';

const ICONS = { Link2, Flame, Users, Hourglass, Inbox, Lock, CalendarClock, FileArchive, IndianRupee, RefreshCw, QrCode, KeyRound, Contact, Sparkles };

// The features and the address of their index page, in the page's language.
function useFeatures() {
  const { lang } = useLang();
  return lang === 'en' ? { all: FEATURES, hub: '/features' } : { all: featuresIn(lang), hub: hubPath(lang, 'features') };
}
const urlOf = (f) => f.path || featurePath(f);

function StatusBadge({ status, className = '' }) {
  const { t } = useLang();
  const label = STATUS_LABEL[status];
  if (!label) return null;
  const tone = status === 'soon' ? 'border-zinc-600 text-zinc-300' : 'border-lime/50 text-lime';
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${tone} ${className}`}>{t(label)}</span>;
}

function CtaButton({ cta, className = '' }) {
  return (
    <Link to={cta.to} className={`inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-semibold text-ink hover:brightness-110 ${className}`}>
      {cta.label}<ArrowRight size={18} />
    </Link>
  );
}

// ---------- One feature explainer: /features/:slug ----------
export function FeaturePage({ feature: f }) {
  const Icon = ICONS[f.icon] || Link2;
  const { lang, t, to } = useLang();
  const { all, hub } = useFeatures();
  const others = nextAfter(all, all.findIndex((x) => x.slug === f.slug), 6);
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_80%_0%,rgba(198,255,0,.13),transparent_60%)]" />
        <div className="relative mx-auto max-w-4xl px-4 pt-12 pb-10">
          <nav className="text-xs text-zinc-500 mb-6" aria-label="Breadcrumb">
            <Link to={to('/')} className="hover:text-white">{t('Home')}</Link> / <Link to={hub} className="hover:text-white">{t('Features')}</Link> / <span className="text-zinc-300">{f.nav}</span>
          </nav>
          <div className="flex items-center gap-3 mb-5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime/10 text-lime"><Icon size={24} /></span>
            <StatusBadge status={f.status} />
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">{f.h1}</h1>
          <p className="mt-5 text-xl md:text-2xl text-zinc-300 leading-snug max-w-3xl">{f.hero}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <CtaButton cta={f.cta} />
            <Link to={hub} className="text-sm text-zinc-400 hover:text-white">{t('See all features')}</Link>
          </div>
          {f.englishScreen && <p className="mt-3 text-sm text-zinc-500">{t('The next screen is in English for now.')}</p>}
        </div>
      </section>

      <Section className="!py-8 !max-w-4xl">
        <div className="rounded-3xl border border-line bg-surface p-7 md:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-lime">{t('Short answer')}</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-white">{f.q}</h2>
          <p className="mt-3 text-lg text-zinc-200 leading-relaxed">{f.what}</p>
        </div>
      </Section>

      <Section eyebrow={t('Who is this for?')} title={t('Made for people like you')} className="!max-w-4xl !py-12">
        <ul className="flex flex-wrap gap-2.5">
          {f.audience.map((a) => (
            <li key={a} className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-zinc-200">{a}</li>
          ))}
        </ul>
      </Section>

      <Section eyebrow={t('Real use cases')} title={t('How people use it')} className="!max-w-4xl !py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {f.useCases.map((u) => (
            <div key={u.who} className="rounded-2xl border border-line bg-surface p-6">
              <p className="font-display text-lg font-bold text-white">{u.who}</p>
              <p className="mt-2 text-zinc-400 leading-relaxed">{u.what}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t('How it works')} title={t('Three steps, that\'s it')} className="!max-w-4xl !py-12">
        <ol className="grid gap-4 md:grid-cols-3">
          {f.steps.map((s, i) => (
            <li key={s.t} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-bold text-ink">{i + 1}</span>
              <p className="mt-4 font-semibold text-white">{s.t}</p>
              <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow={t('Why Tapdrop')} title={t('Compared with Drive and WeTransfer')} className="!max-w-4xl !py-12">
        <ul className="space-y-3">
          {f.why.map(([name, text]) => {
            const ours = name === 'Tapdrop';
            return (
              <li key={name} className={`flex gap-4 rounded-2xl border p-5 ${ours ? 'border-lime/60 bg-lime/[0.06]' : 'border-line bg-surface'}`}>
                <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${ours ? 'bg-lime text-ink' : 'bg-white/5 text-zinc-500'}`}>
                  {ours ? <Check size={16} /> : <X size={16} />}
                </span>
                <div>
                  <p className={`font-semibold ${ours ? 'text-lime' : 'text-white'}`}>{name}</p>
                  <p className="mt-1 text-zinc-300 leading-relaxed">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-8"><CtaButton cta={f.cta} /></div>
      </Section>

      <Faq items={f.faq.map(([q, a]) => ({ q, a }))} title={t('{name}: quick questions', { name: f.nav })} />

      {lang === 'en' && <RelatedLinks path={featurePath(f)} />}
      <Section eyebrow={t('More features')} title={t('What else Tapdrop can do')}>
        <FeatureGrid list={others} />
        <Link to={hub} className="mt-6 inline-flex items-center gap-1 text-sm text-lime hover:underline">{t('All {n} features', { n: all.length })}<ArrowRight size={14} /></Link>
      </Section>
      <FinalCta />
    </>
  );
}

export function FeatureGrid({ list }) {
  const { all } = useFeatures();
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {(list || all).map((x) => {
        const I = ICONS[x.icon] || Link2;
        return (
          <Link key={x.slug} to={urlOf(x)} className="group rounded-2xl border border-line bg-surface p-5 hover:border-lime">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime"><I size={20} /></span>
              <StatusBadge status={x.status} />
            </div>
            <p className="mt-4 font-semibold text-white">{x.h1}</p>
            <p className="mt-1 text-sm text-zinc-400 line-clamp-2">{x.hero}</p>
          </Link>
        );
      })}
    </div>
  );
}

// ---------- Hub: /features ----------
const HUB = { h1: 'Everything Tapdrop can do', sub: 'Each feature in plain words: what it is, who it is for, and how to use it in three steps.' };
export function FeaturesHub() {
  const { lang, t, to, path } = useLang();
  const text = lang === 'en' ? HUB : fullPage(langPage(path));
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_80%_0%,rgba(198,255,0,.13),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-4">
          <nav className="text-xs text-zinc-500 mb-6" aria-label="Breadcrumb">
            <Link to={to('/')} className="hover:text-white">{t('Home')}</Link> / <span className="text-zinc-300">{t('Features')}</span>
          </nav>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">{text.h1}</h1>
          <p className="mt-5 text-xl text-zinc-300 max-w-2xl">{text.sub}</p>
        </div>
      </section>
      <Section className="!pt-10"><FeatureGrid /></Section>
      <FinalCta />
    </>
  );
}
