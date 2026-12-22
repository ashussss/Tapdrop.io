// Tapdrop Secure ZIP: everything here runs in the browser. Files are never
// uploaded while zipping, scanning or unlocking.
//
// Two protected formats:
//  - "aes":   a normal .zip with WinZip AES-256 (AE-2) on every entry. Opens in
//             7-Zip, WinRAR, WinZip, Keka, PeaZip, Bandizip. File names stay visible
//             (that is how the ZIP format works).
//  - "vault": a .tdz "Tapdrop Vault". The whole ZIP (names included) is sealed with
//             AES-256-GCM in 1 MiB authenticated chunks, key from PBKDF2-SHA256 with
//             600,000 iterations. Any changed, cut or reordered byte is detected.
//             Opened free on this page.

let zipLib;
async function zipjs() {
  if (!zipLib) {
    zipLib = await import('@zip.js/zip.js');
    zipLib.configure({ useWebWorkers: true });
  }
  return zipLib;
}

// ---------- names ----------
const RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
const BIDI = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/;

/** Turn any path into a safe relative path: no "..", no drive letters, no
 *  absolute paths, no control or bidi characters, no Windows reserved names. */
export function sanitizePath(p) {
  const parts = String(p || '')
    .replace(/\\/g, '/')
    .replace(/^[a-zA-Z]:/, '')
    .split('/')
    .map((s) => s
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g, '')
      .replace(/[<>:"|?*]/g, '_')
      .replace(/[. ]+$/, '')
      .trim())
    .filter((s) => s && s !== '.' && s !== '..')
    .map((s) => (RESERVED.test(s) ? '_' + s : s).slice(0, 200));
  return parts.join('/') || 'file';
}

function uniqueNames(paths) {
  const seen = new Set();
  return paths.map((p) => {
    let name = p;
    let n = 2;
    while (seen.has(name.toLowerCase())) {
      const dot = p.lastIndexOf('.');
      const slash = p.lastIndexOf('/');
      name = dot > slash + 1 ? `${p.slice(0, dot)} (${n})${p.slice(dot)}` : `${p} (${n})`;
      n++;
    }
    seen.add(name.toLowerCase());
    return name;
  });
}

// Already-compressed formats are stored, not re-deflated (faster, same size).
const PACKED = /\.(jpe?g|png|gif|webp|heic|avif|mp4|mov|mkv|webm|m4a|mp3|aac|ogg|opus|flac|zip|rar|7z|gz|bz2|xz|zst|tdz|docx|xlsx|pptx|apk|ipa|pdf)$/i;

// ---------- passwords ----------
export function passwordStrength(pw = '') {
  if (!pw) return { score: 0, label: '', bits: 0 };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  let bits = Math.round(pw.length * Math.log2(pool || 1));
  if (/^(.)\1+$/.test(pw) || /^(123|abc|qwerty|password|admin|letmein|welcome)/i.test(pw)) bits = Math.min(bits, 20);
  const score = bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { score, bits, label: ['', 'Weak', 'Okay', 'Strong', 'Very strong'][score] };
}

export function generatePassword(len = 20) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+';
  const out = [];
  const buf = new Uint32Array(1);
  while (out.length < len) {
    crypto.getRandomValues(buf);
    // rejection sampling so every character is equally likely
    if (buf[0] < Math.floor(2 ** 32 / chars.length) * chars.length) out.push(chars[buf[0] % chars.length]);
  }
  return out.join('');
}

// ---------- hashing ----------
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function sha256(blob) {
  return hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
}

// ---------- create ----------
/**
 * entries: [{ file: File, path: string }]
 * opts: { mode: 'vault'|'aes'|'none', password, level (0-9), stripMeta, manifest, onProgress(0..1, label) }
 * returns { blob, name, sha256 }
 */
