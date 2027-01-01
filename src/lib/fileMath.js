// Sums behind the calculators on /download-time-calculator, /mb-to-gb,
// /video-file-size-calculator and /direct-download-link. No browser APIs here.
// 1 GB = 1,000 MB, as drive makers and internet providers count (binary = 1,024).
const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
export const toBytes = (n, unit, base = 1000) => n * base ** UNITS.indexOf(unit);
export const fromBytes = (bytes, unit, base = 1000) => bytes / base ** UNITS.indexOf(unit);

export const num = (n, digits = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: n !== 0 && Math.abs(n) < 0.01 ? 6 : digits }) : '');
export function size(bytes) {
  const i = Math.max(0, Math.min(UNITS.length - 1, Math.floor(Math.log10(Math.max(1, bytes)) / 3)));
  return `${num(bytes / 1000 ** i)} ${UNITS[i]}`;
}

// Seconds to move a file. `extra` is the share real networks add on top of the plain sum.
export const transferSeconds = (bytes, mbps, extra = 0) => (bytes * 8) / (mbps * 1e6) * (1 + extra);
export function duration(s) {
  if (!Number.isFinite(s)) return '';
  if (s < 1) return 'under 1 sec';
  const t = Math.round(s);
  const parts = [[Math.floor(t / 86400), 'd'], [Math.floor((t % 86400) / 3600), 'h'], [Math.floor((t % 3600) / 60), 'min'], [t % 60, 'sec']];
  const first = parts.findIndex(([n]) => n);
  return parts.slice(first, first + 2).filter(([n]) => n).map(([n, u]) => `${n} ${u}`).join(' ');
}

export const videoBytes = (seconds, videoMbps, audioKbps = 0) => (seconds * (videoMbps * 1e6 + audioKbps * 1e3)) / 8;
// The highest video bitrate (Mbps) that keeps a clip inside `bytes`.
export const bitrateFor = (bytes, seconds, audioKbps = 0) => Math.max(0, (bytes * 8) / seconds / 1e6 - audioKbps / 1e3);

const host = (u, name) => u.hostname === name || u.hostname.endsWith(`.${name}`);
// A share link from a cloud drive -> the address that starts the download at once.
// Returns { url, service, note? } or { error }.
export function directLink(input) {
  const text = String(input || '').trim();
  let u;
  try { u = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`); } catch { return { error: 'That does not look like a web address.' }; }
  if (!/^https?:$/.test(u.protocol)) return { error: 'Paste a link that starts with https://.' };

  if (host(u, 'docs.google.com')) {
    const m = u.pathname.match(/\/(document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/([\w-]{10,})/);
    if (m && m[2] !== 'e') {
      const end = { document: 'export?format=pdf', spreadsheets: 'export?format=xlsx', presentation: 'export/pdf' }[m[1]];
      return { service: 'Google Docs', url: `https://docs.google.com/${m[1]}/d/${m[2]}/${end}`, note: m[1] === 'spreadsheets' ? 'Downloads the sheet as an Excel file.' : 'Downloads a PDF copy.' };
    }
  }
  if (host(u, 'drive.google.com') || host(u, 'docs.google.com')) {
    if (/\/folders\//.test(u.pathname)) return { error: 'That is a Google Drive folder. Only single files have a direct link, so open the file and copy its own link.' };
    const id = u.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([\w-]{10,})/)?.[1] || u.searchParams.get('id');
    if (!id || !/^[\w-]{10,}$/.test(id)) return { error: 'No file ID in that Google link. Use Share > Copy link on the file itself.' };
    const key = u.searchParams.get('resourcekey');
    return { service: 'Google Drive', url: `https://drive.google.com/uc?export=download&id=${id}${key ? `&resourcekey=${encodeURIComponent(key)}` : ''}`, note: 'Share the file as "Anyone with the link" first. Big files show a Google warning page before they download.' };
  }
  if (host(u, 'dropbox.com')) {
    if (!/^\/(s|scl|sh)\//.test(u.pathname)) return { error: 'That is not a Dropbox shared link. Use Share > Copy link in Dropbox.' };
    u.searchParams.delete('raw');
    u.searchParams.set('dl', '1');
    return { service: 'Dropbox', url: u.href, note: /^\/(sh|scl\/fo)\//.test(u.pathname) ? 'A folder downloads as one ZIP.' : undefined };
  }
  if (host(u, 'sharepoint.com')) {
    u.searchParams.set('download', '1');
    return { service: 'OneDrive for work or SharePoint', url: u.href, note: 'Works when the link is set to "Anyone". Some companies switch this off.' };
  }
  if (host(u, '1drv.ms') || host(u, 'onedrive.live.com')) return { error: 'Personal OneDrive links have no simple direct version. Open the link and press Download.' };
  if (u.hostname === 'github.com') {
    const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (m) return { service: 'GitHub', url: `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`, note: 'Text files open as plain text. Right-click and choose Save link as.' };
  }
  return { error: 'This tool knows Google Drive, Google Docs, Dropbox, SharePoint and GitHub file links.' };
}
