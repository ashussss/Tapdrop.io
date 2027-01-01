import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { POSTS, LANG_POSTS, HTML, loaders } from 'virtual:blog';
import { Link, navigate } from '../lib/router.jsx';
import { FinalCta } from './ui.jsx';
import { useLang } from '../i18n/index.jsx';
import { hubPath } from './lang/index.js';

export { POSTS };
export const postFor = (path) => POSTS.find((p) => p.path === path);
// The posts in the page's language.
const usePosts = () => { const { lang } = useLang(); return lang === 'en' ? POSTS : LANG_POSTS.filter((p) => p.lang === lang); };

const fmt = (d, locale = 'en-US') => new Date(d + 'T00:00:00Z').toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function Card({ post, big = false }) {
  const { t, locale } = useLang();
  return (
    <Link to={post.path} className={`group flex flex-col rounded-3xl border border-line bg-surface overflow-hidden hover:border-lime transition-colors ${big ? 'lg:flex-row' : ''}`}>
      <img src={post.cover} alt={post.coverAlt} width="1200" height="630" loading={big ? 'eager' : 'lazy'} decoding="async" className={`w-full aspect-[1200/630] object-cover ${big ? 'lg:w-3/5' : ''}`} />
      <div className={`p-6 flex flex-col gap-3 ${big ? 'lg:justify-center lg:p-10' : ''}`}>
        <p className="text-xs uppercase tracking-[0.18em] text-lime">{post.category}</p>
        <h2 className={`font-display font-bold text-white leading-tight group-hover:text-lime ${big ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{post.h1}</h2>
        <p className="text-sm text-zinc-400 line-clamp-3">{post.description}</p>
        <p className="mt-auto text-xs text-zinc-500 flex items-center gap-2">{fmt(post.date, locale)} · <Clock size={12} /> {t('{n} min read', { n: post.minutes })}</p>
      </div>
    </Link>
  );
}

const INDEX = {
  h1: 'Send files without the headaches. Get paid for the good ones.',
  sub: 'Plain fixes for when an app says your file is too big, a link has expired or someone needs access. Plus straight talk on selling notes, PDFs and photos online.'
};

export function BlogIndex({ page = INDEX }) {
  const { t } = useLang();
  const posts = usePosts();
  const categories = [...new Set(posts.map((p) => p.category))];
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? posts : posts.filter((p) => p.category === cat);
  const [first, ...rest] = list;
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime mb-3">{t('The Tapdrop blog')}</p>
        <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.02]">{page.h1}</h1>
        <p className="mt-5 text-lg text-zinc-400 max-w-2xl">{page.sub}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          {['All', ...categories].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1.5 text-sm ${c === cat ? 'border-lime bg-lime text-ink font-semibold' : 'border-line text-zinc-300 hover:border-lime'}`}>{c === 'All' ? t('All') : c}</button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 space-y-6">
        {first && <Card post={first} big />}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => <Card key={p.slug} post={p} />)}
        </div>
        {!first && <p className="text-zinc-400">{t('New posts are on the way.')}</p>}
      </section>
      <FinalCta />
    </>
  );
}

// The post body is static HTML built from Markdown. On a prerendered page we
// reuse the HTML already in the DOM (so hydration matches); on client-side
// navigation we load the post's own small chunk.
function useBody(id) {
  const [html, setHtml] = useState(() => {
    if (HTML[id]) return HTML[id];
    if (typeof document !== 'undefined') {
      const el = document.getElementById('post-body');
      if (el && el.dataset.slug === id) return el.innerHTML;
    }
    return '';
  });
  useEffect(() => {
    let live = true;
    if (!html && loaders[id]) loaders[id]().then((m) => live && setHtml(m.default));
    return () => { live = false; };
  }, [id]);
  return html;
}

// Keep in-site links in the post body as client-side navigation.
function internalLinks(e) {
  const a = e.target.closest('a');
  const href = a?.getAttribute('href');
  if (!href || !href.startsWith('/') || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  navigate(href);
}

export function BlogPost({ post }) {
  const { lang, t, to, locale } = useLang();
  const html = useBody(post.id);
  const others = usePosts().filter((p) => p.id !== post.id);
  const related = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 3);
  return (
    <>
      <article className="mx-auto max-w-6xl px-4 pt-10 pb-12">
        <nav className="text-xs text-zinc-500 mb-6" aria-label="Breadcrumb">
          <Link to={to('/')} className="hover:text-white">{t('Home')}</Link> / <Link to={lang === 'en' ? '/blog' : hubPath(lang, 'blog')} className="hover:text-white">{t('Blog')}</Link> / <span className="text-zinc-300">{post.category}</span>
        </nav>
        <header className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.18em] text-lime">{post.category}</p>
          <h1 className="mt-3 font-display text-4xl md:text-[54px] font-extrabold tracking-tight text-white leading-[1.04]">{post.h1}</h1>
          <p className="mt-5 text-lg text-zinc-400">{post.description}</p>
          <div className="mt-6 flex items-center gap-3 text-sm text-zinc-400">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-bold text-ink">{post.author[0]}</span>
            <span><span className="text-zinc-200 font-semibold">{post.author}</span> · Tapdrop</span>
            <span className="text-zinc-600">|</span>
            <time dateTime={post.date}>{fmt(post.date, locale)}</time>
            <span className="text-zinc-600">|</span>
            <span>{t('{n} min read', { n: post.minutes })}</span>
          </div>
        </header>
        <img src={post.cover} alt={post.coverAlt} width="1200" height="630" className="mt-10 w-full rounded-3xl border border-line aspect-[1200/630] object-cover" fetchpriority="high" />

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div id="post-body" data-slug={post.id} className="post-body" onClick={internalLinks} dangerouslySetInnerHTML={{ __html: html }} />
          <aside className="space-y-6 lg:sticky lg:top-24 self-start">
            {post.toc.length > 2 && (
              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-500 mb-3">{t('In this post')}</p>
                <ol className="space-y-2 text-sm">
                  {post.toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-zinc-300 hover:text-lime">{h.text}</a></li>)}
                </ol>
              </div>
            )}
            <div className="rounded-2xl border border-lime/40 bg-lime/[0.06] p-5">
              <p className="font-display text-lg font-bold text-white">{t('Try it on your own file')}</p>
              <p className="mt-1 text-sm text-zinc-400">{t('Drop a file, get a link and QR code. Password, expiry and open tracking included. Free, no card.')}</p>
              <Link to={to('/#upload')} className="btn-lime mt-4 w-full">{t('Make a link now')} <ArrowRight size={16} /></Link>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="font-display text-2xl font-bold text-white mb-6 flex items-center gap-2">{t('Keep reading')} <ArrowRight size={20} className="text-lime" /></h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <Card key={p.slug} post={p} />)}</div>
        </section>
      )}
      <FinalCta />
    </>
  );
}
