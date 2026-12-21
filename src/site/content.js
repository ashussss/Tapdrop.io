// All marketing copy and page data for Tapdrop lives here, so the prerenderer,
// sitemap and llms.txt are generated from the same source as the UI.

// Set VITE_SITE_URL in Vercel (e.g. https://tapdrop.io) when the custom domain is live.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://tapdrop-dusky.vercel.app').replace(/\/$/, '');
export const BRAND = 'Tapdrop';
export const TAGLINE = 'Drop any file, get a link anyone can open in one tap.';
export const UPDATED = '2026-12-13';
export const SUPPORT_EMAIL = 'hello@tapdrop.io';

export const PLANS = {
  free: { name: 'Free', price: 0, storage: '1 GB', perFile: '100 MB' },
  monthly: { name: 'Pro Monthly', price: 4, storage: '10 GB', perFile: '100 MB' },
  yearly: { name: 'Pro Yearly', price: 29, perMonth: 2.42, storage: '10 GB', perFile: '100 MB' },
  lifetime: { name: 'Lifetime', price: 49, storage: '10 GB', perFile: '100 MB' }
};

// Facts that AI answer engines can quote. Keep them true.
export const FACTS = [
  'Tapdrop turns any file (PDF, image, video, audio, document, spreadsheet, code, ZIP) into a short shareable link.',
  'People who open a Tapdrop link do not need an account or an app; files preview in the browser.',
  'Every plan, including Free, includes custom link names, password protection, expiry dates, view limits, QR codes and view tracking.',
  'The Free plan costs $0, needs no card and includes 1 GB of storage.',
  'Tapdrop Pro costs $4 per month or $29 per year (about $2.42 per month); Lifetime is a one-time $49. Paid plans come with 10 GB of storage and files up to 100 MB each.',
  'Tapdrop does not compress photos or videos; viewers get the original file.',
  'Several photos can be shared as one album link with a QR code, which suits weddings, events and classes.',
  'A shared file can be replaced later while the link stays the same.',
  'Voice notes can be recorded in the browser and shared as a link.'
];

export const STEPS = [
  { t: 'Drop your files', d: 'Drag them in, pick them, paste a screenshot with Ctrl+V, or record a voice note right in the browser.' },
  { t: 'Set the rules (optional)', d: 'Pick a link name, add a password, choose when it expires or how many opens it allows.' },
  { t: 'Send the link or the QR', d: 'Copy the link into WhatsApp, email or Slack, or print the QR. You see every open in your dashboard.' }
];

export const CONTROLS = [
  { id: 'name', title: 'Your own link name', d: 'Swap the random code for something people recognise, like /d/acme-proposal.', demo: 'tapdrop.io/d/acme-proposal' },
  { id: 'password', title: 'Password lock', d: 'Only people with the password see the file. Everyone else gets a lock screen.', demo: '••••••••' },
  { id: 'expiry', title: 'Expiry and open limits', d: 'Let a link die after a date, or after it has been opened a set number of times.', demo: 'Expires in 7 days · 25 opens max' },
  { id: 'qr', title: 'QR code for every link', d: 'Each link comes with a print-ready QR, handy for menus, events and classrooms.', demo: 'QR ready to download' },
  { id: 'tracking', title: 'Know when it is opened', d: 'See how many times a link was opened and when the last open happened.', demo: '14 opens · last 2 min ago' }
];

export const SHARE_TABS = [
  { id: 'docs', label: 'Documents', blurb: 'Proposals, contracts, CVs and reports open as a clean page instead of an attachment someone has to download.', formats: ['PDF', 'DOCX', 'PPTX', 'TXT', 'MD'], to: '/pdf-to-link' },
  { id: 'photos', label: 'Photos', blurb: 'Full-resolution photo albums behind one link and one QR code. No compression, no app for guests.', formats: ['JPG', 'PNG', 'HEIC', 'WEBP', 'GIF'], to: '/image-to-link' },
  { id: 'media', label: 'Video & audio', blurb: 'Cuts, demos, podcasts and voice notes that play straight in the browser.', formats: ['MP4', 'MOV', 'WEBM', 'MP3', 'WAV'], to: '/video-to-link' },
  { id: 'sites', label: 'Web pages', blurb: 'Drop a single HTML file and get a live page, great for AI-generated mockups and landing pages.', formats: ['HTML'], to: '/html-hosting' },
  { id: 'data', label: 'Data & code', blurb: 'CSVs render as tables, JSON and code get monospace previews, ZIPs download in one tap.', formats: ['CSV', 'XLSX', 'JSON', 'JS', 'ZIP'], to: '/share-files-online' }
];

