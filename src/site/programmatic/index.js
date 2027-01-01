// Every programmatic page, in the shape PAGES (content.js) expects.
import { FORMATS } from './formats.js';
import { QR } from './qr.js';
import { SENDING } from './sending.js';
import { JOBS_PAGES } from './usecases.js';
import { RIVALS } from './rivals.js';
import { CALCULATORS, GUIDES } from './calculators.js';

export const PROGRAMMATIC_UPDATED = '2026-12-31';
const GUIDES_UPDATED = '2027-01-01';
const add = (list, base) => list.map((p) => ({ ...base, ...p, own: true, updated: PROGRAMMATIC_UPDATED }));

export const PROGRAMMATIC = [
  ...add(FORMATS, { kind: 'tool', group: 'format' }),
  ...add(QR, { kind: 'tool', group: 'qr' }),
  ...add(SENDING, { kind: 'tool' }),
  ...[...CALCULATORS, ...GUIDES].map((p) => ({ kind: 'tool', ...p, own: true, updated: GUIDES_UPDATED })),
  ...add(JOBS_PAGES, { kind: 'usecase' }),
  ...add(RIVALS, { kind: 'compare', faqThing: 'file' }).map((p) => (p.rivals ? p : {
    ...p, nav: `vs ${p.rival}`, title: vsTitle(p.rival), q: p.q || `Is Tapdrop a good ${p.rival} alternative?`
  }))
];

export function vsTitle(rival) { return `${rival} Alternative: Tapdrop vs ${rival}`; }

// Headings on /tools, in this order. Older tool pages that are not listed count as "format".
export const TOOL_GROUPS = [
  ['format', 'Turn a file into a link'],
  ['qr', 'QR codes for files'],
  ['send', 'Send it to someone'],
  ['private', 'Private and tracked'],
  ['calc', 'Calculators and link tools']
];
export const OLD_GROUPS = {
  '/qr-code-generator': 'qr', '/menu-qr-code': 'qr', '/pdf-to-qr-code': 'qr',
  '/share-files-online': 'send', '/large-file-transfer': 'send',
  '/view-only-file-sharing': 'private', '/password-protected-pdf': 'private', '/secure-zip': 'private'
};
