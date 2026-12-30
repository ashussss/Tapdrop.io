// QR pages. The downloaded PNG is 600 px wide (Qr in ui.jsx): about 5 cm / 2 in at 300 dpi.
export const QR = [
  {
    path: '/file-to-qr-code', nav: 'File to QR code', faqThing: 'file',
    title: 'File to QR Code: Make a QR for Any File, Free',
    h1: 'Turn any file into a QR code',
    sub: 'Upload a file, download its QR code, print it. People scan it and the file opens on their phone.',
    q: 'How do I turn a file into a QR code?',
    answer: 'Upload the file to Tapdrop. You get a link and a QR code for it, and you can download the QR as a PNG. A QR code cannot hold a whole file, so it holds the link, and the phone opens the file from there.',
    points: ['PDF, photo, video, audio, ZIP, anything', 'No watermark on the QR', 'Replace the file, keep the printed code'],
    how: [
      { t: 'Upload the file', d: 'Up to 25 MB without an account, 100 MB with a free one.' },
      { t: 'Download the QR', d: 'It appears next to the link as a PNG.' },
      { t: 'Scan it once, then print', d: 'Test with your own phone before you print a stack.' }
    ],
    table: {
      title: 'What people see after they scan', head: ['File', 'On the phone'],
      rows: [['PDF', 'Opens in the browser to read'], ['Photos', 'Picture, or a gallery if there are several'], ['Video and audio', 'A player'], ['CSV', 'A table'], ['Word, Excel, PowerPoint, ZIP', 'A download button']]
    },
    faq: [
      { q: 'Can a QR code store the file itself?', a: 'No. The largest QR code holds about 3 KB, less than a small photo. That is why file QR codes always point to a link.' },
      { q: 'I have 40 files. Do I need to do this 40 times?', a: 'No. The batch QR generator takes up to 50 files at once and gives you all the codes in one ZIP.' }
    ],
    links: ['/batch-qr', '/pdf-to-qr-code', '/image-to-qr-code', '/video-to-qr-code', '/dynamic-qr-code', '/features/qr-code']
  },
  {
    path: '/video-to-qr-code', nav: 'Video to QR code', accept: 'video/*', faqThing: 'video',
    title: 'Video to QR Code: Scan and Play, No YouTube Needed',
    h1: 'A QR code that plays your video',
    sub: 'Put it on packaging, a gift card, an exhibit or a shop window. A scan opens the video, with no ads before it.',
    q: 'How do I make a QR code for a video?',
    answer: 'Upload the video to Tapdrop, download the QR code from the link page and print it. Scanning opens a player in the phone\'s browser. Export the video as MP4 with H.264 so it plays on both iPhone and Android.',
    points: ['No ads, no suggested videos', 'Count of how many times it was opened', 'Swap the video, keep the code'],
    tips: {
      title: 'Make a video people finish after scanning', items: [
        ['Keep it under a minute', 'People are standing up, often on mobile data. A 60-second 1080p clip is around 40 MB at web quality.'],
        ['Shoot it upright', 'They hold the phone vertically when they scan.'],
        ['Add captions', 'Many people watch without sound in shops and museums.'],
        ['Say what the code does', '"Scan to see it assembled" gets more scans than a code on its own.']
      ]
    },
    faq: [
      { q: 'Does the video start by itself?', a: 'No. The page opens with a play button, and the viewer taps it. Phones block videos that start with sound anyway.' },
      { q: 'Can I use a YouTube link in a QR code instead?', a: 'Yes. Paste the YouTube address into the free QR code generator. Upload to Tapdrop when you want no ads and no public listing.' }
    ],
    links: ['/video-to-link', '/mp4-to-link', '/file-to-qr-code', '/instruction-manual-qr-code', '/qr-code-generator']
  },
  {
    path: '/image-to-qr-code', nav: 'Image to QR code', accept: 'image/*', faqThing: 'picture',
    title: 'Image to QR Code: QR Code for a Photo, Free',
    h1: 'Make a QR code that opens a picture',
    sub: 'One photo or a whole gallery behind a single code. Print it on a card, a frame or a label.',
    q: 'How do I make a QR code for an image?',
    answer: 'Upload the image to Tapdrop and download the QR code next to its link. Anyone who scans it sees the picture at full quality. Add several images and the same code opens a gallery.',
    points: ['One photo or many', 'Full quality after the scan', 'Free PNG, no watermark'],
    tips: {
      title: 'Two things people mean by "image to QR code"', items: [
        ['A QR that opens an image', 'That is this page. Upload the picture and the code shows it on the phone.'],
        ['A QR with a logo or picture inside it', 'That is a design effect and Tapdrop does not make it. If you add a logo yourself, keep it small and test the code, because it covers part of the data.'],
        ['Reading a QR from an image', 'To scan a code in a screenshot, open it in Google Lens or in your phone\'s Photos app.']
      ]
    },
    faq: [
      { q: 'Can I change the photo later without a new code?', a: 'Yes, with a free account. Replace the picture in your dashboard and the printed code opens the new one.' },
      { q: 'How many photos can one code open?', a: 'As many as fit in your storage, 1 GB on the free plan with up to 100 MB a file.' }
    ],
    links: ['/file-to-qr-code', '/jpg-to-link', '/share-photo-album', '/memorial-qr-code', '/image-to-link', '/blog/wedding-photo-sharing-qr-code']
  },
  {
    path: '/audio-to-qr-code', nav: 'Audio to QR code', accept: 'audio/*', faqThing: 'recording',
    title: 'Audio QR Code: Make a QR Code for an MP3 or Recording',
    h1: 'A QR code that plays sound',
    sub: 'Put a voice, a song or a spoken guide on paper. People scan and listen in the browser.',
    q: 'How do I make a QR code for an audio file?',
    answer: 'Upload an MP3, M4A or WAV to Tapdrop, or record a voice note in the Voice tab, then download the QR code. A scan opens a page with a player. No app is needed.',
    points: ['Upload or record in the browser', 'MP3 loads quickest on mobile data', 'Record it again, keep the code'],
    tips: {
      title: 'Where an audio QR works well', items: [
        ['Museum and shop labels', 'A 40-second story next to the object, one code per label.'],
        ['Language worksheets', 'Students scan to hear the pronunciation as often as they like.'],
        ['Cards and gifts', 'Record a message, print the code inside the card.'],
        ['Band posters', 'Passers-by hear the track without searching for it.']
      ]
    },
    faq: [
      { q: 'Which audio format should I use?', a: 'MP3 or M4A. They are small and play on every phone. WAV works too but takes longer to load.' },
      { q: 'Can I print a different recording for each student?', a: 'Yes. Put all the recordings into the batch QR generator and it makes one code for each file, up to 50 at once.' }
    ],
    links: ['/mp3-to-link', '/voice-memo-to-link', '/batch-qr', '/file-to-qr-code', '/audio-to-link']
  },
  {
    path: '/word-to-qr-code', nav: 'Word to QR code', accept: '.doc,.docx,.pdf', faqThing: 'document',
    title: 'QR Code for a Word Document: Make One Free',
    h1: 'Make a QR code for a Word document',
    sub: 'Forms, handouts, notices and policies. Print the code once and update the document whenever you need to.',
    q: 'How do I make a QR code for a Word document?',
    answer: 'Save the Word document as a PDF, upload the PDF to Tapdrop and download its QR code. The PDF opens on any phone. You can upload the .docx itself as well, but then the person has to download it and needs an app that opens Word files.',
    points: ['PDF opens on every phone', 'Update the text, keep the code', 'Password if it is internal'],
    how: [
      { t: 'Save as PDF', d: 'In Word choose File > Save As (or Export) and pick PDF.' },
      { t: 'Upload the PDF', d: 'Sign in free if you want to update the document later.' },
      { t: 'Put the QR into your document or poster', d: 'Download the PNG, then use Insert > Pictures in Word.' }
    ],
    table: {
      title: 'What happens after the scan', head: ['You upload', 'iPhone', 'Android'],
      rows: [['PDF', 'Opens in the browser', 'Opens or downloads, depending on the browser'], ['DOCX', 'Downloads, opens in Files preview', 'Downloads, needs Word or Google Docs']]
    },
    faq: [
      { q: 'Can people fill in the Word form from the QR code?', a: 'They can download the DOCX and type in it, but it is awkward on a phone. For sign-ups, link the QR code to an online form instead.' },
      { q: 'Can I get the filled-in forms back?', a: 'Yes. Make a file request in your dashboard and share that link. People upload their finished form to you without an account.' }
    ],
    links: ['/word-to-link', '/pdf-to-qr-code', '/features/file-request', '/file-to-qr-code']
  },
  {
    path: '/powerpoint-to-qr-code', nav: 'PowerPoint to QR code', accept: '.ppt,.pptx,.pdf', faqThing: 'presentation',
    title: 'QR Code for a PowerPoint: Share Slides in the Room',
    h1: 'Let the audience scan your slides',
    sub: 'Put a QR code on the last slide and everyone leaves with the deck. No "can you email it to me?"',
    q: 'How do I make a QR code for a PowerPoint presentation?',
    answer: 'Export the slides as a PDF, upload it to Tapdrop, download the QR code and place it on your last slide. People scan it from their seats and the slides open on their phones.',
    points: ['Slides open on the phone', 'Upload the final deck after the talk', 'Count shows how many opened it'],
    how: [
      { t: 'Make the link first', d: 'Upload a draft PDF before the talk so you have the code. Sign in so you can replace it.' },
      { t: 'Put the QR on a slide', d: 'Make it big, and leave the slide up during questions.' },
      { t: 'Swap in the final deck', d: 'Replace the draft with the finished PDF. The code on the slide still works.' }
    ],
    table: {
      title: 'How big should the code be on screen?', head: ['Furthest seat', 'Width of the code on the screen'],
      rows: [['5 m (16 ft)', 'About 50 cm (20 in)'], ['10 m (33 ft)', 'About 1 m (40 in)'], ['20 m (66 ft)', 'About 2 m (80 in), or put it on handouts']],
      note: 'Rule of thumb: a phone reads a code from about ten times its width.'
    },
    faq: [
      { q: 'Can I add speaker notes to what they get?', a: 'Yes. When you save the PDF, choose Notes Pages in the export options, and each page has the slide with your notes under it.' },
      { q: 'Can I stop access after the event?', a: 'Yes. Pick 7 or 30 days as the expiry when you upload, or delete the link from your dashboard whenever you like.' }
    ],
    links: ['/powerpoint-to-link', '/event-program-qr-code', '/pitch-deck-link', '/pdf-to-qr-code']
  },
  {
    path: '/google-drive-qr-code', nav: 'Google Drive QR code', qrTool: true, faqThing: 'file',
    title: 'QR Code for a Google Drive File or Folder, Free',
    h1: 'Make a QR code for a Google Drive link',
    sub: 'Paste the Drive link into the box, download the QR. First check the sharing setting, or people will scan it and hit "You need access".',
    q: 'How do I make a QR code for a Google Drive file?',
    answer: 'In Google Drive, press Share, set General access to "Anyone with the link" and copy the link. Paste it into the box on this page and download the QR code. It is a plain QR code of your Drive address, so it works for as long as the file stays shared.',
    points: ['Works for files and folders', 'No sign-up, no watermark', 'Nothing is uploaded here'],
    how: [
      { t: 'Open up the file', d: 'Share > General access > Anyone with the link, set to Viewer.' },
      { t: 'Paste the link', d: 'Copy the link from Drive into the box on this page.' },
      { t: 'Test in a private window', d: 'Scan it with a phone that is not signed in to your Google account.' }
    ],
    table: {
      title: 'QR to Drive, or QR to a Tapdrop file?', head: ['What matters', 'Drive link in a QR', 'File on Tapdrop'],
      rows: [['Whole folder', true, 'As a gallery or a ZIP'], ['People can be asked to request access', 'Yes, if sharing is not open', false], ['Replace the file, keep the code', 'With Manage versions in Drive', 'With Replace in the dashboard'], ['Expiry date', 'Eligible work or school accounts', true]]
    },
    faq: [
      { q: 'Why does my QR code say "You need access"?', a: 'The file is still set to Restricted. Change General access to "Anyone with the link". The QR code does not need to change.' },
      { q: 'Does Google Drive have its own QR code?', a: 'Chrome can make one. Open the file in Chrome, choose Save and share (or Cast, save and share) in the menu, then Create QR Code. This page does the same job in any browser.' }
    ],
    links: ['/qr-code-generator', '/google-drive-alternative', '/blog/google-drive-request-access-fix', '/file-to-qr-code']
  },
  {
    path: '/dynamic-qr-code', nav: 'Dynamic QR code', faqThing: 'file',
    title: 'Free Dynamic QR Code for Files: Edit After Printing',
    h1: 'A dynamic QR code for files, free',
    sub: 'Print the code once. Change the file behind it as often as you like, with no monthly fee to keep it alive.',
    q: 'How do I make a dynamic QR code for free?',
    answer: 'Sign in to Tapdrop free, upload a file and print its QR code. When the file changes, press Replace in your dashboard and the same code opens the new version. It is dynamic for files only: you cannot point the code at a different website.',
    points: ['Change the file after printing', 'No countdown on the free plan', 'Open count included'],
    table: {
      title: 'Static or dynamic?', head: ['What matters', 'Static QR', 'Tapdrop file QR'],
      rows: [['Can change after printing', false, 'The file, yes'], ['Counts scans', false, 'Counts opens of the link'], ['Depends on a service', 'No, the address is inside the code', 'Yes, the link must stay up'], ['Good for', 'Wi-Fi, a web address that never changes', 'Menus, price lists, manuals, notices']]
    },
    faq: [
      { q: 'Will the code stop working after a trial?', a: 'No. The free plan has no trial period. The code works until you delete the link or reach an end date that you set.' },
      { q: 'Can I redirect it to my website instead of a file?', a: 'No. If you need to change web addresses behind a code, you need a QR service with redirects. Tapdrop swaps files.' }
    ],
    links: ['/features/replace-file', '/menu-qr-code', '/file-to-qr-code', '/qr-code-generator', '/instruction-manual-qr-code']
  },
  {
    path: '/business-card-qr-code', nav: 'Business card QR code', faqThing: 'page',
    cta: { title: 'Your page, your files, one QR', text: 'Make a free account, choose a page name and tick the files to show. Then download the QR for your card.', label: 'Create my page', to: '/dashboard#my-page' },
    title: 'QR Code for a Business Card That Stays Up to Date',
    h1: 'A business card QR code that never goes out of date',
    sub: 'The code opens your own page with contact buttons, your resume or your catalogue. Change the files later, keep the cards.',
    q: 'How do I put a QR code on my business card?',
    answer: 'Create a free Tapdrop page with your name, contact buttons and the files you want to show, then download its QR code and add it to the card design. When your catalogue or CV changes, replace the file. The cards you already handed out open the new one.',
    points: ['Contact buttons and files on one page', 'Only the files you tick are shown', 'Works with NFC tags as well'],
    how: [
      { t: 'Upload your files', d: 'A CV, portfolio, price list or catalogue.' },
      { t: 'Make the page', d: 'Pick a page name. It stays fixed so printed codes keep working.' },
      { t: 'Add the QR to the card', d: 'At least 2 cm wide, dark on light, with a blank edge around it.' }
    ],
    table: {
      title: 'Which kind of card QR do you need?', head: ['QR holds', 'When scanned', 'Can change later'],
      rows: [['vCard text', 'Offers to save the contact', false], ['Your website', 'Opens the site', 'If you edit the site'], ['Your Tapdrop page', 'Save contact button and your files', 'Yes, files and buttons']]
    },
    faq: [
      { q: 'How small can the QR code be on a card?', a: 'Keep it at 2 cm (0.8 in) or wider. Smaller codes fail on older phones and on textured paper.' },
      { q: 'Can it save my number straight to their contacts?', a: 'Almost. The page has a Save contact button that adds you to their phone book in two taps. A vCard QR code skips the page, but it cannot be changed after printing.' }
    ],
    links: ['/features/my-page', '/resume-qr-code', '/product-catalogue-link', '/flyer-qr-code', '/portfolio-link']
  },
  {
    path: '/resume-qr-code', nav: 'Resume QR code', accept: '.pdf,.doc,.docx', faqThing: 'resume',
    title: 'QR Code for a Resume: Free, Always Your Latest CV',
    h1: 'Add a QR code to your resume',
    sub: 'On paper, the code opens your portfolio or a digital copy. At a job fair, it opens your CV from your phone screen.',
    q: 'How do I make a QR code for my resume?',
    answer: 'Upload your CV as a PDF to Tapdrop, download the QR code and place it in the top corner of the printed resume. Give the link a readable name such as your-name-cv, and print that under the code for people who do not scan.',
    points: ['Opens the PDF on any phone', 'Update the CV, keep the code', 'See if it has been opened'],
    tips: {
      title: 'When a QR on a resume helps, and when it does not', items: [
        ['Use it on paper', 'Job fairs, walk-ins and interviews, where the reader is holding a phone and not a keyboard.'],
        ['Skip it in online applications', 'Someone reading on a screen cannot scan it easily, and application software ignores it. Use a clickable link there.'],
        ['Link to more, not the same', 'On a printed CV, point the code to your portfolio, certificates or a one-minute intro video.'],
        ['Print the address too', 'A short readable link under the code covers everyone.']
      ]
    },
    faq: [
      { q: 'Where should the QR code go on a resume?', a: 'Top right, next to your contact details, about 2 to 2.5 cm wide. Add three words that say what it opens, such as "Scan for portfolio".' },
      { q: 'Will an applicant tracking system read the QR code?', a: 'No. Those systems read text. Keep every important detail in the text of the resume.' }
    ],
    links: ['/resume-link', '/portfolio-link', '/business-card-qr-code', '/pdf-to-qr-code', '/features/my-page']
  },
  {
    path: '/flyer-qr-code', nav: 'Flyer QR code', accept: '.pdf,image/*,video/*', faqThing: 'flyer',
    title: 'QR Code for a Flyer or Poster: Size Guide, Free',
    h1: 'A QR code for flyers and posters that scans first time',
    sub: 'Make the code, then use the size table so people can scan it from where they stand.',
    q: 'How do I put a QR code on a flyer?',
    answer: 'Upload what the flyer should open, such as a menu, a video or a price list, and download the QR code. Place it with a blank margin around it, at least 2 cm wide on a handout and bigger on a poster. Then print one copy and scan it before you print the rest.',
    points: ['PNG ready for Canva and Word', 'Change the offer after printing', 'See how many times it was opened'],
    table: {
      title: 'How big to print the code', head: ['Where', 'Scanned from', 'Code width'],
      rows: [['Flyer in the hand', '20 cm', '2 cm (0.8 in)'], ['Shop counter', '50 cm', '5 cm (2 in)'], ['Poster on a wall', '1.5 m', '15 cm (6 in)'], ['Shop window from the pavement', '3 m', '30 cm (12 in)']],
      note: 'Rule of thumb: width = distance divided by ten. The Tapdrop PNG is 600 pixels wide, sharp up to about 5 cm at 300 dpi. Enlarge it without smoothing for bigger prints.'
    },
    faq: [
      { q: 'What makes a printed QR code fail?', a: 'Light code on a dark background, no blank edge, a glossy fold through the middle, or a size too small for the distance.' },
      { q: 'Can I see which flyer worked best?', a: 'Upload the file once for each place you hand flyers out. Each link has its own code and its own open count.' }
    ],
    links: ['/qr-code-generator', '/dynamic-qr-code', '/menu-qr-code', '/event-program-qr-code', '/batch-qr']
  },
  {
    path: '/event-program-qr-code', nav: 'Event program QR code', accept: '.pdf,image/*', faqThing: 'program',
    title: 'QR Code for Event Programs and Church Bulletins',
    h1: 'Put the program on phones, not on paper',
    sub: 'One code at the door for the wedding program, church bulletin, school concert or conference agenda. Update it when the running order changes.',
    q: 'How do I make a QR code for an event program?',
    answer: 'Save the program as a PDF, upload it to Tapdrop and print the QR code on a sign at the entrance. If a speaker drops out or a hymn changes, replace the PDF. Guests who open or refresh the link see the new one.',
    points: ['Fix the running order on the day', 'One sign instead of 200 copies', 'Reuse the same code every week'],
    tips: {
      title: 'Set it up so everyone can read it', items: [
        ['Design for a phone', 'Use one narrow column and 14-point text or larger. A folded A4 layout is hard to read on a small screen.'],
        ['Print a few copies anyway', 'Some guests have no smartphone, or no signal in the hall.'],
        ['Use one code for a weekly bulletin', 'Replace the PDF each week. Frame the sign and leave it up.'],
        ['Check the signal', 'Stand in the room and scan. If data is weak, put the Wi-Fi details next to the code.']
      ]
    },
    faq: [
      { q: 'Do guests need an app?', a: 'No. The phone camera reads the code and the program opens in the browser.' },
      { q: 'Can the program stay hidden until the event starts?', a: 'Yes. Use the time-lock option. The link shows a countdown and opens by itself at the time you choose.' }
    ],
    links: ['/features/time-lock', '/event-photos', '/flyer-qr-code', '/wedding-photo-upload', '/pdf-to-qr-code']
  },
  {
    path: '/instruction-manual-qr-code', nav: 'Product manual QR code', accept: '.pdf,video/*', faqThing: 'manual',
    title: 'QR Code for a Product Manual or Instructions',
    h1: 'Replace the paper manual with a QR code',
    sub: 'Print one small code on the box. Buyers get the current manual, and you fix mistakes without touching the packaging.',
    q: 'How do I make a QR code for an instruction manual?',
    answer: 'Upload the manual as a PDF to Tapdrop, download the QR code and print it on the product, the box or a card inside. When the manual changes, replace the PDF. Every unit already sold opens the corrected version.',
    points: ['Fix errors after the box ships', 'Add an assembly video', 'Less paper in every box'],
    tips: {
      title: 'What small makers get wrong', items: [
        ['One code for every product', 'Give each model its own file and code, so nobody scrolls through ten products.'],
        ['Code only on the box', 'Boxes are thrown away. Put a second code on the product itself.'],
        ['A manual nobody can read on a phone', 'Export A5 or single-column pages instead of a fold-out A3 sheet.'],
        ['Dropping paper that the law requires', 'Some products must ship with printed safety information. Check the rules where you sell.']
      ]
    },
    faq: [
      { q: 'I sell 30 products. Can I make all the codes together?', a: 'Yes. Drop up to 50 manuals into the batch QR generator. The ZIP has one code for each file, named after it, and a list of links.' },
      { q: 'What if I want a manual in several languages?', a: 'Upload the languages together. The code opens a page with one file for each language, so name the files clearly.' }
    ],
    links: ['/batch-qr', '/video-to-qr-code', '/dynamic-qr-code', '/product-catalogue-link', '/pdf-to-qr-code']
  },
  {
    path: '/memorial-qr-code', nav: 'Memorial QR code', accept: 'image/*,video/*', tab: 'album', faqThing: 'album',
    title: 'Memorial QR Code: Photos and Memories in One Scan',
    h1: 'A QR code that opens their photos',
    sub: 'For an order of service, a memorial card or a keepsake. Family can scan it and see the pictures and videos you chose.',
    q: 'How do I make a memorial QR code?',
    answer: 'Put the photos and videos you want to share into a Tapdrop album and download its QR code. Print it on the order of service or a card. You can keep adding pictures afterwards, and the same code opens them.',
    points: ['Photos and videos together', 'Add more as family send them', 'Password if it is only for family'],
    tips: {
      title: 'Before you print or engrave', items: [
        ['Paper first', 'A card or an order of service can be reprinted. An engraved plate cannot, so take your time with that one.'],
        ['Use a family account', 'The album belongs to the account that made it. Use an email address that more than one person can get into.'],
        ['Keep a second copy', 'Save the originals on a drive as well. No online service can promise to exist forever, and that includes us.'],
        ['Ask before sharing', 'Check that close family are happy with the pictures before the code is handed out.']
      ]
    },
    faq: [
      { q: 'How long will the code work?', a: 'Until the album is deleted. There is no yearly fee on the free plan. For a headstone meant to last decades, a page on a web address your family owns is a safer choice.' },
      { q: 'Can relatives send their own photos?', a: 'Yes. Make a file request and share that link. They upload pictures to you without an account, and you choose which ones to add.' }
    ],
    links: ['/share-photo-album', '/image-to-qr-code', '/features/file-request', '/family-photos', '/event-program-qr-code']
  }
];
