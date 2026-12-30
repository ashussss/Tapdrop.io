// Google Analytics 4. Nothing loads until the visitor picks "Allow all" in the cookie banner.
// Page views are sent by hand, so keep "Enhanced measurement" switched off for this stream in GA:
// its automatic events would read the real address bar, including private links.
const ID = 'G-V6S19GDQH8';
const HOSTS = ['tapdrop.me', 'www.tapdrop.me'];

// Pages whose address identifies a person's file, page, request, secret or invite (the key sits in the #hash).
const PRIVATE = /^\/(d|u|request|secret|ref)\/|^\/(dashboard|studio)$/;
const CAMPAIGN = /^(utm_\w+|gclid|gbraid|wbraid)$/;

let loaded = false;

const allowed = () => {
  try { return localStorage.getItem('td_cookies') === 'all'; } catch { return false; }
};
function gtag() { window.dataLayer.push(arguments); }

function load() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(s);
}

/** Call on every route change and whenever the cookie choice changes. */
export function trackPage(pathname) {
  const on = HOSTS.includes(window.location.hostname) && allowed() && !PRIVATE.test(pathname);
  window[`ga-disable-${ID}`] = !on; // Google's own off switch: blocks every hit while true
  if (!on) return;
  load();
  const { origin, search } = window.location;
  const params = new URLSearchParams([...new URLSearchParams(search)].filter(([k]) => CAMPAIGN.test(k))).toString();
  const referrer = document.referrer.startsWith(origin) ? '' : document.referrer;
  gtag('set', { page_location: origin + pathname + (params ? `?${params}` : ''), page_referrer: referrer, page_title: document.title });
  gtag('event', 'page_view');
}

export function track(event, params) {
  if (loaded) gtag('event', event, params);
}