export async function createArchive(entries, opts) {
  const { mode = 'vault', password = '', level = 6, stripMeta = true, manifest = true, onProgress = () => {}, name = 'archive' } = opts;
  if (mode !== 'none' && password.length < 8) throw new Error('Use a password of at least 8 characters.');
  const { ZipWriter, BlobWriter, BlobReader, TextReader } = await zipjs();

  const names = uniqueNames(entries.map((e) => sanitizePath(e.path || e.file.name)));
  const total = entries.reduce((a, e) => a + e.file.size, 0) || 1;
  const fixedDate = new Date(2000, 0, 1, 0, 0, 0);
  const writer = new ZipWriter(new BlobWriter('application/zip'), {
    level,
    ...(mode === 'aes' ? { password, encryptionStrength: 3, zipCrypto: false } : {}),
    ...(stripMeta ? { lastModDate: fixedDate, extendedTimestamp: false } : {})
  });

  let done = 0;
  const sums = [];
  for (let i = 0; i < entries.length; i++) {
    const { file } = entries[i];
    const path = names[i];
    if (manifest) sums.push(`${await sha256(file)}  ${path}`);
    await writer.add(path, new BlobReader(file), {
      level: PACKED.test(path) ? 0 : level,
      ...(stripMeta ? {} : { lastModDate: new Date(file.lastModified || Date.now()) }),
      onprogress: (p) => onProgress(Math.min(0.95, (done + p) / total) * (mode === 'vault' ? 0.8 : 1), `Packing ${path}`)
    });
    done += file.size;
  }
  if (manifest) {
    await writer.add('SHA256SUMS.txt', new TextReader(
      `# Tapdrop Secure ZIP integrity list. Check with: sha256sum -c SHA256SUMS.txt\n${sums.join('\n')}\n`
    ));
  }
  let blob = await writer.close();
  let ext = 'zip';
  if (mode === 'vault') {
    onProgress(0.82, 'Sealing with AES-256-GCM');
    blob = await sealVault(blob, password, (p) => onProgress(0.82 + p * 0.16, 'Sealing with AES-256-GCM'));
    ext = 'tdz';
  }
  onProgress(0.99, 'Fingerprinting');
  const fingerprint = await sha256(blob);
  onProgress(1, 'Done');
  return { blob, name: `${sanitizePath(name).replace(/\//g, '_').replace(/\.(zip|tdz)$/i, '') || 'archive'}.${ext}`, sha256: fingerprint };
}

// ---------- Tapdrop Vault (.tdz) ----------
// header (38 bytes): "TDZV" | ver u8 = 1 | kdf u8 = 1 (PBKDF2-SHA256) | iterations u32 | salt[16] | noncePrefix[8] | chunkSize u32
// then chunks: AES-256-GCM(plaintext[chunkSize]) incl. 16-byte tag
// nonce = noncePrefix || u32 chunkIndex ; AAD = header || u32 chunkIndex || u8 isLast
const MAGIC = [0x54, 0x44, 0x5a, 0x56];
const HEADER = 38;
const ITER = 600000;
const CHUNK = 1 << 20;

async function deriveKey(password, salt, iterations) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const nonceFor = (prefix, i) => { const n = new Uint8Array(12); n.set(prefix); new DataView(n.buffer).setUint32(8, i); return n; };
const aadFor = (header, i, last) => { const a = new Uint8Array(HEADER + 5); a.set(header); new DataView(a.buffer).setUint32(HEADER, i); a[HEADER + 4] = last ? 1 : 0; return a; };

export async function sealVault(blob, password, onProgress = () => {}) {
  const header = new Uint8Array(HEADER);
  const dv = new DataView(header.buffer);
  header.set(MAGIC, 0); header[4] = 1; header[5] = 1;
  dv.setUint32(6, ITER);
  header.set(crypto.getRandomValues(new Uint8Array(16)), 10);
  header.set(crypto.getRandomValues(new Uint8Array(8)), 26);
  dv.setUint32(34, CHUNK);
  const key = await deriveKey(password, header.slice(10, 26), ITER);
  const prefix = header.slice(26, 34);
  const count = Math.max(1, Math.ceil(blob.size / CHUNK));
  const parts = [header];
  for (let i = 0; i < count; i++) {
    const plain = await blob.slice(i * CHUNK, (i + 1) * CHUNK).arrayBuffer();
    parts.push(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonceFor(prefix, i), additionalData: aadFor(header, i, i === count - 1) }, key, plain)));
    onProgress((i + 1) / count);
  }
  return new Blob(parts, { type: 'application/octet-stream' });
}

