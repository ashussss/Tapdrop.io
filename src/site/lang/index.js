// Pages in other languages: one template (LangPage.jsx), one data file per language.
// Pages with the same `k` say the same thing, so they are linked with hreflang.
import hi from './hi.js';
import es from './es.js';
import pt from './pt.js';
import fr from './fr.js';

export const LANGS = [hi, es, pt, fr];
export const LANG_UPDATED = '2026-12-31';

// English page with the same job, where there is one.
const EN = {
  pdf: '/pdf-to-link', image: '/image-to-link', video: '/video-to-link', audio: '/audio-to-link',
  large: '/large-file-transfer', alt: '/wetransfer-alternative', wedding: '/wedding-photo-upload'
};

export const LANG_PAGES = LANGS.flatMap((l) => [
  { ...l.hub, path: `/${l.code}`, l, hub: true },
  ...l.pages.map((p) => ({ ...p, path: `/${l.code}/${p.slug}`, l }))
]);

export const langPage = (path) => LANG_PAGES.find((p) => p.path === path);

// [hreflang, path] pairs for a path, itself included. Empty when it has no other version.
export function alternates(path) {
  const page = langPage(path);
  const key = page ? (page.hub ? 'hub' : page.k) : Object.keys(EN).find((k) => EN[k] === path);
  if (!key) return [];
  const same = LANG_PAGES.filter((p) => (key === 'hub' ? p.hub : p.k === key));
  const list = same.map((p) => [p.l.lang, p.path]);
  if (EN[key]) list.push(['en', EN[key]], ['x-default', EN[key]]);
  return list.length > 1 ? list : [];
}
