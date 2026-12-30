// Picks today's platform pack and loads its finished pictures and videos.
import { readFile } from 'node:fs/promises';
import { PACKS } from '../data/packs.js';
import { still } from './looks.js';

export const SIZE = { linkedin: [1080, 1350], x: [1600, 900], instagram: [1080, 1350], facebook: [1080, 1350] };
const file = (n) => readFile(new URL(`../packs/${n}`, import.meta.url));
const first = (t) => t.split('\n')[0].toLowerCase();

// The Facebook Page is the memory. Once every pack has been used, returns null until the oldest falls out of the Page's recent posts.
export function next(recent, list = PACKS, skip = 0) { const left = list.filter((p) => !recent.some((r) => r.toLowerCase().includes(first(p.facebook.text)))); return left.length ? left[skip % left.length] : null; } // skip: dry runs have no memory, so they walk the list by date

// In the shape the rest of the poster knows: post.linkedin and post.facebook are captions, post.nets says what differs per network.
export async function load(p) {
  const nets = {};
  for (const net of Object.keys(SIZE)) {
    const { text, reply, media } = p[net];
    nets[net] = { text, reply, media: media === 'video' ? { mp4: await file(`${p.id}-${['linkedin', 'x'].includes(net) ? 'feed' : 'tall'}.mp4`) } : { pictures: await Promise.all(media.map((_, i) => file(`${p.id}-${net}-${i + 1}.png`))) } };
  }
  return { id: p.id, hook: p.hook, format: 'pack', kind: 'promo', angle: p.angle, topic: p.topic, title: p.title, linkedin: p.linkedin.text, facebook: p.facebook.text, nets: withPins(nets) };
}

export const forNet = (service) => ({ twitter: 'x', bluesky: 'x', linkedin: 'linkedin', facebook: 'facebook', pinterest: 'pinterest' })[service] || 'instagram';
export const shape = (m) => (m.mp4 ? { mp4: m.mp4 } : { linkedin: m.pictures, facebook: m.pictures.slice(0, 1) });

// Pinterest has no words of its own here (lib/pinterest.js writes them); it gets a picture made for another network, or the tall film.
const forPins = (nets) => ({ text: nets.facebook.text, media: [nets.instagram, nets.facebook, nets.linkedin].find((n) => n.media.pictures?.length)?.media || nets.instagram.media });

const URLS = /\s*https?:\/\/\S+/g, BGS = ['sky', 'butter', 'lilac', 'mint', 'coral'];
const fits = (t, n) => (t.length <= n ? t : `${t.slice(0, n - 3).replace(/\s+\S*$/, '')}...`);
// The same post as a second picture style, so Facebook and X do not show what LinkedIn and Instagram show.
function second(p, seed) {
  const bg = BGS[seed % BGS.length];
  if (p.format === 'card' && p.sheet) return { look: 'split', bg, head: p.title, sides: [{ label: 'Before', bad: true, lines: [p.sheet.name, p.sheet.old] }, { label: 'After', lines: [p.sheet.name, p.sheet.new] }] };
  if (p.format === 'list') return { look: 'note', bg, head: p.title, items: p.rows.slice(0, 5).map((r) => `${r.left}: ${r.right}`) };
  if (p.format === 'steps') return { look: 'note', bg, head: p.title, items: p.steps.map((s) => s.title) };
  if (p.format === 'carousel') return { look: 'note', bg, head: p.title, items: p.slides.slice(0, 5).map((s) => s.title) };
  return { look: 'quote', bg, text: p.title };
}

// A post from the writer or the ready list, reworked for each network. X gets no link in the post itself, only in a reply: posts with links barely get seen there.
export async function adapt(p, media, seed = 0) {
  const link = p.facebook.match(/https:\/\/tapdrop\.me\S*/)?.[0], bare = p.facebook.replace(URLS, '').trim();
  const x = { text: p.x && p.x.length <= 280 ? p.x.replace(URLS, '').trim() : fits(bare, 280), reply: link && `More here: ${link}` };
  const instagram = { text: p.instagram || `${bare}${link ? `\n\n${link.replace('https://', '')}` : ''}` }; // links can't be tapped there
  if (media.mp4) return withPins({ linkedin: { text: p.linkedin, media: { mp4: media.mp4 } }, x: { ...x, media: { mp4: media.mp4 } }, instagram: { ...instagram, media: { mp4: media.tall || media.mp4 } }, facebook: { text: p.facebook, media: { mp4: media.tall || media.mp4 } } });
  const v = second(p, seed), pic = async ([w, h]) => ({ pictures: [await still(v, w, h).encode('png')] });
  return withPins({ linkedin: { text: p.linkedin, media: { pictures: media.linkedin } }, x: { ...x, media: await pic(SIZE.x) }, instagram: { ...instagram, media: { pictures: media.linkedin } }, facebook: { text: p.facebook, media: await pic(SIZE.facebook) } });
}
export const withPins = (nets) => ({ ...nets, pinterest: forPins(nets) });
