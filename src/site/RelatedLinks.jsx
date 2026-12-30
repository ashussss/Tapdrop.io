import React from 'react';
import { ArrowRight } from 'lucide-react';
import { POSTS } from 'virtual:blog';
import { Section } from './ui.jsx';
import { Link } from '../lib/router.jsx';
import { PAGES } from './content.js';
import { FEATURES, featurePath } from './features/data.js';

const TITLES = new Map([
  ...PAGES.map((p) => [p.path, howOrTitle(p)]),
  ...FEATURES.map((f) => [featurePath(f), f.q]),
  ...POSTS.map((p) => [p.path, p.h1]),
  ['/batch-qr', 'Make QR codes for many files at once'],
  ['/secret', 'Send a secret message that disappears after reading'],
  ['/security', 'How Tapdrop keeps files and links safe'],
  ['/docs/developers', 'Tapdrop for developers and AI assistants']
]);
function howOrTitle(p) { return p.q || p.title; }

// What to link from a page: its own list, or (for features) every page that lists it.
const linksFor = (path) => PAGES.find((p) => p.path === path)?.links || PAGES.filter((p) => p.links?.includes(path)).map((p) => p.path);

// Queued blog posts are not in POSTS yet, so they drop out here and appear once published.
export default function RelatedLinks({ path }) {
  const links = linksFor(path).filter((x) => x !== path && TITLES.has(x)).slice(0, 6);
  if (!links.length) return null;
  return (
    <Section eyebrow="Keep going" title="Related guides and tools" className="!py-12">
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {links.map((x) => (
          <li key={x} className="border-t border-line">
            <Link to={x} className="flex items-center justify-between gap-4 py-4 text-zinc-200 hover:text-lime">{TITLES.get(x)}<ArrowRight size={16} className="shrink-0 text-zinc-500" /></Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
