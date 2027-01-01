// Calls every tool of the MCP server the way an assistant would. npm run check:mcp
//   npm run check:mcp                                   local code, pretend database, real file worker code
//                                                       (run npm ci in worker/ once first)
//   MCP_URL=https://tapdrop.me/mcp npm run check:mcp    the deployed server. Makes one tiny real link
//                                                       that expires in an hour and allows one download.
import assert from 'assert/strict';
import { createServer } from 'http';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const servers = [];
async function serve(handler) {
  const s = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks);
    const r = await handler(new Request(`http://localhost${req.url}`, { method: req.method, headers: req.headers, body }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  servers.push(s);
  return `http://127.0.0.1:${s.address().port}`;
}

let url = process.env.MCP_URL;
const stored = new Map(); // file key -> bytes, local run only
if (!url) {
  const docs = new Map();
  const firestore = await serve(async (req) => {
    const u = new URL(req.url);
    const id = u.searchParams.get('documentId') || u.pathname.split('/').pop();
    if (req.method === 'POST' && docs.has(id)) return Response.json({}, { status: 409 });
    if (req.method !== 'GET') docs.set(id, await req.json());
    return docs.has(id) ? Response.json(docs.get(id)) : Response.json({}, { status: 404 });
  });
  const { default: worker } = await import('../worker/src/index.js');
  const FILES = { put: async (key, body) => { const b = Buffer.from(await new Response(body).arrayBuffer()); stored.set(key, b); return { size: b.length }; } };
  process.env.MCP_FIRESTORE_URL = firestore;
  process.env.MCP_FILES_URL = await serve((req) => worker.fetch(req, { FILES, FIRESTORE_URL: firestore, FIREBASE_PROJECT: 'tapdropio' }, {}));
  const api = await import('../api/mcp.js');
  url = `${await serve((req) => api[req.method]?.(req) || new Response(null, { status: 405 }))}/mcp`;
}

const client = new Client({ name: 'tapdrop-check', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL(url)));
const call = (name, args) => client.callTool({ name, arguments: args });

const { tools } = await client.listTools();
assert.deepEqual(tools.map((t) => t.name).sort(), ['create_link', 'create_qr_code', 'get_link_info']);
for (const t of tools) assert.ok(t.title && typeof t.annotations.readOnlyHint === 'boolean', `${t.name} has a title and hints`);

const made = await call('create_link', { file_name: 'mcp-check.txt', content: 'TapDrop MCP check ✓', expires_in_days: 1 / 24, max_downloads: 1 });
assert.ok(!made.isError, made.content[0].text);
const link = made.structuredContent;
assert.equal(link.size_bytes, 21);
if (stored.size) assert.equal([...stored.values()][0].toString(), 'TapDrop MCP check ✓');
console.log('made', link.url);

const info = (await call('get_link_info', { link: link.url })).structuredContent;
assert.equal(info.status, 'live');
assert.equal(info.files[0].name, 'mcp-check.txt');
assert.equal(info.downloads_left, 1);
assert.ok(!JSON.stringify(info).includes('"key"'));

const qr = await call('create_qr_code', { url: link.url });
assert.equal(Buffer.from(qr.content[0].data, 'base64').subarray(1, 4).toString(), 'PNG');

const bad = [
  ['get_link_info', { link: 'https://example.com/x' }, /not a TapDrop file link/],
  ['create_link', { file_name: 'a.pdf', content: 'not base64!', encoding: 'base64' }, /not valid base64/],
  ['create_link', { file_name: 'a.txt', content: 'x'.repeat(3 * 1024 * 1024 + 1) }, /over 3 MB/],
  ['create_link', { file_name: 'a.txt', content: 'x', link_name: link.url.split('/').pop() }, /is taken/],
  ['create_qr_code', { url: 'javascript:alert(1)' }, /http/]
];
for (const [name, args, want] of bad) {
  const r = await call(name, args);
  assert.ok(r.isError, `${name} refuses bad input`);
  assert.match(r.content[0].text, want);
}
assert.equal((await call('get_link_info', { link: 'no-such-link-zzzz9' })).structuredContent.status, 'not_found');
await client.close();
servers.forEach((x) => x.close());
console.log('All MCP checks passed:', url);
