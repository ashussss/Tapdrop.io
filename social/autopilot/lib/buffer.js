// The LinkedIn company Page goes through Buffer: Composio's LinkedIn app is not allowed to post as a Page.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = (s) => Buffer.from(s).toString('base64');
const auth = () => ({ authorization: `Bearer ${process.env.BUFFER_API_KEY}` });

async function gql(query, variables) {
  const r = await fetch('https://api.buffer.com', { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer: HTTP ${r.status} ${JSON.stringify(j.errors || j).slice(0, 300)}`);
  return j.data;
}

export async function channel() {
  const seen = [];
  for (const org of (await gql('query { account { organizations { id } } }')).account.organizations) {
    const { channels } = await gql('query($input: ChannelsInput!) { channels(input: $input) { id name displayName service type } }', { input: { organizationId: org.id } });
    const c = channels.find((x) => x.service === 'linkedin' && (x.id === process.env.BUFFER_CHANNEL_ID || /tap ?drop/i.test(`${x.name} ${x.displayName}`)));
    if (c) return { id: c.id, name: c.displayName || c.name, organizationId: org.id };
    seen.push(...channels.map((x) => `${x.service} ${x.displayName || x.name}`));
  }
  throw new Error(`Buffer has no TapDrop LinkedIn page (it has: ${seen.join(', ') || 'no channels'})`);
}

async function upload(buf, filename, organizationId) {
  const r = await fetch('https://uploads.buffer.com/uploads', { method: 'POST', body: buf, signal: AbortSignal.timeout(120000), headers: { ...auth(), 'tus-resumable': '1.0.0', 'content-type': 'application/offset+octet-stream', 'upload-length': String(buf.length), 'upload-metadata': `filename ${b64(filename)},organizationId ${b64(organizationId)}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) throw new Error(`Buffer upload: HTTP ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j.id;
}

export async function page(text, media) {
  const c = await channel();
  const assets = media.mp4
    ? [{ video: { id: await upload(media.mp4, 'tapdrop.mp4', c.organizationId) } }]
    : await Promise.all(media.linkedin.map(async (b, i) => ({ image: { id: await upload(b, `tapdrop-${i + 1}.png`, c.organizationId) } })));
  const input = { channelId: c.id, text, schedulingType: 'automatic', mode: 'shareNow', assets };
  for (let i = 0; ; i++) {
    const { createPost: r } = await gql('mutation($input: CreatePostInput!) { createPost(input: $input) { __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { input });
    if (r.post) return r.post;
    // A video can still be processing for a moment after the upload.
    if (!media.mp4 || i === 5 || !/process|ready/i.test(r.message || '')) throw new Error(`Buffer post: ${r.message || r.__typename}`);
    await wait(5000);
  }
}
