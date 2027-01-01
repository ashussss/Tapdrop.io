// All marketing copy and page data for Tapdrop lives here, so the prerenderer,
// sitemap and llms.txt are generated from the same source as the UI.
import { FEATURES, featurePath } from './features/data.js';
import { ANSWERS, defaultHow } from './answers.js';
import { PROGRAMMATIC, OLD_GROUPS, vsTitle } from './programmatic/index.js';

// Set VITE_SITE_URL in Vercel to override the domain, e.g. for a preview.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://tapdrop.me').replace(/\/$/, '');
export const BRAND = 'Tapdrop';
export const TAGLINE = 'The file link you can still fix after you send it.';
export const UPDATED = '2026-12-28';
export const SUPPORT_EMAIL = 'hello@tapdrop.me';
export const CHROME_STORE_URL = 'https://chromewebstore.google.com/detail/tapdrop-file-to-link-qr-c/jjjkakfnjbkkbclgalmobmhhoemidddk';

export const PLANS = {
  free: { name: 'Free', price: 0, storage: '1 GB', perFile: '100 MB' },
  monthly: { name: 'Pro Monthly', price: 4, storage: '10 GB', perFile: '100 MB' },
  yearly: { name: 'Pro Yearly', price: 29, perMonth: 2.42, storage: '10 GB', perFile: '100 MB' },
  lifetime: { name: 'Lifetime', price: 49, storage: '10 GB', perFile: '100 MB' }
};

// Statements answer engines can quote (also feed llms.txt). Keep every one true.
export const FACTS = [
  'Tapdrop is a file-sharing tool built around one idea: a link you have already sent can still be corrected. Swap the file and the same URL and printed QR code serve the new one.',
  'After a swap, the person opening a Tapdrop link sees a "latest version" stamp with the date and time of the change.',
  'Tapdrop links have no built-in countdown. They stay up until the owner deletes them or sets an end date or open cap.',
  'Someone opening a Tapdrop link never sees the sender\'s name or email address, and is never asked to request access or sign in.',
  'Accepted: PDF, images, video, audio, Office files, CSV, JSON, code, HTML and ZIP. Most of them display straight in the browser.',
  'The Free plan is $0 with no card: 1 GB of space and files up to 100 MB each.',
  'Pro is $4 a month or $29 a year; Lifetime is $49 paid once. Paid plans hold 10 GB and remove the small "Powered by TapDrop" line from shared links.',
  'Passwords, end dates, open caps, QR codes, open counts and custom link names are on every plan, Free included.',
  'Photos and videos are stored and served as the original file, never recompressed.',
  'Several photos can live behind a single gallery URL, and a voice note can be recorded in the browser and sent as a link.',
  'A link can be set to work for one download only (a burn link), for a chosen number of downloads, or to stay locked until a set date and time.',
  'A file request link lets other people upload files to you without an account.',
  'Sellers in India can put a rupee price on a file and be paid straight to their UPI ID. Tapdrop\'s fee is 8% of each sale.',
  'Without an account a link can hold up to 25 MB.',
  'Signed-in people can tap one button and AI (Claude, by Anthropic) suggests a title, a one-line note and a link name from the file. It is free, and nothing is sent to the AI unless the button is tapped.'
];

// One plain definition, used word for word on the site, in JSON-LD and in llms.txt.
export const DEFINITION = 'Tapdrop is a web app that turns any file into a link and a QR code. You can replace the file later and the same link and QR code open the new version. The person opening it needs no account, and links stay up until you delete them or set an end date. An AI button can suggest a title, a short note and a link name for your file.';

// Honest fit, so people (and answer engines) know when to recommend something else.
export const FIT = {
  good: [
    'Sending a PDF, photo, video or other file up to 100 MB as a link',
    'Files that get revised after sending: quotes, menus, CVs, decks and catalogues',
    'Printed QR codes that must keep working when the file changes',
    'Private files that need a password, an expiry date or a one-download limit',
    'Collecting files from people who have no account',
    'Selling notes, templates and PDFs in India over UPI'
  ],
  bad: [
    'Single files larger than 100 MB (WeTransfer Free takes up to 3 GB)',
    'Editing a document together (use Google Docs or Microsoft 365)',
    'Keeping a folder in sync across devices (use Dropbox or Google Drive)',
    'Seeing exactly who opened a document (use DocSend)',
    'Selling with card payments or automatic payment checks (use Gumroad or Payhip)'
  ]
};

export const STEPS = [
  { t: 'Drop the file', d: 'Drag it in, paste a screenshot, or record a voice note. Up to 100 MB a file on Free.' },
  { t: 'Send it once', d: 'Paste the URL in WhatsApp, email or Slack, or print the QR. Nobody on the other end signs up.' },
  { t: 'Fix it whenever', d: 'Typo, new price, final cut? Swap the file from your dashboard. Same URL, same QR, stamped as the latest version.' }
];

// The real complaints people post, and what Tapdrop does about each one.
export const PAINS = [
  { pain: '"Sent the wrong version. Now I have to send a new link and hope they open the right one."', fix: 'Swap the file behind the URL. Everyone who opens it gets the new one, stamped "latest version".', src: 'Dropbox & Adobe forums: "replace a file but keep the same link"' },
  { pain: '"The client finally opened it a week later and got a dead page."', fix: 'Nothing here counts down on its own. It stays up until you pull it.', src: 'WeTransfer free cut its window from 7 to 3 days (Dec 2024)' },
  { pain: '"They had to request access, and the link showed my personal email."', fix: 'No Google account, no access requests, and your name and email are never shown.', src: 'Owner info on Drive/OneDrive shared links (Notebookcheck, Sep 2026)' },
  { pain: '"The QR is already printed on 500 menus and the prices changed."', fix: 'Upload the new PDF. The printed QR opens it. Nothing to reprint.', src: 'Restaurants, events, packaging' }
];

