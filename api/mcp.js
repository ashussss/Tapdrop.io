// TapDrop MCP server: https://tapdrop.me/mcp (Streamable HTTP, stateless, no sign-in).
// Setup, limits and where it is listed: mcp/README.md
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import QRCode from 'qrcode';
import { createLink, linkFor, linkInfo, slugFrom, UserError } from './_mcp-drops.js';

const VERSION = '1.0.0';
const MAX_BYTES = 3 * 1024 * 1024; // Vercel takes request bodies up to 4.5 MB, and base64 adds a third
const DAY = 86_400_000;

const reply = (data, extra = []) => ({
  content: [...extra, { type: 'text', text: JSON.stringify(data) }],
  structuredContent: data
});
const safely = (fn) => async (args) => {
  try { return await fn(args); }
  catch (e) {
    if (!(e instanceof UserError)) console.error('mcp:', e?.message); // never log file contents or arguments
    const text = e instanceof UserError ? e.message : 'TapDrop had a problem. Try again in a minute.';
    return { isError: true, content: [{ type: 'text', text }] };
  }
};

function build() {
  const server = new McpServer({ name: 'me.tapdrop/tapdrop', title: 'TapDrop', version: VERSION, websiteUrl: 'https://tapdrop.me', icons: [{ src: 'https://tapdrop.me/icon-512.png', mimeType: 'image/png', sizes: ['512x512'] }] });

  server.registerTool('create_link', {
    title: 'Create a file link',
    description: 'Uploads one file to TapDrop and returns a link that opens it in any browser. Use it when the user asks to share or send a file, page, document or text as a link. Give the file as text or base64, up to 3 MB. Anyone with the link can open the file unless a password is set. Links made here have no account, so they cannot be edited or deleted later; set expires_in_days or max_downloads to limit them.',
    inputSchema: {
      file_name: z.string().trim().min(1).max(200).describe('File name with its extension, for example report.html'),
      content: z.string().min(1).describe('The file itself: plain text, or base64 when encoding is "base64"'),
      encoding: z.enum(['text', 'base64']).default('text').describe('How content is written. Use base64 for PDFs, pictures and other binary files'),
      link_name: z.string().regex(/^[a-z0-9][a-z0-9-]{2,47}$/, 'Use 3 to 48 small letters, numbers or dashes').optional().describe('Custom ending for the link, for example "menu" for tapdrop.me/d/menu. Random when left out'),
      password: z.string().min(1).max(200).optional().describe('Password people must type to open the file'),
      expires_in_days: z.number().positive().max(3650).optional().describe('The link stops working after this many days. No expiry when left out'),
      max_downloads: z.number().int().min(1).max(10000).optional().describe('The link stops working after this many downloads. 1 makes a one-time link')
    },
    outputSchema: { url: z.string(), file_name: z.string(), size_bytes: z.number(), expires_at: z.string().nullable(), max_downloads: z.number().nullable(), password_protected: z.boolean() },
    annotations: { title: 'Create a file link', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  }, safely(async (a) => {
    if (a.encoding === 'base64' && !/^[A-Za-z0-9+/_-]+={0,2}$/.test(a.content.replace(/\s+/g, ''))) throw new UserError('content is not valid base64. Send plain text with encoding "text", or fix the base64.');
    const bytes = Buffer.from(a.content, a.encoding === 'base64' ? 'base64' : 'utf8');
    if (!bytes.length) throw new UserError('The file is empty.');
    if (bytes.length > MAX_BYTES) throw new UserError('This file is over 3 MB, the limit here. Bigger files can be uploaded at https://tapdrop.me');
    const d = await createLink(a.file_name, bytes, {
      name: a.link_name, password: a.password, maxDownloads: a.max_downloads,
      expiresAt: a.expires_in_days ? Math.round(Date.now() + a.expires_in_days * DAY) : null
    });
    return reply({
      url: linkFor(d.slug), file_name: a.file_name, size_bytes: bytes.length,
      expires_at: d.expiresAt ? new Date(d.expiresAt).toISOString() : null, max_downloads: d.maxDownloads, password_protected: d.hasPassword
    });
  }));

  server.registerTool('get_link_info', {
    title: 'Check a TapDrop link',
    description: 'Looks up a TapDrop file link (tapdrop.me/d/...) and returns whether it still works, the file names and sizes, how many times it was opened, and its expiry, password and download limit settings. Does not open or download the file, and does not count as an open.',
    inputSchema: { link: z.string().min(3).max(300).describe('The link, for example https://tapdrop.me/d/abc1234, or just abc1234') },
    annotations: { title: 'Check a TapDrop link', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, safely(async ({ link }) => {
    const slug = slugFrom(link);
    return reply({ url: linkFor(slug), ...(await linkInfo(slug)) });
  }));

  server.registerTool('create_qr_code', {
    title: 'Make a QR code for a link',
    description: 'Returns a black and white QR code picture (PNG) that opens the given web link when scanned. Works for TapDrop links and any other http or https link. Nothing is stored.',
    inputSchema: {
      url: z.string().url().max(1000).regex(/^https?:\/\//i, 'Use a link that starts with http:// or https://').describe('The web link the QR code should open'),
      size: z.number().int().min(128).max(1024).default(512).describe('Width and height in pixels')
    },
    annotations: { title: 'Make a QR code for a link', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, safely(async ({ url, size }) => {
    const png = await QRCode.toBuffer(url, { width: size, margin: 2, errorCorrectionLevel: 'M' });
    return { content: [{ type: 'image', data: png.toString('base64'), mimeType: 'image/png' }, { type: 'text', text: `QR code for ${url}` }] };
  }));
  return server;
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id, mcp-method, mcp-name',
  'access-control-expose-headers': 'mcp-protocol-version'
};

export async function POST(request) {
  const server = build();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  const res = await transport.handleRequest(request);
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  return res;
}

export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });

// No sessions and no server-sent stream. People who open the address in a browser get the docs.
export function GET(request) {
  if ((request.headers.get('accept') || '').includes('text/html')) return Response.redirect('https://tapdrop.me/docs/developers', 302);
  return Response.json({ error: 'This is an MCP server. Send POST requests (Streamable HTTP).' }, { status: 405, headers: { ...CORS, allow: 'POST, OPTIONS' } });
}