export const JOBS = [
  { t: 'Client proofs', d: 'Send a shoot as one album, see when the client opened it.', to: '/client-photo-proofs' },
  { t: 'Proposals that report back', d: 'Know the moment a quote or contract is read.', to: '/proposal-tracking' },
  { t: 'Pitch decks', d: 'Password-lock the deck, cut access after the round.', to: '/pitch-deck-link' },
  { t: 'Portfolios and CVs', d: 'One tidy link on your resume or LinkedIn.', to: '/resume-link' },
  { t: 'Class material', d: 'Notes and recordings behind a QR on the board.', to: '/class-photos' },
  { t: 'One-file web pages', d: 'Put an HTML page online without a hosting account.', to: '/html-hosting' }
];

export const AUDIENCES = [
  { t: 'Designers & studios', d: 'Share drafts and finals without Drive permissions or bounced attachments.' },
  { t: 'Photographers', d: 'Wedding and event albums in full quality, one QR for every guest.' },
  { t: 'Agencies & consultants', d: 'Reports and proposals with open tracking and expiry built in.' },
  { t: 'Teachers & trainers', d: 'Worksheets, slides and recordings students open on any phone.' }
];

export const SCENARIOS = [
  { who: 'Wedding photographer', what: 'Shares 300 originals with the couple through one album link and puts the QR on the thank-you card.' },
  { who: 'Freelance developer', what: 'Sends a build preview as a single HTML page and kills the link once the client signs off.' },
  { who: 'School teacher', what: 'Prints one QR on the board so every student opens the same worksheet on their phone.' }
];

export const HOME_FAQ = [
  { q: 'What is Tapdrop?', a: 'Tapdrop is a file-to-link service. You upload a file or a set of photos and get a short link (and a QR code) that anyone can open in their browser, with no account or app.' },
  { q: 'Can I see when someone opens my link?', a: 'Yes. Your dashboard shows the number of opens and the time of the last open for each link, on every plan including Free.' },
  { q: 'Do the people I send it to need an account?', a: 'No. Recipients just tap the link. Files preview in the browser and can be downloaded with one tap.' },
  { q: 'How do I share many photos as one link?', a: 'Choose the Album tab, drop all the photos at once and Tapdrop creates a single gallery link with a QR code.' },
  { q: 'Do links expire?', a: 'Only if you want them to. You can set an expiry date or a maximum number of opens; otherwise the link stays live while your account does.' },
  { q: 'Are my files private?', a: 'Links use random, hard-to-guess codes and are not listed anywhere. Add a password for anything sensitive, and delete a link at any time from your dashboard.' },
  { q: 'Does Tapdrop compress photos or videos?', a: 'No. People receive the exact file you uploaded, at full resolution.' },
  { q: 'Which file types work?', a: 'Any file can be shared. PDFs, images, video, audio, text, code, JSON, CSV and single-file HTML preview in the browser; everything else downloads in one tap.' },
  { q: 'Can I change the file after I have shared the link?', a: 'Yes. Replace the file or add more photos from the dashboard and the link stays exactly the same.' },
  { q: 'How is Tapdrop different from WeTransfer or Google Drive?', a: 'Tapdrop links preview in the browser instead of forcing a download, never ask viewers to sign in, and come with passwords, expiry, open limits, QR codes and open tracking on the free plan.' },
  { q: 'How much does Tapdrop cost?', a: 'Free is $0 with 1 GB of storage. Pro is $4 a month or $29 a year, and Lifetime is a one-time $49. Paid plans include 10 GB of storage and files up to 100 MB.' },
  { q: 'Can I record a voice note and share it?', a: 'Yes. Open the Voice tab, hit record, and Tapdrop turns the recording into a link that plays in any browser.' }
];

const STD_FAQ = (thing) => [
  { q: `Is it free to turn a ${thing} into a link?`, a: `Yes. The Free plan shares a ${thing} up to 100 MB with no card, within 1 GB of free storage. Pro raises storage to 10 GB.` },
  { q: `Does the person opening my ${thing} need an account?`, a: 'No. They tap the link and it opens in the browser on any phone or computer.' },
  { q: `Can I password-protect the ${thing}?`, a: 'Yes. Add a password while uploading or later from the dashboard. Free plan included.' },
  { q: `Can I update the ${thing} without sending a new link?`, a: 'Yes. Replace the file from your dashboard and the link stays the same.' },
  { q: `Will I know if my ${thing} was opened?`, a: 'Yes. Each link shows its number of opens and the last time it was opened.' }
];

