import React from 'react';
import { ArrowRight } from 'lucide-react';
import UploadWidget from '../UploadWidget.jsx';
import { Section, Faq } from '../ui.jsx';
import { Link } from '../../lib/router.jsx';
import { LANGS } from './index.js';

const Cards = ({ items }) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {items.map(([to, title, sub]) => (
      <Link key={to} to={to} className="rounded-2xl border border-line bg-surface p-5 hover:border-lime">
        <p className="font-semibold text-white">{title}</p>
        {sub && <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{sub}</p>}
      </Link>
    ))}
  </div>
);

const Switcher = ({ current }) => (
  <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-500">
    <Link to="/" lang="en" className="hover:text-white">English</Link>
    {LANGS.filter((l) => l.code !== current).map((l) => <Link key={l.code} to={`/${l.code}`} lang={l.lang} className="hover:text-white">{l.name}</Link>)}
  </p>
);

const cell = (v) => (v === true ? '✓' : v === false ? '—' : v);

export default function LangPage({ page }) {
  const { l } = page;
  const t = l.ui;
  const url = (p) => `/${l.code}/${p.slug}`;
  const at = l.pages.findIndex((p) => p.slug === page.slug);
  const near = page.hub ? l.pages : Array.from({ length: 6 }, (_, i) => l.pages[(at + 1 + i) % l.pages.length]);

  if (page.hub) {
    return (
      <div lang={l.lang}>
        <Section>
          <h1 className="max-w-3xl font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white">{page.h1}</h1>
          <p className="mt-4 mb-10 max-w-2xl text-lg text-zinc-400">{page.sub}</p>
          <Cards items={near.map((p) => [url(p), p.h1, p.sub])} />
          <p className="mt-10 text-zinc-400">{t.plans} <Link to="/pricing" className="text-lime underline">{t.pricing}</Link></p>
          <Switcher current={l.code} />
        </Section>
      </div>
    );
  }

  return (
    <div lang={l.lang}>
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-10 grid gap-10 items-center lg:grid-cols-2">
        <div>
          <nav className="text-xs text-zinc-500 mb-4" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">{t.home}</Link> / <Link to={`/${l.code}`} className="hover:text-white">{t.all}</Link> / <span className="text-zinc-300">{page.nav}</span>
          </nav>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]">{page.h1}</h1>
          <p className="mt-5 text-lg text-zinc-400">{page.sub}</p>
          <p className="mt-4 text-sm text-zinc-500">{t.note}</p>
        </div>
        <div lang="en"><UploadWidget initialTab={page.tab || 'upload'} accept={page.accept} compact /></div>
      </section>

      <Section className="!py-6">
        <div className="rounded-3xl border border-line bg-surface p-7 md:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-lime">{t.short}</p>
          <p className="mt-3 text-lg text-zinc-200 leading-relaxed">{page.a}</p>
        </div>
      </Section>

      <Section title={t.steps} className="!py-10">
        <ol className="grid gap-4 md:grid-cols-3">
          {page.s.map(([h, d], i) => (
            <li key={h} className="rounded-3xl border border-line bg-surface p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-bold text-ink">{i + 1}</span>
              <h3 className="mt-4 font-semibold text-white">{h}</h3>
              <p className="mt-2 text-zinc-400">{d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={page.th} className="!py-10">
        <div className="overflow-x-auto rounded-3xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface text-zinc-300"><tr>{page.head.map((h) => <th key={h} scope="col" className="p-4 text-left">{h}</th>)}</tr></thead>
            <tbody>{page.rows.map(([first, ...rest]) => <tr key={first} className="border-t border-line"><th scope="row" className="p-4 text-left font-semibold text-white">{first}</th>{rest.map((v, i) => <td key={i} className="p-4 text-zinc-300">{cell(v)}</td>)}</tr>)}</tbody>
          </table>
        </div>
        {page.note && <p className="mt-3 text-sm text-zinc-500">{page.note}</p>}
        <p className="mt-6 text-zinc-400">{t.plans} <Link to="/pricing" className="text-lime underline">{t.pricing}</Link></p>
      </Section>

      <Faq items={[...page.f, ...t.common].map(([q, a]) => ({ q, a }))} title={t.faq} />

      <Section title={t.more} className="!py-10">
        <Cards items={near.map((p) => [url(p), p.h1, p.sub])} />
        <Switcher current={l.code} />
      </Section>
    </div>
  );
}
