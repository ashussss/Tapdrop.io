import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Root from './site/Root.jsx';
import './index.css';

const el = document.getElementById('root');
const path = window.location.pathname.replace(/\/+$/, '') || '/';
// Prerendered marketing pages hydrate; app routes (viewer, dashboard, studio) render fresh.
if (el.dataset.prerendered === path && !window.location.search) hydrateRoot(el, <Root />);
else { el.innerHTML = ''; createRoot(el).render(<Root />); }
