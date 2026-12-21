// Backblaze B2 (S3-compatible API) behind the same small interface as an R2 binding,
// so index.js works unchanged with either: get, head, put, list, delete.
// Used when there is no FILES binding and B2_KEY_ID / B2_APP_KEY secrets are set.
import { AwsClient } from 'aws4fetch';

export function b2Bucket(env) {
  const client = new AwsClient({ accessKeyId: env.B2_KEY_ID, secretAccessKey: env.B2_APP_KEY, service: 's3', region: env.B2_REGION });
  const base = `https://s3.${env.B2_REGION}.backblazeb2.com/${env.B2_BUCKET}`;
  const objUrl = (key) => `${base}/${key.split('/').map(encodeURIComponent).join('/')}`;

  const send = async (url, init = {}) => {
    const res = await client.fetch(url, init);
    if (res.status >= 500 || res.status === 401 || res.status === 403) {
      throw new Error(`B2 ${init.method || 'GET'} ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    return res;
  };

  const toObject = (key, res, withBody) => {
    const h = res.headers;
    const size = Number((h.get('content-range') || '').split('/')[1] || h.get('content-length') || 0);
    const contentType = h.get('content-type') || 'application/octet-stream';
    const meta = (n) => { try { return decodeURIComponent(h.get(`x-amz-meta-${n}`) || ''); } catch { return ''; } };
    const obj = {
      key,
      size,
      httpEtag: h.get('etag') || '',
      httpMetadata: { contentType },
      customMetadata: { name: meta('name'), slug: meta('slug'), owner: meta('owner') },
      writeHttpMetadata: (out) => out.set('content-type', contentType)
    };
    if (withBody) obj.body = res.body;
    const cr = h.get('content-range');
    if (res.status === 206 && cr) {
      const [, start, end] = cr.match(/bytes (\d+)-(\d+)/) || [];
      obj.range = { offset: Number(start), length: Number(end) - Number(start) + 1 };
    }
    return obj;
  };

  return {
    async head(key) {
      const res = await send(objUrl(key), { method: 'HEAD' });
      return res.ok ? toObject(key, res, false) : null;
    },

    async get(key, opts = {}) {
      const headers = {};
      const src = opts.range || opts.onlyIf;
      if (src instanceof Headers) {
        for (const n of ['range', 'if-none-match', 'if-modified-since']) {
          if (src.get(n) && (n !== 'range' || opts.range)) headers[n] = src.get(n);
        }
      }
      const res = await send(objUrl(key), { headers });
      if (res.status === 304) return toObject(key, res, false);
      if (!res.ok) return null;
      return toObject(key, res, true);
    },

    async put(key, body, opts = {}) {
      const headers = { 'content-type': opts.httpMetadata?.contentType || 'application/octet-stream' };
      for (const [k, v] of Object.entries(opts.customMetadata || {})) headers[`x-amz-meta-${k}`] = encodeURIComponent(v);
      let payload = body;
      // A re-keyed copy streams from another B2 response, whose length S3 needs up front.
      if (payload && typeof payload.getReader === 'function' && opts.size == null) payload = await new Response(payload).arrayBuffer();
      if (opts.size != null) headers['content-length'] = String(opts.size);
      const res = await send(objUrl(key), { method: 'PUT', headers, body: payload });
      if (!res.ok) throw new Error(`B2 PUT ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const done = await this.head(key);
      return done || { key, size: opts.size || 0 };
    },

    async list({ prefix = '', cursor, limit = 1000, include = [] } = {}) {
      const q = new URLSearchParams({ 'list-type': '2', prefix, 'max-keys': String(limit) });
      if (cursor) q.set('continuation-token', cursor);
      const xml = await (await send(`${base}?${q}`)).text();
      const keys = [...xml.matchAll(/<Key>([^<]*)<\/Key>/g)].map((m) => unxml(m[1]));
      const objects = include.includes('customMetadata')
        ? (await Promise.all(keys.map((k) => this.head(k)))).filter(Boolean)
        : keys.map((key) => ({ key }));
      const truncated = /<IsTruncated>true<\/IsTruncated>/.test(xml);
      const next = xml.match(/<NextContinuationToken>([^<]*)<\/NextContinuationToken>/);
      return { objects, truncated, cursor: truncated && next ? unxml(next[1]) : undefined };
    },

    async delete(keys) {
      for (const key of Array.isArray(keys) ? keys : [keys]) await send(objUrl(key), { method: 'DELETE' });
    }
  };
}

const unxml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
