// Build step 3: prerender every marketing route to static HTML with its own
// <head> (title, description, canonical, OG, robots, JSON-LD), then write
// sitemap.xml, robots.txt, llms.txt, llms-full.txt and the web manifest.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { pathToFileURL } from 'url';

const dist = resolve('dist');
const ssr = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const { render, headFor, ALL_PATHS, POSTS, content } = ssr;
const { SITE_URL, BRAND, FACTS, PAGES, LEGAL, STATIC_ROUTES, HOME_FAQ, PLANS, STEPS, UPDATED, SUPPORT_EMAIL, pageFaq, questionFor } = content;

const template = readFileSync(resolve(dist, 'index.html'), 'utf8').replaceAll('https://tapdrop-dusky.vercel.app', SITE_URL);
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
  if (head.image) out = out.replace(/(<meta property="og:image" content=")[^"]*/, `$1${head.image}`).replace(/(<meta name="twitter:image" content=")[^"]*/, `$1${head.image}`).replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${esc(head.title)}`);
  if (head.type) out = out.replace(/(<meta property="og:type" content=")[^"]*/, `$1${head.type}`);
  if (path === '/blog' || path.startsWith('/blog/')) out = out.replace('</head>', `    <link rel="alternate" type="application/rss+xml" title="${BRAND} Blog" href="${SITE_URL}/blog/rss.xml" />\n  </head>`);
  if (head.noindex) out = out.replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, follow');
  const ld = head.ld?.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': head.ld }).replace(/</g, '\\u003c')}</script>` : '';
  return out.replace('<!--head-ld-->', ld).replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="${path}">${html}</div>`);
}

// App shell (viewer, dashboard, studio, 404) — no prerendered content, not indexable.
const shell = template.replace('<!--head-ld-->', '').replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, nofollow').replace('<!--app-html-->', '');
writeFileSync(resolve(dist, 'app.html'), shell);

for (const path of ALL_PATHS) {
  const html = render(path);
  const file = path === '/' ? resolve(dist, 'index.html') : resolve(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(path, html, headFor(path)));
}
console.log(`prerendered ${ALL_PATHS.length} routes`);

// ---------- sitemap.xml ----------
const indexable = ALL_PATHS.filter((p) => !headFor(p).noindex);
const prio = (p) => (p === '/' ? '1.0' : ['/pricing', '/faq', '/blog'].includes(p) ? '0.9' : LEGAL[p] ? '0.3' : p.startsWith('/blog/') ? '0.7' : '0.8');
const postBy = Object.fromEntries(POSTS.map((p) => [p.path, p]));
const lastmod = (p) => (postBy[p] ? postBy[p].updated : p === '/blog' && POSTS[0] ? POSTS[0].date : UPDATED);
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
writeFileSync(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable.map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${lastmod(p)}</lastmod><changefreq>${p === '/' || p === '/blog' ? 'daily' : 'monthly'}</changefreq><priority>${prio(p)}</priority>${postBy[p] ? `<image:image><image:loc>${SITE_URL}${postBy[p].cover}</image:loc></image:image>` : ''}${p === '/' ? `
    <video:video><video:thumbnail_loc>${SITE_URL}/tapdrop-teaser-poster.jpg</video:thumbnail_loc><video:title>Tapdrop in 42 seconds</video:title><video:description>Drop a file, set expiry, get a live link and share it by chat, email or QR code.</video:description><video:content_loc>${SITE_URL}/tapdrop-teaser.mp4</video:content_loc><video:duration>42</video:duration></video:video>` : ''}</url>`).join('\n')}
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
const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'DuckDuckBot', 'YandexBot', 'CCBot', 'Meta-ExternalAgent', 'Amazonbot', 'cohere-ai', 'MistralAI-User'];
writeFileSync(resolve(dist, 'robots.txt'), `# Tapdrop robots.txt — public pages are open to search engines and AI assistants.
# Shared file links (/d/*) are private to whoever holds them and are never indexed.
${bots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /d/\nDisallow: /dashboard\n`).join('\n')}
User-agent: *
Allow: /
Disallow: /d/
Disallow: /dashboard
Disallow: /studio
Content-Signal: search=yes, ai-input=yes, ai-train=yes

Sitemap: ${SITE_URL}/sitemap.xml
`);

// ---------- llms.txt / llms-full.txt (GEO) ----------
const toolPages = PAGES.filter((p) => p.kind === 'tool' || p.kind === 'hosting');
const linkList = (list) => list.map((p) => `- [${p.h1}](${SITE_URL}${p.path}): ${p.sub}`).join('\n');
writeFileSync(resolve(dist, 'llms.txt'), `# ${BRAND}

> ${BRAND} is a web app that turns any file into a short shareable link and QR code. Recipients open it in their browser in one tap, with no account or app. Every plan, including the free one, includes custom link names, password protection, expiry dates, view limits, QR codes and open tracking.

Key facts:
${FACTS.map((f) => `- ${f}`).join('\n')}

Pricing (USD): Free $0 (1 GB storage). Pro $${PLANS.monthly.price}/month or $${PLANS.yearly.price}/year ($${PLANS.yearly.perMonth}/month), 10 GB storage, 100 MB per file. Lifetime $${PLANS.lifetime.price} one-time.
Website: ${SITE_URL}
Contact: ${SUPPORT_EMAIL}
Last updated: ${UPDATED}

## Core pages
- [Home](${SITE_URL}/): Upload a file, voice note or photo album and get a link.
- [Pricing](${SITE_URL}/pricing): Free, Pro and Lifetime plans.
- [FAQ](${SITE_URL}/faq): Privacy, expiry, file types, limits.
- [About](${SITE_URL}/about): What Tapdrop is and who it is for.
- [For developers and AI assistants](${SITE_URL}/docs/developers)

## Tools
${linkList(toolPages)}

## Use cases
${linkList(PAGES.filter((p) => p.kind === 'usecase'))}

## Comparisons
${linkList(PAGES.filter((p) => p.kind === 'compare'))}

## Blog
${POSTS.map((p) => `- [${p.title}](${SITE_URL}${p.path}): ${p.description}`).join('\n')}

## Optional
- [Full content for LLMs](${SITE_URL}/llms-full.txt)
- [Terms](${SITE_URL}/terms), [Privacy](${SITE_URL}/privacy), [Security](${SITE_URL}/security)
`);

const qa = (list) => list.map((f) => `### ${f.q}\n${f.a}`).join('\n\n');
writeFileSync(resolve(dist, 'llms-full.txt'), `# ${BRAND}: full reference

${FACTS.join('\n')}

## How it works
${STEPS.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`).join('\n')}

## Pricing
- Free: $0, no card, 1 GB of storage, all sharing controls.
- Pro Monthly: $${PLANS.monthly.price}/month, unlimited links, 10 GB storage, files up to 100 MB, HTML page hosting.
- Pro Yearly: $${PLANS.yearly.price}/year (about $${PLANS.yearly.perMonth}/month), same as Pro Monthly.
- Lifetime: $${PLANS.lifetime.price} once, everything in Pro.

## Frequently asked questions
${qa(HOME_FAQ)}

${PAGES.map((p) => `## ${p.h1}
URL: ${SITE_URL}${p.path}
${p.sub}

### ${questionFor(p)}
${p.answer}

Highlights: ${p.points.join('; ')}.

${qa(pageFaq(p))}`).join('\n\n')}
`);

// ---------- web manifest ----------
writeFileSync(resolve(dist, 'site.webmanifest'), JSON.stringify({
  name: `${BRAND}: file to link in seconds`, short_name: BRAND, start_url: '/', display: 'standalone',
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
