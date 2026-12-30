import React, { useEffect, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { LogoMark } from './ui.jsx';

const HOME = '/?utm_source=powered_by&utm_medium=shared_link';

/** Footer of a shared link. Hidden when the sender is on a paid plan (api/badge.js decides). */
export default function PoweredBy({ slug }) {
  const [show, setShow] = useState(false); // wait for the answer, so it never flashes on a paid link
  useEffect(() => {
    let on = true;
    setShow(false);
    fetch(`/api/badge?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => d.badge !== false, () => true)
      .then((s) => { if (on) setShow(s); });
    return () => { on = false; };
  }, [slug]);
  if (!show) return null;
  return (
    <footer className="px-4 pb-8 pt-4 text-center">
      <Link to={HOME} className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white">
        <LogoMark size={16} />Powered by <span className="font-semibold text-zinc-300">TapDrop</span>
      </Link>
    </footer>
  );
}
