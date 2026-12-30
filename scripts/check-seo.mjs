// Checks the built pages in dist/ (run after `npm run build`): unique titles, descriptions
// and h1s, lengths, dead internal links, orphan pages, valid JSON-LD, and page bodies
// that are too alike. Exits 1 if anything is wrong.
import { readFileSync, existsSync } from 'fs';

const read = (f) => readFileSync(`dist/${f}`, 'utf8');
const site = read('sitemap.xml').match(/<loc>(https?:\/\/[^/<]+)/)[1];
const paths = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site, '') || '/');
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
const ok = new Set([...paths, '/login', '/redeem', '/dashboard', '/studio']);
const problems = [];
const seen = { title: {}, desc: {}, h1: {} };
const inbound = Object.fromEntries(paths.map((p) => [p, 0]));
const words = {};
const pick = (html, re) => (html.match(re)?.[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

for (const p of paths) {
  const file = p === '/' ? 'index.html' : `${p.slice(1)}/index.html`;
  if (!existsSync(`dist/${file}`)) { problems.push(`${p}: no file`); continue; }
  const html = read(file);
  const meta = { title: pick(html, /<title>(.*?)<\/title>/), desc: pick(html, /<meta name="description" content="([^"]*)/), h1: pick(html, /<h1[^>]*>(.*?)<\/h1>/s).replace(/<[^>]+>/g, '') };
  for (const k in meta) {
    if (!meta[k]) problems.push(`${p}: no ${k}`);
    if (seen[k][meta[k]]) problems.push(`${p}: same ${k} as ${seen[k][meta[k]]}`);
    seen[k][meta[k]] = p;
  }
  if (meta.title.length > 62 && !p.startsWith('/blog/')) problems.push(`${p}: title is ${meta.title.length} characters`);
  if (meta.desc.length > 165) problems.push(`${p}: description is ${meta.desc.length} characters`);
  if ((html.match(/<h1/g) || []).length !== 1) problems.push(`${p}: needs exactly one h1`);
  if (!html.includes(`<link rel="canonical" href="${site}${p}"`)) problems.push(`${p}: wrong canonical`);
  if (/noindex/.test(pick(html, /<meta name="robots" content="([^"]*)/))) problems.push(`${p}: noindex page in the sitemap`);
  for (const [, ld] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(ld); } catch { problems.push(`${p}: broken JSON-LD`); }

  // hreflang has to point back, or Google ignores it.
  for (const [, lang, href] of html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
    const to = href.replace(site, '');
    const back = `${to.slice(1)}/index.html`;
    if (!ok.has(to)) problems.push(`${p}: hreflang ${lang} points to a missing page`);
    else if (!read(back).includes(`href="${site}${p}"`)) problems.push(`${p}: ${to} does not link back with hreflang`);
  }

  const main = html.match(/<main[^>]*>(.*?)<\/main>/s)?.[1] || '';
  const links = (part) => new Set([...part.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]));
  for (const l of links(html)) if (!ok.has(l) && !existsSync(`dist${l}`)) problems.push(`${p}: dead link ${l}`);
  for (const l of links(main)) if (l !== p && l in inbound) inbound[l]++;
  // Link cards repeat other pages' headings on purpose, so they don't count as this page's text.
  const text = main.replace(/<a\b.*?<\/a>/gs, ' ').replace(/<[^>]+>/g, ' ').toLowerCase().split(/\W+/).filter(Boolean);
  words[p] = new Set(text.slice(0, -4).map((_, i) => text.slice(i, i + 5).join(' ')));
}
for (const p of paths) if (!inbound[p] && ok.has(p) && p !== '/' && !/dmca|abuse/.test(p) && !read(`index.html`).includes(`href="${p}"`)) problems.push(`${p}: no page links here`);
for (const r of vercel.redirects || []) for (const name of (r.source.match(/\((.*)\)/)?.[1] || '').split('|').filter(Boolean)) if (!ok.has(r.destination.replace(':rival', name))) problems.push(`redirect to missing page: ${name}`);

// Phrases found on 25+ pages are the shared template, so they are left out before comparing.
const count = new Map();
for (const s of Object.values(words)) for (const w of s) count.set(w, (count.get(w) || 0) + 1);
const hubs = /^\/($|(hi|es|pt|fr)$|faq$|tools$|use-cases$|compare$|features|pricing$|about$)/; // these gather text from other pages
// The language pages are small sets of 10, so their template is found per language: on 8+ of them.
const group = (p) => p.match(/^\/(hi|es|pt|fr)\//)?.[1];
const inGroup = new Map();
for (const [p, s] of Object.entries(words)) if (group(p)) for (const w of s) inGroup.set(`${group(p)} ${w}`, (inGroup.get(`${group(p)} ${w}`) || 0) + 1);
const own = Object.entries(words).filter(([p]) => !hubs.test(p)).map(([p, s]) => [p, new Set([...s].filter((w) => count.get(w) < 25 && !(inGroup.get(`${group(p)} ${w}`) >= 8)))]);
let worst = [];
for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) {
  const [a, b] = [own[i][1], own[j][1]];
  let n = 0; for (const w of a) if (b.has(w)) n++;
  worst.push([n / Math.max(1, Math.min(a.size, b.size)), own[i][0], own[j][0]]);
}
worst = worst.sort((x, y) => y[0] - x[0]);
for (const [s, a, b] of worst) if (s > 0.4) problems.push(`${a} and ${b} share ${Math.round(s * 100)}% of their own text`);

console.log(`${paths.length} pages checked. Most alike:`);
for (const [s, a, b] of worst.slice(0, 5)) console.log(`  ${Math.round(s * 100)}%  ${a}  ${b}`);
console.log(problems.length ? `\n${problems.length} problems:\n${problems.join('\n')}` : 'No problems.');
process.exit(problems.length ? 1 : 0);
