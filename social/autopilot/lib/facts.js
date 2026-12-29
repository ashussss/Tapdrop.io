// The only things the writer may claim about Tapdrop. Copied from src/site/content.js; keep the two in step.
export const FACTS = [
  'Tapdrop turns any file into a link and a QR code at https://tapdrop.me.',
  'You can replace the file later. The same link and the same printed QR code then open the new version.',
  'After a swap, people who open the link see a "latest version" stamp with the date and time.',
  'Links have no built-in countdown. They stay up until the owner deletes them, or sets an end date or a cap on opens.',
  'The person opening a link needs no account and never sees the sender\'s name or email address.',
  'PDF, images, video, audio, Office files, CSV, JSON, code, HTML and ZIP are accepted. Most open in the browser.',
  'The Free plan is $0 with no card: 1 GB of space, files up to 100 MB each.',
  'Pro is $4 a month or $29 a year. Lifetime is $49 once. Paid plans hold 10 GB; the 100 MB per file limit is the same.',
  'Passwords, end dates, open caps, QR codes, open counts and custom link names are on every plan, Free included.',
  'The open count shows how many times a link was opened and when it was last opened. It does not show who opened it.',
  'Photos and videos are never recompressed. Several photos can sit behind one link, and more can be added later.',
  'A link can work for one download only, or for a chosen number of downloads, or stay locked until a date and time.',
  'A file request link lets other people send you files without an account.',
  'Sellers in India can put a rupee price on a file and be paid to their UPI ID. The fee is 8% of each sale.',
  'Tapdrop is the wrong tool for single files over 100 MB, writing a document together, or syncing folders.'
];

export const PAGES = {
  'file-sharing': 'https://tapdrop.me/large-file-transfer',
  qr: 'https://tapdrop.me/menu-qr-code',
  privacy: 'https://tapdrop.me/features/burn-link',
  freelance: 'https://tapdrop.me/proposal-tracking',
  jobs: 'https://tapdrop.me/resume-link',
  photos: 'https://tapdrop.me/client-photo-proofs',
  chat: 'https://tapdrop.me',
  creators: 'https://tapdrop.me/pricing',
  product: 'https://tapdrop.me'
};

// General knowledge the writer may use in "know" posts. Only well established things belong here.
export const KNOWLEDGE = [
  'QR codes were invented in 1994 by Denso Wave, a company in Japan.',
  'A QR code made with the highest error correction can still scan with about 30% of it damaged.',
  'A printed QR code needs a blank margin around it, or phones struggle to read it.',
  'A QR code that holds a link can lead to new content later if whatever sits behind the link changes. A QR code that holds the text itself can never change.',
  'Gmail lets you attach up to 25 MB. Anything bigger goes as a Drive link.',
  'An email attachment grows by about a third while it travels, because of how email encodes files.',
  'Phone photos can carry the place where they were taken, hidden inside the file.',
  'Drawing a black box over text in a PDF can leave the text underneath still selectable.',
  'Adobe introduced the PDF in 1993.',
  'A .docx file is really a ZIP folder. Rename a copy to .zip and you can open it.',
  'Zipping a JPG photo or an MP4 video barely makes it smaller, because it is already compressed.',
  'Anyone who has a shared link can usually forward it, so end dates and passwords matter.'
];
