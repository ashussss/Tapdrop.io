// The text of the pages in more/ and the helpers that read it. A browser downloads only the
// language it shows (main.jsx and Root.jsx wait for it); the build loads all four.
import { FEATURES } from '../features/data.js';
import { SLUGS } from './more/slugs.js';
import { LANG_PAGES } from './index.js';

const LOAD = { hi: () => import('./more/hi.js'), es: () => import('./more/es.js'), pt: () => import('./more/pt.js'), fr: () => import('./more/fr.js') };
const PACKS = {};

export const loadPack = (code) => (PACKS[code] ? Promise.resolve() : LOAD[code]().then((m) => { PACKS[code] = m.default; }));
/** Language whose text a page still has to load, or null. */
export const waitsFor = (page) => (page && !['home', 'pricing', 'post'].includes(page.view) && !PACKS[page.l.code] ? page.l.code : null);

/** Every tool page of a language with its text. */
export const toolsIn = (code) => LANG_PAGES.filter((p) => p.view === 'tool' && p.l.code === code)
  .map((p) => (p.h1 ? p : { ...PACKS[code].tools.find((x) => x.k === p.k), ...p }));

// Buttons that open a screen with no version in this language keep their address.
const target = (code, to) => (to === '/#upload' ? `/${code}#upload` : to === '/qr-code-generator' ? LANG_PAGES.find((p) => p.l.code === code && p.k === 'qrgen').path : to);

/** Features of a language in the shape of features/data.js, which gives the icon, status and button address. */
export const featuresIn = (code) => LANG_PAGES.filter((p) => p.view === 'feature' && p.l.code === code).map((p) => {
  const en = FEATURES.find((f) => f.slug === p.en);
  const x = PACKS[code].features[p.en];
  const to = target(code, en.cta.to);
  return {
    ...en, ...x, path: p.path,
    useCases: x.cases.map(([who, what]) => ({ who, what })),
    steps: x.steps.map(([t, d]) => ({ t, d })),
    why: x.why.map((w, i) => (Array.isArray(w) ? w : [en.why[i][0], w])),
    cta: { label: x.cta, to }, englishScreen: to === en.cta.to
  };
});

/** A page with its text, whatever file that is in. */
export function fullPage(page) {
  const { code } = page.l;
  if (page.view === 'tool') return toolsIn(code).find((p) => p.path === page.path);
  if (page.view === 'feature') return featuresIn(code).find((f) => f.path === page.path);
  return SLUGS[code].hubs[page.view] ? { ...PACKS[code].hubs[page.view], ...page } : page;
}
