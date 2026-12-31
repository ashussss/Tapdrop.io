// Checks src/i18n/strings.js: every text the code passes to t('...') is there, in all four
// languages, with the same {placeholders}. Exits 1 if anything is wrong. Texts passed as a
// variable can't be seen here; the build lists those when a prerendered page lacks one.
import { readFileSync, readdirSync } from 'fs';
import { STRINGS, FAQS } from '../src/i18n/strings.js';

const problems = [];
const slots = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
for (const [key, list] of Object.entries(STRINGS)) {
  if (list.length !== 4 || list.some((s) => !s)) problems.push(`needs 4 languages: ${key}`);
  for (const s of list) if (slots(s) !== slots(key)) problems.push(`placeholders differ: ${key} -> ${s}`);
}
for (const [q, list] of Object.entries(FAQS)) if (list.length !== 4 || list.some((x) => x.length !== 2)) problems.push(`needs 4 languages: ${q}`);

const content = readFileSync('src/site/content.js', 'utf8');
for (const q of Object.keys(FAQS)) if (!content.includes(q)) problems.push(`question is no longer in content.js: ${q}`);

for (const f of readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.jsx') && !f.startsWith('i18n'))) {
  const code = readFileSync(`src/${f}`, 'utf8');
  for (const [, raw] of code.matchAll(/\bt\([^()'`]*?'((?:[^'\\]|\\.)+)'/g)) {
    const key = raw.replace(/\\'/g, "'");
    if (!STRINGS[key]) problems.push(`${f}: not translated: ${key}`);
  }
}
console.log(problems.length ? problems.join('\n') : `${Object.keys(STRINGS).length} texts and ${Object.keys(FAQS).length} questions, no problems.`);
process.exit(problems.length ? 1 : 0);
