import React from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { Link } from '../lib/router.jsx';
import { useLang, chooseLang, isAppScreen, CODES, LANG_NAMES, LANG_TAGS } from '../i18n/index.jsx';
import { alternates } from './lang/index.js';

// [code, address] for every language: this page's own version where there is one, otherwise that
// language's home page. App screens keep their address and only change language.
function useChoices() {
  const { path } = useLang();
  const same = Object.fromEntries(alternates(path));
  return ['en', ...CODES].map((c) => [c, isAppScreen(path) ? null : same[LANG_TAGS[c]] || (c === 'en' ? '/' : `/${c}`)]);
}

function Choice({ code, href, className }) {
  const props = { lang: LANG_TAGS[code], className, onClick: () => chooseLang(code) };
  return href ? <Link to={href} {...props}>{LANG_NAMES[code]}</Link> : <button type="button" {...props}>{LANG_NAMES[code]}</button>;
}

/** Globe menu in the top bar. */
export function LangMenu() {
  const { lang, t } = useLang();
  const choices = useChoices();
  return (
    <div className="relative group text-sm text-zinc-300">
      <button className="inline-flex items-center gap-1 rounded-lg px-2 py-2 uppercase hover:text-white" aria-label={`${t('Language')}: ${LANG_NAMES[lang]}`}><Globe size={16} />{lang}<ChevronDown size={14} /></button>
      <div className="absolute right-0 top-full pt-2 hidden group-hover:block group-focus-within:block">
        <div className="w-40 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
          {choices.map(([c, href]) => <Choice key={c} code={c} href={href} className={`block w-full rounded-lg px-3 py-2 text-left hover:bg-white/5 hover:text-white ${c === lang ? 'text-lime' : ''}`} />)}
        </div>
      </div>
    </div>
  );
}

/** The other languages in one line. */
export function LangRow({ className = '' }) {
  const { lang } = useLang();
  return (
    <span className={`flex flex-wrap gap-x-4 gap-y-1 text-zinc-500 ${className}`}>
      {useChoices().filter(([c]) => c !== lang).map(([c, href]) => <Choice key={c} code={c} href={href} className="hover:text-white" />)}
    </span>
  );
}