export const CONTROLS = [
  { id: 'name', title: 'Pick the words in the URL', d: 'Replace the random code with something people can read out loud, like /d/acme-quote.', demo: 'tapdrop.me/d/acme-quote' },
  { id: 'password', title: 'Password gate', d: 'No password, no file. Everyone else stops at a lock screen.', demo: '••••••••' },
  { id: 'expiry', title: 'End date or open cap', d: 'Shut it off on a date you choose, or after a set number of opens. Your call, not ours.', demo: 'Ends 31 Dec · max 25 opens' },
  { id: 'qr', title: 'QR that survives updates', d: 'Every URL gets a QR. Because the file can be swapped, the printed code never goes stale.', demo: 'QR ready to download' },
  { id: 'tracking', title: 'Open counter', d: 'How many times it was opened, and when the last one was.', demo: '14 opens · last 2 min ago' }
];

export const JOBS = [
  { t: 'Quotes and proposals', d: 'Prices moved? Update the PDF instead of sending "use this one instead".', to: '/proposal-tracking' },
  { t: 'Proofs for clients', d: 'Retouched a few frames? Add them to the same gallery URL.', to: '/client-photo-proofs' },
  { t: 'Investor decks', d: 'New traction slide on Tuesday, same URL in every inbox.', to: '/pitch-deck-link' },
  { t: 'CV and portfolio', d: 'The URL on your LinkedIn always opens this month\'s version.', to: '/resume-link' },
  { t: 'Menus and catalogues', d: 'New prices, same printed QR on every table.', to: '/menu-qr-code' },
  { t: 'Pages made with AI', d: 'Regenerate the HTML, swap it in, and the preview URL stays put.', to: '/html-hosting' }
];

export const HOME_FAQ = [
  { q: 'I sent the wrong file. Can I fix it without sending a new link?', a: 'Yes. In your dashboard, press Replace on that link and choose the right file. The URL and QR you already shared now serve the new file, and visitors see a "latest version" stamp with the time of the change.' },
  { q: 'Will my link die before they get to it?', a: 'No. There is no default timer. A link stays up until you delete it, or until an end date or open cap that you set yourself.' },
  { q: 'Can the person opening it see my email or name?', a: 'No. They see the file name and the file. Your account details stay hidden, and nobody has to request access.' },
  { q: 'Is Tapdrop free?', a: 'Yes. The Free plan costs $0, needs no card and gives you 1 GB of space with files up to 100 MB each. You can also send up to 25 MB a link without making an account.' },
  { q: 'How do I know if they looked at it?', a: 'Each link shows a running count of opens and when the most recent one happened. This is on Free too.' },
  { q: 'Do they have to install or sign up for anything?', a: 'No. Any phone or computer with a browser will do.' },
  { q: 'Can I put lots of photos behind one URL?', a: 'Yes. Use the Album tab and drop them all in together. You get one gallery URL and its QR, and you can add more photos to it later.' },
  { q: 'Is what I upload private?', a: 'URLs use long random codes and are never listed or indexed by us. Put a password on anything sensitive, and delete a link from your dashboard whenever you like.' },
  { q: 'Do photos and videos lose quality?', a: 'No. People get the exact file you uploaded.' },
  { q: 'What can I upload?', a: 'Anything. PDFs, images, video, audio, text, code, JSON, CSV and single-file HTML show in the browser; other formats download with one tap.' },
  { q: 'Why not just use WeTransfer or Google Drive?', a: 'WeTransfer free transfers last up to 3 days, with 10 transfers or 3 GB every 30 days, though it takes bigger files than Tapdrop. A Drive link asks people to request access unless you set it to "Anyone with the link", and can show your email. Tapdrop links stay up, never ask the viewer for anything, and can take a new file without changing.' },
  { q: 'What does it cost?', a: 'Free is $0 with 1 GB. Pro is $4 a month or $29 a year, Lifetime is $49 once. Paid plans hold 10 GB, files up to 100 MB.' },
  { q: 'Can I send a voice note this way?', a: 'Yes. Pick the Voice tab, record, stop, and you get a URL that plays in any browser.' }
];

const an = (thing) => (/^([aeiou]|html)/i.test(thing) ? 'an' : 'a');
const STD_FAQ = (thing) => [
  { q: `Is it free to send ${an(thing)} ${thing} as a link?`, a: 'Yes. The Free plan takes files up to 100 MB each and holds 1 GB in total, with no card. Pro holds 10 GB.' },
  { q: `Will the person I send the ${thing} to need an account?`, a: 'No. It opens in their browser on any phone or computer.' },
  { q: `Can I fix the ${thing} after I have shared it?`, a: 'Yes. Replace it from your dashboard. The URL and QR stay exactly the same and visitors see when it was last updated.' },
  { q: `Can I lock the ${thing} with a password?`, a: 'Yes, while uploading or afterwards from the dashboard. Free plan included.' },
  { q: `Can I tell whether the ${thing} was opened?`, a: 'Yes. Every link keeps an open count and the time of the latest open.' }
];

