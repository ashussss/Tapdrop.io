// Buffer posts the LinkedIn company Page (Composio's LinkedIn app is not allowed to) and any other channel connected there.
import { pin, pickBoard } from './pinterest.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = (s) => Buffer.from(s).toString('base64');
// The Pages are in one Buffer account and TikTok is in a second one. A channel carries the name of its account's key, never the key.
const KEYS = ['BUFFER_API_KEY', 'BUFFER_API_KEY_2'];
const auth = (key = KEYS[0]) => ({ authorization: `Bearer ${process.env[key]}` });

async function gql(query, variables, key) {
  const r = await fetch('https://api.buffer.com', { method: 'POST', headers: { ...auth(key), 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer: HTTP ${r.status} ${JSON.stringify(j.errors || j).slice(0, 300)}`);
  return j.data;
}

// Facebook, and the LinkedIn profile are posted directly, so they are left out here. TikTok and YouTube have their own daily videos (lib/tiktok.js, lib/youtube.js).
const wanted = (c) => !['facebook', 'youtube', 'tiktok', 'startPage'].includes(c.service) && (c.service !== 'linkedin' || c.id === process.env.BUFFER_CHANNEL_ID || /tap ?drop/i.test(`${c.name} ${c.displayName}`));

export async function channels(keep = wanted) {
  const all = [], keys = KEYS.filter((k) => process.env[k]), errors = [];
  for (const key of keys) try {
    for (const org of (await gql('query { account { organizations { id } } }', undefined, key)).account.organizations) {
      const d = await gql('query($input: ChannelsInput!) { channels(input: $input) { id name displayName service } }', { input: { organizationId: org.id } }, key);
      all.push(...d.channels.filter(keep).map((c) => ({ id: c.id, service: c.service, name: c.displayName || c.name, handle: c.name, organizationId: org.id, key })));
    }
  } catch (e) { errors.push(e); console.error(`${key}: ${e.message}`); }
  if (keys.length && errors.length === keys.length) throw errors[0]; // one account failing must not stop the other
  return all;
}

async function upload(buf, filename, { organizationId, key }) {
  const r = await fetch('https://uploads.buffer.com/uploads', { method: 'POST', body: buf, signal: AbortSignal.timeout(120000), headers: { ...auth(key), 'tus-resumable': '1.0.0', 'content-type': 'application/offset+octet-stream', 'upload-length': String(buf.length), 'upload-metadata': `filename ${b64(filename)},organizationId ${b64(organizationId)}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error(`Buffer upload: HTTP ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j.id;
}

const linkIn = (text) => text.match(/https:\/\/tapdrop\.me[^\s]*/)?.[0] || 'https://tapdrop.me';

export async function boardOf(c, wanted = 'TapDrop') {
  const d = await gql('query($input: ChannelInput!) { channel(input: $input) { metadata { ... on PinterestMetadata { boards { name serviceId } } } } }', { input: { id: c.id } }, c.key);
  const boards = d.channel.metadata?.boards || [], board = pickBoard(boards, wanted);
  if (!board) throw new Error(`no TapDrop board on this Pinterest channel (it has: ${boards.map((b) => b.name).join(', ') || 'none'})`);
  return board.serviceId;
}

export async function boardNames(c) {
  const d = await gql('query($input: ChannelInput!) { channel(input: $input) { metadata { ... on PinterestMetadata { boards { name } } } } }', { input: { id: c.id } }, c.key);
  return (d.channel.metadata?.boards || []).map((b) => b.name);
}

// The text of what a channel has already posted, newest first.
export async function sent(c) {
  const d = await gql('query($first: Int, $input: PostsInput!) { posts(first: $first, input: $input) { edges { node { text } } } }', { first: 100, input: { organizationId: c.organizationId, filter: { status: ['sent'], channelIds: [c.id] } } }, c.key);
  return d.posts.edges.map((e) => e.node.text || '');
}

// Every sent post with its time, all pages, for channels where a repeat must not happen.
export async function history(c) {
  const out = []; let after;
  do {
    const d = await gql('query($first: Int, $after: String, $input: PostsInput!) { posts(first: $first, after: $after, input: $input) { edges { node { text sentAt createdAt } } pageInfo { hasNextPage endCursor } } }', { first: 100, after, input: { organizationId: c.organizationId, filter: { status: ['sent'], channelIds: [c.id] } } }, c.key);
    out.push(...d.posts.edges.map(({ node: n }) => ({ text: n.text || '', at: Date.parse(n.sentAt || n.createdAt) || 0 })));
    after = d.posts.pageInfo.hasNextPage ? d.posts.pageInfo.endCursor : null;
  } while (after);
  return out;
}

// X and Bluesky allow about 280 characters: the Facebook caption when it fits, else the title. X counts any link as 23.
// A link is added only if the post has one, so know and fun posts stay link-free there too.
export function brief(service, caption, title, own) {
  const url = own || caption.match(/https?:\/\/\S+/)?.[0], size = (t) => (service === 'twitter' ? t.replace(/https?:\/\/\S+/g, 'x'.repeat(23)) : t).length;
  const full = own && !caption.includes(own) ? `${caption}\n\n${own}` : caption;
  return size(full) <= 280 ? full : [title.slice(0, 200), url].filter(Boolean).join('\n\n');
}

const NET = { twitter: 'x', instagram: 'instagram' };

// What one network gets: its caption, its pictures or video, and the extra fields it asks for.
export async function compose(c, post, media, board = boardOf) {
  const title = String(post.name || post.tag || post.title).slice(0, 100), link = post.link || linkIn(post.facebook);
  if (c.service === 'pinterest') {
    const pictures = media.mp4 ? [] : media.linkedin.slice(0, 1);
    // A post that brings its own link (an announcement) keeps its words; targeted pins and the rest are rewritten to be searched for.
    const p = post.link && !post.pinTitle ? { text: post.facebook.slice(0, 500), title, url: link, board: undefined } : pin(post);
    return { text: p.text, metadata: { pinterest: { boardServiceId: await board(c, p.board), title: p.title, url: p.url } }, pictures };
  }
  if (post.net?.text && ['x', 'instagram'].includes(NET[c.service])) { // written for this network
    const x = NET[c.service] === 'x', pictures = media.mp4 ? [] : media.linkedin.slice(0, x ? 4 : 10);
    return { text: post.net.text, pictures, ...(x ? post.net.reply && { reply: post.net.reply } : { metadata: { instagram: { type: media.mp4 ? 'reel' : 'post', shouldShareToFeed: true } } }) };
  }
  const short = ['twitter', 'bluesky'].includes(c.service) ? brief(c.service, post.facebook, title, post.link) : null;
  const text = c.service === 'linkedin' ? post.linkedin : short || post.facebook.slice(0, 500);
  const most = { linkedin: 20, instagram: 10, twitter: 4, bluesky: 4, mastodon: 4, threads: 10 }[c.service] || 1;
  if (c.service === 'tiktok') return media.mp4 ? { text: post.facebook, pictures: [] } : null;
  let metadata;
  if (c.service === 'instagram') metadata = { instagram: { type: media.mp4 ? 'reel' : 'post', shouldShareToFeed: true } };
  if (c.service === 'youtube') {
    if (!media.mp4) return null;
    return { text: post.facebook, metadata: { youtube: { title, categoryId: post.categoryId || '28', type: 'short', privacy: 'public', madeForKids: false } }, pictures: [] };
  }
  return { text, metadata, pictures: media.mp4 ? [] : media.linkedin.slice(0, most) };
}

const create = (input, c) => gql('mutation($input: CreatePostInput!) { createPost(input: $input) { __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { input }, c.key);

export async function send(c, post, media) {
  const out = await compose(c, post, media);
  if (!out) return;
  const assets = media.mp4
    ? [{ video: { id: await upload(media.mp4, 'tapdrop.mp4', c) } }]
    : await Promise.all(out.pictures.map(async (b, i) => ({ image: { id: await upload(b, `tapdrop-${i + 1}.png`, c) } })));
  const plain = { channelId: c.id, text: out.text, schedulingType: 'automatic', mode: 'shareNow', assets, ...(out.metadata && { metadata: out.metadata }) };
  // On X the link goes into a reply under the post. If Buffer refuses the thread (its free plan limits them), the post goes out without the reply.
  let input = out.reply && c.service === 'twitter' ? { ...plain, assets: [], metadata: { twitter: { thread: [{ text: out.text, assets }, { text: out.reply, assets: [] }] } } } : plain;
  for (let i = 0; ; i++) {
    let r; try { ({ createPost: r } = await create(input, c)); } catch (e) { if (input === plain || !/^Buffer: HTTP (200|400) /.test(e.message)) throw e; r = { message: e.message }; }
    if (r.post) return r.post;
    // A video can still be processing for a moment after the upload.
    const busy = media.mp4 && i < 5 && /process|ready/i.test(r.message || '');
    if (!busy && input !== plain) { console.error(`thread refused, posting without the reply: ${r.message || r.__typename}`); input = plain; continue; }
    if (!busy) throw new Error(`Buffer post: ${r.message || r.__typename}`);
    await wait(5000);
  }
}
