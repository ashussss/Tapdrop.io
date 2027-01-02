// Search and answer-engine copy for each landing page, keyed by path and merged
// into PAGES (content.js).
//   title  <title>, 60 characters or fewer (the brand is added when it fits)
//   q      the question people type; shown as the H2 above the short answer
//   how    three steps for this page (defaults to defaultHow below)
//   faq    questions only this page answers, shown before the shared ones
//   links  related guides and features (unpublished blog posts are skipped)
// Everything here is shown on the page AND used for JSON-LD and llms-full.txt, so
// keep it true. Checked against the app: links expire after 1 hour, 1 day, 7 days,
// 30 days or never; 25 MB a link without an account, 100 MB a file with one.
export const ANSWERS = {
  '/pdf-to-link': {
    title: 'PDF to Link: Free, and You Can Edit It After Sending',
    q: 'How do I turn a PDF into a link?',
    faq: [
      { q: 'How do I create a link to a PDF?', a: 'Upload the PDF in the box on this page and copy the link it gives you. You can paste that link into an email, a chat, a web page or behind any text in a document.' },
      { q: 'Does the PDF open in the browser or download?', a: 'It opens in the browser on phones and computers, and there is a button to download the original PDF.' },
      { q: 'How long does the PDF link work?', a: 'Until you delete it. You can also set it to stop after 1 hour, 1 day, 7 days or 30 days, or after a number of opens.' }
    ],
    links: ['/blog/how-to-convert-pdf-to-link', '/pdf-to-qr-code', '/password-protected-pdf', '/features/replace-file', '/blog/know-when-someone-opens-your-pdf', '/blog/how-to-sell-pdf-online']
  },
  '/image-to-link': {
    title: 'Image to Link: Share Photos in Full Quality, Free',
    q: 'How do I turn photos into a link?',
    faq: [
      { q: 'How do I create a link for a photo?', a: 'Upload the picture in the box on this page and copy the link. Anyone you send it to can open the picture in their browser.' },
      { q: 'Can I put several photos in one link?', a: 'Yes. Drop them in together and they become one gallery with one link and one QR code.' },
      { q: 'Why do my photos look blurry when I send them in a chat app?', a: 'Chat apps usually shrink photos to save data. A link avoids that, because the other person opens the original file instead of a compressed copy.' }
    ],
    links: ['/image-to-url', '/blog/how-to-convert-image-to-url', '/wedding-photos', '/client-photo-proofs', '/features/file-to-link', '/blog/sell-photos-online']
  },
  '/video-to-link': {
    title: 'Video to Link: Share a Video Without YouTube',
    q: 'How do I turn a video into a link?',
    faq: [
      { q: 'Can I share a video link without YouTube?', a: 'Yes. Upload the video file to Tapdrop and send the link. It plays in the browser, has no ads and is not listed anywhere public.' },
      { q: 'What if my video is bigger than 100 MB?', a: 'Tapdrop takes files up to 100 MB. Export the video at 1080p or a lower bitrate, trim it, or use a transfer service such as WeTransfer for a bigger file.' }
    ],
    links: ['/blog/how-to-turn-a-video-into-a-link', '/blog/how-to-send-large-video-files', '/blog/whatsapp-file-size-limit', '/video-to-url', '/large-file-transfer', '/features/replace-file']
  },
  '/audio-to-link': {
    title: 'Audio to Link: Share an MP3 or WAV by URL',
    q: 'How do I turn an audio file into a link?',
    faq: [{ q: 'Can people play the audio without downloading it?', a: 'Yes. The link opens a player in the browser. They can download the original file too.' }],
    links: ['/voice-memo-to-link', '/blog/send-long-voice-message', '/features/time-lock', '/features/qr-code']
  },
  '/voice-memo-to-link': {
    title: 'Voice Memo to Link: Record Online and Send a URL',
    q: 'How do I send a voice recording as a link?',
    how: [
      { t: 'Open the Voice tab', d: 'It is in the box on this page. Allow the microphone when your browser asks.' },
      { t: 'Record and stop', d: 'Talk, then press stop. There is no app to install.' },
      { t: 'Send the link', d: 'Copy the URL into any chat or email. The other person taps it and listens in the browser.' }
    ],
    faq: [{ q: 'Can I send a voice note to someone who is not on WhatsApp?', a: 'Yes. Record it on Tapdrop and send the link by SMS, email or any chat. It plays in a normal browser.' }],
    links: ['/blog/send-long-voice-message', '/audio-to-link', '/features/burn-link', '/features/password-protection']
  },
  '/zip-to-link': {
    title: 'ZIP to Link: Share a Whole Folder as One Link',
    q: 'How do I share a folder as a link?',
    how: [
      { t: 'Zip the folder', d: 'Right-click it and choose Compress on a Mac, or Send to > Compressed folder on Windows.' },
      { t: 'Upload the ZIP', d: 'Drop it in the box on this page. Up to 25 MB without an account, 100 MB a file with a free one.' },
      { t: 'Send the link', d: 'The other person downloads the whole folder with one tap.' }
    ],
    faq: [{ q: 'How do you create a ZIP file?', a: 'On Windows, right-click the files and choose Send to, then Compressed (zipped) folder, or Compress to ZIP file on Windows 11. On a Mac, right-click and choose Compress. On iPhone, open the Files app, press and hold the folder and tap Compress.' }, { q: 'How do I send a ZIP file in Gmail?', a: 'Attach it like any file if it is under 25 MB. If it is bigger, or Gmail blocks it because of what is inside, upload the ZIP here and paste the link into your email. Links hold up to 100 MB a file.' }, { q: 'Can I put a password on the ZIP itself?', a: 'Yes. Make it with Tapdrop Secure ZIP first. It locks the files with AES-256 in your browser, and then you can share the result as a link.' }],
    links: ['/secure-zip', '/large-file-transfer', '/features/download-limit', '/features/secure-zip']
  },
  '/secure-zip': {
    title: 'Password Protect a ZIP Online with AES-256, Free',
    q: 'How do I password-protect a ZIP file online?',
    how: [
      { t: 'Add files or a folder', d: 'Drop them on this page. They stay on your device.' },
      { t: 'Pick a lock and a password', d: 'AES-256 ZIP opens in 7-Zip and WinRAR. Tapdrop Vault also hides the file names.' },
      { t: 'Create, then share', d: 'Download the locked file, or send it as a Tapdrop link and give the password separately.' }
    ],
    links: ['/features/secure-zip', '/secret', '/zip-to-link', '/password-protected-pdf', '/security']
  },
  '/word-to-link': {
    title: 'Word to Link: Share a DOCX Without Attaching It',
    q: 'How do I turn a Word document into a link?',
    faq: [{ q: 'Can people read the Word file in the browser?', a: 'Not directly. A DOCX downloads in one tap. If you want it to open in the browser, save it as a PDF in Word and upload that.' }],
    links: ['/pdf-to-link', '/excel-to-link', '/features/replace-file', '/blog/gmail-attachment-size-limit', '/blog/outlook-attachment-size-limit']
  },
  '/excel-to-link': {
    title: 'Excel to Link: Share a Spreadsheet by URL',
    q: 'How do I share an Excel file as a link?',
    faq: [{ q: 'Can the spreadsheet be viewed in the browser?', a: 'A CSV file shows as a table in the browser. An XLSX file downloads in one tap. Export to CSV or PDF if people should read it without Excel.' }],
    links: ['/word-to-link', '/pdf-to-link', '/features/replace-file', '/features/password-protection']
  },
  '/share-files-online': {
    title: 'Share Files Online Free: Any File as a Link',
    q: 'How do I share a file online for free?',
    faq: [
      { q: 'Can I share a file without making an account?', a: 'Yes, up to 25 MB a link. A free account raises that to 100 MB a file and 1 GB in total, and lets you manage your links from any device.' },
      { q: 'Which files open in the browser?', a: 'PDFs, images, video, audio, text, code, JSON, CSV and single-file HTML pages. Word, Excel, PowerPoint and ZIP files download in one tap.' }
    ],
    links: ['/features/file-to-link', '/blog/best-way-to-share-large-files-free', '/large-file-transfer', '/wetransfer-alternative', '/google-drive-alternative', '/features/file-request']
  },
  '/large-file-transfer': {
    title: 'Send Large Files Online: Up to 100 MB, Free',
    q: 'How do I send a file that is too big for email?',
    faq: [
      { q: 'What is the largest file I can send?', a: '100 MB a file with a free or paid account, and 25 MB a link without one. For a single file bigger than that, a transfer service such as WeTransfer (3 GB on its free plan) is the better fit.' },
      { q: 'How big a file can I email?', a: 'Gmail stops at 25 MB and many company mail servers stop lower. Sending a link avoids the limit, because the file never travels inside the email.' }
    ],
    links: ['/blog/gmail-attachment-size-limit', '/blog/whatsapp-file-size-limit', '/blog/best-way-to-share-large-files-free', '/blog/outlook-attachment-size-limit', '/blog/discord-file-size-limit', '/wetransfer-alternative']
  },
  '/view-only-file-sharing': {
    title: 'View-Only File Sharing with Password and Expiry',
    q: 'How do I share a file with a password and an expiry date?',
    faq: [{ q: 'Does this stop people from saving the file?', a: 'No. Anyone who can see a file can keep a copy or take a screenshot. A password, an expiry date and an open limit control who gets in and for how long.' }],
    links: ['/features/expiry-date', '/features/password-protection', '/features/burn-link', '/blog/how-to-send-a-link-that-expires', '/blog/password-protect-a-file-link']
  },
  '/qr-code-generator': {
    title: 'Free QR Code Generator: No Watermark, No Sign-Up',
    q: 'How do I make a QR code for free?',
    how: [
      { t: 'Type or paste', d: 'Put a web address or any text in the box on this page. The QR draws as you type.' },
      { t: 'Download the PNG', d: 'It has no watermark and needs no account.' },
      { t: 'Test it, then print', d: 'Scan it with your phone camera once before you print a stack.' }
    ],
    faq: [
      { q: 'Do these QR codes expire?', a: 'No. A QR made from text or a web address holds that text itself, so it works for as long as the address does. A file QR works until you delete the file\'s link.' },
      { q: 'Can I change where a QR code goes after printing it?', a: 'Not with a plain QR code. If the QR opens a file on Tapdrop, you can replace the file and the same printed code opens the new one.' }
    ],
    links: ['/features/qr-code', '/pdf-to-qr-code', '/menu-qr-code', '/blog/qr-code-for-pdf', '/blog/wedding-photo-sharing-qr-code']
  },
  '/menu-qr-code': {
    title: 'Menu QR Code You Never Have to Reprint, Free',
    q: 'How do I make a QR code for a restaurant menu?',
    how: [
      { t: 'Upload the menu', d: 'Use a PDF or a clear photo of it. Sign in free so you can change it later.' },
      { t: 'Download the QR and print it', d: 'Put it on tables, the counter or the window.' },
      { t: 'Update prices any time', d: 'Replace the file in your dashboard. The printed QR opens the new menu.' }
    ],
    faq: [{ q: 'Do customers need an app to scan it?', a: 'No. The normal camera on almost any phone reads the QR and opens the menu in the browser.' }],
    links: ['/features/qr-code', '/features/replace-file', '/pdf-to-qr-code', '/product-catalogue-link', '/blog/qr-code-for-pdf']
  },
  '/image-to-url': {
    title: 'Image to URL: Free Image Link Generator',
    q: 'How do I convert an image to a URL?',
    faq: [
      { q: 'Can I use the URL inside an <img> tag?', a: 'No. The URL opens a page that shows your image. To embed an image in a website\'s code, use an image host that gives direct file addresses.' },
      { q: 'Can I turn a screenshot into a URL?', a: 'Yes. Copy the screenshot, open this page and press Ctrl+V (Cmd+V on a Mac). Then create the link.' }
    ],
    links: ['/blog/how-to-convert-image-to-url', '/image-to-link', '/qr-code-generator', '/features/file-to-link']
  },
  '/pdf-to-url': {
    title: 'PDF to URL: Get a Web Address for Any PDF, Free',
    q: 'How do I get a URL for a PDF?',
    faq: [{ q: 'Can I choose the words in the URL?', a: 'Yes. Type a link name before you create it, such as price-list, and the address becomes tapdrop.me/d/price-list if that name is free.' }],
    links: ['/pdf-to-link', '/blog/how-to-convert-pdf-to-link', '/pdf-to-qr-code', '/features/replace-file']
  },
  '/video-to-url': {
    title: 'Video to URL: Turn an MP4 into a Link, Free',
    q: 'How do I convert a video to a URL?',
    faq: [{ q: 'Which video formats play in the browser?', a: 'MP4 with H.264 video plays almost everywhere. Some MOV files from an iPhone only play on Apple devices, so export as MP4 if you are sending to a mixed group.' }],
    links: ['/video-to-link', '/blog/how-to-turn-a-video-into-a-link', '/blog/how-to-send-large-video-files', '/large-file-transfer']
  },
  '/pdf-to-qr-code': {
    title: 'PDF to QR Code: Free, and You Can Swap the PDF',
    q: 'How do I make a QR code for a PDF?',
    how: [
      { t: 'Upload the PDF', d: 'Drop it in the box on this page. Sign in free if you want to replace it later.' },
      { t: 'Download the QR', d: 'It appears next to the link as a PNG with no watermark.' },
      { t: 'Print it', d: 'Scanning opens the PDF in the phone\'s browser.' }
    ],
    faq: [{ q: 'Can I change the PDF after printing the QR code?', a: 'Yes. Replace the PDF from your dashboard. The printed QR stays the same and opens the new file.' }],
    links: ['/blog/qr-code-for-pdf', '/qr-code-generator', '/features/qr-code', '/menu-qr-code', '/pdf-to-link']
  },
  '/password-protected-pdf': {
    title: 'Password Protect a PDF Online and Share It by Link',
    q: 'How do I share a PDF with a password?',
    how: [
      { t: 'Upload the PDF', d: 'Drop it in the box on this page.' },
      { t: 'Type a password', d: 'Add an expiry or a download limit as well if you need one.' },
      { t: 'Send the link and password separately', d: 'For example the link by email and the password by text message.' }
    ],
    faq: [{ q: 'Does this encrypt the PDF file itself?', a: 'No. The password locks the link. Once someone has the password and downloads the PDF, their copy has no lock. To lock the file itself, put it in a Secure ZIP.' }],
    links: ['/features/password-protection', '/secure-zip', '/blog/password-protect-a-file-link', '/features/burn-link', '/view-only-file-sharing']
  },
  '/proposal-tracking': {
    title: 'Proposal Tracking: See When a Client Opens It, Free',
    q: 'How do I know if a client opened my proposal?',
    faq: [{ q: 'Can I see who opened it?', a: 'No. Tapdrop shows how many times the link was opened and when the last open was, not names. Send each client their own link to tell them apart.' }],
    links: ['/docsend-alternative', '/blog/know-when-someone-opens-your-pdf', '/blog/get-clients-to-pay-invoices-on-time', '/features/expiry-date', '/features/replace-file']
  },
  '/html-hosting': {
    title: 'HTML to Link: Put an HTML File Online',
    q: 'How do I turn an HTML file into a link?',
    how: [
      { t: 'Save one .html file', d: 'Keep the CSS and JavaScript inside it.' },
      { t: 'Upload it', d: 'Drop it in the box on this page and give the link a readable name.' },
      { t: 'Send the URL', d: 'The page runs in the visitor\'s browser. Replace the file to publish a new version.' }
    ],
    faq: [{ q: 'Can I host a whole website here?', a: 'No. It is for single-page files such as mockups, reports and pages made with an AI assistant. A site with many pages needs a web host.' }],
    links: ['/blog/host-html-file-free', '/docs/developers', '/portfolio-link', '/features/replace-file']
  },

  '/wedding-photos': {
    title: 'Wedding Photo Sharing with a QR Code for Guests',
    q: 'How do I share wedding photos with guests?',
    faq: [{ q: 'Can guests upload their own photos?', a: 'Yes, with a file request. It is a separate link that guests open to send you their photos, without an account. Only you can see what they send.' }],
    links: ['/features/file-request', '/blog/wedding-photo-sharing-qr-code', '/features/qr-code', '/event-photos', '/image-to-link']
  },
  '/event-photos': {
    title: 'Event Photo Sharing: One Gallery Link for Everyone',
    q: 'How do I share event photos with everyone who came?',
    links: ['/features/file-request', '/features/qr-code', '/wedding-photos', '/image-to-link']
  },
  '/family-photos': {
    title: 'Share Family Photos Online in Full Quality',
    q: 'How do I send family photos without losing quality?',
    links: ['/image-to-link', '/features/password-protection', '/blog/whatsapp-file-size-limit', '/event-photos']
  },
  '/client-photo-proofs': {
    title: 'Photo Proofing: Send Client Proofs by Link',
    q: 'How do I send photo proofs to a client?',
    links: ['/features/password-protection', '/features/upi-paid-links', '/blog/sell-photos-online', '/image-to-link', '/features/expiry-date']
  },
  '/class-photos': {
    title: 'Share Class Notes and Photos with One QR Code',
    q: 'How do I share class notes with a QR code?',
    links: ['/features/qr-code', '/features/time-lock', '/blog/how-to-sell-notes-online', '/features/file-request']
  },
  '/property-listing-link': {
    title: 'Property Listing Link: Photos, Plan and Video in One',
    q: 'How do I share a property listing as one link?',
    links: ['/features/qr-code', '/features/replace-file', '/image-to-link', '/video-to-link']
  },
  '/product-catalogue-link': {
    title: 'Product Catalogue Link That Stays Up to Date',
    q: 'How do I share a product catalogue as a link?',
    links: ['/pdf-to-link', '/menu-qr-code', '/features/replace-file', '/features/qr-code']
  },
  '/pitch-deck-link': {
    title: 'Pitch Deck Link You Can Update After Sending',
    q: 'How do I send a pitch deck to investors as a link?',
    links: ['/blog/how-to-send-a-pitch-deck', '/docsend-alternative', '/features/password-protection', '/proposal-tracking']
  },
  '/resume-link': {
    title: 'Resume Link: Share Your CV as a URL, Always Current',
    q: 'How do I make a link for my resume?',
    faq: [{ q: 'What should I name my resume link?', a: 'Use your name and a plain word, such as tapdrop.me/d/asha-rao-cv. It is easy to read out and looks tidy on LinkedIn.' }],
    links: ['/portfolio-link', '/pdf-to-link', '/features/replace-file', '/features/qr-code']
  },
  '/portfolio-link': {
    title: 'Portfolio Link: PDF, Gallery or One-Page Site',
    q: 'How do I share my portfolio as a link?',
    links: ['/resume-link', '/html-hosting', '/image-to-link', '/features/replace-file']
  },

  '/wetransfer-alternative': { title: 'WeTransfer Alternative: Links That Do Not Expire', links: ['/blog/wetransfer-link-expired', '/large-file-transfer', '/features/replace-file', '/features/expiry-date'] },
  '/google-drive-alternative': { title: 'Google Drive Alternative Without Access Requests', links: ['/blog/google-drive-request-access-fix', '/blog/google-drive-download-quota-exceeded', '/features/password-protection', '/share-files-online'] },
  '/dropbox-alternative': { title: 'Dropbox Alternative for Sending Files by Link', links: ['/blog/dropbox-link-not-working', '/share-files-online', '/features/file-request', '/features/expiry-date'] },
  '/linkinseconds-alternative': { title: 'LinkInSeconds Alternative with 1 GB Free', links: ['/features/replace-file', '/features/burn-link', '/features/time-lock', '/features/upi-paid-links'] },
  '/docsend-alternative': { title: 'DocSend Alternative with Free Open Tracking', links: ['/proposal-tracking', '/pitch-deck-link', '/blog/know-when-someone-opens-your-pdf', '/blog/how-to-send-a-pitch-deck'] }
};

export const defaultHow = (thing) => [
  { t: `Upload the ${thing}`, d: 'Drop it in the box on this page or tap to pick it. Up to 25 MB without an account, 100 MB a file with a free one.' },
  { t: 'Copy the link', d: 'You get a short URL and a QR code. Set a password, an expiry or a download limit first if you want one.' },
  { t: 'Send it anywhere', d: 'Paste it in WhatsApp, email or a bio, or print the QR. It opens in a browser, with no account needed.' }
];
