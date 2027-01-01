// Per-route <head> data: title, description, canonical, robots and JSON-LD.
// Used by the build-time prerenderer and by the client on navigation.
import {
  SITE_URL, BRAND, PAGES, STATIC_ROUTES, LEGAL, HOME_FAQ, STEPS, PLANS, FACTS, DEFINITION, pageFaq, PRICING_FAQ, FAQ_PAGE, howFor, howTitle, UPDATED, SUPPORT_EMAIL, FACTS_QA, FACTS_UPDATED, questionFor, SECRET
} from './content.js';
import { FEATURES, FEATURE_PATHS, featureFor, featurePath } from './features/data.js';
import { LANG_PAGES, LANG_UPDATED, langPage, alternates, hubPath } from './lang/index.js';
import { fullPage, featuresIn, toolsIn } from './lang/packs.js';
import { isAppScreen, preferred, textFor, LANG_TAGS } from '../i18n/index.jsx';
import { POSTS, LANG_POSTS } from 'virtual:blog';

const ref = (id) => ({ '@id': `${SITE_URL}/#${id}` });

// No made-up data here: no ratings or reviews until real ones exist. sameAs lists our own pages.
const ORG = {
  '@type': 'Organization',
  ...ref('org'),
  name: BRAND,
  alternateName: ['TapDrop', 'tapdrop.me'],
  sameAs: [
    'https://www.linkedin.com/company/tapdropme',
    'https://www.facebook.com/profile.php?id=61598379471536',
    'https://www.instagram.com/tapdrop.me/',
    'https://www.youtube.com/@tapdropme',
    'https://www.producthunt.com/products/tapdrop'
  ],
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
  email: SUPPORT_EMAIL,
  description: DEFINITION,
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SUPPORT_EMAIL, url: `${SITE_URL}/contact` }
};

const offer = (name, price, unit) => ({
  '@type': 'Offer', name, price: String(price), priceCurrency: 'USD', url: `${SITE_URL}/pricing`,
  ...(unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: String(price), priceCurrency: 'USD', billingDuration: 1, unitCode: unit } } : {})
});
const APP = {
  '@type': 'WebApplication',
  ...ref('app'),
  name: BRAND,
  alternateName: 'TapDrop',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript and a modern browser',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  description: DEFINITION,
  publisher: ref('org'),
  featureList: FEATURES.filter((f) => f.status !== 'soon').map((f) => f.h1),
  offers: [
    offer('Free', 0),
    offer('Pro Monthly', PLANS.monthly.price, 'MON'),
    offer('Pro Yearly', PLANS.yearly.price, 'ANN'),
    offer('Lifetime', PLANS.lifetime.price)
  ]
};

const VIDEO = {
  '@type': 'VideoObject',
  ...ref('video'),
  name: 'Tapdrop explained in one minute',
  description: 'How to turn a file into a link, replace the file later, and use one-time links, download limits, time-locks, file requests, secure ZIP, secret messages and UPI sales.',
  thumbnailUrl: `${SITE_URL}/tapdrop-explainer-poster.jpg`,
  contentUrl: `${SITE_URL}/tapdrop-explainer.mp4`,
  uploadDate: '2026-12-27T00:00:00+05:30',
  duration: 'PT56S',
  publisher: ref('org')
};