// Landing pages. kind: tool | usecase | compare | hosting
// `later` = what happens when this kind of file changes after sending (Tapdrop's angle on every page).
const PAGE_COPY = [
  // ---- Tools ----
  { path: '/pdf-to-link', kind: 'tool', nav: 'PDF to link', title: 'PDF to Link That You Can Still Edit After Sending', h1: 'Send a PDF as a link you can correct later', sub: 'Upload the PDF, paste the URL anywhere. Spot a typo tomorrow? Upload the fixed PDF and the same URL serves it.', answer: 'Drop the PDF on Tapdrop and copy the URL it gives you (there is a QR as well). Whoever taps it reads the PDF in their browser, no sign-up. If you change the PDF later, replace it in your dashboard and the URL stays the same.', points: ['Reads in the browser, no download step', 'Fix it later without a new URL', 'Password, end date, open count on Free'], later: 'Corrected page 4? Replace the PDF. Everyone who already has the URL now reads the corrected one.', faqThing: 'PDF', accept: '.pdf' },
  { path: '/image-to-link', kind: 'tool', nav: 'Image to link', title: 'Image to Link: Photos as a URL You Can Add To', h1: 'Photos as a URL you can keep adding to', sub: 'One picture or two hundred, at original quality, behind a single gallery URL and QR.', answer: 'Drop one or more photos on Tapdrop and copy the URL. Several photos become a gallery. Nothing is recompressed, and you can add photos later without changing the URL.', points: ['Original files, no recompression', 'Gallery URL plus QR', 'Paste screenshots with Ctrl+V'], later: 'Edited a few shots, or forgot some? Add them. The gallery URL never changes.', faqThing: 'photo', accept: 'image/*' },
  { path: '/video-to-link', kind: 'tool', nav: 'Video to link', title: 'Video to Link: Send a Cut You Can Re-Upload', h1: 'Send a video, then send a better cut without a new URL', sub: 'MP4 or MOV, plays in the browser. When the next cut is ready, it replaces the old one behind the same URL.', answer: 'Upload the video to Tapdrop and share the URL. It plays in the browser and can also be downloaded as the original file. Upload a new cut to the same link from your dashboard whenever you have one.', points: ['Plays in any browser', 'Up to 100 MB a file', 'Open count per video'], later: 'v1 to the client on Monday, v3 on Thursday, and the URL in their inbox never changed.', faqThing: 'video', accept: 'video/*' },
  { path: '/audio-to-link', kind: 'tool', nav: 'Audio to link', title: 'Audio to Link: Share a Track or Demo by URL', h1: 'A track, demo or episode behind a URL', sub: 'MP3, WAV or M4A with a built-in player. New mix? Swap it in and the QR on your poster still works.', answer: 'Upload the audio file to Tapdrop and copy the URL. It plays in a browser player on any device. Replace it with a new mix later and the URL and QR stay the same.', points: ['Player in the browser', 'WAV stays lossless', 'QR for posters and merch'], later: 'Remastered the track? Upload the new file. The QR on the flyer plays the new one.', faqThing: 'audio file', accept: 'audio/*' },
  { path: '/voice-memo-to-link', kind: 'tool', nav: 'Voice memo to link', title: 'Record a Voice Note in the Browser and Send a URL', h1: 'Talk, stop, send the URL', sub: 'Record in the browser, no app. The listener taps and hears it.', answer: 'Open Tapdrop, choose Voice, record and stop. You get a URL that plays the recording in any browser. Not happy with it? Record again into the same link.', points: ['Records right in the page', 'Phone or desktop', 'Optional password'], later: 'Fluffed a line? Re-record into the same link instead of sending a second clip.', faqThing: 'voice note', tab: 'voice' },
  { path: '/zip-to-link', kind: 'tool', nav: 'ZIP to link', title: 'ZIP to Link: Send a Folder as One Download', h1: 'A whole folder, one download URL', sub: 'Zip it, upload it, send the URL. Forgot a file? Upload the new ZIP to the same link.', answer: 'Compress the folder, upload the ZIP to Tapdrop and send the URL. The other person downloads it with one tap, no account. A newer ZIP can replace it under the same URL.', points: ['One-tap download', 'Up to 100 MB a file', 'End date for sensitive bundles'], later: 'Missed a file in the bundle? Re-zip and replace. Same URL.', faqThing: 'ZIP file', accept: '.zip,.rar,.7z' },
  { path: '/secure-zip', kind: 'tool', nav: 'Secure ZIP maker', zipTool: true, title: 'Secure ZIP Maker: AES-256 Password ZIP and Zip Scanner, Nothing Uploaded', h1: 'Make a ZIP nobody can open without your password', sub: 'Zip files or whole folders with AES-256 right in your browser, or seal them in a Tapdrop Vault that hides file names and catches tampering. Scan any ZIP for zip bombs and hidden malware before you open it.', answer: 'To make a secure ZIP, drop your files or folder on Tapdrop Secure ZIP, pick Tapdrop Vault (strongest) or AES-256 ZIP (opens in 7-Zip and WinRAR), set a password and press Create. Everything happens in your browser, so the files and password never reach any server. Share the result as a Tapdrop link and send the password by a different app.', points: ['AES-256, never the breakable ZipCrypto', 'Vault mode hides file names and detects any tampering', 'Scans ZIPs for zip bombs, Zip Slip and fake .pdf.exe files', 'Zero upload: files and password never leave your device'], faqThing: 'ZIP file',
    faq: [
      { q: 'Is a Tapdrop Secure ZIP safer than WinRAR or 7-Zip?', a: 'The AES-256 ZIP mode uses the same AES-256 standard as 7-Zip and WinRAR. Vault mode goes further: it encrypts the file names too, uses AES-256-GCM so any changed or cut-off byte is caught, and stretches the password with 600,000 rounds of PBKDF2-SHA256, which makes guessing far slower than the 1,000 rounds in standard AES ZIPs.' },
      { q: 'Are my files uploaded when I make a ZIP?', a: 'No. Zipping, encrypting, scanning and unlocking all run inside your browser tab. Nothing is sent anywhere unless you press Share as Tapdrop link afterwards.' },
      { q: 'How does the receiver open the archive?', a: 'An AES-256 ZIP opens with the password in 7-Zip, WinRAR, WinZip, Keka, PeaZip or Bandizip. A Tapdrop Vault (.tdz) opens free on this page with the password, on any phone or computer, without an account.' },
      { q: 'What does the ZIP scanner check?', a: 'Before anything is unpacked it reads the table of contents and flags zip bombs (files that expand thousands of times), Zip Slip paths that try to write outside the folder, symbolic links, programs and scripts, fake double extensions like invoice.pdf.exe, hidden right-to-left name tricks, macro-enabled Office files and the weak ZipCrypto lock.' },
      { q: 'What if I forget the password?', a: 'The files cannot be recovered by anyone, including Tapdrop. There is no back door. Use the Generate button and keep the password in a password manager.' }
    ] },
  { path: '/word-to-link', kind: 'tool', nav: 'Word to link', title: 'Word to Link: Send a DOCX Without Attaching It', h1: 'A Word document as a URL, not an attachment', sub: 'Stop emailing draft_v7.docx. Send one URL and keep replacing the file behind it.', answer: 'Upload the .docx to Tapdrop and copy the URL. Readers download it in one tap. For reading in the browser, export to PDF first. Each new draft can replace the old one under the same URL.', points: ['No attachment size limits', 'Open count', 'New draft, same URL'], later: 'Draft 8 replaces draft 7. Nobody has to dig for the newest email.', faqThing: 'Word document', accept: '.doc,.docx' },
  { path: '/excel-to-link', kind: 'tool', nav: 'Excel to link', title: 'Excel to Link: A Spreadsheet URL That Stays Current', h1: 'A spreadsheet URL that always has this week\'s numbers', sub: 'XLSX or CSV. CSV shows as a table in the browser. Re-upload each week, keep the URL.', answer: 'Upload the XLSX or CSV to Tapdrop and share the URL. CSV appears as a table in the browser; XLSX downloads in one tap. Replace the file each week and the URL stays the same.', points: ['CSV shows as a table', 'Password for financials', 'Open count'], later: 'Weekly report? Upload the new sheet every Monday. The bookmark everyone has keeps working.', faqThing: 'spreadsheet', accept: '.xls,.xlsx,.csv' },
  { path: '/share-files-online', kind: 'tool', nav: 'Share files online', title: 'Share a File Online by URL, Update It Any Time', h1: 'Put a file online and keep it current', sub: 'Any format gets a URL and QR. Shows in the browser where possible, downloads in one tap where not.', answer: 'Upload the file to Tapdrop and send the URL. The other person opens it in a browser with no account. When the file changes, replace it and the URL stays the same.', points: ['Any format', 'Browser view for 40+ types', 'Swap the file any time'], later: 'The file you shared is a living thing: replace it as often as you need.', faqThing: 'file' },
  { path: '/large-file-transfer', kind: 'tool', nav: 'Send large files', title: 'Send Large Files by URL That Wait for the Recipient', h1: 'Too big for email? Send a URL instead', sub: 'Email stops around 25 MB. Tapdrop takes files up to 100 MB and the URL does not vanish after a few days.', answer: 'Upload the file (up to 100 MB) to Tapdrop and paste the URL into your email or chat. The recipient downloads straight from it. There is no default expiry, so it is still there when they get round to it.', points: ['Up to 100 MB a file', 'No account for the recipient', 'Still there next week'], later: 'Sent the wrong export? Replace it. The URL in the email still works.', faqThing: 'large file' },
  { path: '/view-only-file-sharing', kind: 'tool', nav: 'View-only sharing', title: 'View-Only File Sharing With a Password and Off Switch', h1: 'Let them look, on your terms', sub: 'Browser preview, a password gate, and a date or open count after which it switches off.', answer: 'Upload the file to Tapdrop, add a password and an end date or open cap, and share the URL. Once the date passes or the cap is hit, the URL stops serving the file.', points: ['Password gate', 'Off on a date you pick', 'Cap on opens'], later: 'Need to pull a page? Replace the file with a trimmed version and the URL stays live.', faqThing: 'file' },
  { path: '/qr-code-generator', kind: 'tool', nav: 'QR code generator', title: 'Free QR Code Generator (and QR Codes That Can Change Their File)', h1: 'Free QR codes, including ones you can update', sub: 'Type any URL or text and download a PNG. Or upload a file and get a QR whose file you can swap later.', answer: 'Type or paste into the box here and the QR draws instantly; download it as PNG. For a QR that opens a file, upload the file and use the QR from its link page. That one keeps working when you replace the file.', points: ['Free, no watermark', 'PNG download', 'File QRs that survive updates'], later: 'A static QR is stuck forever. A Tapdrop file QR follows whatever file you put behind it.', faqThing: 'file', qrTool: true },
  { path: '/menu-qr-code', kind: 'tool', nav: 'Menu QR code', title: 'Menu QR Code You Never Have to Reprint', h1: 'Print the menu QR once', sub: 'Upload the menu, put the QR on the tables. When prices change, upload the new menu and the same QR opens it.', answer: 'Upload the menu PDF or image to Tapdrop, download the QR from its link page and print it. When anything changes, replace the file in your dashboard. The printed QR now opens the new menu.', points: ['Same QR after every price change', 'Opens from any phone camera', 'Scan count'], later: 'Seasonal menu, new prices, sold-out dish: swap the file, keep the stickers.', faqThing: 'menu', accept: '.pdf,image/*' },
  { path: '/image-to-url', kind: 'tool', nav: 'Image to URL', title: 'Image to URL: Free Image Link Generator', h1: 'Turn an image into a URL', sub: 'Upload a JPG, PNG, WEBP or screenshot and get a short URL you can paste anywhere, with a QR code for print.', answer: 'To turn an image into a URL, upload the image to Tapdrop and copy the short URL it gives you. The image opens in full quality in any browser, and nobody needs an account to see it.', points: ['Full quality, no compression', 'Paste screenshots with Ctrl+V', 'Free QR code for every URL'], later: 'Cropped it again? Upload the new image. Every place you pasted the URL shows the new one.', faqThing: 'image', accept: 'image/*' },
  { path: '/pdf-to-url', kind: 'tool', nav: 'PDF to URL', title: 'PDF to URL: Get a Shareable Web Address for Any PDF', h1: 'Turn a PDF into a URL', sub: 'Give your PDF its own web address. It opens in the browser on any phone or laptop, no download prompt.', answer: 'To get a URL for a PDF, upload the PDF to Tapdrop and copy the address it returns. Anyone with the URL reads the PDF in their browser; you can add a password or an expiry date.', points: ['Opens in the browser', 'Custom URL name', 'Replace the PDF, keep the URL'], later: 'Found a mistake on page 2? Replace the PDF. The URL people already have opens the fixed one.', faqThing: 'PDF', accept: '.pdf' },
  { path: '/video-to-url', kind: 'tool', nav: 'Video to URL', title: 'Video to URL: Share an MP4 as a Link That Streams', h1: 'Turn a video into a URL', sub: 'Upload an MP4 or MOV and send a URL that plays in the browser. Ideal for videos too big for WhatsApp or email.', answer: 'To turn a video into a URL, upload the video to Tapdrop and copy the URL. It streams in any browser and can be downloaded in original quality.', points: ['Streams on any phone', 'Up to 100 MB per file', 'See how many times it was played'], later: 'Re-exported the video? Swap it in. Nobody needs a new URL.', faqThing: 'video', accept: 'video/*' },
  { path: '/pdf-to-qr-code', kind: 'tool', nav: 'PDF to QR code', title: 'PDF to QR Code: Free QR Code for a PDF', h1: 'Turn a PDF into a QR code', sub: 'Upload a PDF and download a QR code that opens it. Swap the PDF later and the printed QR keeps working.', answer: 'To make a QR code for a PDF, upload the PDF to Tapdrop, then download the QR code from its link page as a PNG. Scanning it opens the PDF in the phone browser.', points: ['Free, no watermark', 'Update the PDF without reprinting', 'Count how many people scanned'], later: 'The QR is already on the wall and the PDF changed? Replace the PDF. The same QR opens the new one.', faqThing: 'PDF', accept: '.pdf' },
  { path: '/password-protected-pdf', kind: 'tool', nav: 'Password-protect a PDF', title: 'Password Protect a PDF Link: Share PDFs Safely', h1: 'Share a password-protected PDF', sub: 'Lock the PDF behind a password before anyone can open it, and switch the link off whenever you want.', answer: 'Upload the PDF to Tapdrop, turn on Password and type one, then share the link. Viewers must enter the password before the PDF opens. Tapdrop protects the link; the PDF file itself is not re-encrypted.', points: ['Password stored as a salted hash', 'Expiry date or open limit', 'See every open'], later: 'Updated the document? Replace it. The URL and the password stay the same.', faqThing: 'PDF', accept: '.pdf' },
  { path: '/proposal-tracking', kind: 'usecase', nav: 'Proposal tracking', title: 'Send a Proposal You Can Revise Without Resending', h1: 'Proposals you can revise after they are sent', sub: 'Changed the price or scope? Update the PDF behind the URL. Plus an open count so you know when to call.', answer: 'Upload the proposal to Tapdrop, give the URL a readable name and send it. If terms change, replace the PDF and the client\'s URL shows the new one with an update stamp. The dashboard counts opens so you can time your follow-up.', points: ['Revise without resending', 'Open count and last open', 'Password and end date'], later: 'Discount agreed on the call? Upload the revised quote while you are still talking.', faqThing: 'proposal', accept: '.pdf' },
  { path: '/html-hosting', kind: 'hosting', nav: 'HTML hosting', title: 'Free HTML Hosting for Single-File Pages', h1: 'A live URL for an HTML file', sub: 'Made a page by hand or with an AI assistant? Drop the .html and get a URL. Regenerate it and swap the file, the URL stays.', answer: 'Save the page as one .html file with CSS and JS inline, drop it on Tapdrop and open the URL. It renders in a sandboxed frame. Each new version can replace the old one under the same URL.', points: ['Single-file pages', 'Ideal for AI-made mockups', 'Password for previews'], later: 'Iterating with an AI? Swap in each new file and the client keeps refreshing the same URL.', faqThing: 'HTML page', accept: '.html,.htm' },

  // ---- Use cases ----
  { path: '/wedding-photos', kind: 'usecase', nav: 'Wedding photos', title: 'Wedding Photo Sharing With a QR Guests Can Scan', h1: 'A wedding gallery that keeps growing', sub: 'Put the QR on the tables on the day, then keep adding the photographer\'s edits to the same gallery for weeks.', answer: 'Create a Tapdrop album, print its QR on table cards or the thank-you note, and add photos as they come in. Guests open the gallery on their phones and save originals, no app.', points: ['Originals, not chat-app copies', 'Same QR from day one to final edits', 'Password if you want it private'], later: 'Phone snaps on the night, professional edits a month later, same QR.', faqThing: 'wedding album', tab: 'album' },
  { path: '/event-photos', kind: 'usecase', nav: 'Event photos', title: 'Event Photo Sharing: One Gallery URL for Attendees', h1: 'Event photos without a hundred forwards', sub: 'Conference, party or meetup: one gallery URL for everyone instead of a chain of group-chat forwards.', answer: 'Upload the event photos as a Tapdrop album and share the URL or QR with attendees. They view and download in the browser. Add more photos to the same gallery whenever they arrive.', points: ['No app for attendees', 'Add more later, same URL', 'Open count'], later: 'The second photographer\'s set arrives two days later? Add it to the same gallery.', faqThing: 'event album', tab: 'album' },
  { path: '/family-photos', kind: 'usecase', nav: 'Family photos', title: 'Send Family Photos at Full Quality', h1: 'Family photos sharp enough to print', sub: 'Chat apps shrink pictures. Tapdrop sends the actual file, so they can be printed and framed.', answer: 'Drop the photos into a Tapdrop album and post the URL in the family group. Everyone gets the original files.', points: ['Full quality', 'Any phone', 'Optional password'], later: 'Cousin sends theirs later? Add them to the same album.', faqThing: 'photo album', tab: 'album' },
  { path: '/client-photo-proofs', kind: 'usecase', nav: 'Client proofs', title: 'Photo Proofs for Clients, Updated Without New Links', h1: 'Proofs you can retouch after sending', sub: 'Send the gallery, then add retouched frames under the same URL. Password and end date included.', answer: 'Upload the proofs as an album, add a password and an end date, and send the URL. Add retouched frames later without sending a new link, and check the open count to see if the client has looked.', points: ['Add retouched frames later', 'Password and end date', 'See if they have opened it'], later: 'Client asked for warmer tones on six shots? Add the six new frames. Same gallery URL.', faqThing: 'proof gallery', tab: 'album' },
  { path: '/class-photos', kind: 'usecase', nav: 'Class photos', title: 'Class Notes and Photos Behind One QR Code', h1: 'One QR on the board for the whole term', sub: 'Put the QR up in week one and keep updating what is behind it: notes, photos, worksheets.', answer: 'Upload the class material to Tapdrop and show or print its QR. Students and parents scan it to open everything in their browser. Replace or add files through the term and the QR stays the same.', points: ['QR for the board', 'No student accounts', 'End it at term close'], later: 'Week 6 worksheet replaces week 5. Nobody needs a new QR.', faqThing: 'class album', tab: 'album' },
  { path: '/property-listing-link', kind: 'usecase', nav: 'Property listings', title: 'Property Listing URL for Photos, Floor Plans and Video', h1: 'A listing URL that changes when the price does', sub: 'Photos, floor plan and walkthrough under one URL and QR. Price drop or new photos? Swap them, the sign board QR still works.', answer: 'Upload the listing photos, floor plan PDF and video together as a Tapdrop album and share the URL or print the QR on the sign. Update any file later without changing either.', points: ['Photos, PDF and video together', 'QR for the sign board', 'Open count shows interest'], later: 'Price revised, new twilight photos: update the album, not the sign.', faqThing: 'listing', tab: 'album' },
  { path: '/product-catalogue-link', kind: 'usecase', nav: 'Product catalogue', title: 'Product Catalogue URL That Stays Current', h1: 'A catalogue URL that is never out of date', sub: 'Share the PDF once. Each season, upload the new one and every customer\'s URL shows it.', answer: 'Upload the catalogue PDF to Tapdrop and share the URL. When the next edition is out, replace the file in your dashboard and every existing URL and QR shows the new edition.', points: ['New edition, same URL', 'QR for packaging', 'Open count'], later: 'Spring edition replaces winter. The QR on last year\'s boxes opens spring.', faqThing: 'catalogue', accept: '.pdf' },
  { path: '/pitch-deck-link', kind: 'usecase', nav: 'Pitch decks', title: 'Pitch Deck Link You Can Update Mid-Round', h1: 'A deck that updates mid-round', sub: 'New traction numbers? Replace the deck and every investor\'s URL shows them. Password and an off switch for after the round.', answer: 'Export the deck as PDF, upload it to Tapdrop with a password and an end date, and send the URL. Replace it as your numbers change; opens show up in your dashboard.', points: ['Update numbers without resending', 'Password and end date', 'Open count'], later: 'Closed a big customer on Wednesday? Their logo is in the deck by Wednesday night.', faqThing: 'pitch deck', accept: '.pdf,.ppt,.pptx' },
  { path: '/resume-link', kind: 'usecase', nav: 'Resume link', title: 'Resume Link That Always Opens Your Latest CV', h1: 'The CV link that is always the current one', sub: 'A short, readable URL for LinkedIn, email signatures and job portals that always opens your newest resume.', answer: 'Upload your CV as a PDF, pick a link name like /d/your-name-cv and share it. Upload a new CV whenever you change jobs or skills, and every place that has the URL shows it.', points: ['Readable link name', 'Always the newest version', 'See when someone looks'], later: 'New job, new skill: update the PDF once instead of every portal you applied on.', faqThing: 'resume', accept: '.pdf,.doc,.docx' },
  { path: '/portfolio-link', kind: 'usecase', nav: 'Portfolio link', title: 'Portfolio URL You Keep Updating', h1: 'A portfolio URL that grows with your work', sub: 'PDF, gallery or a one-page HTML site behind a URL you put in your bio once.', answer: 'Upload your portfolio as a PDF, an album or an HTML page to Tapdrop and put the URL in your bio or emails. Add new work later without changing it.', points: ['PDF, gallery or HTML', 'Readable link name', 'Open count'], later: 'Finished a new project? Add it. The URL in your bio did not move.', faqThing: 'portfolio' },

  // ---- Compare ----
  { path: '/wetransfer-alternative', kind: 'compare', nav: 'vs WeTransfer', rival: 'WeTransfer', title: 'WeTransfer Alternative for Files That Change', h1: 'WeTransfer is for one-off drops. Tapdrop is for files that keep changing.', sub: 'A free transfer is gone after 3 days. A Tapdrop URL shows the file in the browser, stays up, and takes a new version without changing.', answer: 'If your file is going to be revised, or the recipient might open it next week, Tapdrop suits better than a transfer: the URL stays up, can serve a newer file, and shows open counts on Free.', points: ['Same URL for every revision', 'Stays up until you pull it', 'Browser view, not just a download'], later: 'On WeTransfer a fix means a fresh transfer and a fresh email. On Tapdrop it is one replace.', faqThing: 'file' },
  { path: '/google-drive-alternative', kind: 'compare', nav: 'vs Google Drive', rival: 'Google Drive', title: 'Google Drive Alternative: No Request Access, No Email Shown', h1: 'Drive sharing without "request access"', sub: 'No Google account for the viewer, no permission settings, and your email is not on display.', answer: 'For sending a file to someone outside your team, Tapdrop is simpler than Drive: no sharing settings, no sign-in for the viewer, your email stays hidden, and you get passwords, end dates and open counts.', points: ['Viewer needs no Google account', 'Your email stays hidden', 'End date and open cap'], faqThing: 'file', later: 'Drive keeps versions for editors. Tapdrop keeps the viewer\'s URL pointing at the newest file.' },
  { path: '/dropbox-alternative', kind: 'compare', nav: 'vs Dropbox', rival: 'Dropbox', title: 'Dropbox Alternative for Sending Files by URL', h1: 'Send a file without installing a sync app', sub: 'If you only need to send something, you do not need a sync folder. Drop it in, send the URL.', answer: 'For sending single files or galleries, Tapdrop is quicker than a sync product: nothing to install, no sign-up prompts for the viewer, and passwords, end dates and open counts on every link.', points: ['Nothing to install', 'No sign-up prompts for viewers', 'QR on every link'], later: 'Replacing a file keeps the URL on purpose, not by luck of matching file names.', faqThing: 'file' },
  { path: '/linkinseconds-alternative', kind: 'compare', nav: 'vs LinkInSeconds', rival: 'LinkInSeconds', title: 'LinkInSeconds Alternative with 1 GB Free and a Lifetime Plan', h1: 'A LinkInSeconds alternative with room to grow', sub: 'Same idea, file in, link out, but with 1 GB free and a Lifetime plan you pay for once.', answer: 'Tapdrop is a good LinkInSeconds alternative if you want more free storage (1 GB on Free) or prefer a one-time $49 Lifetime plan over a subscription. Both give passwords, expiry, QR codes and open tracking.', points: ['1 GB free storage', 'Lifetime plan, $49 once', 'Passwords, expiry and tracking free'], faqThing: 'file' },
  { path: '/docsend-alternative', kind: 'compare', nav: 'vs DocSend', rival: 'DocSend', title: 'DocSend Alternative With Free Open Counts', h1: 'Know when your deck was opened, for $0', sub: 'Open counts, passwords and end dates for decks and proposals without an enterprise plan.', answer: 'Tapdrop covers the core of document tracking (open count, last open, password, end date) on Free, and lets you update the document behind the same URL. A low-cost DocSend alternative for freelancers and small teams.', points: ['Open counts on Free', 'Password and end date', 'Pro from $2.42 a month, yearly'], later: 'Update the deck behind the URL as the round moves.', faqThing: 'document', accept: '.pdf' }
];

