// onnxruntime ships binaries for every platform; keep only the one we run on, so the function stays under Vercel's size limit.
import { readdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../node_modules/onnxruntime-node/bin/', import.meta.url).pathname;
if (process.platform === 'linux' && existsSync(root)) {
  for (const api of readdirSync(root)) {
    for (const os of readdirSync(join(root, api))) {
      for (const arch of readdirSync(join(root, api, os))) {
        if (os !== process.platform || arch !== process.arch) rmSync(join(root, api, os, arch), { recursive: true, force: true });
      }
    }
  }
}
