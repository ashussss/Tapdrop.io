// Posts to the two Tapdrop Pages through Composio, which holds the LinkedIn and Facebook sign-ins.
import { createHash } from 'node:crypto';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { pin as pinFor, pickBoard } from './pinterest.js';

const API = 'https://backend.composio.dev/api/v3.1', USER = process.env.COMPOSIO_USER_ID || 'tapdrop-autopilot';
export const LINKEDIN_ORG = `urn:li:organization:${process.env.LINKEDIN_ORG_ID || '145662840'}`, FACEBOOK_PAGE = process.env.FACEBOOK_PAGE_ID || '61598379471536';
const APPS = ['linkedin', 'facebook', 'pinterest', 'youtube', 'instagram'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, body, method = body ? 'POST' : 'GET') {
  if (!process.env.COMPOSIO_API_KEY) throw new Error('COMPOSIO_API_KEY is not set');
  const r = await fetch(API + path, { method, signal: AbortSignal.timeout(90000), headers: { 'x-api-key': process.env.COMPOSIO_API_KEY, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Composio ${path.split('/').pop()}: HTTP ${r.status} ${JSON.stringify(j.error || j).slice(0, 300)}`);
  return j;
}

export async function open() {
  // instant:false keeps every call on our own sign-ins, never on Composio's paid shared accounts
  // Composio's own YouTube app shares one daily quota among all its users. With our own Google app (an auth config id, ac_...) the quota is ours alone.
  const ours = process.env.COMPOSIO_YOUTUBE_AUTH_CONFIG?.trim();
  const { session_id: id } = await api('/tool_router/session', { user_id: USER, toolkits: { enable: APPS }, instant: false, ...(ours && { auth_configs: { youtube: ours } }) });
  const base = `/tool_router/session/${id}`;
  return {
    async connected() { const { items } = await api(`${base}/toolkits`); return Object.fromEntries(APPS.map((s) => [s, items.find((i) => i.slug === s)?.connected_account?.status === 'ACTIVE'])); },
    async connect(toolkit, callback_url) { return (await api(`${base}/link`, { toolkit, callback_url })).redirect_url; },
    async tool(tool_slug, args) {
      const r = await api(`${base}/execute`, { tool_slug, arguments: args });
      if (r.result_type !== 'completed' || r.error) throw new Error(`${tool_slug}: ${r.error || r.message || r.result_type}`);
      return r.data;
    },
    async linkedin(method, endpoint, body) {
      const parameters = [['LinkedIn-Version', process.env.LINKEDIN_VERSION || '202611'], ['X-Restli-Protocol-Version', '2.0.0']].map(([name, value]) => ({ name, value, type: 'header' }));
      const r = await api(`${base}/proxy_execute`, { toolkit_slug: 'linkedin', method, endpoint: `https://api.linkedin.com/rest/${endpoint}`, body, parameters });
      if (r.result_type !== 'completed' || r.status >= 300) throw new Error(`LinkedIn ${endpoint.split('?')[0]}: ${r.status || ''} ${JSON.stringify(r.data || r.message).slice(0, 300)}`);
      return r;
    }
  };
}

export async function upload(buf, name, mimetype, toolkit_slug, tool_slug) {
  const f = await api('/files/upload/request', { toolkit_slug, tool_slug, filename: name, mimetype, md5: createHash('md5').update(buf).digest('hex') });
  const r = await fetch(f.new_presigned_url, { method: 'PUT', body: buf, signal: AbortSignal.timeout(90000), headers: { 'content-type': mimetype, ...(f.metadata?.storage_backend === 'azure_blob_storage' ? { 'x-ms-blob-type': 'BlockBlob' } : {}) } });
  if (!r.ok) throw new Error(`file upload: HTTP ${r.status}`);
  return { name, mimetype, s3key: f.key };
}

// The number in a new Page's address is not always the id the API wants, so ask which Pages this sign-in manages.
export async function pageId(s) {
  const d = await s.tool('FACEBOOK_LIST_MANAGED_PAGES', { fields: 'id,name,tasks' });
  const list = [d?.data, d?.pages, d?.response_data?.data, d].find(Array.isArray) || [];
  const page = list.find((p) => String(p.id) === FACEBOOK_PAGE) || list.find((p) => /tap ?drop/i.test(p.name || ''));
  if (!page) throw new Error(`the Facebook sign-in does not manage a Tapdrop Page (it has: ${list.map((p) => p.name).join(', ') || 'none'})`);
  return String(page.id);
}

// The profile of whoever signed in to LinkedIn.
export async function person(s) {
  const d = await s.tool('LINKEDIN_GET_MY_INFO', {});
  const me = d?.response_data || d?.data || d || {};
  const id = String(me.author_id || me.sub || me.id || '').replace(/^urn:li:person:/, '');
  if (!id) throw new Error('could not read the LinkedIn profile');
  return { urn: `urn:li:person:${id}`, name: me.name || [me.localizedFirstName, me.localizedLastName].filter(Boolean).join(' ') || 'your profile' };
}

// What is already on the Page, newest first. This is also our memory: nothing else is stored.
export async function recent(s) {
  const d = await s.tool('FACEBOOK_GET_PAGE_POSTS', { page_id: await pageId(s), limit: 50, fields: 'id,message,created_time' });
  const list = [d?.data, d?.posts, d?.response_data?.data, d].find(Array.isArray);
  if (!list) throw new Error('could not read the Page posts');
  return list.map((p) => ({ text: p.message || '', at: Date.parse(p.created_time) || 0 }));
}

export async function facebook(s, text, media) {
  const page_id = await pageId(s);
  if (media.mp4) return s.tool('FACEBOOK_CREATE_VIDEO_POST', { page_id, description: text, video: await upload(media.mp4, 'tapdrop.mp4', 'video/mp4', 'facebook', 'FACEBOOK_CREATE_VIDEO_POST') });
  return s.tool('FACEBOOK_CREATE_PHOTO_POST', { page_id, message: text, photo: await upload(media.facebook[0], 'tapdrop.png', 'image/png', 'facebook', 'FACEBOOK_CREATE_PHOTO_POST') });
}

export async function linkedin(s, text, media, title, author = LINKEDIN_ORG) {
  // Several pages do best on LinkedIn as a document people swipe through. If LinkedIn refuses it, they go out as pictures.
  const doc = !media.mp4 && media.linkedin.length > 1 && await document(s, media.linkedin, author).catch((e) => { console.error(`no document: ${e.message}`); return null; });
  if (doc) return share(s, author, text, title, doc);
  if (!media.mp4) {
    const images = await Promise.all(media.linkedin.map((b, i) => upload(b, `tapdrop-${i + 1}.png`, 'image/png', 'linkedin', 'LINKEDIN_CREATE_LINKED_IN_POST')));
    return s.tool('LINKEDIN_CREATE_LINKED_IN_POST', { author, commentary: text, visibility: 'PUBLIC', images });
  }
  const { value } = (await s.linkedin('POST', 'videos?action=initializeUpload', { initializeUploadRequest: { owner: author, fileSizeBytes: media.mp4.length, uploadCaptions: false, uploadThumbnail: false } })).data;
  const uploadedPartIds = [];
  for (const p of value.uploadInstructions) {
    const r = await fetch(p.uploadUrl, { method: 'PUT', body: media.mp4.subarray(p.firstByte, p.lastByte + 1), headers: { 'content-type': 'application/octet-stream' }, signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error(`LinkedIn video upload: HTTP ${r.status}`);
    uploadedPartIds.push((r.headers.get('etag') || '').replace(/"/g, ''));
  }
  await s.linkedin('POST', 'videos?action=finalizeUpload', { finalizeUploadRequest: { video: value.video, uploadToken: value.uploadToken || '', uploadedPartIds } });
  for (let i = 0; i < 15; i++) {
    const { status } = (await s.linkedin('GET', `videos/${encodeURIComponent(value.video)}`)).data;
    if (status === 'AVAILABLE') break;
    if (status === 'PROCESSING_FAILED' || i === 14) throw new Error(`LinkedIn video status: ${status}`);
    await wait(4000);
  }
  return share(s, author, text, title, value.video);
}

const share = async (s, author, text, title, id) => (await s.linkedin('POST', 'posts', { author, commentary: text, visibility: 'PUBLIC', distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] }, content: { media: { title, id } }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false })).headers;

// A PDF with one picture on each page.
export async function pdf(pictures) {
  const parts = [Buffer.from('%PDF-1.4\n')], at = []; let size = parts[0].length;
  const add = (...b) => { for (const x of b) { const y = Buffer.isBuffer(x) ? x : Buffer.from(x, 'latin1'); parts.push(y); size += y.length; } };
  const obj = (n, ...b) => { at[n] = size; add(`${n} 0 obj\n`, ...b, '\nendobj\n'); };
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pictures.length}/Kids[${pictures.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (const [i, b] of pictures.entries()) {
    const { width: w, height: h } = await loadImage(b), jpg = await jpeg(b), draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`, n = 3 + i * 3;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`);
    obj(n + 1, `<</Length ${draw.length}>>stream\n${draw}\nendstream`);
    obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`, jpg, '\nendstream');
  }
  const xref = size; add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return Buffer.concat(parts);
}

async function document(s, pictures, owner) {
  const body = await pdf(pictures), { value } = (await s.linkedin('POST', 'documents?action=initializeUpload', { initializeUploadRequest: { owner } })).data;
  const r = await fetch(value.uploadUrl, { method: 'PUT', body, headers: { 'content-type': 'application/octet-stream' }, signal: AbortSignal.timeout(90000) });
  if (!r.ok) throw new Error(`LinkedIn document upload: HTTP ${r.status}`);
  for (let i = 0; i < 12; i++) {
    const { status } = (await s.linkedin('GET', `documents/${encodeURIComponent(value.document)}`)).data;
    if (status === 'AVAILABLE') return value.document;
    if (status === 'PROCESSING_FAILED') break;
    await wait(4000);
  }
  throw new Error('LinkedIn did not finish the document');
}

// Instagram without Buffer. A sign-in can belong to someone else, so refuse any account but ours.
const INSTAGRAM = (process.env.INSTAGRAM_HANDLE || 'tapdrop.me').toLowerCase();
export async function instagramId(s) {
  const d = await s.tool('INSTAGRAM_GET_USER_INFO', { ig_user_id: 'me' }), me = d?.username ? d : d?.data || d?.response_data || {};
  if (String(me.username || '').toLowerCase() !== INSTAGRAM) throw new Error(`Instagram is signed in to ${me.username || 'no account'}, not ${INSTAGRAM}`);
  return String(me.user_id || me.id);
}

// Instagram only takes JPEG.
async function jpeg(buf) {
  const img = await loadImage(buf), cv = createCanvas(img.width, img.height); cv.getContext('2d').drawImage(img, 0, 0); // also used for the LinkedIn PDF
  return cv.encode('jpeg', 92);
}

export async function instagram(s, text, media, put = upload) {
  const ig_user_id = await instagramId(s), caption = text.slice(0, 2200), MAKE = 'INSTAGRAM_POST_IG_USER_MEDIA';
  const id = (d) => { const x = d?.id || d?.data?.id; if (!x) throw new Error('Instagram did not return an id'); return String(x); };
  const publish = async (creation_id) => id(await s.tool('INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH', { ig_user_id, creation_id, max_wait_seconds: 80 }));
  if (media.mp4) return publish(id(await s.tool(MAKE, { ig_user_id, caption, media_type: 'REELS', share_to_feed: true, video_file: await put(media.mp4, 'tapdrop.mp4', 'video/mp4', 'instagram', MAKE) })));
  const files = await Promise.all(media.linkedin.slice(0, 10).map(async (b, i) => put(await jpeg(b), `tapdrop-${i + 1}.jpg`, 'image/jpeg', 'instagram', MAKE)));
  if (files.length === 1) return publish(id(await s.tool(MAKE, { ig_user_id, caption, image_file: files[0] })));
  const children = []; // one at a time, so the pages keep their order
  for (const image_file of files) children.push(id(await s.tool(MAKE, { ig_user_id, image_file, is_carousel_item: true })));
  return publish(id(await s.tool(MAKE, { ig_user_id, caption, media_type: 'CAROUSEL', children })));
}

export { channels as bufferChannels, send as bufferSend } from './buffer.js';

// The TapDrop board on whoever signed in to Pinterest.
export async function boardId(s, wanted = 'TapDrop') {
  const d = await s.tool('PINTEREST_LIST_BOARDS', { page_size: 250 });
  const list = [d?.items, d?.data?.items, d?.response_data?.items].find(Array.isArray) || [];
  const board = list.find((b) => String(b.id) === process.env.PINTEREST_BOARD_ID) || pickBoard(list, wanted);
  if (!board) throw new Error(`no TapDrop board on this Pinterest sign-in (it has: ${list.map((b) => b.name).join(', ') || 'none'})`);
  return String(board.id);
}

export async function pinterest(s, post, media) {
  const p = pinFor(post), pin = { board_id: await boardId(s, p.board), title: p.title, description: p.text, link: p.url };
  if (media.mp4) {
    const up = await s.tool('PINTEREST_REGISTER_MEDIA', {}), m = up?.media_id ? up : up.data;
    const form = new FormData();
    for (const [k, v] of Object.entries(m.upload_parameters)) form.append(k, v);
    form.append('file', new Blob([media.mp4], { type: 'video/mp4' }), 'tapdrop.mp4');
    const r = await fetch(m.upload_url, { method: 'POST', body: form, signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error(`Pinterest video upload: HTTP ${r.status}`);
    for (let i = 0; i < 20; i++) {
      const d = await s.tool('PINTEREST_GET_MEDIA', { media_id: m.media_id }), status = d?.status || d?.data?.status;
      if (status === 'succeeded') break;
      if (status === 'failed' || i === 19) throw new Error(`Pinterest video status: ${status}`);
      await wait(4000);
    }
    return s.tool('PINTEREST_CREATE_PIN', { ...pin, media_source: { source_type: 'video_id', media_id: m.media_id, cover_image_key_frame_time: 1 } });
  }
  const items = media.linkedin.slice(0, 5).map((b) => ({ content_type: 'image/png', data: b.toString('base64') }));
  return s.tool('PINTEREST_CREATE_PIN', { ...pin, media_source: items.length > 1 ? { source_type: 'multiple_image_base64', items } : { source_type: 'image_base64', ...items[0] } });
}
