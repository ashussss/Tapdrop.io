import React, { Suspense, lazy, useEffect, useReducer } from 'react';
import { AuthProvider } from '../lib/auth.jsx';
import { usePath } from '../lib/router.jsx';
import { Nav, Footer, CookieBanner } from './ui.jsx';
import Home from './Home.jsx';
import BatchQr from './BatchQr.jsx';
import { Landing, Hub, Pricing, FaqPage, About, FactsPage, Contact, Developers, Legal, AuthPage, NotFound } from './Pages.jsx';
import Redeem from './Redeem.jsx';
import TestimonialForm from './TestimonialForm.jsx';
import { SecretPage, SecretRead } from './Secret.jsx';
import { InvitePage } from './Referral.jsx';
import { BlogIndex, BlogPost, postFor } from './Blog.jsx';
import { PAGES, LEGAL } from './content.js';
import { FeaturePage, FeaturesHub } from './features/FeaturePage.jsx';
import { featureFor } from './features/data.js';
import { applyHead } from './seo.js';
import LangPage, { ToolsHub } from './lang/LangPage.jsx';
import { langPage } from './lang/index.js';
import { waitsFor, loadPack, fullPage } from './lang/packs.js';
import { trackPage } from '../lib/analytics.js';
import { LangProvider, prefixOf, rememberLang } from '../i18n/index.jsx';

// The last part of an address. Link names are always small letters, and a broken % code must not crash the page.
function part(s) {
  try { return decodeURIComponent(s).toLowerCase(); } catch { return s.toLowerCase(); }
}

// App screens are not prerendered, so public pages don't have to download them.
const Studio = lazy(() => import('../legacy/Studio.jsx'));
const Dashboard = lazy(() => import('./Dashboard.jsx'));
const Viewer = lazy(() => import('./Viewer.jsx'));
const RequestPage = lazy(() => import('./RequestPage.jsx'));
const TestimonialAdmin = lazy(() => import('./TestimonialAdmin.jsx'));
const PublicPage = lazy(() => import('./PublicPage.jsx'));

function LocalPage({ page }) {
  if (waitsFor(page)) return null; // Root loads the text and draws it again
  switch (page.view) {
    case 'home': return <Home />;
    case 'pricing': return <Pricing />;
    case 'features': return <FeaturesHub />;
    case 'feature': return <FeaturePage feature={fullPage(page)} />;
    case 'tools': return <ToolsHub page={fullPage(page)} />;
    case 'blog': return <BlogIndex page={fullPage(page)} />;
    case 'post': return <BlogPost post={page.post} />;
    default: return <LangPage page={fullPage(page)} />;
  }
}

export function Routes({ pathname, query }) {
  if (pathname === '/') return <Home />;
  const page = PAGES.find((p) => p.path === pathname);
  if (page) return <Landing key={pathname} page={page} />;
  const local = langPage(pathname);
  if (local) return <LocalPage key={pathname} page={local} />;
  const feature = featureFor(pathname);
  if (feature) return <FeaturePage key={pathname} feature={feature} />;
  if (LEGAL[pathname]) return <Legal path={pathname} />;
  if (pathname.startsWith('/secret/')) return <SecretRead key={pathname} id={part(pathname.slice(8))} />;
  if (pathname.startsWith('/ref/')) return <InvitePage code={part(pathname.slice(5))} />;
  if (pathname === '/blog') return <BlogIndex />;
  const post = pathname.startsWith('/blog/') && postFor(pathname);
  if (post) return <BlogPost key={pathname} post={post} />;
  switch (pathname) {
    case '/batch-qr': return <BatchQr />;
    case '/features': return <FeaturesHub />;
    case '/pricing': return <Pricing />;
    case '/faq': return <FaqPage />;
    case '/about': return <About />;
    case '/facts': return <FactsPage />;
    case '/contact': return <Contact />;
    case '/docs/developers': return <Developers />;
    case '/use-cases': return <Hub kind="usecase" />;
    case '/tools': return <Hub kind="tool" />;
    case '/compare': return <Hub kind="compare" />;
    case '/secret': return <SecretPage />;
    case '/login': return <AuthPage mode="login" query={query} />;
    case '/redeem': return <Redeem query={query} />;
    case '/testimonial': return <TestimonialForm />;
    case '/admin/testimonials': return <Suspense fallback={null}><TestimonialAdmin /></Suspense>;
    case '/signup': return <AuthPage mode="signup" query={query} />;
    case '/dashboard': return <Suspense fallback={null}><Dashboard query={query} /></Suspense>;
    default: return <NotFound />;
  }
}

// Shared shell, rendered on the server for prerendering and on the client.
export function Shell({ pathname, query }) {
  return (
    <LangProvider path={pathname}>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Nav />
          <main className="flex-1"><Routes pathname={pathname} query={query} /></main>
          <Footer />
        </div>
      </AuthProvider>
    </LangProvider>
  );
}

export default function Root() {
  const { pathname, query } = usePath();
  // Picking a language on a page with one address (a shared link, sign in) draws it again.
  const [picked, redraw] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    window.addEventListener('td-lang', redraw);
    return () => window.removeEventListener('td-lang', redraw);
  }, []);
  useEffect(() => { if (prefixOf(pathname)) rememberLang(prefixOf(pathname)); }, [pathname]);
  useEffect(() => {
    const code = waitsFor(langPage(pathname));
    if (!code) { applyHead(pathname); return undefined; }
    let live = true;
    loadPack(code).then(() => live && redraw(), () => live && window.location.reload());
    return () => { live = false; };
  }, [pathname, picked]);
  useEffect(() => {
    const send = () => trackPage(pathname);
    send();
    window.addEventListener('td-cookies-changed', send);
    return () => window.removeEventListener('td-cookies-changed', send);
  }, [pathname]);
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [pathname]);

  if (pathname === '/studio') {
    return <Suspense fallback={null}><Studio /></Suspense>;
  }
  if (pathname.startsWith('/request/')) {
    return (
      <AuthProvider>
        <Suspense fallback={null}><RequestPage id={part(pathname.slice(9))} /></Suspense>
      </AuthProvider>
    );
  }
  if (pathname.startsWith('/u/')) {
    const handle = part(pathname.slice(3));
    return (
      <AuthProvider>
        <Suspense fallback={null}><PublicPage key={handle} handle={handle} /></Suspense>
      </AuthProvider>
    );
  }
  if (pathname.startsWith('/d/')) {
    return (
      <LangProvider path={pathname}>
        <AuthProvider>
          <Suspense fallback={null}><Viewer slug={part(pathname.slice(3))} /></Suspense>
        </AuthProvider>
      </LangProvider>
    );
  }
  return (
    <>
      <Shell pathname={pathname} query={query} />
      <LangProvider path={pathname}><CookieBanner /></LangProvider>
    </>
  );
}