// Landing pages. kind: tool | usecase | compare | hosting
export const PAGES = [
  // ---- Tools ----
  { path: '/pdf-to-link', kind: 'tool', nav: 'PDF to link', title: 'PDF to Link: Share a PDF as a Link in Seconds', h1: 'Turn a PDF into a link', sub: 'Upload a PDF and get a short link that opens in any browser. Free 1 GB of storage, password and open tracking included.', answer: 'To turn a PDF into a link, drop the PDF on Tapdrop, wait a few seconds for the upload, then copy the link (or QR code) it gives you. Anyone who taps it reads the PDF in their browser without signing up.', points: ['Opens inline on phones and laptops', 'Password and expiry on every plan', 'Swap the PDF later, keep the link'], faqThing: 'PDF', accept: '.pdf' },
  { path: '/image-to-link', kind: 'tool', nav: 'Image to link', title: 'Image to Link: Turn Photos into a Shareable URL', h1: 'Turn an image into a link', sub: 'One photo or a whole album, uploaded in full quality and shared as one link with a QR code.', answer: 'To turn an image into a link, drop the photo (or several photos) on Tapdrop and copy the link it returns. Multiple photos become a single album link. Images are never compressed.', points: ['Full resolution, no compression', 'Albums with a single QR', 'Paste screenshots with Ctrl+V'], faqThing: 'photo', accept: 'image/*' },
  { path: '/video-to-link', kind: 'tool', nav: 'Video to link', title: 'Video to Link: Share Big Videos Without Attachments', h1: 'Turn a video into a link', sub: 'Upload an MP4 or MOV and send a link that streams in the browser. No email size limits, no downloads needed.', answer: 'To turn a video into a link, upload the video file to Tapdrop and share the link it creates. The video plays in the browser; viewers can also download the original.', points: ['Streams in any browser', 'Up to 100 MB per file', 'See how often it was watched'], faqThing: 'video', accept: 'video/*' },
  { path: '/audio-to-link', kind: 'tool', nav: 'Audio to link', title: 'Audio to Link: Share MP3, WAV and Songs as a Link', h1: 'Turn audio into a link', sub: 'Demos, podcasts, mixes and AI-generated songs that play in one tap, with a QR for posters and cards.', answer: 'To share audio as a link, upload the MP3, WAV or M4A to Tapdrop and copy the link. It plays in the browser player on any device.', points: ['Built-in browser player', 'QR code for print', 'Lossless WAV stays lossless'], faqThing: 'audio file', accept: 'audio/*' },
  { path: '/voice-memo-to-link', kind: 'tool', nav: 'Voice memo to link', title: 'Voice Memo to Link: Record and Share a Voice Note', h1: 'Record a voice note, send a link', sub: 'Hit record in your browser, stop, and share. No app, no upload step, no account needed for listeners.', answer: 'Open Tapdrop, choose the Voice tab, press record and then stop. Tapdrop saves the recording and gives you a link that plays in any browser.', points: ['Records in the browser', 'Works on phone and desktop', 'Lock it with a password'], faqThing: 'voice memo', tab: 'voice' },
  { path: '/zip-to-link', kind: 'tool', nav: 'ZIP to link', title: 'ZIP to Link: Share a Folder as One Download Link', h1: 'Share a ZIP as a link', sub: 'Bundle a folder, upload the ZIP and send one link that downloads everything in one tap.', answer: 'Compress the folder into a ZIP, upload it to Tapdrop and share the link. Recipients download the ZIP directly; no account required.', points: ['One-tap download', 'Up to 100 MB per file', 'Expiry for sensitive bundles'], faqThing: 'ZIP file', accept: '.zip,.rar,.7z' },
  { path: '/word-to-link', kind: 'tool', nav: 'Word to link', title: 'Word to Link: Share a DOCX File as a Link', h1: 'Share a Word document as a link', sub: 'Send a DOCX as a link instead of an attachment, with open tracking and a password if you need it.', answer: 'Upload the .docx file to Tapdrop and copy the link. Readers can download the document in one tap. For an in-browser preview, export the document as PDF first.', points: ['No email attachment limits', 'Know when it is opened', 'Replace with a newer draft anytime'], faqThing: 'Word document', accept: '.doc,.docx' },
  { path: '/excel-to-link', kind: 'tool', nav: 'Excel to link', title: 'Excel to Link: Share a Spreadsheet as a Link', h1: 'Share a spreadsheet as a link', sub: 'Excel and CSV files shared by link. CSVs preview as a table right in the browser.', answer: 'Upload the XLSX or CSV to Tapdrop and copy the link. CSV files show as a table in the browser; XLSX files download in one tap.', points: ['CSV renders as a table', 'Password-protect financials', 'Track who opened it'], faqThing: 'spreadsheet', accept: '.xls,.xlsx,.csv' },
  { path: '/share-files-online', kind: 'tool', nav: 'Share files online', title: 'Share Files Online with a Link: Free, No Sign-up to View', h1: 'Share any file online with a link', sub: 'Whatever the format, Tapdrop gives it a short link and a QR. Previews where it can, one-tap download where it cannot.', answer: 'To share a file online, upload it to Tapdrop and send the link it gives you. Recipients open it in the browser without creating an account.', points: ['Any format accepted', 'Previews for 40+ types', 'Links you control'], faqThing: 'file' },
  { path: '/large-file-transfer', kind: 'tool', nav: 'Send large files', title: 'Send Large Files Free: Links Instead of Attachments', h1: 'Send large files with a link', sub: 'Email caps attachments around 25 MB. Upload once to Tapdrop and send a link to files up to 100 MB.', answer: 'Upload the large file to Tapdrop (up to 100 MB per file) and paste the link into your email or chat. The recipient downloads it straight from the link.', points: ['Up to 100 MB per file', 'No recipient sign-up', 'Expiry and open limits'], faqThing: 'large file' },
  { path: '/view-only-file-sharing', kind: 'tool', nav: 'View-only sharing', title: 'View-Only File Sharing with Passwords and Expiry', h1: 'Share files people can view, on your terms', sub: 'Previews in the browser, a password gate, and a link that switches off when you say so.', answer: 'Upload the file to Tapdrop, set a password and an expiry date or open limit, and share the link. When the date passes or the limit is hit, the link stops working.', points: ['Password gate', 'Auto-expiry', 'Open limits'], faqThing: 'file' },
  { path: '/qr-code-generator', kind: 'tool', nav: 'QR code generator', title: 'Free QR Code Generator for Links and Files', h1: 'Free QR code generator', sub: 'Paste any URL or text and download a sharp QR code as PNG. Or upload a file and get a QR that opens it.', answer: 'Type or paste a URL into the box on this page and Tapdrop draws the QR code instantly; download it as a PNG. To make a QR that opens a file, upload the file and use the QR on its link page.', points: ['Free, no watermark', 'PNG download', 'Works for files too'], faqThing: 'file', qrTool: true },
  { path: '/menu-qr-code', kind: 'tool', nav: 'Menu QR code', title: 'Menu QR Code: Put Your PDF Menu on a QR', h1: 'Put your menu on a QR code', sub: 'Upload the menu PDF, print the QR, and update the menu later without reprinting.', answer: 'Upload your menu as a PDF or image to Tapdrop, download the QR code from the link page and print it. When prices change, replace the file in the dashboard; the QR keeps working.', points: ['Same QR after menu updates', 'Opens on any phone camera', 'See how many guests scanned'], faqThing: 'menu', accept: '.pdf,image/*' },
  { path: '/proposal-tracking', kind: 'usecase', nav: 'Proposal tracking', title: 'Proposal Tracking: Know When Your Quote Is Opened', h1: 'Proposals that tell you they were read', sub: 'Send quotes and contracts as a Tapdrop link and see each open, so you follow up at the right moment.', answer: 'Upload the proposal PDF to Tapdrop, give it a clear link name and send it. The dashboard shows how many times it was opened and when, so you know when to follow up.', points: ['Open count and last open time', 'Lock with a password', 'Expire the offer automatically'], faqThing: 'proposal', accept: '.pdf' },
  { path: '/html-hosting', kind: 'hosting', nav: 'HTML hosting', title: 'Free HTML Hosting: Put an HTML File Online in Seconds', h1: 'Put an HTML page online in seconds', sub: 'Drop a single .html file, made by you or by an AI assistant, and get a live link. No servers, no deploy pipeline.', answer: 'Save your page as one .html file (inline CSS and JS), drop it on Tapdrop and open the link. The page renders live in a sandboxed frame.', points: ['Single-file HTML pages', 'Perfect for AI-made mockups', 'Password-protect previews'], faqThing: 'HTML page', accept: '.html,.htm' },

  // ---- Use cases ----
  { path: '/wedding-photos', kind: 'usecase', nav: 'Wedding photos', title: 'Share Wedding Photos with One Link and a QR Code', h1: 'Every wedding photo, one link', sub: 'Collect the best shots into one album, print the QR on the table cards, and let guests save originals.', answer: 'Create an album on Tapdrop with all the wedding photos, then share the link or print its QR. Guests open the gallery on their phones and save full-resolution photos without an app.', points: ['Full-quality originals', 'One QR for every guest', 'Password for private albums'], faqThing: 'wedding album', tab: 'album' },
  { path: '/event-photos', kind: 'usecase', nav: 'Event photos', title: 'Event Photo Sharing: One Album Link for Everyone', h1: 'Event photos everyone can grab', sub: 'Conferences, parties and meetups: one album link instead of a hundred WhatsApp forwards.', answer: 'Upload the event photos as a Tapdrop album and share one link or QR with attendees. They view and download in the browser.', points: ['No app for attendees', 'Add photos later, same link', 'Open tracking'], faqThing: 'event album', tab: 'album' },
  { path: '/family-photos', kind: 'usecase', nav: 'Family photos', title: 'Share Photos with Family Without Losing Quality', h1: 'Family photos without the blur', sub: 'Chat apps shrink your photos. Tapdrop sends the real file, so grandparents can print them.', answer: 'Drop the photos into a Tapdrop album and send the link in your family group. Everyone gets the original, uncompressed photos.', points: ['No compression', 'Works for any phone', 'Private by password'], faqThing: 'photo album', tab: 'album' },
  { path: '/client-photo-proofs', kind: 'usecase', nav: 'Client proofs', title: 'Client Photo Proofs: Send Galleries Clients Love', h1: 'Proof galleries that look the part', sub: 'Send a clean gallery link to clients, protected by a password, and see when they opened it.', answer: 'Upload the proof set as an album, add a password and an expiry, then send the link to the client. Track the opens from your dashboard.', points: ['Branded-free clean viewer', 'Password and expiry', 'Know when they looked'], faqThing: 'proof gallery', tab: 'album' },
  { path: '/class-photos', kind: 'usecase', nav: 'Class photos', title: 'Share Class Photos and Notes with a QR Code', h1: 'Class photos and notes on one QR', sub: 'Put the QR on the board or the newsletter. Parents and students open it on any phone.', answer: 'Upload the class photos or notes to Tapdrop, then show or print the QR code. Students and parents scan it to open everything in their browser.', points: ['QR for the board', 'No student accounts', 'Expire at the end of term'], faqThing: 'class album', tab: 'album' },
  { path: '/property-listing-link', kind: 'usecase', nav: 'Property listings', title: 'Property Listing Link: Photos, Floor Plans and Video', h1: 'One link per property', sub: 'Photos, floor plan PDF and walkthrough video in a single link buyers can open from a portal or a sign.', answer: 'Upload the listing photos, floor plan and video together as one Tapdrop album and share the link or print the QR on the sign board.', points: ['Mix photos, PDF and video', 'QR for sign boards', 'See buyer interest'], faqThing: 'listing', tab: 'album' },
  { path: '/product-catalogue-link', kind: 'usecase', nav: 'Product catalogue', title: 'Product Catalogue Link: Share Your Catalogue as a PDF Link', h1: 'Your catalogue, always current', sub: 'Share the catalogue PDF once and replace it each season; customers keep the same link.', answer: 'Upload the catalogue PDF to Tapdrop and share the link. When you publish a new version, replace the file in the dashboard and the link keeps working.', points: ['Update without new links', 'QR for packaging', 'Track opens by link'], faqThing: 'catalogue', accept: '.pdf' },
  { path: '/pitch-deck-link', kind: 'usecase', nav: 'Pitch decks', title: 'Share a Pitch Deck Securely with a Link', h1: 'Pitch decks with a kill switch', sub: 'Password-protect the deck, see when investors open it, and expire access after the round.', answer: 'Export the deck as PDF, upload it to Tapdrop with a password and expiry, and send the link to investors. Opens show up in your dashboard.', points: ['Password and expiry', 'Open tracking', 'Update the deck, same link'], faqThing: 'pitch deck', accept: '.pdf,.ppt,.pptx' },
  { path: '/resume-link', kind: 'usecase', nav: 'Resume link', title: 'Resume Link: Put Your CV Behind a Short Link', h1: 'A resume link recruiters can open', sub: 'A short, named link to your CV for LinkedIn, email signatures and job portals.', answer: 'Upload your CV as a PDF, set a custom link name like /d/your-name-cv and share it. Replace the PDF whenever you update your resume.', points: ['Custom link name', 'Always the latest version', 'Know when recruiters look'], faqThing: 'resume', accept: '.pdf,.doc,.docx' },
  { path: '/portfolio-link', kind: 'usecase', nav: 'Portfolio link', title: 'Portfolio Link: Share Your Work in One Link', h1: 'Your portfolio in one link', sub: 'Images, PDFs or a single-page HTML portfolio, shared in one tidy link.', answer: 'Upload your portfolio PDF, an album of work, or an HTML page to Tapdrop and share the link with clients or on social bios.', points: ['Albums or PDF', 'Custom link name', 'Open tracking'], faqThing: 'portfolio' },

  // ---- Compare ----
  { path: '/wetransfer-alternative', kind: 'compare', nav: 'vs WeTransfer', rival: 'WeTransfer', title: 'WeTransfer Alternative with Previews, Passwords and Tracking', h1: 'A WeTransfer alternative for files people actually open', sub: 'Transfer services are built for one-off downloads. Tapdrop links preview in the browser, stay live as long as you want and report opens.', answer: 'If you want recipients to view a file in the browser rather than download a transfer, and you want passwords, open limits and open tracking on a free plan, Tapdrop is a good WeTransfer alternative.', points: ['Browser previews', 'You decide when links expire', 'Free password and tracking'], faqThing: 'file' },
  { path: '/google-drive-alternative', kind: 'compare', nav: 'vs Google Drive', rival: 'Google Drive', title: 'Google Drive Alternative for Sharing Files by Link', h1: 'Sharing without the permissions dance', sub: 'No "request access" emails. Tapdrop links open for whoever you send them to, with a password if you need one.', answer: 'Tapdrop is simpler than Drive for one-off sharing: there are no sharing settings or Google accounts involved, links can expire or be locked with a password, and you can see open counts.', points: ['No Google account for viewers', 'No access requests', 'Expiry and open limits'], faqThing: 'file' },
  { path: '/dropbox-alternative', kind: 'compare', nav: 'vs Dropbox', rival: 'Dropbox', title: 'Dropbox Alternative for Quick File Links', h1: 'A lighter Dropbox alternative for sending files', sub: 'When you just need to send a file, you do not need a sync folder. Drop, get a link, done.', answer: 'For sending individual files or albums by link, Tapdrop is quicker than a sync product: nothing to install, viewers never see sign-up prompts, and every link has passwords, expiry and tracking.', points: ['Nothing to install', 'Clean viewer, no upsells to viewers', 'QR codes built in'], faqThing: 'file' },
  { path: '/docsend-alternative', kind: 'compare', nav: 'vs DocSend', rival: 'DocSend', title: 'DocSend Alternative: Track Document Opens for Free', h1: 'Document tracking without enterprise pricing', sub: 'Open tracking, passwords and expiry for decks and proposals, from $0.', answer: 'Tapdrop covers the core of document tracking (open counts, last open time, passwords, expiry) on its free plan, which makes it a budget-friendly DocSend alternative for freelancers and small teams.', points: ['Open tracking on Free', 'Passwords and expiry', 'Pro from $2.42/month yearly'], faqThing: 'document', accept: '.pdf' }
];