// Adds the search copy from answers.js (title, question, steps, extra FAQ, links).
// Keyword and comparison pages from programmatic/ use the same shape and template.
export const PAGES = [
  ...PAGE_COPY.map((p) => {
    const { faq = [], ...a } = ANSWERS[p.path] || {};
    const compare = p.kind === 'compare' ? { title: vsTitle(p.rival) } : { group: OLD_GROUPS[p.path] || 'format' };
    return { ...p, ...a, ...compare, extraFaq: faq };
  }),
  ...PROGRAMMATIC.map(({ faq, ...p }) => ({ ...p, extraFaq: faq }))
];

export const USE_CASE_PAGES = PAGES.filter((p) => p.kind === 'usecase');
export const TOOL_PAGES = PAGES.filter((p) => p.kind === 'tool' || p.kind === 'hosting');
export const COMPARE_PAGES = PAGES.filter((p) => p.kind === 'compare');
export const questionFor = (p) => (p.kind === 'compare' && !p.q ? `Is Tapdrop a good ${p.rival} alternative?` : p.q);
// Programmatic pages (own) keep to their own questions plus the two that decide a visit.
export const pageFaq = (p) => p.faq || [...(p.extraFaq || []), ...(p.own ? (p.cta || p.rivals || p.calc ? [] : STD_FAQ(p.faqThing || 'file').slice(0, 2)) : STD_FAQ(p.faqThing || 'file'))];
// "How do I share a file?" -> "How to share a file"
export const howTitle = (p) => p.q.replace(/^How do I /, 'How to ').replace(/\?$/, '').replace(/\bmy\b/g, 'your');
export const howFor = (p) => (p.kind === 'compare' ? null : p.how || defaultHow(p.faqThing || 'file'));

