// Generates PNG/ICO icons and the social preview image from the SVG logo.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'fs';
const fav = readFileSync('public/favicon.svg');
const mark = `<path d="M16 1.5C16 1.5 5 13.2 5 20.2a11 11 0 0 0 22 0C27 13.2 16 1.5 16 1.5Z" fill="#C6FF00"/><path d="M9.6 20.6a6.4 6.4 0 0 0 12.8 0" fill="none" stroke="#0A0A0C" stroke-width="2.1" stroke-linecap="round"/><circle cx="16" cy="18.4" r="3.1" fill="#0A0A0C"/><circle cx="20.6" cy="11.2" r="1.25" fill="#0A0A0C" opacity=".85"/>`;
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#0A0A0C"/><g transform="translate(6.4 5.8) scale(.6)">${mark}</g></svg>`;
for (const [n, s] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['favicon-32.png', 32], ['favicon-16.png', 16]]) {
  await sharp(fav, { density: 1200 }).resize(s, s).png().toFile(`public/${n}`);
}
await sharp(Buffer.from(maskable), { density: 1200 }).resize(512, 512).png().toFile('public/icon-maskable-512.png');
// ICO with embedded PNGs (16, 32, 48)
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(fav, { density: 1200 }).resize(s, s).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let off = header.length;
sizes.forEach((s, i) => {
  const b = 6 + i * 16;
  header.writeUInt8(s, b); header.writeUInt8(s, b + 1); header.writeUInt8(0, b + 2); header.writeUInt8(0, b + 3);
  header.writeUInt16LE(1, b + 4); header.writeUInt16LE(32, b + 6);
  header.writeUInt32LE(pngs[i].length, b + 8); header.writeUInt32LE(off, b + 12);
  off += pngs[i].length;
});
writeFileSync('public/favicon.ico', Buffer.concat([header, ...pngs]));
// Open Graph image 1200x630
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><radialGradient id="g" cx="78%" cy="0%" r="70%"><stop offset="0" stop-color="#C6FF00" stop-opacity=".28"/><stop offset="1" stop-color="#0A0A0C" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#0A0A0C"/><rect width="1200" height="630" fill="url(#g)"/>
<g transform="translate(80 70) scale(2.4)">${mark}</g>
<text x="170" y="118" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="46" fill="#fff">tap<tspan fill="#C6FF00">drop</tspan></text>
<text x="80" y="300" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="84" fill="#fff">Send it once.</text>
<text x="80" y="395" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="84" fill="#C6FF00">Fix it later.</text>
<text x="80" y="480" font-family="Arial, sans-serif" font-size="32" fill="#a1a1aa">Swap the file. The link stays the same.</text>
<rect x="80" y="530" width="560" height="56" rx="28" fill="#131316" stroke="#26262c"/>
<text x="110" y="567" font-family="Courier New, monospace" font-size="26" fill="#C6FF00">tapdrop.io/d/your-file</text>
<g transform="translate(860 170)"><rect width="260" height="330" rx="28" fill="#131316" stroke="#26262c" stroke-width="2"/><rect x="30" y="34" width="200" height="200" rx="16" fill="#fff"/>
${Array.from({ length: 100 }, (_, i) => { const x = i % 10, y = Math.floor(i / 10); const on = ((x * 7 + y * 13 + x * y) % 3 === 0) || (x < 3 && y < 3) || (x > 6 && y < 3) || (x < 3 && y > 6); return on ? `<rect x="${42 + x * 17.6}" y="${46 + y * 17.6}" width="16" height="16" rx="3" fill="#0A0A0C"/>` : ''; }).join('')}
<rect x="30" y="256" width="200" height="44" rx="22" fill="#C6FF00"/><text x="130" y="285" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="20" fill="#0A0A0C">Link is live</text></g>
</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og-image.png');
console.log('icons done');
