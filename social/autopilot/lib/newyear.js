// The New Year gift campaign takes its five slots, but only while the site still has spots to give.
import { CAMPAIGN } from '../data/newyear.js';
import { still } from './looks.js';
import { withPins } from './packs.js';

const IST = 5.5 * 36e5;
export const spots = () => fetch('https://tapdrop.me/api/gift', { signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.json() : null)).then((d) => d?.left || 0).catch(() => 0);

export const due = (slot, now) => CAMPAIGN.find((c) => c.at === `${new Date(now + IST).toISOString().slice(0, 10)} ${slot}`) || null;

const png = (v, w, h, right) => still(v, w, h, right).encode('png');

export async function build(c) {
  const quote = (text, bg) => ({ look: 'quote', text, bg });
  const steps = { look: 'note', bg: 'butter', head: c.stepsHead, items: c.steps };
  const table = { look: 'table', bg: 'sky', head: c.head, cols: c.cols, rows: c.rows };
  const tall = (list) => Promise.all(list.map((v, i) => png(v, 1080, 1350, i ? (i < list.length - 1 ? `${i + 1} / ${list.length}` : 'tapdrop.me') : c.swipe)));
  const nets = withPins({
    linkedin: { text: c.linkedin, media: { pictures: await tall([quote(c.big, 'lime'), steps, quote(c.second, 'ink')]) } },
    x: { text: c.x, reply: c.reply, media: { pictures: [await png({ ...table, bg: 'mint' }, 1600, 900)] } },
    instagram: { text: c.instagram, media: { pictures: await tall([quote(c.big, 'lilac'), table, steps, quote(c.second, 'coral')]) } },
    facebook: { text: c.facebook, media: { pictures: [await png(quote(c.big, 'butter'), 1080, 1350)] } }
  });
  const title = `${c.head}: Tapdrop Lifetime`;
  return { id: `newyear-${c.lang}`, format: 'pack', kind: 'promo', topic: 'product', title, name: title, link: undefined, linkedin: c.linkedin, facebook: c.facebook, nets };
}
