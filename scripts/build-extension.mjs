// Builds the Chrome extension: npm run extension
//   build/extension/                      load this folder in chrome://extensions (Developer mode)
//   build/tapdrop-extension-<version>.zip upload this in the Chrome Web Store dashboard
// The three addresses can be overridden with env vars for local tests.
import { build } from 'esbuild';
import sharp from 'sharp';
import { ZipWriter, Uint8ArrayWriter, Uint8ArrayReader } from '@zip.js/zip.js';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs';

const FILES_URL = process.env.EXT_FILES_URL || 'https://tapdrop-files.tapdrop-files-worker.workers.dev';
const FIRESTORE_URL = process.env.EXT_FIRESTORE_URL || 'https://firestore.googleapis.com';
const SITE_URL = process.env.EXT_SITE_URL || 'https://tapdrop.me';
const out = process.env.EXT_OUT || 'build/extension';

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/icons`, { recursive: true });
for (const f of ['background.js', 'panel.html', 'panel.css', 'fonts']) cpSync(`extension/${f}`, `${out}/${f}`, { recursive: true });
const manifest = readFileSync('extension/manifest.json', 'utf8').replace('__FILES_URL__', FILES_URL);
writeFileSync(`${out}/manifest.json`, manifest);

await build({
  entryPoints: ['extension/panel.js'],
  outfile: `${out}/panel.js`,
  bundle: true,
  format: 'iife',
  target: 'chrome116',
  minify: false, // store reviewers read this file
  define: { __FILES_URL__: JSON.stringify(FILES_URL), __FIRESTORE_URL__: JSON.stringify(FIRESTORE_URL), __SITE_URL__: JSON.stringify(SITE_URL) }
});

// The store wants the 128px icon as 96px of art with a clear edge.
const svg = readFileSync('public/favicon.svg');
for (const s of [16, 32, 48]) await sharp(svg, { density: 1200 }).resize(s, s).png().toFile(`${out}/icons/${s}.png`);
await sharp(svg, { density: 1200 }).resize(96, 96).extend({ top: 16, bottom: 16, left: 16, right: 16, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(`${out}/icons/128.png`);

const zip = new ZipWriter(new Uint8ArrayWriter());
for (const e of readdirSync(out, { recursive: true, withFileTypes: true }).filter((x) => x.isFile())) {
  const full = `${e.parentPath}/${e.name}`;
  await zip.add(full.slice(out.length + 1), new Uint8ArrayReader(readFileSync(full)));
}
const file = `${out}/../tapdrop-extension-${JSON.parse(manifest).version}.zip`;
writeFileSync(file, await zip.close());
console.log(`Extension built: ${out} and ${file}`);