const faqLd = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
});
const howTo = (name, steps) => ({
  '@type': 'HowTo',
  name,
  step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }))
});
// An article in the blog, in any language.
const postHead = (post, path, { lang = 'en', blog = '/blog', trail }) => ({
  title: withBrand(post.title),
  desc: fit(post.description, 160),
  path,
  image: SITE_URL + post.cover,
  type: 'article',
  published: post.date,
  modified: post.updated,
  ld: [WEBSITE, ORG, AUTHOR, {
    '@type': 'BlogPosting', '@id': `${SITE_URL}${path}#post`, mainEntityOfPage: SITE_URL + path, headline: post.title, description: post.description,
    image: { '@type': 'ImageObject', url: SITE_URL + post.cover, width: 1200, height: 630 }, datePublished: post.date, dateModified: post.updated,
    author: ref('ashu'), publisher: ref('org'), articleSection: post.category, keywords: post.keyword,
    wordCount: post.words, inLanguage: lang, isPartOf: { '@id': `${SITE_URL}${blog}#blog` }
  }, ...(post.faq.length ? [faqLd(post.faq)] : []), crumbs(trail)]
});
const blogLd = (path, name, desc, posts, lang = 'en') => ({
  '@type': 'Blog', '@id': `${SITE_URL}${path}#blog`, url: SITE_URL + path, name, description: desc, publisher: ref('org'), inLanguage: lang,
  blogPost: posts.slice(0, 30).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE_URL + p.path, datePublished: p.date, image: SITE_URL + p.cover }))
});
const crumbs = (list) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...list].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path }))
});
const itemList = (items) => ({
  '@type': 'ItemList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, url: SITE_URL + path }))
});
const webPage = (path, title, desc, type = 'WebPage', updated = UPDATED, lang = 'en') => ({
  '@type': type, '@id': SITE_URL + path, url: SITE_URL + path, name: title, description: desc,
  dateModified: updated, isPartOf: ref('website'), about: ref('app'), inLanguage: lang
});
const WEBSITE = { '@type': 'WebSite', ...ref('website'), url: `${SITE_URL}/`, name: BRAND, alternateName: ['TapDrop', 'tapdrop.me'], publisher: ref('org'), inLanguage: 'en' };

const hub = { usecase: ['Use cases', '/use-cases'], tool: ['Tools', '/tools'], hosting: ['Tools', '/tools'], compare: ['Compare', '/compare'] };
const HUB_LISTS = {
  '/tools': PAGES.filter((p) => p.kind === 'tool' || p.kind === 'hosting'),
  '/use-cases': PAGES.filter((p) => p.kind === 'usecase'),
  '/compare': PAGES.filter((p) => p.kind === 'compare')
};

const AUTHOR = { '@type': 'Person', ...ref('ashu'), name: 'Ashu', jobTitle: 'Founder', worksFor: ref('org'), url: `${SITE_URL}/about` };

// Google cuts titles near 60 characters, so the brand is added only when it fits.
const withBrand = (t) => (new RegExp(BRAND, 'i').test(t) || t.length + BRAND.length + 3 > 60 ? t : `${t} | ${BRAND}`);
// Whole words, and whole sentences where possible, inside the ~155 characters shown in results.
function fit(text, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  if (end > 90) return cut.slice(0, end + 1);
  return text.slice(0, max - 1).replace(/[\s,;:]+\S*$/, '') + '…';
}

export function headFor(path) {
  const h = head(path);
  const local = langPage(path);
  return { ...h, lang: local?.l.lang || 'en', locale: local?.l.og || 'en_US', alternates: alternates(path).map(([lang, p]) => [lang, SITE_URL + p]) };
}

// Pages in other languages (lang/). `page` has the text, `view` says which template draws it.
function localHead(page, { view, post, path, l, updated = LANG_UPDATED }) {
  const { t, faqs } = textFor(l.code);
  const home = [l.name, `/${l.code}`];
  const hubCrumb = (hub) => [t({ features: 'Features', tools: 'Tools', blog: 'Blog' }[hub]), hubPath(l.code, hub)];
  const qa = (list) => list.map(([q, a]) => ({ q, a }));
  if (view === 'post') return postHead(post, path, { lang: l.lang, blog: hubPath(l.code, 'blog'), trail: [home, hubCrumb('blog'), [post.h1, path]] });

  const desc = fit(view === 'feature' ? `${page.hero} ${page.what}` : page.sub);
  const make = (type, body, trail) => ({
    title: withBrand(page.title), desc, path,
    ld: [WEBSITE, ORG, webPage(path, page.title, desc, type, updated, l.lang), ...body, crumbs([home, ...trail])]
  });
  switch (view) {
    case 'home': return make('WebPage', [APP, howTo(t('The flow'), STEPS.map((s) => ({ t: t(s.t), d: t(s.d) }))), faqLd([{ q: t('What is Tapdrop?'), a: t(DEFINITION) }, ...faqs(HOME_FAQ)]), itemList(l.pages.map((p) => [p.nav, `/${l.code}/${p.slug}`]))], []);
    case 'pricing': return make('WebPage', [APP, faqLd(faqs(PRICING_FAQ))], [[t('Pricing'), path]]);
    case 'features': return make('CollectionPage', [itemList(featuresIn(l.code).map((f) => [f.h1, f.path]))], [hubCrumb('features')]);
    case 'tools': return make('CollectionPage', [itemList(toolsIn(l.code).map((p) => [p.nav, p.path]))], [hubCrumb('tools')]);
    case 'blog': return make('CollectionPage', [blogLd(path, page.h1, desc, LANG_POSTS.filter((p) => p.lang === l.code), l.lang)], [hubCrumb('blog')]);
    case 'feature': return make('WebPage', [APP, howTo(page.h1, page.steps), faqLd([{ q: page.q, a: page.what }, ...qa(page.faq)])], [hubCrumb('features'), [page.nav, path]]);
    default: return make('WebPage', [APP, howTo(page.h1, page.s.map(([name, d]) => ({ t: name, d }))), faqLd(qa([...page.f, ...l.ui.common]))], [hubCrumb('tools'), [page.nav, path]]);
  }
}

