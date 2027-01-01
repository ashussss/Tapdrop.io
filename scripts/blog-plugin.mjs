// Vite plugin that turns content/blog/*.md into the `virtual:blog` module.
//
// Auto-publishing: every post has a `date:` in its front matter. A post only
// ships in a build when its date is on or before the build date (India time),
// so a queue of future-dated posts goes live one by one as the site is rebuilt
// each day (see .github/workflows/daily-publish.yml). Future posts are left out
// of the bundle, the sitemap and the RSS feed entirely.
//
// Posts in other languages are in content/blog/<language>/, with the English slug in `of:`.
// They are exported apart (LANG_POSTS), so the English blog, RSS feed and llms.txt don't mix.
//
// Set PUBLISH_DATE=YYYY-MM-DD to build "as of" another day, or BLOG_DRAFTS=1 to
// include every post (handy when writing).
import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { Marked } from 'marked';

const DIR = resolve('content/blog');
const LANG_DIRS = ['hi', 'es', 'pt', 'fr'];
const VIRTUAL = 'virtual:blog';
const POST_PREFIX = 'virtual:blog-post:';

export function today(tz = 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function frontMatter(raw, file) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if (/^".*"$/.test(v)) v = v.slice(1, -1).replace(/\\"/g, '"');
    data[line.slice(0, i).trim()] = v;
  }
  return { data, body: m[2] };
}

const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function toHtml(body) {
  const toc = [];
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slugify(text);
        if (depth === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      image({ href, title, text }) {
        const cap = title ? `<figcaption>${title}</figcaption>` : '';
        return `<figure><img src="${href}" alt="${text}" loading="lazy" decoding="async" width="1200" height="750" />${cap}</figure>`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const ext = /^https?:/.test(href) && !href.includes('tapdrop');
        return `<a href="${href}"${title ? ` title="${title}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      }
    }
  });
  // Paragraph-level images render as <figure>, so don't wrap them in <p>.
  const html = md.parse(body).replace(/<p>(<figure>[\s\S]*?<\/figure>)<\/p>/g, '$1');
  return { html, toc };
}

// Every post ends with "## Quick answers" (or the same in its language): **Question?** then the answer. Read them
// as plain text so the FAQ schema says exactly what the page shows.
const plain = (s) => new Marked({ gfm: true }).parseInline(s).replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function quickAnswers(body) {
  const part = body.split(/^## (?:Quick answers|Seedhe jawab|Respuestas rápidas|Respostas rápidas|Réponses rapides)\s*$/m)[1]?.split(/^#{1,2} /m)[0];
  if (!part) return [];
  return [...part.matchAll(/^\*\*(.+?\?)\*\*[ \t]*\n+([\s\S]*?)(?=\n\s*\n|$(?![\s\S]))/gm)].map(([, q, a]) => ({ q: plain(q), a: plain(a) }));
}

export function loadPosts({ all = false, lang = '', asOf = process.env.PUBLISH_DATE || today() } = {}) {
  const dir = resolve(DIR, lang);
  if (!existsSync(dir)) return [];
  const showAll = all || process.env.BLOG_DRAFTS === '1';
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = readFileSync(resolve(dir, f), 'utf8');
      const { data, body } = frontMatter(raw, f);
      const slug = data.slug || f.replace(/\.md$/, '');
      for (const k of ['title', 'description', 'date', 'category', ...(lang ? ['of'] : [])]) if (!data[k]) throw new Error(`${f}: missing ${k}`);
      const { html, toc } = toHtml(body);
      const words = body.split(/\s+/).filter(Boolean).length;
      const id = lang ? `${lang}/${slug}` : slug;
      return {
        id,
        slug,
        ...(lang ? { lang, of: data.of } : {}),
        path: lang ? `/${lang}/blog/${slug}` : `/blog/${slug}`,
        title: data.title,
        h1: data.h1 || data.title,
        description: data.description,
        date: data.date,
        updated: data.updated || data.date,
        category: data.category,
        keyword: data.keyword || '',
        author: data.author || 'Ashu',
        cover: data.cover || `/blog/${id}/cover.webp`,
        coverAlt: data.coverAlt || data.title,
        minutes: Math.max(2, Math.round(words / 230)),
        words,
        toc,
        faq: quickAnswers(body),
        html
      };
    })
    .filter((p) => showAll || p.date <= asOf)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

// Every language, English first.
const loadAll = (opts) => ['', ...LANG_DIRS].flatMap((lang) => loadPosts({ ...opts, lang }));

export default function blogPlugin() {
  let posts = [];
  return {
    name: 'tapdrop-blog',
    buildStart() {
      posts = loadAll();
      if (existsSync(DIR)) this.addWatchFile(DIR);
    },
    resolveId(id) {
      if (id === VIRTUAL || id.startsWith(POST_PREFIX)) return '\0' + id;
    },
    load(id, opts) {
      if (id === '\0' + VIRTUAL) {
        posts = loadAll();
        const meta = posts.map(({ html, ...rest }) => rest);
        const asOf = process.env.PUBLISH_DATE || today();
        // Server build: every post's HTML inline (used for prerendering).
        // Client build: one lazy chunk per post, loaded on client-side navigation.
        const htmlPart = opts?.ssr
          ? `export const HTML = ${JSON.stringify(Object.fromEntries(posts.map((p) => [p.id, p.html])))};\nexport const loaders = {};`
          : `export const HTML = {};\nexport const loaders = {${posts.map((p) => `${JSON.stringify(p.id)}: () => import(${JSON.stringify(POST_PREFIX + p.id)})`).join(',')}};`;
        return `export const POSTS = ${JSON.stringify(meta.filter((p) => !p.lang))};\nexport const LANG_POSTS = ${JSON.stringify(meta.filter((p) => p.lang))};\nexport const AS_OF = ${JSON.stringify(asOf)};\n${htmlPart}`;
      }
      if (id.startsWith('\0' + POST_PREFIX)) {
        const key = id.slice(POST_PREFIX.length + 1);
        const p = posts.find((x) => x.id === key) || loadAll({ all: true }).find((x) => x.id === key);
        return `export default ${JSON.stringify(p ? p.html : '')};`;
      }
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(DIR)) {
        const mod = server.moduleGraph.getModuleById('\0' + VIRTUAL);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      }
    }
  };
}
