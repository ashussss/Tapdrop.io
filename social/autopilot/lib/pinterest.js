// Pinterest works like a search engine: the board, title and description decide who finds a pin.
// The phrases come from Pinterest's own search suggestions, read on 2026-12-29 and 2027-01-01.
import { readFileSync } from 'node:fs';
import { PAGES } from './facts.js';
import { draw } from './draw.js';

export const PINS = JSON.parse(readFileSync(new URL('../data/pins.json', import.meta.url)));
export const HOME = 'TapDrop';
export const LANES = {
  qr: { board: 'QR Code Ideas for Small Business', key: 'QR code menu ideas', tags: ['qrcode', 'qrcodemenu', 'smallbusiness'], lines: [
    'QR code menu design ideas and QR code tips for cafes, restaurants, shops and other small businesses.',
    'Save this for your next QR code menu card, table stand, poster or business card.',
    'QR code ideas for small business owners who print menus, price lists and packaging.'] },
  photos: { board: 'Wedding and Event Photo Sharing Ideas', key: 'Photo sharing ideas', tags: ['photosharing', 'weddingphotos', 'qrcode'], lines: [
    'Photo sharing ideas for weddings, birthdays, family trips and school events.',
    'Wedding photo sharing tips for guests, couples and photographers who want full quality pictures.',
    'Event photo sharing ideas: one link, a QR code sign and no lost pictures.'] },
  freelance: { board: 'Freelancer and Resume Tips', key: 'Freelancer tips', tags: ['freelancertips', 'freelancework', 'smallbusiness'], lines: [
    'Freelancer tips for sending proposals, quotes, contracts and invoices to clients.',
    'Freelance work ideas for designers, writers, digital marketers and photographers.',
    'Save these freelancer tips for the next time a client asks for one more change.'] },
  jobs: { board: 'Freelancer and Resume Tips', key: 'Resume tips', tags: ['resumetips', 'jobsearchtips', 'portfolio'], lines: [
    'Resume tips and job search ideas: share your CV or portfolio as one link and keep it up to date.',
    'Job search tips for a professional resume, a clean file name and a portfolio link that opens.',
    'Save these resume tips before your next job application.'] },
  creators: { board: 'Content Creator Tools and Ideas', key: 'Content creator tools', tags: ['contentcreator', 'contentcreatortips', 'digitaldownloads'], lines: [
    'Content creator tools and ideas for sharing a media kit, portfolio, video or digital download.',
    'Content creator tips for influencers, coaches, teachers and designers who share files online.',
    'Save this for your content creator setup.'] },
  privacy: { board: 'Online Privacy and Security Tips', key: 'Online privacy tips', tags: ['onlineprivacy', 'onlinesafety', 'techtips'], lines: [
    'Online privacy and security tips for sharing documents, photos and ID copies.',
    'Simple online privacy protection for families, students and small businesses.',
    'Save these online safety and data protection tips for later.'] },
  tidy: { board: 'Digital Organization Ideas', key: 'Digital organization ideas', tags: ['digitalorganization', 'productivitytips', 'techtips'], lines: [
    'Digital organization ideas for files, folders, photos and work documents.',
    'Digital organization tips and simple productivity ideas for work, school and home.',
    'Save this for your next digital declutter.'] },
  humor: { board: 'Office Humor and Remote Work', key: 'Office humor', tags: ['officehumor', 'workfromhome', 'workhumor'], lines: [
    'Funny office humor for coworkers, remote workers and anyone working from home.',
    'Relatable office humor about files, email and work from home life.',
    'Send this to a coworker who needs some office humor today.'] },
  share: { board: HOME, key: 'File sharing made easy', tags: ['filesharing', 'productivityapps', 'smallbusiness'], lines: [
    'Easy file sharing for freelancers, content creators, teachers and small businesses: turn any file into a link and a QR code.',
    'File sharing online without accounts: PDF to link, photos, videos and large files up to 100 MB.',
    'Share files online with one link that you can update later. There is a free plan.'] }
};

export function lane(post) {
  if (post.lane) return LANES[post.lane];
  if (post.kind === 'fun') return LANES.humor;
  if (['file-sharing', 'chat', 'product'].includes(post.topic)) return post.kind === 'know' ? LANES.tidy : LANES.share;
  return LANES[post.topic] || LANES.share;
}

const MOST = 500, hash = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 3).replace(/\s+\S*$/, '')}...`);

// Pinterest's app often hides where a visitor came from, so the link says it. Google Analytics reads these.
const tagged = (url) => { const u = new URL(url); u.searchParams.set('utm_source', 'pinterest'); u.searchParams.set('utm_medium', 'social'); return u.href; };

// Search phrase and caption first, hashtags last and only three: Pinterest reads the words, not a wall of tags.
export function pin(post) {
  const l = lane(post), tags = (post.tags || l.tags).map((t) => `#${t}`).join(' ');
  const name = String(post.pinTitle || post.name || post.title || post.tag).trim();
  const title = post.pinTitle || name.length + l.key.length + 3 > 100 ? cut(name, 100) : `${name.replace(/[.\s]+$/, '')} | ${l.key}`;
  const url = post.link || (post.kind === 'fun' ? 'https://tapdrop.me' : null) || (post.facebook || '').match(/https:\/\/tapdrop\.me[^\s]*/)?.[0].replace(/[.,!?]+$/, '') || PAGES[post.topic] || 'https://tapdrop.me';
  const line = l.lines[hash(name) % l.lines.length];
  const words = (post.description || post.facebook || '').replace(/https?:\/\/\S+/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*:\s*$/, '.').trim();
  const room = MOST - tags.length - 2 - (post.description ? 0 : line.length + 1);
  return { board: l.board, title, url: tagged(url), text: `${cut(words, room)}${post.description ? '' : ` ${line}`}\n\n${tags}` };
}

// A board that was renamed or is not in Buffer's list yet falls back to the TapDrop board.
export function pickBoard(boards, wanted) {
  const same = (n) => boards.find((b) => b.name.trim().toLowerCase() === n.toLowerCase());
  return same(wanted) || same(HOME) || boards.find((b) => /^tap ?drop$/i.test(b.name)) || null;
}

const LAST = Date.parse('2027-01-27T00:00:00Z'); // Buffer's list of sent posts is our memory and its free plan may keep only 30 days, so stop for good after this
// The targeted pins: one on every board the first time, then two a day until they run out.
export async function pins({ live = false, now = Date.now(), io, log = () => {} }) {
  if (now > LAST) return { done: true };
  const c = (await io.channels()).find((x) => x.service === 'pinterest'); if (!c) throw new Error('no Pinterest channel in Buffer');
  const sent = (await io.history(c)).map((t) => t.text.slice(0, 60)), left = PINS.filter((p) => !sent.includes(pin(p).text.slice(0, 60)));
  const next = left.slice(0, left.length === PINS.length ? new Set(PINS.map((p) => lane(p).board)).size : 2), posted = {};
  for (const p of next) {
    if (!live) { posted[p.id] = `next, on ${lane(p).board}`; continue; }
    try { await io.send(c, p, { linkedin: [(await draw(p, PINS.indexOf(p), p.label)).tall] }); posted[p.id] = 'ok'; } catch (e) { posted[p.id] = `failed: ${e.message}`; log(e.message); }
  }
  return { left: left.length - next.length, posted };
}
