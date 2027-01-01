// Pages in other languages: one template (LangPage.jsx), one data file per language. The features,
// more tools and the hub pages are in more/ (see its README); only their addresses are known here,
// and packs.js loads the text.
// `hub` is the home page (Home.jsx) and `pricing` the pricing page, both translated in src/i18n.
// Pages with the same `k` say the same thing, so they are linked with hreflang.
import hi from './hi.js';
import es from './es.js';
import pt from './pt.js';
import fr from './fr.js';
import { SLUGS } from './more/slugs.js';
import { POSTS, LANG_POSTS } from 'virtual:blog';

export const LANGS = [hi, es, pt, fr];
export const LANG_UPDATED = '2026-12-31';
const ADDED = '2027-01-01'; // when the features, tools, blog and "why" texts were added

// English page with the same job, where there is one.
const EN = {
  hub: '/', pricing: '/pricing',
  pdf: '/pdf-to-link', image: '/image-to-link', video: '/video-to-link', audio: '/audio-to-link',
  large: '/large-file-transfer', alt: '/wetransfer-alternative', wedding: '/wedding-photo-upload',
  qr: '/pdf-to-qr-code', qrphoto: '/image-to-qr-code', qrgen: '/qr-code-generator', menuqr: '/menu-qr-code',
  voice: '/voice-memo-to-link', zip: '/zip-to-link', word: '/word-to-link', excel: '/excel-to-link', html: '/html-hosting',
  share: '/share-files-online', view: '/view-only-file-sharing', password: '/password-protected-pdf',
  sell: '/blog/how-to-sell-notes-online',
  features: '/features', tools: '/tools', blog: '/blog',
  ...Object.fromEntries(Object.keys(SLUGS.hi.features).map((slug) => [`f:${slug}`, `/features/${slug}`])),
  ...Object.fromEntries(POSTS.map((p) => [`b:${p.slug}`, p.path]))
};

/** Address of a language's features, tools or blog index page. */
export const hubPath = (code, hub) => `/${code}/${SLUGS[code].hubs[hub][0]}`;

// `view` is the template that draws the page (Root.jsx).
export const LANG_PAGES = LANGS.flatMap((l) => {
  const { hubs, features, tools } = SLUGS[l.code];
  const at = (slug) => `/${l.code}/${slug}`;
  return [
    { ...l.hub, k: 'hub', view: 'home', path: `/${l.code}`, updated: ADDED, l },
    { ...l.price, k: 'pricing', view: 'pricing', path: at('pricing'), l },
    ...l.pages.map((p) => ({ ...p, view: 'tool', path: at(p.slug), l })),
    ...Object.entries(tools).map(([k, slug]) => ({ k, view: 'tool', slug, path: at(slug), updated: ADDED, l })),
    ...Object.entries(hubs).map(([k, [slug, nav]]) => ({ k, view: k, slug, nav, path: at(slug), updated: ADDED, l })),
    ...Object.entries(features).map(([en, slug]) => ({ k: `f:${en}`, view: 'feature', en, slug, path: `${hubPath(l.code, 'features')}/${slug}`, updated: ADDED, l })),
    ...LANG_POSTS.filter((p) => p.lang === l.code).map((post) => ({ k: `b:${post.of}`, view: 'post', post, path: post.path, updated: post.updated, l }))
  ];
});

export const langPage = (path) => LANG_PAGES.find((p) => p.path === path);

// [hreflang, path] pairs for a path, itself included. Empty when it has no other version.
export function alternates(path) {
  const page = langPage(path);
  const key = page ? page.k : Object.keys(EN).find((k) => EN[k] === path);
  if (!key) return [];
  const same = LANG_PAGES.filter((p) => p.k === key);
  const list = same.map((p) => [p.l.lang, p.path]);
  // A post from the queue has no English address until its day.
  if (EN[key] && !(EN[key].startsWith('/blog/') && !POSTS.some((p) => p.path === EN[key]))) list.push(['en', EN[key]], ['x-default', EN[key]]);
  return list.length > 1 ? list : [];
}

/** [name, path] of the main guides in a language, for menus. The tools page lists all of them. */
export const langGuides = (code) => {
  const l = LANGS.find((x) => x.code === code);
  return l ? l.pages.map((p) => [p.nav, `/${code}/${p.slug}`]) : [];
};
