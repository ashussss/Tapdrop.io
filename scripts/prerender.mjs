// Build step 3: prerender every marketing route to static HTML with its own
// <head> (title, description, canonical, OG, robots, JSON-LD), then write
// sitemap.xml, robots.txt, llms.txt, llms-full.txt and the web manifest.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { pathToFileURL } from 'url';

const dist = resolve('dist');
const ssr = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const { render, headFor, ALL_PATHS, POSTS, LANG_POSTS, content, features, compare } = ssr;
await ssr.ready;
const { FEATURES, featurePath } = features;
const { SITE_URL, BRAND, FACTS, PAGES, LEGAL, STATIC_ROUTES, HOME_FAQ, PLANS, STEPS, UPDATED, FACTS_UPDATED, SUPPORT_EMAIL, pageFaq, howFor, questionFor, SECRET, DEFINITION, FIT, COMPARE, CHECKED } = { ...content, ...compare };

const template = readFileSync(resolve(dist, 'index.html'), 'utf8').replaceAll('https://tapdrop.me', SITE_URL);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(path, html, head) {
  const url = SITE_URL + (path === '/' ? '/' : path);
  let out = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(head.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(head.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(head.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(head.desc)}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(head.title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(head.desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  out = out.replace('<html lang="en">', `<html lang="${head.lang || 'en'}">`)
    .replace(/(<meta property="og:locale" content=")[^"]*/, `$1${head.locale || 'en_US'}`);
  if (head.alternates?.length) out = out.replace('</head>', `${head.alternates.map(([l, h]) => `    <link rel="alternate" hreflang="${l}" href="${h}" />`).join('\n')}\n  </head>`);
  if (head.image) out = out.replace(/(<meta property="og:image" content=")[^"]*/, `$1${head.image}`).replace(/(<meta name="twitter:image" content=")[^"]*/, `$1${head.image}`).replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${esc(head.title)}`);
  if (head.type) out = out.replace(/(<meta property="og:type" content=")[^"]*/, `$1${head.type}`);
  if (head.published) out = out.replace('</head>', `    <meta property="article:published_time" content="${head.published}" />\n    <meta property="article:modified_time" content="${head.modified}" />\n    <meta property="article:author" content="${SITE_URL}/about" />\n  </head>`);
  if (path === '/blog' || path.startsWith('/blog/')) out = out.replace('</head>', `    <link rel="alternate" type="application/rss+xml" title="${BRAND} Blog" href="${SITE_URL}/blog/rss.xml" />\n  </head>`);
  if (head.noindex) out = out.replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, follow');
  const ld = head.ld?.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': head.ld }).replace(/</g, '\\u003c')}</script>` : '';
  return out.replace('<!--head-ld-->', ld).replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="${path}">${html}</div>`);
}

// App shell (viewer, dashboard, studio, 404) — no prerendered content, not indexable.
const shell = template.replace('<!--head-ld-->', '').replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, nofollow').replace('<!--app-html-->', '');
writeFileSync(resolve(dist, 'app.html'), shell);
// Vercel serves 404.html with a real 404 status for addresses that match nothing.
const missing = '/page-not-found';
writeFileSync(resolve(dist, '404.html'), page(missing, render(missing), headFor(missing)).replace(/\s*<link rel="canonical"[^>]*>/, '').replace(` data-prerendered="${missing}"`, ''));

for (const path of ALL_PATHS) {
  const html = render(path);
  const file = path === '/' ? resolve(dist, 'index.html') : resolve(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(path, html, headFor(path)));
}
console.log(`prerendered ${ALL_PATHS.length} routes`);
if (ssr.missing.size) console.warn(`No translation in src/i18n/strings.js, shown in English:\n  ${[...ssr.missing].join('\n  ')}`);

// ---------- sitemap.xml ----------
const indexable = ALL_PATHS.filter((p) => !headFor(p).noindex);
const prio = (p) => (p === '/' ? '1.0' : ['/pricing', '/faq', '/features', '/blog'].includes(p) ? '0.9' : LEGAL[p] ? '0.3' : p.startsWith('/blog/') ? '0.7' : '0.8');
const postBy = Object.fromEntries([...POSTS, ...LANG_POSTS].map((p) => [p.path, p]));
const pageBy = Object.fromEntries(PAGES.map((p) => [p.path, p]));
const lastmod = (p) => (postBy[p] ? postBy[p].updated : p === '/facts' ? FACTS_UPDATED : /^\/(hi|es|pt|fr)(\/|$)/.test(p) ? headFor(p).ld.find((x) => x.dateModified).dateModified : pageBy[p]?.updated ? pageBy[p].updated : p === '/blog' && POSTS[0] ? POSTS[0].date : UPDATED);
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
writeFileSync(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable.map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${lastmod(p)}</lastmod><changefreq>${p === '/' || p === '/blog' ? 'daily' : 'monthly'}</changefreq><priority>${prio(p)}</priority>${postBy[p] ? `<image:image><image:loc>${SITE_URL}${postBy[p].cover}</image:loc></image:image>` : ''}${p === '/' ? `
    <video:video><video:thumbnail_loc>${SITE_URL}/tapdrop-explainer-poster.jpg</video:thumbnail_loc><video:title>TapDrop explained in one minute</video:title><video:description>Burn links, download limits, time-lock, same-link file replace, file requests, secure ZIP, secret messages and selling files on UPI.</video:description><video:content_loc>${SITE_URL}/tapdrop-explainer.mp4</video:content_loc><video:duration>56</video:duration></video:video>` : ''}</url>`).join('\n')}
</urlset>
`);

// ---------- blog RSS feed ----------
mkdirSync(resolve(dist, 'blog'), { recursive: true });
writeFileSync(resolve(dist, 'blog', 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${BRAND} Blog</title>
  <link>${SITE_URL}/blog</link>
  <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
  <description>File sharing fixes and practical ways to earn from your files.</description>
  <language>en</language>
${POSTS.slice(0, 50).map((p) => `  <item>
    <title>${xmlEsc(p.title)}</title>
    <link>${SITE_URL}${p.path}</link>
    <guid>${SITE_URL}${p.path}</guid>
    <pubDate>${new Date(p.date + 'T03:30:00Z').toUTCString()}</pubDate>
    <category>${xmlEsc(p.category)}</category>
    <description>${xmlEsc(p.description)}</description>
    <enclosure url="${SITE_URL}${p.cover}" type="image/webp" length="0" />
  </item>`).join('\n')}
</channel>
</rss>
`);
console.log(`blog: ${POSTS.length} published posts`);

// ---------- robots.txt (search + AI crawlers welcome; private links blocked) ----------
// A crawler obeys only the group that names it, so named bots share one group with the same rules.
const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'DuckDuckBot', 'DuckAssistBot', 'YandexBot', 'CCBot', 'Meta-ExternalAgent', 'Amazonbot', 'cohere-ai', 'MistralAI-User'];
const rules = `Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /d/
Disallow: /u/
Disallow: /request/
Disallow: /secret/
Disallow: /dashboard
Disallow: /studio`;
writeFileSync(resolve(dist, 'robots.txt'), `# Tapdrop robots.txt: public pages are open to search engines and AI assistants.
# Shared file links (/d/*) are private to whoever holds them and are never indexed.
${bots.map((b) => `User-agent: ${b}`).join('\n')}
${rules}

User-agent: *
${rules}

Sitemap: ${SITE_URL}/sitemap.xml
`);

// ---------- llms.txt / llms-full.txt ----------
// Format: https://llmstxt.org. Google Search ignores these files; other assistants and agents may read them.
const toolPages = PAGES.filter((p) => p.kind === 'tool' || p.kind === 'hosting');
const linkList = (list) => list.map((p) => `- [${p.nav}](${SITE_URL}${p.path}): ${p.sub}`).join('\n');
const bullets = (list) => list.map((x) => `- ${x}`).join('\n');
const pricing = `- Free: $0, no card. 1 GB of space, files up to 100 MB each.
- Pro: $${PLANS.monthly.price} a month or $${PLANS.yearly.price} a year. 10 GB of space, files up to 100 MB each.
- Lifetime: $${PLANS.lifetime.price} paid once. Everything in Pro.
- Without an account: up to 25 MB a link.`;
const intro = `> ${DEFINITION}

Tapdrop (also written TapDrop) is at ${SITE_URL}. Contact: ${SUPPORT_EMAIL}. Last updated: ${UPDATED}.`;


writeFileSync(resolve(dist, 'llms.txt'), `# ${BRAND}

${intro}

Key facts:
${bullets(FACTS)}

Pricing (USD):
${pricing}

Good fit:
${bullets(FIT.good)}

Not a good fit:
${bullets(FIT.bad)}

## Core pages
- [Home](${SITE_URL}/): Upload a file, voice note or photo album and get a link.
- [Pricing](${SITE_URL}/pricing): Free, Pro and Lifetime plans.
- [Facts](${SITE_URL}/facts): Limits, prices and link life in one page, with the official site name.
- [FAQ](${SITE_URL}/faq): Privacy, expiry, file types, limits.
- [About](${SITE_URL}/about): What Tapdrop is, when to use it and when not to.
- [Security](${SITE_URL}/security): How links, passwords and files are protected.
- [Full reference](${SITE_URL}/llms-full.txt): Every page's answers, steps and comparisons in one text file.
- [Developers and AI assistants](${SITE_URL}/docs/developers): Sharing files made by scripts and assistants. MCP server at ${SITE_URL}/mcp (no sign-in): make links, check links, make QR codes. The HTTP API is in private beta.

## Features
${FEATURES.map((f) => `- [${f.h1}](${SITE_URL}${featurePath(f)})${f.status === 'soon' ? ' (coming soon)' : ''}: ${f.hero}`).join('\n')}

## Tools
${linkList(toolPages)}

## Use cases
${linkList(PAGES.filter((p) => p.kind === 'usecase'))}

## Comparisons
${linkList(PAGES.filter((p) => p.kind === 'compare'))}

## Blog
${POSTS.map((p) => `- [${p.title}](${SITE_URL}${p.path}): ${p.description}`).join('\n')}

## Optional
- [Terms](${SITE_URL}/terms): Terms of service.
- [Privacy](${SITE_URL}/privacy): What is collected and why.
- [Refunds](${SITE_URL}/refunds): 14-day refund on the first payment.
`);

const qa = (list) => list.map((f) => `### ${f.q}\n${f.a}`).join('\n\n');
const steps = (list) => list.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`).join('\n');
const say = (v) => (v === true ? 'Yes' : v === false ? 'No' : v);
const grid = (head, rows) => [head, head.map(() => '---'), ...rows.map((r) => r.map(say))].map((r) => `| ${r.join(' | ')} |`).join('\n');
const extras = (p) => [
  p.table && `### ${p.table.title}\n${grid(p.table.head, p.table.rows)}${p.table.note ? `\n\n${p.table.note}` : ''}`,
  p.tips && `### ${p.tips.title}\n${p.tips.items.map(([t, d]) => `- ${t}: ${d}`).join('\n')}`
].filter(Boolean).join('\n\n');
const table = (p) => {
  const c = COMPARE[p.path];
  if (c.heads) return `Checked ${CHECKED}. Sources: ${c.sources.map(([l, h]) => `[${l}](${h})`).join(', ')}.\n\n${grid(['Feature', ...c.heads], c.rows)}\n\n${c.picks.map(([n, why]) => `- Choose ${n} if ${why}`).join('\n')}`;
  return `Checked ${CHECKED}. Sources: ${c.sources.map(([l, h]) => `[${l}](${h})`).join(', ')}.

| Feature | Tapdrop | ${p.rival} |
| --- | --- | --- |
${c.rows.map((r) => `| ${r.map(say).join(' | ')} |`).join('\n')}

- Choose Tapdrop if ${c.pickUs}
- Choose ${p.rival} if ${c.pickThem}`;
};
// The shared questions are the same on many pages, so only the page's own ones are repeated here.
const ownFaq = (p) => p.faq || p.extraFaq || [];

