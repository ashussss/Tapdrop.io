// "Suggest with AI" in the upload box. The server part is api/suggest.js.
// Nothing leaves the browser until the person taps the button, and then only the file names
// and a small part of the first file: the first words of a text or PDF, or a shrunken picture.
import { useEffect, useState } from 'react';
import { auth } from './firebase.js';
import { kindOf } from './store.js';

const MAX_TEXT = 6000;
const MAX_PDF = 30 * 1024 ** 2; // bigger PDFs are slow to open on a phone; their name is used instead

let asked = null;
/** True when the server has an AI key. Until then, and without one, the button stays hidden. */
export function useAiOn(wanted) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    asked ||= fetch('/api/suggest').then((r) => (r.ok ? r.json() : null)).then((d) => d?.on === true).catch(() => false);
    asked.then((x) => { if (live) setOn(x); });
    return () => { live = false; };
  }, [wanted]);
  return on;
}

async function pdfText(file) {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const pdf = await task.promise;
    let out = '';
    for (let n = 1; n <= Math.min(3, pdf.numPages) && out.length < MAX_TEXT; n++) {
      const { items } = await (await pdf.getPage(n)).getTextContent();
      out += `${items.map((i) => i.str + (i.hasEOL ? '\n' : '')).join('')}\n`;
    }
    return out;
  } finally {
    task.destroy();
  }
}

async function smallJpeg(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 768 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k));
  c.height = Math.max(1, Math.round(img.height * k));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; // see-through pictures would turn black
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return c.toDataURL('image/jpeg', 0.7).split(',')[1];
}

async function peek(file) {
  const kind = kindOf(file.type, file.name);
  try {
    if (kind === 'image') return { image: await smallJpeg(file) };
    if (kind === 'pdf' && file.size <= MAX_PDF) return { text: (await pdfText(file)).slice(0, MAX_TEXT) };
    if (['text', 'csv', 'html'].includes(kind)) return { text: (await file.slice(0, MAX_TEXT * 4).text()).slice(0, MAX_TEXT) };
  } catch { /* unreadable or password-protected: the name still helps */ }
  return {};
}

/** { title, note, slug } for these files. Throws an Error with code 'limit' after too many tries. */
export async function suggest(files) {
  const body = { names: files.slice(0, 20).map((f) => f.name), ...(await peek(files[0])) };
  const r = await fetch('/api/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await auth.currentUser.getIdToken()}` },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw Object.assign(new Error('No suggestion'), { code: r.status === 429 ? 'limit' : 'none' });
  return r.json();
}
