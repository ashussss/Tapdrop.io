// Posts to the two Tapdrop Pages through Composio, which holds the LinkedIn and Facebook sign-ins.

export const LINKEDIN_ORG = `urn:li:organization:${process.env.LINKEDIN_ORG_ID || '145662840'}`, FACEBOOK_PAGE = process.env.FACEBOOK_PAGE_ID || '61598379471536';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Composio Connect speaks MCP and takes the personal "ck_" key.
const MCP = 'https://connect.composio.dev/mcp';

async function client() {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error('COMPOSIO_API_KEY is not set');
  let sid, id = 0;
  const rpc = async (method, params, notify) => {
    const r = await fetch(MCP, { method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'x-consumer-api-key': key, 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(sid ? { 'mcp-session-id': sid } : {}) }, body: JSON.stringify({ jsonrpc: '2.0', method, params, ...(notify ? {} : { id: ++id }) }) });
    sid = r.headers.get('mcp-session-id') || sid;
    const text = await r.text();
    if (!r.ok) throw new Error(`Composio ${method}: HTTP ${r.status} ${text.slice(0, 200)}`);
    if (notify) return;
    const msgs = text.trimStart().startsWith('{') ? [JSON.parse(text)] : text.split('\n').filter((l) => l.startsWith('data:')).map((l) => JSON.parse(l.slice(5)));
    const m = msgs.find((x) => x.id === id);
    if (!m || m.error) throw new Error(`Composio ${method}: ${m?.error?.message || 'no answer'}`);
    return m.result;
  };
  await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'tapdrop-autopilot', version: '1' } });
  await rpc('notifications/initialized', {}, true);
  return async (name, args) => {
    const r = await rpc('tools/call', { name, arguments: args });
    const text = (r.content || []).map((c) => c.text || '').join('');
    let j; try { j = JSON.parse(text); } catch { throw new Error(`${name}: ${text.slice(0, 200)}`); }
    if (r.isError || j.successful === false) throw new Error(`${name}: ${String(j.error || text).slice(0, 300)}`);
    return j.data ?? j;
  };
}

export async function open() {
  const call = await client();
  let session;
  const use = async (name, args) => { const d = await call(name, session ? { ...args, session_id: session } : args); session = d.session?.id || session; return d; };
  // Runs Python in Composio's sandbox, for what has no ready tool: file storage and raw LinkedIn calls.
  const python = async (code) => {
    const d = await use('COMPOSIO_REMOTE_WORKBENCH', { code_to_execute: code });
    const line = String(d.stdout || '').split('\n').reverse().find((l) => l.startsWith('OUT='));
    if (!line) throw new Error(`Composio sandbox: ${String(d.stderr || d.error || d.stdout).slice(-300)}`);
    return JSON.parse(line.slice(4));
  };
  const manage = async (name, action) => (await use('COMPOSIO_MANAGE_CONNECTIONS', { toolkits: [{ name, action }] })).results?.[name] || {};
  return {
    async connected() {
      const out = {};
      for (const k of ['linkedin', 'facebook']) { const r = await manage(k, 'list'); out[k] = /^active$/i.test(r.status || '') || !!r.accounts?.some((a) => /^active$/i.test(a.status || '')); }
      return out;
    },
    async connect(toolkit) { const r = await manage(toolkit, 'add'); if (!r.redirect_url) throw new Error(`no sign-in link: ${JSON.stringify(r).slice(0, 200)}`); return r.redirect_url; },
    async tool(tool_slug, args) {
      const d = await use('COMPOSIO_MULTI_EXECUTE_TOOL', { tools: [{ tool_slug, arguments: args }], sync_response_to_workbench: false });
      const r = d.results?.[0]?.response;
      if (!r || r.successful === false || r.error) throw new Error(`${tool_slug}: ${String(r?.error || d.results?.[0]?.error || 'no answer').slice(0, 300)}`);
      return r.data;
    },
    async upload(buf, name, mimetype) {
      const r = await python(`import base64, json\nopen('/tmp/${name}','wb').write(base64.b64decode('${buf.toString('base64')}'))\nr, e = upload_local_file('/tmp/${name}')\nprint('OUT=' + json.dumps({'r': r, 'e': e}, default=str))`);
      const s3key = r.r?.s3key || r.r?.data?.s3key;
      if (!s3key) throw new Error(`file upload: ${String(r.e || JSON.stringify(r.r)).slice(0, 200)}`);
      return { name, mimetype, s3key };
    },
    async linkedin(method, endpoint, body) {
      const headers = { 'LinkedIn-Version': process.env.LINKEDIN_VERSION || '202611', 'X-Restli-Protocol-Version': '2.0.0' };
      const arg = Buffer.from(JSON.stringify({ method, endpoint: `https://api.linkedin.com/rest/${endpoint}`, body: body || null, headers })).toString('base64');
      const r = await python(`import base64, json\na = json.loads(base64.b64decode('${arg}'))\nr, e = proxy_execute(a['method'], a['endpoint'], 'linkedin', body=a['body'], headers=a['headers'])\nprint('OUT=' + json.dumps({'r': r, 'e': e}, default=str))`);
      const status = r.r?.status || r.r?.status_code;
      if (r.e || status >= 300) throw new Error(`LinkedIn ${endpoint.split('?')[0]}: ${status || ''} ${String(r.e || JSON.stringify(r.r)).slice(0, 300)}`);
      return { data: r.r?.data ?? r.r, headers: r.r?.headers };
    }
  };
}

// What is already on the Page, newest first. This is also our memory: nothing else is stored.
export async function recent(s) {
  const d = await s.tool('FACEBOOK_GET_PAGE_POSTS', { page_id: FACEBOOK_PAGE, limit: 50, fields: 'id,message,created_time' });
  const list = [d?.data, d?.posts, d?.response_data?.data, d].find(Array.isArray);
  if (!list) throw new Error('could not read the Page posts');
  return list.map((p) => ({ text: p.message || '', at: Date.parse(p.created_time) || 0 }));
}

export async function facebook(s, text, media) {
  if (media.mp4) return s.tool('FACEBOOK_CREATE_VIDEO_POST', { page_id: FACEBOOK_PAGE, description: text, video: await s.upload(media.mp4, 'tapdrop.mp4', 'video/mp4') });
  return s.tool('FACEBOOK_CREATE_PHOTO_POST', { page_id: FACEBOOK_PAGE, message: text, photo: await s.upload(media.facebook[0], 'tapdrop.png', 'image/png') });
}

export async function linkedin(s, text, media, title) {
  if (!media.mp4) {
    const images = [];
    for (const [i, b] of media.linkedin.entries()) images.push(await s.upload(b, `tapdrop-${i + 1}.png`, 'image/png'));
    return s.tool('LINKEDIN_CREATE_LINKED_IN_POST', { author: LINKEDIN_ORG, commentary: text, visibility: 'PUBLIC', images });
  }
  const { value } = (await s.linkedin('POST', 'videos?action=initializeUpload', { initializeUploadRequest: { owner: LINKEDIN_ORG, fileSizeBytes: media.mp4.length, uploadCaptions: false, uploadThumbnail: false } })).data;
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
  return (await s.linkedin('POST', 'posts', { author: LINKEDIN_ORG, commentary: text, visibility: 'PUBLIC', distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] }, content: { media: { title, id: value.video } }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false })).headers;
}
