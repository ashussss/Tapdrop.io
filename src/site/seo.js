// Per-route <head> data: title, description, canonical, robots and JSON-LD.
// Used by the build-time prerenderer and by the client on navigation.
import {
  SITE_URL, BRAND, PAGES, STATIC_ROUTES, LEGAL, HOME_FAQ, STEPS, PLANS, FACTS, pageFaq, UPDATED, SUPPORT_EMAIL, questionFor, SECRET
} from './content.js';
import { FEATURES, FEATURE_PATHS, featureFor, featurePath } from './features/data.js';
import { POSTS } from 'virtual:blog';

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#org`,
  name: BRAND,
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  email: SUPPORT_EMAIL,
  description: FACTS[0]
};

const APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#app`,
  name: BRAND,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Web browser',
  url: SITE_URL,
  description: 'Send a file as a URL and QR code you can still fix after sending: replace the file and the same URL serves the new one.',
  publisher: { '@id': `${SITE_URL}/#org` },
  featureList: ['File to link', 'Photo album links', 'Voice note recording', 'Password protection', 'Link expiry', 'View limits', 'QR codes', 'Open tracking', 'Custom link names', 'Replace file keep link', 'HTML page hosting'],
  offers: [
    { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Pro Monthly', price: String(PLANS.monthly.price), priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Pro Yearly', price: String(PLANS.yearly.price), priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Lifetime', price: String(PLANS.lifetime.price), priceCurrency: 'USD' }
  ]
};

const faqLd = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
});
const howTo = (name) => ({
  '@type': 'HowTo',
  name,
  totalTime: 'PT1M',
  step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }))
});
const crumbs = (list) => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path }))
});
const webPage = (path, title, desc) => ({
  '@type': 'WebPage', '@id': SITE_URL + path, url: SITE_URL + path, name: title, description: desc,
  dateModified: UPDATED, isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#app` }, inLanguage: 'en'
});
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: BRAND, publisher: { '@id': `${SITE_URL}/#org` } };

const hub = { usecase: ['Use cases', '/use-cases'], tool: ['Tools', '/tools'], hosting: ['Tools', '/tools'], compare: ['Compare', '/compare'] };

const AUTHOR = { '@type': 'Person', '@id': `${SITE_URL}/#ashu`, name: 'Ashu', jobTitle: 'Founder', worksFor: { '@id': `${SITE_URL}/#org` }, url: `${SITE_URL}/about` };