export const USE_CASE_PAGES = PAGES.filter((p) => p.kind === 'usecase');
export const TOOL_PAGES = PAGES.filter((p) => p.kind === 'tool' || p.kind === 'hosting');
export const COMPARE_PAGES = PAGES.filter((p) => p.kind === 'compare');
export const questionFor = (p) =>
  p.kind === 'compare' ? `Is Tapdrop a good ${p.rival} alternative?`
  : p.qrTool ? 'How do I make a QR code for free?'
  : p.kind === 'usecase' ? `How do I use Tapdrop for ${p.nav.toLowerCase()}?`
  : `How do I ${p.h1.charAt(0).toLowerCase() + p.h1.slice(1).replace(/\.$/, '')}?`;
export const pageFaq = (p) => STD_FAQ(p.faqThing || 'file');

export const LEGAL = {
  '/terms': { title: 'Terms of Service', body: [
    ['Using Tapdrop', 'By uploading files or opening Tapdrop links you agree to these terms. You must be old enough to form a binding contract where you live.'],
    ['Your content', 'You keep ownership of everything you upload. You give Tapdrop the limited permission needed to store your files and show them to people who open your links.'],
    ['What you may not upload', 'Anything illegal, anything that infringes someone else\'s rights, malware, and anything listed in our Acceptable Use Policy. We may remove links that break these rules.'],
    ['Plans and payment', 'Paid plans renew until cancelled. You can cancel at any time and keep Pro until the end of the period you paid for.'],
    ['Availability', 'We work hard to keep links online but provide the service as is, without guarantees of uninterrupted availability.'],
    ['Contact', `Questions about these terms: ${SUPPORT_EMAIL}.`]
  ] },
  '/privacy': { title: 'Privacy Policy', body: [
    ['What we collect', 'Your email address when you sign up, the files you upload, link settings, and basic open counts (number and time of opens). We do not sell personal data.'],
    ['How we use it', 'To store and deliver your files, to show you analytics for your own links, to keep the service secure and to contact you about your account.'],
    ['Viewers', 'People opening a link are counted as an open. We do not ask viewers for accounts or personal details.'],
    ['Storage', 'Files are stored with our cloud infrastructure provider. Deleting a link deletes its files.'],
    ['Your rights', `You can export or delete your data at any time. Write to ${SUPPORT_EMAIL}.`]
  ] },
  '/cookies': { title: 'Cookie Policy', body: [
    ['Essential storage', 'We use browser storage to keep you signed in, remember your cookie choice and keep links you created as a guest.'],
    ['Analytics', 'Optional analytics are only enabled if you accept them in the cookie banner.'],
    ['Changing your choice', 'Use the Cookie settings link in the footer to change your choice at any time.']
  ] },
  '/refunds': { title: 'Refund Policy', body: [
    ['14-day refund', 'If Pro is not right for you, ask for a refund within 14 days of your first payment and we will refund it in full.'],
    ['Renewals', 'Renewal payments can be refunded within 7 days if the account has not been used since the renewal.'],
    ['How to ask', `Email ${SUPPORT_EMAIL} from the address on your account.`]
  ] },
  '/acceptable-use': { title: 'Acceptable Use Policy', body: [
    ['Not allowed', 'Malware, phishing pages, illegal content, content that sexualises minors, non-consensual intimate imagery, harassment, and material that infringes copyright.'],
    ['Enforcement', 'We remove violating links and may close accounts. Serious cases are reported to the relevant authorities.'],
    ['Reporting', 'Use the Report abuse page to flag a link.']
  ] },
  '/dmca': { title: 'Copyright & DMCA', body: [
    ['Notices', `Send copyright notices to ${SUPPORT_EMAIL} with the link, the work you own, and a statement that you are authorised to act.`],
    ['Counter-notices', 'If your link was removed by mistake you may send a counter-notice to the same address.']
  ] },
  '/abuse': { title: 'Report Abuse', body: [
    ['Report a link', `Email ${SUPPORT_EMAIL} with the full Tapdrop link and what is wrong with it. We review reports quickly and act on clear violations.`],
    ['Urgent safety issues', 'For child safety or intimate imagery reports, put URGENT in the subject line; these are handled first.']
  ] },
  '/security': { title: 'Security', body: [
    ['Transport', 'Every page and file is served over HTTPS.'],
    ['Links', 'Link codes are random and unlisted. Passwords are stored as salted hashes, never in plain text.'],
    ['Responsible disclosure', `Found a vulnerability? Email ${SUPPORT_EMAIL}; we will respond within 72 hours.`]
  ] }
};

