// Issues short-lived client tokens so browsers upload straight to Vercel Blob.
import { handleUpload } from '@vercel/blob/client';
import { body, send } from './_lib.js';

const MAX = 100 * 1024 * 1024; // hard server cap per file

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const json = await handleUpload({
      body: await body(req),
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith('drops/')) throw new Error('Bad path');
        return { maximumSizeInBytes: MAX, addRandomSuffix: true };
      }
    });
    send(res, 200, json);
  } catch (e) {
    send(res, 400, { error: e.message });
  }
}
