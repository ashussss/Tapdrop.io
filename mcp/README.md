# TapDrop MCP server

Lets Claude, ChatGPT, Cursor and other MCP clients turn a file or text into a [TapDrop](https://tapdrop.me) link and QR code.

**Address:** `https://tapdrop.me/mcp` (Streamable HTTP). No account or API key.

## Tools

| Tool | What it does | Changes anything? |
| --- | --- | --- |
| `create_link` | Uploads one file (text or base64, up to 3 MB) and returns a link. Optional link name, password, expiry, download limit. | Makes a new link |
| `get_link_info` | Says if a TapDrop link still works, its files, opens, expiry and limits. | No |
| `create_qr_code` | Returns a PNG QR code for any web link. | No |

## Set up

- **Claude (web, desktop, mobile):** Settings, Connectors, Add custom connector, paste `https://tapdrop.me/mcp`.
- **Claude Code:** `claude mcp add --transport http tapdrop https://tapdrop.me/mcp`
- **Cursor:** add to `.cursor/mcp.json`:

  ```json
  { "mcpServers": { "tapdrop": { "url": "https://tapdrop.me/mcp" } } }
  ```

## Try asking

- "Turn this report into a web page and give me a TapDrop link that expires in 7 days."
- "Share this CSV as a link with the password blue-river."
- "Has anyone opened https://tapdrop.me/d/abc1234 yet?"
- "Make a QR code for https://tapdrop.me/d/menu."

## Good to know

- Anyone with a link can open the file, unless it has a password.
- Links made here have no account, so they can't be edited or deleted later. Set an expiry or a download limit, or upload at [tapdrop.me](https://tapdrop.me) while signed in.
- Files over 3 MB: upload them at [tapdrop.me](https://tapdrop.me).

## Troubleshooting

- **"The link name is taken":** pick another `link_name`, or leave it out.
- **"content is not valid base64":** send text files with `encoding: "text"`.
- **Opening the address in a browser shows the docs page:** that is expected. Add it to an MCP client instead.

Help: hello@tapdrop.me · [Privacy policy](https://tapdrop.me/privacy) · [Terms](https://tapdrop.me/terms)

## For maintainers

Code: `api/mcp.js` and `api/_mcp-drops.js`, deployed with the site. `npm run check:mcp` tests the local code
without touching real data. `MCP_URL=https://tapdrop.me/mcp npm run check:mcp` tests the live server and makes one small
link that expires in an hour. `server.json` is the entry for the [official MCP Registry](https://registry.modelcontextprotocol.io); raise its version and
`VERSION` in `api/mcp.js` together.

Directories find the server through `public/.well-known/`: `ai-catalog.json` and `mcp/server-card.json` (keep the version in step),
and `mcp-registry-auth`, the public key that proves we own tapdrop.me. To publish a new registry version, make a new key pair,
replace that file, deploy, then `mcp-publisher login http --domain tapdrop.me` and `mcp-publisher publish mcp/server.json`.