export async function isVault(blob) {
  const b = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
  return MAGIC.every((m, i) => b[i] === m);
}

export async function openVault(blob, password, onProgress = () => {}) {
  if (blob.size < HEADER + 16) throw new Error('This vault file is damaged or incomplete.');
  const header = new Uint8Array(await blob.slice(0, HEADER).arrayBuffer());
  const dv = new DataView(header.buffer);
  if (!(await isVault(blob)) || header[4] !== 1 || header[5] !== 1) throw new Error('Not a Tapdrop Vault file, or made by a newer version.');
  const iterations = dv.getUint32(6);
  const chunk = dv.getUint32(34);
  // bounds stop a crafted header from freezing the browser
  if (iterations < 100000 || iterations > 5000000 || chunk < 4096 || chunk > 16 << 20) throw new Error('This vault header looks tampered with. Not opening it.');
  const key = await deriveKey(password, header.slice(10, 26), iterations);
  const prefix = header.slice(26, 34);
  const body = blob.size - HEADER;
  const step = chunk + 16;
  const count = Math.ceil(body / step);
  const parts = [];
  for (let i = 0; i < count; i++) {
    const start = HEADER + i * step;
    const enc = await blob.slice(start, Math.min(start + step, blob.size)).arrayBuffer();
    try {
      parts.push(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonceFor(prefix, i), additionalData: aadFor(header, i, i === count - 1) }, key, enc)));
    } catch {
      throw new Error(i === 0 ? 'Wrong password, or the file was changed.' : 'The file was changed or cut short after it was sealed. Not opening it.');
    }
    onProgress((i + 1) / count);
  }
  return new Blob(parts, { type: 'application/zip' });
}

// ---------- scan ----------
const DANGER_EXT = /\.(exe|scr|com|pif|bat|cmd|vbs|vbe|js|jse|wsf|wsh|ps1|psm1|msi|msp|lnk|hta|cpl|dll|sys|reg|jar|scf|url|iso|img|vhd|vhdx|appx|msix|apk|dmg|pkg|app|command|sh|run|elf)$/i;
const MACRO_EXT = /\.(docm|xlsm|pptm|dotm|xltm|xlam|ppam)$/i;
const DECOY = /\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|mp4|mp3|txt|csv)\.[a-z0-9]{2,5}$/i;
const LIMITS = { totalBytes: 4 * 1024 ** 3, entries: 20000, ratio: 200, nestedDepth: 3 };

/**
 * Reads only the ZIP's table of contents and flags what could hurt you.
 * returns { verdict: 'safe'|'caution'|'danger', issues: [...], entries: [...], encrypted, zipCrypto }
 */