export const FOOTER = [
  { h: 'Use cases', links: USE_CASE_PAGES.map((p) => [p.nav, p.path]).concat([['All use cases', '/use-cases']]) },
  { h: 'Tools', links: TOOL_PAGES.map((p) => [p.nav, p.path]).concat([['All tools', '/tools']]) },
  { h: 'Compare', links: COMPARE_PAGES.map((p) => [p.nav, p.path]).concat([['All comparisons', '/compare']]) },
  { h: 'Company', links: [['Pricing', '/pricing'], ['FAQ', '/faq'], ['About', '/about'], ['Contact', '/contact'], ['Send a secret', '/secret'], ['API & AI assistants', '/docs/developers'], ['Classic Studio', '/studio']] },
  { h: 'Legal', links: Object.entries(LEGAL).map(([k, v]) => [v.title.replace(' Policy', '').replace(' of Service', ''), k]) }
];

// ---------- Send a Secret (/secret) ----------
// Copy rule: simple enough for a 10-year-old, a little playful, always true.
export const SECRET = {
  title: 'Send a Secret Message: Disappears After Reading | Tapdrop',
  desc: 'Send a secret message or small file that self-destructs after one read. Locked in your browser, free, no sign-up. A simple PrivNote alternative.',
  image: '/og-secret.png',
  steps: [
    { t: 'Type your secret', d: 'Write a message. You can add a small file too, like a photo or a PDF.' },
    { t: 'Get a secret link', d: 'Your browser locks the message with a secret code. The key to open it lives only inside the link.' },
    { t: 'They read it once', d: 'Your friend opens the link, reads the secret, and then it is deleted forever. Poof.' }
  ],
  safety: [
    { t: 'Locked before it leaves you', d: 'Your message is scrambled with AES-256, the same kind of lock banks use, right on your phone or computer.' },
    { t: 'We never get the key', d: 'The key is the last part of the link, after the # sign. Browsers never send that part to any server, so we only ever hold a locked box.' },
    { t: 'One read, then gone', d: 'The moment someone opens it, the locked box is deleted from our servers. Nobody can open it a second time.' },
    { t: 'Self-destruct timer', d: 'Nobody opened it? It stops working after 1 hour, 1 day or 7 days. You pick.' }
  ],
  audiences: [
    { t: 'Families', d: 'Send the Wi-Fi password or a streaming login to mom without it sitting in the family chat forever.' },
    { t: 'Friends', d: 'Share a surprise party plan, a gift idea or a note you would rather not leave lying around.' },
    { t: 'Developers & teams', d: 'Hand an API key or a server password to a teammate without pasting it into Slack history.' },
    { t: 'Freelancers & small shops', d: 'Send a client their login details or bank details once, then let the message vanish.' }
  ],
  uses: [
    { t: 'Wi-Fi password for a guest', d: 'They connect, the password disappears from the chat.' },
    { t: 'Door or locker code', d: 'Let a friend or a delivery person in without leaving the code in writing.' },
    { t: 'Login for a client', d: 'Send the username and password once instead of in a long email thread.' },
    { t: 'API key for a teammate', d: 'No more secrets stuck in chat history or tickets.' },
    { t: 'Bank or ID number', d: 'Share a number with family without it living in your messages forever.' },
    { t: 'A note just for them', d: 'A confession, a surprise, or a joke that should not stay around.' }
  ],
  faq: [
    { q: 'What is Send a Secret?', a: 'It is a free Tapdrop tool. You type a message (or add a small file), get a link, and send it. The person who opens the link can read it one time. Then it is deleted forever.' },
    { q: 'Do I need an account?', a: 'No. Anyone can send a secret without signing up, and the person reading it does not need an account either.' },
    { q: 'Can Tapdrop read my secret?', a: 'No. Your browser locks the message with AES-256-GCM before it is sent. The key stays in the part of the link after the # sign, which browsers never send to servers. We only store the locked version, and we delete it after one read.' },
    { q: 'What happens if nobody opens it?', a: 'You choose a timer when you make it: 1 hour, 1 day or 7 days. After that the link stops working and the secret can never be opened.' },
    { q: 'I opened my own link to test it. Is it gone?', a: 'Yes. Every link opens only once, even for you. Just make a new one. It takes a few seconds.' },
    { q: 'Will a WhatsApp or Slack link preview use up the read?', a: 'No. The secret only opens when a person taps "Show me the secret" on the page, so chat apps checking the link do not burn it.' },
    { q: 'Can I send a file?', a: 'Yes, small ones. You can attach one file up to 600 KB, like a photo, a PDF or a text file. It is locked the same way as the message.' },
    { q: 'Can the other person save or screenshot it?', a: 'Yes, nobody can stop a screenshot or a copy. Only send secrets to people you trust.' },
    { q: 'Is this a PrivNote alternative?', a: 'Yes. It works like PrivNote: one link, one read, then it self-destructs. Tapdrop also locks the message inside your browser, lets you attach a small file and needs no sign-up.' }
  ]
};