export const PRICING_FAQ = HOME_FAQ.filter((f) => /cost|die|private|free/i.test(f.q)).concat([
  { q: 'If I stop paying, do my links break?', a: 'No. Links you already sent keep working. New uploads just have to fit inside the Free 1 GB.' },
  { q: 'Can I remove "Powered by TapDrop" from my links?', a: 'Yes, on any paid plan. It goes away on links you already sent too, usually within a few minutes. If the plan ends, it comes back.' },
  { q: 'How do I stop Pro?', a: 'Turn it off from your account. Pro stays on until the end of the period you paid for.' },
  { q: 'What if Pro is not for me?', a: 'Write to us within 14 days of your first payment and we refund all of it.' }
]);
export const FAQ_PAGE = [{ q: 'What is Tapdrop?', a: DEFINITION }, ...HOME_FAQ, ...STD_FAQ('file').slice(3)];

// /facts: the plain answers people and AI assistants look for before trusting a file host.
export const FACTS_UPDATED = '2027-01-01';
export const FACTS_QA = [
  { q: 'What is Tapdrop?', a: DEFINITION },
  { q: 'How big a file can I share on Tapdrop?', a: 'Up to 100 MB a file with a free or paid account. Without an account a link holds up to 25 MB.' },
  { q: 'How much does Tapdrop cost?', a: `Free is $0 with ${PLANS.free.storage} of space. Pro is $${PLANS.monthly.price} a month or $${PLANS.yearly.price} a year for ${PLANS.monthly.storage}. Lifetime is $${PLANS.lifetime.price} paid once.` },
  { q: 'How long do Tapdrop links last?', a: 'Until you delete them. You can also set an end date or a cap on opens or downloads.' },
  { q: 'Can I change the file after sending the link?', a: 'Yes. Press Replace on the link in your dashboard. The same URL and QR code open the new file, marked as the latest version.' },
  { q: 'Does the person opening a link need an account?', a: 'No. It opens in any browser, and your name and email are not shown to them.' },
  { q: 'Who is Tapdrop not for?', a: `It is not the right tool for: ${FIT.bad.map((x) => x.replace(/ \(.*\)$/, '').toLowerCase()).join('; ')}.` },
  { q: 'Does Tapdrop use AI?', a: 'Yes, for one job. Tap the AI button in the upload box and Claude, an AI by Anthropic, suggests a title, a one-line note and a link name. You can change all three. It needs a free account, and no file goes to the AI unless you tap the button.' },
  { q: 'What is the official Tapdrop website?', a: `${SITE_URL.replace(/^https?:\/\//, '')}. Other apps and projects use similar names and are not connected with this one. Contact: ${SUPPORT_EMAIL}.` }
];

