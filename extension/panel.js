import QRCode from 'qrcode';
import { createLink, linkStats, linkFor, cleanSlug, GUEST_LIMIT } from './api.js';

const $ = (id) => document.getElementById(id);
const RECENT_MAX = 30;
let files = [];
let busy = false;
let current = null; // the finished link on screen

const fmtBytes = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
function el(tag, props = {}, ...children) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
}
function showError(msg) {
  $('error').textContent = msg || '';
  $('error').hidden = !msg;
}

// ---------- choosing files ----------
function add(list) {
  if (busy) return;
  showError('');
  const all = [...list];
  const usable = all.filter((f) => f.size > 0); // folders and empty files arrive with size 0
  if (current) reset();
  files.push(...usable);
  if (usable.length < all.length) showError('Folders and empty files can’t be sent. Zip a folder first.');
  renderFiles();
}

function renderFiles() {
  const has = files.length > 0;
  document.body.classList.toggle('has-files', has);
  for (const id of ['files', 'options', 'go']) $(id).hidden = !has;
  for (const img of $('files').querySelectorAll('img')) URL.revokeObjectURL(img.src);
  $('files').replaceChildren(...files.map((f, i) => {
    const remove = el('button', { type: 'button', className: 'x', textContent: '✕', onclick: () => { if (busy) return; files.splice(i, 1); showError(''); renderFiles(); } });
    remove.setAttribute('aria-label', `Remove ${f.name}`);
    return el('li', {},
      ...(f.type.startsWith('image/') ? [el('img', { src: URL.createObjectURL(f), alt: '' })] : []),
      el('span', { className: 'name', textContent: f.name, title: f.name }),
      el('span', { className: 'dim', textContent: fmtBytes(f.size) }),
      remove);
  }));
}

$('pick').onchange = (e) => { add(e.target.files); e.target.value = ''; };
// Drops count anywhere in the panel, so a near miss does not open the file in the panel.
addEventListener('dragover', (e) => { e.preventDefault(); $('drop').classList.add('over'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', (e) => {
  e.preventDefault();
  $('drop').classList.remove('over');
  if (e.dataTransfer.files.length) add(e.dataTransfer.files);
});
addEventListener('paste', (e) => {
  if (e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); }
});

// ---------- screenshot and right-clicked images ----------
async function screenshot() {
  if (busy) return;
  showError('');
  try {
    const { id } = await chrome.windows.getCurrent();
    const blob = await (await fetch(await chrome.tabs.captureVisibleTab(id, { format: 'png' }))).blob();
    const t = new Date();
    const p = (n) => String(n).padStart(2, '0');
    add([new File([blob], `screenshot-${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}${p(t.getSeconds())}.png`, { type: 'image/png' })]);
  } catch {
    showError('Chrome lets TapDrop see a page only after you click the TapDrop icon in the toolbar while on it. Click the icon, then try again. Chrome’s own pages can’t be captured.');
  }
}
$('shot').onclick = screenshot;

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/bmp': 'bmp', 'image/x-icon': 'ico' };
function imageName(url, type) {
  let name = '';
  try { if (/^https?:/.test(url)) name = decodeURIComponent(new URL(url).pathname.split('/').pop()); } catch { /* badly encoded address */ }
  name = name.replace(/[^\p{L}\p{N}._ -]+/gu, '-').slice(-120) || 'image';
  const ext = EXT[type];
  const right = !ext || name.toLowerCase().endsWith(`.${ext}`) || (ext === 'jpg' && /\.jpeg$/i.test(name));
  return right ? name : `${name.replace(/\.[a-z0-9]{2,5}$/i, '')}.${ext}`;
}
async function addImage(url) {
  if (busy) return;
  // The first try sends cookies, for pictures behind a sign-in. Many image servers only answer the second.
  for (const credentials of ['include', 'omit']) {
    try {
      const r = await fetch(url, { credentials });
      const type = (r.headers.get('content-type') || '').split(';')[0].trim();
      if (!r.ok || !type.startsWith('image/')) continue;
      return add([new File([await r.blob()], imageName(url, type), { type })]);
    } catch { /* blocked by that site */ }
  }
  showError('This site doesn’t let extensions copy its pictures. Drag the picture into the box above, or right-click it, choose “Copy image” and paste it here.');
}

// Right-click requests come from background.js through session storage, so they also arrive
// when the panel was closed at the time of the click.
let lastJob = null;
async function takeJob() {
  const { job } = await chrome.storage.session.get('job');
  if (!job || job.id === lastJob) return;
  if (job.windowId !== (await chrome.windows.getCurrent()).id) return; // another window's panel takes it
  if (job.id === lastJob) return;
  lastJob = job.id;
  await chrome.storage.session.remove('job');
  if (busy) return;
  if (job.type === 'screenshot') await screenshot();
  else if (job.url) await addImage(job.url);
}
chrome.storage.session.onChanged.addListener((c) => { if (c.job?.newValue) takeJob(); });