function head(path) {
  const local = langPage(path);
  if (local) return localHead(fullPage(local), local);
  const feature = featureFor(path);
  if (feature) {
    const desc = fit(`${feature.hero} ${feature.what}`);
    return {
      title: withBrand(feature.title), desc, path,
      ld: [
        WEBSITE, ORG, webPage(path, feature.title, desc), APP,
        howTo(`How to use ${feature.nav.toLowerCase()} on ${BRAND}`, feature.steps),
        faqLd([{ q: feature.q, a: feature.what }, ...feature.faq.map(([q, a]) => ({ q, a }))]),
        crumbs([['Features', '/features'], [feature.nav, path]])
      ]
    };
  }
  if (path === '/features') {
    const title = `${BRAND} Features: AI Naming, Burn Links and More`;
    const desc = 'Every Tapdrop feature explained simply: AI suggestions, burn links, download limits, time locks, file requests, passwords, expiry, secure ZIP and QR codes.';
    return { title, desc, path, ld: [WEBSITE, ORG, webPage(path, title, desc, 'CollectionPage'), itemList(FEATURES.map((f) => [f.h1, featurePath(f)])), crumbs([['Features', '/features']])] };
  }
  if (path === '/blog') {
    const title = `${BRAND} Blog: File Sharing Fixes and Selling Files`;
    const desc = 'Fixes for files that are too big, links that expired and access requests, plus practical guides to selling notes, PDFs and photos online.';
    return {
      title, desc, path,
      ld: [WEBSITE, ORG, blogLd('/blog', `${BRAND} Blog`, desc, POSTS),
        crumbs([['Blog', '/blog']])]
    };
  }
  const post = POSTS.find((p) => p.path === path);
  if (post) {
    return postHead(post, path, { trail: [['Blog', '/blog'], [post.h1, path]] });
  }

  const page = PAGES.find((p) => p.path === path);
  if (page) {
    const desc = fit(page.sub);
    const how = howFor(page);
    return {
      title: withBrand(page.title), desc, path,
      ld: [
        WEBSITE, ORG, webPage(path, page.title, desc, 'WebPage', page.updated), APP,
        ...(how ? [howTo(howTitle(page), how)] : []),
        faqLd([{ q: questionFor(page), a: page.answer }, ...pageFaq(page)]),
        crumbs([hub[page.kind], [page.nav, path]])
      ]
    };
  }
  if (LEGAL[path]) {
    const t = LEGAL[path].title;
    const desc = fit(`${BRAND} ${t.toLowerCase()}: ${LEGAL[path].body.map(([, x]) => x).join(' ')}`);
    return { title: withBrand(t), desc, path, ld: [WEBSITE, ORG, webPage(path, t, desc), crumbs([[t, path]])] };
  }
  const s = STATIC_ROUTES.find((r) => r.path === path);
  if (s) {
    const type = { '/about': 'AboutPage', '/contact': 'ContactPage' }[path] || (HUB_LISTS[path] ? 'CollectionPage' : 'WebPage');
    const ld = [WEBSITE, ORG, webPage(path, s.title, s.desc, type, path === '/facts' ? FACTS_UPDATED : UPDATED)];
    if (path === '/facts') ld.push(APP, faqLd(FACTS_QA));
    if (path === '/') ld.push(APP, VIDEO, howTo('How to share a file as a link with Tapdrop', STEPS), faqLd([{ q: 'What is Tapdrop?', a: DEFINITION }, ...HOME_FAQ]));
    if (path === '/faq') ld.push(faqLd(FAQ_PAGE));
    if (path === '/pricing') ld.push(APP, faqLd(PRICING_FAQ));
    if (HUB_LISTS[path]) ld.push(itemList(HUB_LISTS[path].map((p) => [p.nav, p.path])));
    if (path === '/secret') ld.push(
      { '@type': 'WebApplication', name: 'Tapdrop Send a Secret', url: SITE_URL + path, applicationCategory: 'SecurityApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: SECRET.desc, publisher: ref('org') },
      howTo('How to send a self-destructing secret message', SECRET.steps),
      faqLd(SECRET.faq)
    );
    if (path !== '/') ld.push(crumbs([[CRUMB[path] || s.title, path]]));
    return { title: s.title, desc: s.desc, path, ld, noindex: s.noindex, image: s.image && SITE_URL + s.image };
  }
  if (path.startsWith('/ref/')) return { title: `7 days of Pro from a friend | ${BRAND}`, desc: 'Make a free account from this invite and you both get 7 days of Pro.', path: '/ref', ld: [], noindex: true };
  return { title: `Page not found | ${BRAND}`, desc: FACTS[0], path, ld: [], noindex: true };
}
const CRUMB = {
  '/pricing': 'Pricing', '/faq': 'FAQ', '/about': 'About', '/facts': 'Facts', '/contact': 'Contact', '/use-cases': 'Use cases', '/tools': 'Tools',
  '/secret': 'Send a secret', '/batch-qr': 'Batch QR generator', '/compare': 'Compare', '/docs/developers': 'Developers', '/login': 'Log in', '/signup': 'Sign up', '/redeem': 'Redeem a code'
};

const AUTH_TITLES = { '/login': 'Log back in', '/signup': 'Make a free account' };

export function applyHead(path) {
  const h = headFor(path);
  if (isAppScreen(path) && preferred() !== 'en') {
    const { lang, t } = textFor(preferred());
    h.lang = LANG_TAGS[lang];
    if (AUTH_TITLES[path]) h.title = withBrand(t(AUTH_TITLES[path]));
  }
  if (path.startsWith('/d/') || path.startsWith('/u/') || path.startsWith('/secret/')) { document.documentElement.lang = h.lang; return; }
  document.title = h.title;
  const set = (sel, attr, val) => document.querySelector(sel)?.setAttribute(attr, val);
  document.documentElement.lang = h.lang;
  set('meta[property="og:locale"]', 'content', h.locale);
  set('meta[name=description]', 'content', h.desc);
  set('meta[property="og:title"]', 'content', h.title);
  set('meta[property="og:description"]', 'content', h.desc);
  set('meta[property="og:url"]', 'content', SITE_URL + path);
  set('meta[name="twitter:title"]', 'content', h.title);
  set('meta[name="twitter:description"]', 'content', h.desc);
  set('link[rel=canonical]', 'href', SITE_URL + (path === '/' ? '/' : path));
  const img = h.image || `${SITE_URL}/og-image.png`;
  set('meta[property="og:image"]', 'content', img);
  set('meta[name="twitter:image"]', 'content', img);
  set('meta[property="og:type"]', 'content', h.type || 'website');
  set('meta[name=robots]', 'content', h.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');
}

export const ALL_PATHS = [
  ...STATIC_ROUTES.map((r) => r.path),
  '/features',
  ...FEATURE_PATHS,
  ...PAGES.map((p) => p.path),
  ...LANG_PAGES.map((p) => p.path),
  ...Object.keys(LEGAL),
  '/blog',
  ...POSTS.map((p) => p.path)
];
export { POSTS, LANG_POSTS };
