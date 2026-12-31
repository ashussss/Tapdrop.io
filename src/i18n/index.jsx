// Interface language. Addresses under /hi, /es, /pt and /fr are in that language. The app
// screens that have one address for everybody (a shared link, sign in) follow the language
// the person picked, or the one their browser asks for. Every other page is in English.
import React, { createContext, useContext } from 'react';
import { STRINGS, FAQS } from './strings.js';

export const CODES = ['hi', 'es', 'pt', 'fr']; // same order as the values in strings.js
export const LANG_NAMES = { en: 'English', hi: 'Hinglish', es: 'Español', pt: 'Português', fr: 'Français' };
export const LANG_TAGS = { en: 'en', hi: 'hi-Latn', es: 'es', pt: 'pt-BR', fr: 'fr' };
const LOCALES = { en: undefined, hi: 'en-IN', es: 'es', pt: 'pt-BR', fr: 'fr-FR' }; // for dates and numbers

const known = (c) => (c === 'en' || CODES.includes(c) ? c : null);
const KEY = 'td_lang';
const read = (store) => { try { return known(window[store].getItem(KEY)); } catch { return null; } };
const write = (store, c) => { try { window[store].setItem(KEY, c); } catch { /* private mode */ } };

/** Language of an address like /es or /es/pricing, or null. */
export const prefixOf = (path) => path.match(/^\/(hi|es|pt|fr)(\/|$)/)?.[1] || null;
/** Screens translated in place, at one address for every language. */
export const isAppScreen = (path) => /^\/(d\/.+|login|signup)$/.test(path);

/** What this person wants: last used in this tab, picked before, or asked for by the browser. */
export function preferred() {
  if (typeof window === 'undefined') return 'en';
  const asked = (navigator.languages || [navigator.language || '']).map((l) => known(l.slice(0, 2).toLowerCase())).find(Boolean);
  return read('sessionStorage') || read('localStorage') || asked || 'en';
}
/** The language of a page. The server always gets 'en' for app screens. */
export const langOf = (path) => prefixOf(path) || (isAppScreen(path) ? preferred() : 'en');

/** Somebody picked a language in the switcher. */
export function chooseLang(c) {
  write('localStorage', c);
  write('sessionStorage', c);
  window.dispatchEvent(new Event('td-lang'));
}
/** Somebody is on a page in this language, so the next screens in this tab follow it. */
export const rememberLang = (c) => write('sessionStorage', c);

/** "/" and "/pricing" have a version in each language: /es, /es/pricing. Other addresses stay. */
export function localPath(code, to) {
  const m = to.match(/^\/(pricing)?(?=$|[?#])/);
  return code === 'en' || !m ? to : `/${code}${m[1] ? '/pricing' : ''}${to.slice(m[0].length)}`;
}

export const fmtBytes = (b = 0) => {
  if (!b) return '0 B';
  const i = Math.floor(Math.log(b) / Math.log(1024));
  return `${(b / 1024 ** i).toFixed(i ? 1 : 0)} ${['B', 'KB', 'MB', 'GB', 'TB'][i]}`;
};

export const missing = new Set(); // keys asked for with no translation, reported by the build

function make(lang) {
  const at = CODES.indexOf(lang);
  const locale = LOCALES[lang];
  // t('Hello {name}', { name }) gives a string, or a list React can show when a value is an element.
  const t = (key, vars) => {
    if (at >= 0 && key && !STRINGS[key] && /[a-z]{3}/i.test(key) && !/\$|^tapdrop\.me/.test(key)) missing.add(key);
    const text = STRINGS[key]?.[at] ?? key;
    if (!vars) return text;
    const parts = text.split(/\{(\w+)\}/).map((p, i) => (i % 2 ? vars[p] : p));
    return parts.some((p) => typeof p === 'object') ? parts.map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>) : parts.join('');
  };
  const num = (n) => n.toLocaleString(locale || 'en-US', { maximumFractionDigits: 2 });
  return {
    lang, locale, t,
    to: (path) => localPath(lang, path),
    files: (n) => t(n === 1 ? '{n} file' : '{n} files', { n }),
    size: (b) => {
      if (lang === 'en') return fmtBytes(b);
      const [n, unit] = fmtBytes(b).split(' ');
      return `${num(Number(n))} ${lang === 'fr' ? unit.replace('B', 'o') : unit}`;
    },
    usd: (n) => ({ es: `US$${num(n)}`, pt: `US$ ${num(n)}`, fr: `${num(n)} $` }[lang] || `$${num(n)}`),
    // Questions with no translation are left out, so a page never mixes languages.
    faqs: (items) => (at < 0 ? items : items.filter((f) => FAQS[f.q]).map((f) => ({ q: FAQS[f.q][at][0], a: FAQS[f.q][at][1] })))
  };
}
const ALL = Object.fromEntries(['en', ...CODES].map((c) => [c, make(c)]));
export const textFor = (lang) => ALL[lang];

const Ctx = createContext({ ...ALL.en, path: '/' });
export const useLang = () => useContext(Ctx);
export function LangProvider({ path, children }) {
  return <Ctx.Provider value={{ ...ALL[langOf(path)], path }}>{children}</Ctx.Provider>;
}