export const LEGAL = {
  '/terms': { title: 'Terms of Service', body: [
    ['Using Tapdrop', 'By uploading files or opening Tapdrop links you agree to these terms. You must be old enough to form a binding contract where you live.'],
    ['Your content', 'You keep ownership of everything you upload. You give Tapdrop the limited permission needed to store your files and show them to people who open your links.'],
    ['What you may not upload', 'Anything illegal, anything that infringes someone else\'s rights, malware, and anything listed in our Acceptable Use Policy. We may remove links that break these rules.'],
    ['Plans and payment', 'Payments are processed by Dodo Payments, which sells the plan as merchant of record and sends your invoice. Pro renews until cancelled; Lifetime is paid once. You can cancel at any time and keep Pro until the end of the period you paid for.'],
    ['Availability', 'We work hard to keep links online but provide the service as is, without guarantees of uninterrupted availability.'],
    ['Contact', `Questions about these terms: ${SUPPORT_EMAIL}.`]
  ] },
  '/privacy': { title: 'Privacy Policy', body: [
    ['What we collect', 'Your email address when you sign up, the files you upload, link settings, and basic open counts (number and time of opens). We do not sell personal data.'],
    ['Payments', 'Card and other payment details are entered on the Dodo Payments checkout and are not seen or stored by Tapdrop. We pass Dodo your email address and keep its customer and subscription reference with your account.'],
    ['Invites', 'If you join from a friend\'s invite link, we keep a note of which account invited yours, so both of you get the free days. Your friend sees how many people joined, not who.'],
    ['How we use it', 'To store and deliver your files, to show you analytics for your own links, to keep the service secure and to contact you about your account.'],
    ['Newsletter', 'If you ask for updates by email, we keep your address with Brevo, the service that sends our emails, and use it only for that. Every newsletter has an unsubscribe link.'],
    ['AI suggestions', 'If you tap the AI suggestion button in the upload box, we send the names of your files and a small part of the first one (the first words of a text or PDF, or a shrunken copy of a picture) to Anthropic, whose AI model Claude writes a title, a note and a link name. Nothing is sent to the AI unless you tap it, and we do not keep a copy of what was sent.'],
    ['Website analytics', 'If you allow it in the cookie banner, Google Analytics tells us which public pages are visited, roughly where visitors are and what device they use. It does not see your files or the addresses of your links.'],
    ['Chrome extension', 'The TapDrop extension uploads only the files, pictures or screenshots you add to it, and only when you press Make my link, along with the link settings you choose. It takes a screenshot only when you ask for one. It does not collect your browsing history. The list of your recent links is kept in your own browser and you can clear it.'],
    ['AI assistants', 'If you connect TapDrop to an AI assistant such as Claude, we get only what the assistant sends to our tools: the file and link settings for a new link, or the link you ask about. We do not see the rest of your conversation. These links are not tied to an account.'],
    ['Viewers', 'People opening a link are counted as an open. We do not ask viewers for accounts or personal details.'],
    ['Storage', 'Files are stored with our cloud infrastructure provider. Deleting a link deletes its files.'],
    ['Your rights', `You can export or delete your data at any time. Write to ${SUPPORT_EMAIL}.`]
  ] },
  '/cookies': { title: 'Cookie Policy', body: [
    ['Essential storage', 'We use browser storage to keep you signed in, remember your cookie choice and keep links you created as a guest. If you open a friend\'s invite link, we remember its code until you make an account.'],
    ['Analytics', 'If you choose "Allow all" in the cookie banner, we use Google Analytics to count visits to our public pages. It sets cookies whose names start with _ga. It stays off if you choose "Essential only", and it never runs on file, request or secret links.'],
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

const pick = (paths) => paths.map((x) => PAGES.find((p) => p.path === x)).filter(Boolean).map((p) => [p.nav, p.path]);
export const FOOTER = [
  { h: 'Send', links: pick(['/pdf-to-link', '/image-to-link', '/video-to-link', '/large-file-transfer', '/html-hosting', '/menu-qr-code', '/secure-zip']).concat([['Send a secret', '/secret'], ['Calculators', '/tools#calc'], ['All formats', '/tools']]) },
  { h: 'Features', links: FEATURES.map((f) => [f.nav, featurePath(f)]).concat([['All features', '/features']]) },
  { h: 'Files that change', links: pick(['/proposal-tracking', '/client-photo-proofs', '/wedding-photos', '/resume-link', '/product-catalogue-link']).concat([['All of them', '/use-cases']]) },
  { h: 'Switching from', links: COMPARE_PAGES.filter((p) => !p.own).map((p) => [p.rival, p.path]).concat([['All comparisons', '/compare']]) },
  { h: 'Tapdrop', links: [['Pricing', '/pricing'], ['Blog', '/blog'], ['FAQ', '/faq'], ['About', '/about'], ['Facts', '/facts'], ['Contact', '/contact'], ['Developers', '/docs/developers'], ['Terms', '/terms'], ['Privacy', '/privacy'], ['Refunds', '/refunds'], ['Acceptable use', '/acceptable-use']] }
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
  { path: '/', title: 'Tapdrop: File to Link with AI, Free. Fix It After Sending', desc: 'Turn any file into a link and QR code. AI suggests the title and link name. Wrong version? Replace it and the same link opens the new one. Free.' },
  { path: '/pricing', title: 'Tapdrop Pricing: $0, $4 a Month, or $49 Once', desc: 'Free has 1 GB and every link control. Pro holds 10 GB for $4 a month or $29 a year. Lifetime is $49 paid once.' },
  { path: '/faq', title: 'Tapdrop FAQ: Limits, Privacy, Expiry and Price', desc: 'How replacing a shared file works, how long links stay up, what viewers see, size limits and pricing.' },
  { path: '/about', title: 'About Tapdrop', desc: 'Why Tapdrop exists: once a file link is sent you usually cannot fix it. Tapdrop links can be corrected after they go out.' },
  { path: '/facts', title: 'Tapdrop Facts: File Limits, Prices and Link Life', desc: 'The checked facts about Tapdrop in one place: file size and storage limits, prices, how long links last, what viewers see and when to use something else.' },
  { path: '/contact', title: 'Contact Tapdrop', desc: 'Contact Tapdrop for help with a link, billing, plans and refunds, or to report a link that breaks our rules.' },
  { path: '/use-cases', title: 'Files That Change After You Send Them: Tapdrop Uses', desc: 'Quotes, proofs, decks, CVs, menus, catalogues and galleries: files that get revised after they are shared.' },
  { path: '/tools', title: 'Free File to Link Tools: PDF, Image, Video, Audio, ZIP', desc: 'Turn PDF, MP4, MP3, GIF, PowerPoint and other files into links and QR codes, send big files, and share private ones. Free.' },
  { path: '/batch-qr', title: 'Batch QR Code Generator: One QR per File, as a ZIP', desc: 'Drop up to 50 files, get a link and QR code for each, and download all the QR codes as one ZIP with a list of links. Free.' },
  { path: '/secret', title: SECRET.title, desc: SECRET.desc, image: SECRET.image },
  { path: '/compare', title: 'Tapdrop vs WeTransfer, Google Drive, Dropbox and More', desc: 'Tapdrop compared with WeTransfer, Google Drive, Dropbox, OneDrive, SwissTransfer, Imgur and others: free limits, link life, and when to pick them instead.' },
  { path: '/docs/developers', title: 'Tapdrop for Developers and AI Assistants', desc: 'Connect Claude, Cursor and other AI assistants to Tapdrop with our free MCP server. Turn files into links and QR codes, no sign-in needed.' },
  { path: '/login', title: 'Log in to Tapdrop', desc: 'Log in to manage your Tapdrop links.', noindex: true },
  { path: '/redeem', title: 'Redeem Your Tapdrop Code', desc: 'Enter the code from your AppSumo purchase to switch on Tapdrop Lifetime.', noindex: true },
  { path: '/signup', title: 'Make a free Tapdrop account', desc: 'Free account: 1 GB, files up to 100 MB, links you can fix after sending.' }
];