export async function scanArchive(blob, password) {
  const { ZipReader, BlobReader } = await zipjs();
  // Read strictly first. If zip.js refuses because of unsafe names or a
  // disguised layout, read again tolerantly only to *report* it; extraction of
  // flagged entries stays blocked below.
  let reader = new ZipReader(new BlobReader(blob), password ? { password } : {});
  let list;
  let strictError = '';
  try {
    list = await reader.getEntries();
  } catch (e) {
    await reader.close().catch(() => {});
    strictError = e.message || 'invalid';
    reader = new ZipReader(new BlobReader(blob), { ...(password ? { password } : {}), strictness: 'tolerant' });
    try {
      list = await reader.getEntries();
    } catch {
      throw new Error('This is not a readable ZIP file. It may be damaged, or not a ZIP at all.');
    }
  }
  const issues = [];
  const add = (level, title, detail) => issues.push({ level, title, detail });
  let total = 0;
  const seen = new Map();
  const entries = list.map((e) => {
    const flags = [];
    const raw = e.filename;
    const safe = sanitizePath(raw);
    if (/(^|[\\/])\.\.([\\/]|$)/.test(raw) || /^([a-zA-Z]:|[\\/])/.test(raw)) flags.push(['danger', 'Tries to write outside the folder (Zip Slip)']);
    if (BIDI.test(raw)) flags.push(['danger', 'Hidden right-to-left trick in the name']);
    if (/[\u0000-\u001f]/.test(raw)) flags.push(['danger', 'Control characters in the name']);
    if (e.symlink) flags.push(['danger', 'Symbolic link (can point anywhere on disk)']);
    if (!e.directory) {
      if (DECOY.test(raw)) flags.push(['danger', 'Fake extension, e.g. invoice.pdf.exe']);
      else if (DANGER_EXT.test(raw)) flags.push(['danger', 'Program or script. Only open if you trust the sender']);
      else if (MACRO_EXT.test(raw)) flags.push(['caution', 'Office file that can run macros']);
      if (/\.(zip|rar|7z|tdz|gz|tar)$/i.test(raw)) flags.push(['caution', 'Archive inside an archive']);
      if (e.executable) flags.push(['caution', 'Marked executable']);
      const ratio = e.compressedSize ? e.uncompressedSize / e.compressedSize : 0;
      if (e.uncompressedSize > 50 * 1024 ** 2 && ratio > LIMITS.ratio) flags.push(['danger', `Expands ${Math.round(ratio)}x (zip bomb pattern)`]);
      total += e.uncompressedSize;
    }
    const key = safe.toLowerCase();
    if (seen.has(key)) flags.push(['caution', 'Same name as another file (one would overwrite the other)']);
    seen.set(key, true);
    if (e.encrypted && e.zipCrypto) flags.push(['caution', 'Old ZipCrypto lock (breakable in minutes)']);
    return {
      name: raw, safeName: safe, size: e.uncompressedSize, packed: e.compressedSize, dir: e.directory,
      encrypted: e.encrypted, zipCrypto: e.zipCrypto, flags, entry: e
    };
  });
  await reader.close().catch(() => {});

  if (strictError && !/unsafe filename/i.test(strictError)) add('danger', 'Malformed ZIP structure', `The archive does not follow the ZIP format (${strictError}). Malformed archives are used to hide files from scanners.`);
  if (entries.length > LIMITS.entries) add('danger', 'Too many files', `${entries.length.toLocaleString()} entries. Archives this big are a common way to freeze a computer.`);
  if (total > LIMITS.totalBytes) add('danger', 'Unpacks to a huge size', `It claims to expand to ${(total / 1024 ** 3).toFixed(1)} GB.`);
  const counts = { danger: 0, caution: 0 };
  entries.forEach((e) => e.flags.forEach(([l]) => counts[l]++));
  const encrypted = entries.some((e) => e.encrypted);
  const zipCrypto = entries.some((e) => e.zipCrypto);
  if (counts.danger) add('danger', `${counts.danger} risky item${counts.danger > 1 ? 's' : ''} found`, 'See the red rows below. Tapdrop will not extract Zip Slip paths or symlinks, and asks before saving programs.');
  if (counts.caution) add('caution', `${counts.caution} thing${counts.caution > 1 ? 's' : ''} to check`, 'See the yellow rows below.');
  if (zipCrypto) add('caution', 'Weak password lock', 'This ZIP uses ZipCrypto, which can be cracked. Re-pack it here with AES-256 or Vault.');
  const verdict = issues.some((i) => i.level === 'danger') ? 'danger' : issues.length ? 'caution' : 'safe';
  return { verdict, issues, entries, encrypted, zipCrypto, total };
}

/** Extract one scanned entry, refusing to inflate past what the header declared
 *  (a lying header is how zip bombs get past size checks). */
export async function extractEntry(item, password) {
  const { BlobWriter } = await zipjs();
  const cap = Math.min(item.size, LIMITS.totalBytes);
  let seen = 0;
  const blob = await item.entry.getData(new BlobWriter(), {
    ...(password ? { password } : {}),
    onprogress: (p) => { seen = p; if (seen > cap + 1024) throw new Error('This file grew past its declared size. Stopped (zip bomb protection).'); }
  });
  if (blob.size > cap + 1024) throw new Error('This file grew past its declared size. Stopped (zip bomb protection).');
  return blob;
}

export function canExtract(item) {
  return !item.dir && !item.flags.some(([, t]) => /Zip Slip|Symbolic|right-to-left|Control characters/.test(t));
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