// Static pages for prerender + sitemap
export const STATIC_ROUTES = [
  { path: '/', title: 'Tapdrop: Turn Any File into a Shareable Link in Seconds', desc: 'Drop a PDF, photo, video, audio or any file and get a short link and QR code anyone can open without an app. Passwords, expiry and open tracking free.' },
  { path: '/pricing', title: 'Tapdrop Pricing: Free, Pro $4/mo, Lifetime $49', desc: 'Start free with 1 GB and every sharing control. Pro gives you 10 GB of storage for $4/month, $29/year or $49 once.' },
  { path: '/faq', title: 'Tapdrop FAQ: File Links, Privacy, Limits and Pricing', desc: 'Answers about sharing files as links with Tapdrop: privacy, expiry, file types, size limits, tracking and pricing.' },
  { path: '/about', title: 'About Tapdrop', desc: 'Tapdrop is a file-to-link sharing service built for people who send work: designers, photographers, consultants and teachers.' },
  { path: '/contact', title: 'Contact Tapdrop', desc: 'Get help with Tapdrop links, billing or abuse reports.' },
  { path: '/use-cases', title: 'Tapdrop Use Cases: Photos, Proposals, Decks and More', desc: 'How people use Tapdrop file links: wedding albums, client proofs, proposals, pitch decks, resumes and class material.' },
  { path: '/tools', title: 'Free File-to-Link Tools by Tapdrop', desc: 'Turn PDFs, images, videos, audio, ZIPs and HTML into shareable links, plus a free QR code generator.' },
  { path: '/secret', title: SECRET.title, desc: SECRET.desc, image: SECRET.image },
  { path: '/compare', title: 'Tapdrop Compared: WeTransfer, Drive, Dropbox, DocSend', desc: 'How Tapdrop compares with popular file sharing tools for sending files by link.' },
  { path: '/docs/developers', title: 'Tapdrop for Developers and AI Assistants', desc: 'Use Tapdrop from Claude, ChatGPT, Cursor and scripts: share files and HTML pages as links programmatically.' },
  { path: '/login', title: 'Log in to Tapdrop', desc: 'Log in to manage your Tapdrop links.', noindex: true },
  { path: '/signup', title: 'Create a free Tapdrop account', desc: 'Sign up free and start sharing files as links.' }
];
