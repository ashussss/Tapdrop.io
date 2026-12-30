// Narration: Kokoro (open weights) on the CPU. The 92 MB model is fetched once per instance into /tmp, since it would not fit in the bundle.
import { createWriteStream, existsSync, readFileSync, renameSync, statSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ort from 'onnxruntime-node';
import { phonemize } from 'phonemizer';

const asset = (n) => new URL(`../assets/${n}`, import.meta.url);
const MODEL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx', SIZE = 92361271;
export const RATE = 24000;
const vocab = JSON.parse(readFileSync(asset('vocab.json')));
const raw = readFileSync(asset('af_heart.bin')), voice = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));

let session;
async function load() {
  const file = join(tmpdir(), 'kokoro-int8.onnx');
  if (!existsSync(file) || statSync(file).size !== SIZE) {
    const r = await fetch(MODEL, { signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error(`voice model: HTTP ${r.status}`);
    const part = `${file}.${process.pid}`; await pipeline(r.body, createWriteStream(part));
    if (statSync(part).size !== SIZE) throw new Error('voice model came down incomplete');
    renameSync(part, file);
  }
  return ort.InferenceSession.create(file, { executionProviders: ['cpu'] });
}

const spoken = (s) => s.replace(/tapdrop\.me/gi, 'Tap Drop dot me').replace(/tapdrop/gi, 'Tap Drop').replace(/\bCVs?\b/g, 'C V').replace(/\bQR\b/g, 'Q R').replace(/\bIDs?\b/g, 'I D').replace(/\bPDFs?\b/g, 'P D F');

async function phonemes(text) {
  const parts = spoken(text).split(/([,.!?;:]+\s*)/); let out = '';
  for (const p of parts) out += /^[,.!?;:]/.test(p) ? `${p[0]} ` : p.trim() ? (await phonemize(p.trim(), 'en-us')).join(' ') : '';
  return [...out.replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l').trim()].filter((ch) => ch in vocab).map((ch) => vocab[ch]);
}

export async function speak(text) {
  session ||= load().catch((e) => { session = null; throw e; });
  const s = await session, ids = (await phonemes(text)).slice(0, 509), n = ids.length + 2, k = s.inputNames.includes('tokens') ? 'tokens' : 'input_ids';
  const at = (Math.max(1, ids.length) - 1) * 256;
  const r = await s.run({
    [k]: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0], BigInt), [1, n]),
    style: new ort.Tensor('float32', voice.slice(at, at + 256), [1, 256]),
    speed: new ort.Tensor('float32', new Float32Array([1]), [1])
  });
  const a = r[s.outputNames[0]].data; let i = 0, j = a.length - 1;
  while (i < j && Math.abs(a[i]) < 0.012) i++; while (j > i && Math.abs(a[j]) < 0.012) j--;
  const cut = a.slice(Math.max(0, i - 240), Math.min(a.length, j + 1800)), f = 600;
  for (let q = 0; q < f; q++) cut[cut.length - 1 - q] *= q / f;
  return cut;
}
