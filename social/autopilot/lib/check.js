// Nothing is posted unless it passes here. Returns a list of problems; empty means fine.
import { FACTS, KNOWLEDGE, PAGES } from './facts.js';
import { KNOW } from './know.js';

export const BANNED = /\b(game[- ]?chang\w*|revolutioni[sz]\w*|unlock\w*|seamless\w*|supercharge\w*|elevate|leverage|delve|cutting[- ]edge|world[- ]class|best[- ]in[- ]class|guarantee\w*|#1|number one|unlimited|unhackable|100% (?:safe|secure)|military[- ]grade|end[- ]to[- ]end encrypt\w*|trusted by|customers? (?:say|love)|users? love|act now|limited time|last chance|don't miss)\b/i;
const RESERVED = /[()[\]{}@_*~|<>#\\]/; // LinkedIn's post format treats these as markup
const nums = (s) => (s.replace(/https?:\/\/\S+/g, '').match(/\d[\d,.]*\d|\d/g) || []).map((n) => n.replace(/,/g, '').replace(/\.0+$/, ''));

export const SLOTS = { card: 1, list: 1, steps: 1, carousel: 1, video: 1 };
const VISUALS = ['doc', 'wrong', 'swap', 'link', 'qr', 'stack', 'count', 'lock', 'big', 'chat', 'quiz'];

export function texts(p) {
  const out = [];
  const walk = (v, k) => {
    if (typeof v === 'string') { if (!['format', 'kind', 'topic', 'show', 'source_url', 'linkedin', 'facebook', 'x', 'instagram', 'id'].includes(k)) out.push(v); }
    else if (v && typeof v === 'object') Object.entries(v).forEach(([key, x]) => walk(x, Array.isArray(v) ? k : key));
  };
  walk(p);
  return out;
}

export function check(p, { source = null, fixed = false } = {}) {
  const bad = [];
  const len = (v, max, name, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) bad.push(`${name} is missing`); else if (v.length > max) bad.push(`${name} is over ${max} characters`); };
  const arr = (v, min, max, name) => { if (!Array.isArray(v) || v.length < min || v.length > max) { bad.push(`${name} needs ${min} to ${max} items`); return []; } return v; };
  if (!SLOTS[p.format]) return [`unknown format ${p.format}`];
  if (!PAGES[p.topic]) bad.push(`unknown topic ${p.topic}`);
  if (p.format === 'video') {
    arr(p.scenes, 4, 4, 'scenes').forEach((s, i) => {
      len(s.say, 80, `scene ${i + 1} say`); len(s.title, 34, `scene ${i + 1} title`);
      if (!VISUALS.includes(s.show)) bad.push(`scene ${i + 1} show must be one of ${VISUALS.join(', ')}`);
      if (s.show === 'swap') { len(s.old, 12, `scene ${i + 1} old`); len(s.new, 12, `scene ${i + 1} new`); }
      if (s.show === 'doc') { len(s.name, 24, `scene ${i + 1} name`); len(s.text, 12, `scene ${i + 1} text`); }
      if (s.show === 'stack') arr(s.items, 2, 4, `scene ${i + 1} items`).forEach((x) => len(x, 26, 'stack item'));
      if (s.show === 'chat') arr(s.items, 1, 3, `scene ${i + 1} items`).forEach((x) => len(x, 28, 'chat line'));
      if (s.show === 'quiz') { arr(s.items, 3, 3, `scene ${i + 1} items`).forEach((x) => len(x, 22, 'quiz option')); if (s.answer != null && ![1, 2, 3].includes(s.answer)) bad.push('answer must be 1, 2 or 3'); }
      if (s.show === 'link') len(s.slug, 22, `scene ${i + 1} slug`);
      if (s.show === 'big') len(s.text, 12, `scene ${i + 1} text`);
    });
    len(p.tag, 28, 'tag');
  } else {
    len(p.title, 60, 'title');
    if (p.sub != null) len(p.sub, 130, 'sub');
    if (p.format === 'list') arr(p.rows, 3, 6, 'rows').forEach((r) => { len(r.left, 34, 'row left'); len(r.right, 16, 'row right'); });
    if (p.format === 'steps') arr(p.steps, 3, 4, 'steps').forEach((r) => { len(r.title, 26, 'step title'); len(r.text, 80, 'step text'); });
    if (p.format === 'carousel') { arr(p.slides, 3, 6, 'slides').forEach((r) => { len(r.title, 44, 'slide title'); len(r.text, 130, 'slide text'); }); len(p.end, 44, 'end'); }
    if (p.format === 'card' && p.sheet) { len(p.sheet.name, 24, 'sheet name'); len(p.sheet.old, 18, 'sheet old'); len(p.sheet.new, 18, 'sheet new'); }
  }
  len(p.linkedin, 1200, 'linkedin', 60); len(p.facebook, 500, 'facebook', 30);
  if (typeof p.linkedin === 'string' && RESERVED.test(p.linkedin.replace(/https?:\/\/\S+/g, ''))) bad.push('linkedin has a character LinkedIn treats as markup: ( ) [ ] { } @ _ * ~ | < > # \\');
  if (p.x != null) len(p.x, 280, 'x', 20); if (p.instagram != null) len(p.instagram, 1200, 'instagram', 30);
  const caps = [p.linkedin || '', p.facebook || ''], own = [p.x, p.instagram].filter((t) => typeof t === 'string'), all = [...texts(p), ...caps, ...own].join('\n');
  const word = all.match(BANNED); if (word) bad.push(`remove "${word[0]}"`);
  if (/[—–]/.test(all)) bad.push('no long dashes');
  const allowed = new Set([...Object.values(PAGES), source?.url].filter(Boolean));
  for (const u of caps.join(' ').match(/https?:\/\/[^\s]+/g) || []) if (!allowed.has(u.replace(/[.,!?]+$/, ''))) bad.push(`link not allowed: ${u}`);
  if (own.some((t) => /https?:/.test(t))) bad.push('x and instagram take no link');
  if (p.kind !== 'know' && p.kind !== 'fun') for (const c of caps) if (!/https:\/\/tapdrop\.me/.test(c)) bad.push('both captions need a tapdrop.me link');
  if (source && !caps[0].includes(source.url)) bad.push('linkedin must include the source link');
  if (!fixed) { // written on the spot: every number has to come from the facts or the headline
    const ok = new Set([...FACTS.flatMap(nums), ...(p.kind === 'know' ? [...KNOWLEDGE, ...KNOW.map((k) => k.fact)].flatMap(nums) : []), ...nums(source?.title || ''), '1', '2', '3', '4', '5']);
    const extra = nums([...texts({ ...p, scenes: undefined, sheet: undefined }), ...(p.scenes || []).flatMap((s) => [s.say || '', s.title || '']), ...caps, ...own].join('\n')).filter((n) => !ok.has(n));
    if (extra.length) bad.push(`numbers not backed by the facts or the headline: ${[...new Set(extra)].join(', ')}`);
  }
  return [...new Set(bad)];
}
