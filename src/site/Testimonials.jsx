import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Section } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { useLang } from '../i18n/index.jsx';

export function TestimonialCard({ item, children }) {
  return (
    <figure className="flex h-full min-w-0 flex-col rounded-3xl border border-line bg-surface p-7">
      <blockquote className="flex-1 break-words text-zinc-200 leading-relaxed">“{item.text}”</blockquote>
      <figcaption className="mt-6 flex min-w-0 items-center gap-3">
        {item.photo_url
          ? <img src={item.photo_url} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover" />
          : <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime font-display font-extrabold text-ink">{[...item.name][0].toUpperCase()}</span>}
        <span className="min-w-0">
          <span className="block break-words font-semibold text-white">{item.name}</span>
          {item.role && <span className="block break-words text-sm text-zinc-400">{item.role}</span>}
        </span>
      </figcaption>
      {children}
    </figure>
  );
}

/** Approved testimonials (api/_testimonials.js). Takes no space until there is at least one. */
export default function Testimonials() {
  const { t } = useLang();
  const [items, setItems] = useState([]);
  useEffect(() => {
    let live = true;
    fetch('/api/badge?testimonials').then((r) => (r.ok ? r.json() : null)).then((d) => live && d?.items && setItems(d.items)).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!items.length) return null;
  return (
    <Section id="testimonials" eyebrow={t('In their words')} title={t('What people say about Tapdrop')}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((x) => <li key={x.id} className="min-w-0"><TestimonialCard item={x} /></li>)}
      </ul>
      <Link to="/testimonial" className="btn-ghost mt-8">{t('Use Tapdrop? Tell us how it went')} <ArrowRight size={14} /></Link>
    </Section>
  );
}
