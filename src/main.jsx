import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Root from './site/Root.jsx';
import { localPath, isAppScreen, preferred } from './i18n/index.jsx';
import './index.css';

const el = document.getElementById('root');
// Visitors whose language we have go from the English home or pricing page to their own version.
const here = window.location.pathname + window.location.search + window.location.hash;
const mine = localPath(preferred(), here);
if (mine !== here) window.history.replaceState({}, '', mine);

const path = window.location.pathname.replace(/\/+$/, '') || '/';
// Prerendered marketing pages hydrate; app routes (viewer, dashboard, studio) render fresh.
// Sign-in pages are prerendered in English, so another language has to render fresh too.
if (el.dataset.prerendered === path && !window.location.search && !(isAppScreen(path) && preferred() !== 'en')) hydrateRoot(el, <Root />);
else { el.innerHTML = ''; createRoot(el).render(<Root />); }
