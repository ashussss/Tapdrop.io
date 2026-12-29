// QR pictures and the "all QR codes in one ZIP" download for the batch page.
import QRCode from 'qrcode';

export const qrPng = (url, width = 1024) => QRCode.toDataURL(url, { width, margin: 2, color: { dark: '#0A0A0C', light: '#FFFFFF' } });

// File names inside the ZIP: keep them readable, safe on Windows, and never the same twice.
export function zipNames(names) {
  const used = new Set();
  return names.map((n) => {
    const base = String(n).replace(/\.[a-z0-9]{1,8}$/i, '').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '-').trim().slice(0, 80) || 'file';
    let name = base;
    for (let i = 2; used.has(name.toLowerCase()); i++) name = `${base} (${i})`;
    used.add(name.toLowerCase());
    return `${name}.png`;
  });
}

// Spreadsheets run cells that start with = + - @ as formulas, so those get a leading quote.
const cell = (v) => `"${String(v).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`;

/** items: [{ name, url }] -> Blob with one PNG per item and links.csv */
export async function qrZip(items) {
  const { ZipWriter, BlobWriter, BlobReader, TextReader } = await import('@zip.js/zip.js');
  const zip = new ZipWriter(new BlobWriter('application/zip'));
  const names = zipNames(items.map((x) => x.name));
  for (const [i, x] of items.entries()) await zip.add(names[i], new BlobReader(await (await fetch(await qrPng(x.url))).blob()));
  const rows = [['File', 'QR picture', 'Link'], ...items.map((x, i) => [x.name, names[i], x.url])];
  await zip.add('links.csv', new TextReader('\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')));
  return zip.close();
}
