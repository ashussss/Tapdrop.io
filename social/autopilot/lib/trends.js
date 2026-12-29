// What people in our niche are talking about this week. Titles and links only; the post is always written in our own words.
const NICHE = {
  'file-sharing': ['file sharing', 'wetransfer', 'dropbox', 'google drive', 'onedrive', 'large files', 'attachment', 'file transfer', 'file size', 'upload limit', 'cloud storage', 'send files'],
  qr: ['qr code', 'qr codes', 'digital menu', 'restaurant menu'],
  privacy: ['data breach', 'data leak', 'leaked documents', 'leaked files', 'exposed files', 'phishing link', 'public link', 'shared link', 'password protect'],
  freelance: ['freelancer', 'freelancers', 'freelancing', 'client proposal', 'invoice', 'small business'],
  jobs: ['resume', 'cv', 'job seekers', 'job search', 'recruiter', 'recruiters', 'portfolio'],
  photos: ['photo sharing', 'google photos', 'icloud photos', 'photographer', 'photographers', 'photo album'],
  chat: ['whatsapp', 'discord', 'gmail', 'slack', 'telegram'],
  creators: ['digital products', 'creator economy', 'sell pdf', 'ebook', 'gumroad', 'upi']
};
// Not things a file link tool should ever ride on.
const AVOID = /\b(dead|death|dies|died|killed?|murder|suicide|abuse|rape|war|missiles?|shooting|attack on|terror\w*|bomb\w*|crash|earthquake|flood|election|president|minister|trump|modi|gaza|israel\w*|ukrain\w*|russia\w*|lawsuit|sues|sued|arrest\w*|porn|sex\w*|drugs?|cancer|layoffs?|hacked by|stocks?|shares? (?:rise|fall|jump)|crypto|bitcoin)\b/i;
const QUERIES = ['"file sharing"', '"QR code"', 'WeTransfer', 'Dropbox', '"Google Drive"', 'freelancers', 'resume'];

// Someone else's product launch is an advert for them, not a trend.
const PITCH = (x) => /^(show|launch|ask) hn\b/i.test(x.title) || /^https:\/\/(www\.)?(github|gitlab)\.com\//i.test(x.url) || (x.source === 'Hacker News' && /^[\w.+-]{2,30}( [\w.+-]+)? ?(\u2013|\u2014|:| - ) /.test(x.title));

const has = (title, term) => new RegExp(`(^|[^a-z0-9])${term.replace(/ /g, '\\s+')}($|[^a-z0-9])`, 'i').test(title);

export function topicOf(title) {
  let best = null, score = 0;
  for (const [topic, terms] of Object.entries(NICHE)) {
    const n = terms.filter((t) => has(title, t)).length;
    if (n > score) { best = topic; score = n; }
  }
  return score ? { topic: best, score } : null;
}

const decode = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#8217;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).trim();

export function parseFeed(xml, source) {
  return [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map(([x]) => {
    const tag = (t) => decode((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '');
    const url = tag('link') || (x.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) || x.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
    return { title: tag('title'), url: decode(url), source, at: Date.parse(tag('pubDate') || tag('published') || tag('updated')) || 0, votes: 0 };
  });
}

const FEEDS = [
  ['Google Workspace Updates', 'https://workspaceupdates.googleblog.com/feeds/posts/default?alt=rss'],
  ['TechCrunch', 'https://techcrunch.com/feed/'],
  ['The Verge', 'https://www.theverge.com/rss/index.xml'],
  ['Ars Technica', 'https://feeds.arstechnica.com/arstechnica/index'],
  ['BleepingComputer', 'https://www.bleepingcomputer.com/feed/'],
  ['9to5Google', 'https://9to5google.com/feed/'],
  ['Android Authority', 'https://www.androidauthority.com/feed/'],
  ['Engadget', 'https://www.engadget.com/rss.xml']
];

async function get(url, as) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'TrendReader/1.0' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r[as]();
}

export async function trends(now = Date.now(), days = 7) {
  const since = Math.floor(now / 1000) - days * 86400;
  const jobs = [
    ...QUERIES.map((q) => [`HN ${q}`, async () => {
      const u = `https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=30&numericFilters=created_at_i>${since}&query=${encodeURIComponent(q)}`;
      return (await get(u, 'json')).hits.map((h) => ({ title: h.title || '', url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, source: 'Hacker News', at: h.created_at_i * 1000, votes: (h.points || 0) + (h.num_comments || 0) }));
    }]),
    ...FEEDS.map(([name, u]) => [name, async () => parseFeed(await get(u, 'text'), name)])
  ];
  const done = await Promise.allSettled(jobs.map(([, f]) => f()));
  const failed = jobs.filter((_, i) => done[i].status === 'rejected').map(([n], k) => n);
  return { items: rank(done.flatMap((d) => d.value || []), now, days), failed };
}

export function rank(all, now, days = 7) {
  const seen = new Set();
  const items = all
    .filter((x) => x.title && /^https:\/\//.test(x.url) && x.at > now - days * 864e5 && x.at <= now + 36e5 && !AVOID.test(x.title) && !PITCH(x))
    .map((x) => ({ ...x, ...topicOf(x.title) }))
    .filter((x) => x.topic)
    .map((x) => ({ ...x, rank: x.score * 3 + Math.log2(1 + x.votes) + (x.source === 'Hacker News' ? 0 : 2) - (now - x.at) / 864e5 }))
    .sort((a, b) => b.rank - a.rank)
    .filter((x) => { const k = x.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); return !seen.has(k) && seen.add(k); });
  return items;
}

// Topic heat: which part of the niche is busiest, used to pick a ready post when the writer is unavailable.
export const heat = (items) => items.reduce((m, x) => ({ ...m, [x.topic]: (m[x.topic] || 0) + Math.max(1, x.rank) }), {});