// ---------- making the link ----------
$('make').onsubmit = async (e) => {
  e.preventDefault();
  if (busy || !files.length) return;
  showError('');
  const total = files.reduce((a, f) => a + f.size, 0);
  if (total > GUEST_LIMIT) return showError(`These files are ${fmtBytes(total)}. A link made here holds up to 25 MB. Sign in on tapdrop.me to send more.`);
  const typed = $('name').value.trim();
  const slug = cleanSlug(typed);
  if (typed && slug.length < 3) return showError('Link names need at least 3 letters or numbers, like my-file.');

  setBusy(true);
  try {
    const expiry = Number($('expiry').value);
    const d = await createLink(files, {
      slug: slug || null,
      password: $('password').value || null,
      expiresAt: expiry ? Date.now() + expiry : null,
      maxDownloads: Number($('limit').value) || null
    }, setProgress);
    await remember(d);
    await showResult(d);
  } catch (x) {
    showError(x.message);
  }
  setBusy(false);
};

function setBusy(b) {
  busy = b;
  $('options').disabled = b;
  $('pick').disabled = b;
  $('shot').disabled = b;
  $('go').hidden = b || !files.length;
  $('progress').hidden = !b;
  if (b) setProgress(0);
}
function setProgress(p) {
  const n = Math.round(p * 100);
  $('fill').style.width = `${n}%`;
  $('pct').textContent = `Uploading ${n}%`;
}

async function showResult(d) {
  current = d;
  const url = linkFor(d.slug);
  $('make').hidden = true;
  $('result').hidden = false;
  $('url').textContent = url.replace(/^https?:\/\//, '');
  $('url').href = url;
  const rules = [];
  if (d.hasPassword) rules.push('People need the password to open it.');
  if (d.maxDownloads) rules.push('It stops working after one download.');
  if (d.expiresAt) rules.push(`It expires ${new Date(d.expiresAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.`);
  $('kept').textContent = rules.join(' ');
  await QRCode.toCanvas($('qr'), url, { width: 760, margin: 2, color: { dark: '#0A0A0C', light: '#FFFFFF' } });
  await copy(url, $('copy'));
}

async function copy(url, button) {
  const label = button.dataset.label || (button.dataset.label = button.textContent);
  try { await navigator.clipboard.writeText(url); }
  catch { button.textContent = label; return; } // Chrome wants a fresh click; the button is right there
  button.textContent = 'Copied';
  setTimeout(() => { button.textContent = label; }, 2000);
}
$('copy').onclick = () => copy(linkFor(current.slug), $('copy'));
$('saveqr').onclick = () => el('a', { href: $('qr').toDataURL('image/png'), download: `tapdrop-${current.slug}.png` }).click();
$('again').onclick = () => { reset(); $('pick').focus(); };

function reset() {
  current = null;
  files = [];
  $('make').reset();
  $('make').hidden = false;
  $('result').hidden = true;
  showError('');
  renderFiles();
}

// ---------- recent links (kept only in this browser) ----------
const getRecent = async () => (await chrome.storage.local.get({ recent: [] })).recent;
async function remember(d) {
  const recent = await getRecent();
  recent.unshift({ slug: d.slug, title: d.title, createdAt: d.createdAt });
  await chrome.storage.local.set({ recent: recent.slice(0, RECENT_MAX) });
}
async function renderRecent() {
  const recent = await getRecent();
  $('recent').hidden = !recent.length;
  $('list').replaceChildren(...recent.map((d) => {
    const url = linkFor(d.slug);
    const status = el('span', { className: 'dim', textContent: d.slug });
    const btn = el('button', { type: 'button', className: 'ghost', textContent: 'Copy' });
    btn.onclick = () => copy(url, btn);
    linkStats(d.slug).then((s) => {
      if (s) status.textContent = s.gone ? 'No longer works' : s.opens === 1 ? 'Opened once' : s.opens ? `Opened ${s.opens} times` : 'Not opened yet';
    });
    return el('li', {}, el('div', { className: 'name' }, el('a', { href: url, target: '_blank', textContent: d.title, title: d.title }), status), btn);
  }));
}
$('clear').onclick = () => chrome.storage.local.set({ recent: [] });
chrome.storage.local.onChanged.addListener(renderRecent);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderRecent(); });

renderRecent();
takeJob();
