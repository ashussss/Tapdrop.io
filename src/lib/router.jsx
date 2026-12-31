import React, { useEffect, useState } from 'react';
import { localPath, preferred } from '../i18n/index.jsx';

const listeners = new Set();
export function navigate(to, { replace = false } = {}) {
  to = localPath(preferred(), to); // home and pricing open in the visitor's language
  if (to === window.location.pathname + window.location.search) return;
  window.history[replace ? 'replaceState' : 'pushState']({}, '', to);
  listeners.forEach((l) => l());
  const id = to.split('#')[1];
  if (!id) window.scrollTo({ top: 0 });
  else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); // already on that page
}

export function usePath() {
  const [loc, setLoc] = useState(() => window.location.pathname + window.location.search);
  useEffect(() => {
    const on = () => setLoc(window.location.pathname + window.location.search);
    listeners.add(on);
    window.addEventListener('popstate', on);
    return () => { listeners.delete(on); window.removeEventListener('popstate', on); };
  }, []);
  const [pathname, search = ''] = loc.split('?');
  return { pathname: pathname.replace(/\/+$/, '') || '/', query: new URLSearchParams(search) };
}

export function Link({ to, children, className, onClick, ...rest }) {
  const external = /^(https?:|mailto:)/.test(to);
  return (
    <a
      href={to}
      className={className}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={(e) => {
        onClick && onClick(e);
        if (external || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (to.startsWith('#')) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