export function headFor(path) {
  const feature = featureFor(path);
  if (feature) {
    const desc = `${feature.hero} ${feature.what}`.slice(0, 155).replace(/\s\S*$/, '') + '…';
    return {
      title: `${feature.title} | ${BRAND}`,
      desc,
      path,
      ld: [
        WEBSITE, ORG, webPage(path, feature.title, desc), APP,
        {
          '@type': 'HowTo', name: `How to use ${feature.h1.toLowerCase()} on ${BRAND}`, totalTime: 'PT1M',
          step: feature.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }))
        },
        faqLd([{ q: `What is ${feature.h1.toLowerCase()} on ${BRAND}?`, a: feature.what }, ...feature.faq.map(([q, a]) => ({ q, a }))]),
        crumbs([['Home', '/'], ['Features', '/features'], [feature.nav, path]])
      ]
    };
  }
  if (path === '/features') {
    const title = `${BRAND} Features: Burn Links, Time Locks, File Requests and More`;
    const desc = `Every ${BRAND} feature explained simply: file to link, burn links, download limits, time-locked files, file requests, passwords, expiry, secure ZIP, UPI paid links and QR codes.`;
    return {
      title, desc, path,
      ld: [WEBSITE, ORG, webPage(path, title, desc), {
        '@type': 'ItemList', itemListElement: FEATURES.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.h1, url: SITE_URL + featurePath(f) }))
      }, crumbs([['Home', '/'], ['Features', '/features']])]
    };
  }
  if (path === '/blog') {
    const title = `${BRAND} Blog: File Sharing Fixes and Ways to Earn from Your Files`;
    const desc = 'Fixes for files that are too big, links that expired and access requests, plus practical guides to selling notes, PDFs and photos online.';
    return {
      title, desc, path,
      ld: [WEBSITE, ORG, { '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, url: `${SITE_URL}/blog`, name: `${BRAND} Blog`, description: desc, publisher: { '@id': `${SITE_URL}/#org` },
        blogPost: POSTS.slice(0, 30).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: SITE_URL + p.path, datePublished: p.date, image: SITE_URL + p.cover })) },
        crumbs([['Home', '/'], ['Blog', '/blog']])]
    };
  }
  const post = POSTS.find((p) => p.path === path);
  if (post) {
    return {
      title: `${post.title} | ${BRAND}`,
      desc: post.description,
      path,
      image: SITE_URL + post.cover,
      type: 'article',
      ld: [WEBSITE, ORG, AUTHOR, {
        '@type': 'BlogPosting', '@id': `${SITE_URL}${path}#post`, mainEntityOfPage: SITE_URL + path, headline: post.title, description: post.description,
        image: { '@type': 'ImageObject', url: SITE_URL + post.cover, width: 1200, height: 630 }, datePublished: post.date, dateModified: post.updated,
        author: { '@id': `${SITE_URL}/#ashu` }, publisher: { '@id': `${SITE_URL}/#org` }, articleSection: post.category, keywords: post.keyword,
        wordCount: post.words, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}/blog#blog` }
      }, crumbs([['Home', '/'], ['Blog', '/blog'], [post.h1, path]])]
    };
  }

  const page = PAGES.find((p) => p.path === path);
  if (page) {
    const desc = page.sub.length > 155 ? page.sub.slice(0, 152) + '…' : page.sub;
    return {
      title: `${page.title} | ${BRAND}`,
      desc,
      path,
      ld: [WEBSITE, ORG, webPage(path, page.title, desc), APP, howTo(questionFor(page)), faqLd([{ q: questionFor(page), a: page.answer }, ...pageFaq(page)]), crumbs([['Home', '/'], hub[page.kind], [page.nav, path]])]
    };
  }
  if (LEGAL[path]) {
    const t = LEGAL[path].title;
    return { title: `${t} | ${BRAND}`, desc: `${BRAND} ${t.toLowerCase()}: ${LEGAL[path].body[0][1]}`.slice(0, 155), path, ld: [WEBSITE, webPage(path, t, t)] };
  }
  const s = STATIC_ROUTES.find((r) => r.path === path);
  if (s) {
    const ld = [WEBSITE, ORG, webPage(path, s.title, s.desc)];
    if (path === '/') ld.push(APP, howTo('How to share a file as a link with Tapdrop'), faqLd(HOME_FAQ));
    if (path === '/faq') ld.push(faqLd(HOME_FAQ));
    if (path === '/pricing') ld.push(APP);
    if (path === '/secret') ld.push(
      { '@type': 'WebApplication', name: 'Tapdrop Send a Secret', url: SITE_URL + path, applicationCategory: 'SecurityApplication', operatingSystem: 'Web browser', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: SECRET.desc, publisher: { '@id': `${SITE_URL}/#org` } },
      { '@type': 'HowTo', name: 'How to send a self-destructing secret message', totalTime: 'PT1M', step: SECRET.steps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st.t, text: st.d })) },
      faqLd(SECRET.faq),
      crumbs([['Home', '/'], ['Send a secret', '/secret']])
    );
    if (path === '/about') ld.push({ '@type': 'AboutPage', url: SITE_URL + path, mainEntity: { '@id': `${SITE_URL}/#org` } });
    return { title: s.title, desc: s.desc, path, ld, noindex: s.noindex, image: s.image && SITE_URL + s.image };
  }
  return { title: `${BRAND}: File to Link in Seconds`, desc: FACTS[0], path, ld: [], noindex: true };
}

export function applyHead(path) {
  const h = headFor(path);
  if (path.startsWith('/d/') || path.startsWith('/secret/')) return;
  document.title = h.title;
  const set = (sel, attr, val) => document.querySelector(sel)?.setAttribute(attr, val);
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
  ...Object.keys(LEGAL),
  '/blog',
  ...POSTS.map((p) => p.path)
];
export { POSTS };
