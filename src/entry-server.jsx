import React from 'react';
import { renderToString } from 'react-dom/server';
import { Shell } from './site/Root.jsx';
import { headFor, ALL_PATHS, POSTS, LANG_POSTS } from './site/seo.js';
import * as content from './site/content.js';
import * as compare from './site/compare.js';
import { missing, CODES } from './i18n/index.jsx';
import { loadPack } from './site/lang/packs.js';
import * as features from './site/features/data.js';

// Text of the pages in other languages; prerender.mjs waits for it.
export const ready = Promise.all(CODES.map(loadPack));

export function render(path) {
  return renderToString(<Shell pathname={path} query={new URLSearchParams()} />);
}
export { headFor, ALL_PATHS, POSTS, LANG_POSTS, content, features, compare, missing };
