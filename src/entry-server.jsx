import React from 'react';
import { renderToString } from 'react-dom/server';
import { Shell } from './site/Root.jsx';
import { headFor, ALL_PATHS, POSTS } from './site/seo.js';
import * as content from './site/content.js';
import * as compare from './site/compare.js';
import * as features from './site/features/data.js';

export function render(path) {
  return renderToString(<Shell pathname={path} query={new URLSearchParams()} />);
}
export { headFor, ALL_PATHS, POSTS, content, features, compare };