writeFileSync(resolve(dist, 'llms-full.txt'), `# ${BRAND}: full reference

${intro}

## Key facts
${bullets(FACTS)}

## Good fit
${bullets(FIT.good)}

## Not a good fit
${bullets(FIT.bad)}

## How it works
${steps(STEPS)}

## Pricing (USD)
${pricing}

## Frequently asked questions
${qa(HOME_FAQ)}

${FEATURES.map((f) => `## Feature: ${f.h1}${f.status === 'soon' ? ' (coming soon)' : ''}
URL: ${SITE_URL}${featurePath(f)}

### ${f.q}
${f.what}

Who it is for: ${f.audience.join(', ')}.

${steps(f.steps)}

${f.faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}`).join('\n\n')}

## Send a Secret
URL: ${SITE_URL}/secret
${SECRET.desc}

${steps(SECRET.steps)}

${qa(SECRET.faq)}

${PAGES.map((p) => [`## ${p.nav}: ${p.h1}
URL: ${SITE_URL}${p.path}
${p.sub}

### ${questionFor(p)}
${p.answer}`, howFor(p) && steps(howFor(p)), p.kind === 'compare' && table(p), extras(p), ownFaq(p).length && qa(ownFaq(p))].filter(Boolean).join('\n\n')).join('\n\n')}

# Blog: quick answers

${POSTS.filter((p) => p.faq.length).map((p) => `## ${p.title}
URL: ${SITE_URL}${p.path}
Published: ${p.date}
${p.description}

${qa(p.faq)}`).join('\n\n')}
`);

// ---------- web manifest ----------
writeFileSync(resolve(dist, 'site.webmanifest'), JSON.stringify({
  name: `${BRAND}: send it once, fix it later`, short_name: BRAND, start_url: '/', display: 'standalone',
  background_color: '#0A0A0C', theme_color: '#0A0A0C', description: FACTS[0],
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2));

rmSync(resolve('dist-ssr'), { recursive: true, force: true });

// ---------- IndexNow ping (Bing, Yandex, Seznam…) on production deploys ----------
if (process.env.VERCEL_ENV === 'production') {
  try {
    const host = new URL(SITE_URL).host;
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: 'b7c1d4e9a2f84c6e9d3a5b8f0e1c2d47', keyLocation: `${SITE_URL}/b7c1d4e9a2f84c6e9d3a5b8f0e1c2d47.txt`, urlList: indexable.map((p) => SITE_URL + (p === '/' ? '/' : p)) }),
      signal: AbortSignal.timeout(8000)
    });
    console.log('IndexNow:', res.status);
  } catch (e) { console.log('IndexNow skipped:', e.message); }
}
