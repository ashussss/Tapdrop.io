// File-format pages ("mp4 to link", "gif to url"...). See README.md in this folder.
// Size sums use 100 MB = the largest file on any plan (FILE_LIMIT in lib/store.js).
export const FORMATS = [
  {
    path: '/mp4-to-link', nav: 'MP4 to link', accept: 'video/mp4,.mp4', faqThing: 'MP4',
    title: 'MP4 to Link: Turn an MP4 into a Shareable URL, Free',
    h1: 'Turn an MP4 into a link that plays',
    sub: 'Upload an MP4 and get a URL and a QR code. The video plays in the browser, with no ads, no channel and no app.',
    q: 'How do I convert an MP4 to a link?',
    answer: 'Upload the MP4 to Tapdrop and copy the link. Anyone who opens it can press play in their browser or download the original file. One file can be up to 100 MB, which is roughly two to three minutes of 1080p video at a normal export quality.',
    points: ['Plays on phones and computers', 'Original file, never recompressed', 'Swap in a new cut, keep the link'],
    table: {
      title: 'How much MP4 video fits in 100 MB', head: ['Export setting', 'Typical bitrate', 'Length that fits'],
      rows: [['720p, small file', '2.5 Mbps', 'About 5 min 35 s'], ['1080p, web quality', '5 Mbps', 'About 2 min 45 s'], ['1080p, high quality', '8 Mbps', 'About 1 min 45 s'], ['4K', '35 Mbps', 'About 24 s']],
      note: 'Worked out from size = bitrate x time. Sound adds a little. If your clip is longer, lower the bitrate before you lower the resolution.'
    },
    faq: [
      { q: 'Why does my MP4 play sound but show no picture?', a: 'MP4 is only the container. If the video inside is H.265 (HEVC), some browsers cannot decode it. Export again with H.264 video and AAC sound, which plays almost everywhere.' },
      { q: 'Can I embed the MP4 link in my website?', a: 'The link opens a page with a player. It is made for sending to people, not for a video tag in your code.' }
    ],
    links: ['/video-to-link', '/mov-to-link', '/video-to-qr-code', '/send-large-video-free', '/private-video-sharing', '/streamable-alternative']
  },
  {
    path: '/mov-to-link', nav: 'MOV to link', accept: '.mov,video/quicktime', faqThing: 'MOV video',
    title: 'MOV to Link: Share iPhone Videos as a URL',
    h1: 'Share an iPhone MOV as a link',
    sub: 'MOV is what iPhones and Final Cut save. Send it as a link at full quality, and know what to do when the other person has no Apple device.',
    q: 'How do I turn a MOV file into a link?',
    answer: 'Upload the MOV to Tapdrop from your iPhone or Mac and send the link. It opens in Safari straight away. Some Windows and Android browsers cannot play the HEVC video inside many MOV files, so those people can press Download, or you can send an MP4 instead.',
    points: ['Upload straight from iPhone Photos', 'Keeps the original quality', 'Download button for non-Apple viewers'],
    table: {
      title: 'How long an iPhone clip can be before it passes 100 MB', head: ['Camera setting', 'Size per minute', 'Length that fits'],
      rows: [['1080p at 30 fps', 'About 60 MB', 'About 1 min 40 s'], ['1080p at 60 fps', 'About 90 MB', 'About 1 min 5 s'], ['4K at 30 fps', 'About 170 MB', 'About 35 s'], ['4K at 60 fps', 'About 400 MB', 'About 15 s']],
      note: 'Sizes are for the High Efficiency format. Your iPhone lists them under Settings > Camera > Record Video.'
    },
    faq: [
      { q: 'How do I make my iPhone record something everyone can play?', a: 'Go to Settings > Camera > Formats and choose Most Compatible. New videos use H.264, which plays in nearly every browser. Files get bigger, so clips have to be shorter to stay under 100 MB.' },
      { q: 'Is MOV better quality than MP4?', a: 'Not by itself. Both are containers and can hold the same video. What matters is the codec and bitrate inside.' }
    ],
    links: ['/mp4-to-link', '/video-to-link', '/transfer-files-from-android-to-iphone', '/send-large-video-free', '/icloud-alternative']
  },
  {
    path: '/mp3-to-link', nav: 'MP3 to link', accept: '.mp3,audio/mpeg', faqThing: 'MP3',
    title: 'MP3 to Link: Get a URL for Any MP3, Free',
    h1: 'Turn an MP3 into a link people can play',
    sub: 'Upload an MP3 and share a URL with a player on it. Good for songs, sermons, lessons, interviews and recorded calls.',
    q: 'How do I convert an MP3 to a URL?',
    answer: 'Upload the MP3 to Tapdrop and copy the URL. The page shows a play button that works on any phone, and people can download the MP3 too. A 100 MB file holds close to two hours of speech at 128 kbps.',
    points: ['Player opens in the browser', 'Over 40 minutes even at 320 kbps', 'QR code for posters and handouts'],
    table: {
      title: 'How much audio fits in one MP3 link', head: ['MP3 quality', 'Good for', '25 MB, no account', '100 MB, free account'],
      rows: [['128 kbps', 'Speech, podcasts', 'About 27 min', 'About 109 min'], ['192 kbps', 'Music for casual listening', 'About 18 min', 'About 72 min'], ['320 kbps', 'Best MP3 quality', 'About 11 min', 'About 43 min']],
      note: 'Worked out from size = bitrate x time.'
    },
    faq: [
      { q: 'Can I use the link as a direct .mp3 address?', a: 'No. The link opens a page with a player and a download button. Podcast apps and game engines that need an address ending in .mp3 will not accept it.' },
      { q: 'Can I share a song I did not make?', a: 'Only if you have the right to. Sharing music you do not own breaks our Acceptable Use Policy, and we remove those links.' }
    ],
    links: ['/audio-to-link', '/wav-to-link', '/audio-to-qr-code', '/send-beats', '/voice-memo-to-link', '/blog/send-long-voice-message']
  },
  {
    path: '/wav-to-link', nav: 'WAV to link', accept: '.wav,audio/wav', faqThing: 'WAV file',
    title: 'WAV to Link: Send Lossless Audio Without Converting',
    h1: 'Send a WAV without turning it into an MP3',
    sub: 'Chat apps squash audio. A link hands over the same WAV you exported, sample for sample.',
    q: 'How do I send a WAV file as a link?',
    answer: 'Upload the WAV to Tapdrop and send the link. The other person can listen in the browser and download the untouched WAV. WAV files are large, so check the length: 100 MB is about ten minutes of CD-quality stereo.',
    points: ['No conversion, no quality loss', 'Listen first, download after', 'Download limit for unreleased work'],
    table: {
      title: 'How many minutes of WAV fit in 100 MB', head: ['Format', 'Data rate', 'Length that fits'],
      rows: [['Mono, 44.1 kHz, 16-bit', '706 kbps', 'About 19 min 45 s'], ['Stereo, 44.1 kHz, 16-bit (CD)', '1,411 kbps', 'About 9 min 50 s'], ['Stereo, 48 kHz, 24-bit', '2,304 kbps', 'About 6 min'], ['Stereo, 96 kHz, 24-bit', '4,608 kbps', 'About 3 min']],
      note: 'FLAC is also lossless and is usually a good deal smaller, so it is worth exporting for long pieces.'
    },
    faq: [
      { q: 'Will stems stay in sync if I send them as WAVs?', a: 'Yes, the files are not changed. Export every stem from the same start point, zip them and send one ZIP link so nothing gets lost.' },
      { q: 'Does the browser player change the sound?', a: 'The player streams the file you uploaded. For critical listening, download it and open it in your own audio software.' }
    ],
    links: ['/mp3-to-link', '/send-beats', '/audio-to-link', '/zip-to-link', '/features/download-limit']
  },
  {
    path: '/gif-to-link', nav: 'GIF to link', accept: '.gif,image/gif', faqThing: 'GIF',
    title: 'GIF to Link: Turn an Animated GIF into a URL',
    h1: 'Give your GIF its own link',
    sub: 'Upload a GIF from your phone or computer and share a URL where it keeps moving.',
    q: 'How do I turn a GIF into a link?',
    answer: 'Upload the GIF to Tapdrop and copy the link. The page shows the GIF moving, at its original size, and has a download button. It is a link to a page, so it suits chats, emails and QR codes. It is not a direct .gif address for forum or HTML embeds.',
    points: ['Stays animated', 'No watermark on the GIF', 'No account needed under 25 MB'],
    tips: {
      title: 'When a GIF stops moving', items: [
        ['It was saved as a picture', 'Long-pressing a GIF in some apps saves one still frame. Download the file from where it was posted instead.'],
        ['It was pasted, not uploaded', 'Copy and paste often carries only the first frame. Pick the actual .gif file.'],
        ['It is really a video', 'Many "GIFs" online are silent MP4 files. Those work too: upload the MP4 and it plays with controls.']
      ]
    },
    faq: [
      { q: 'Can I put this GIF link in an img tag or a forum signature?', a: 'No. Those need a direct image address, and a Tapdrop link opens a page. Use an image host that allows hotlinking for that.' },
      { q: 'My GIF is huge. What can I do?', a: 'Save it as an MP4. The same animation is usually many times smaller as a video, and it looks better.' }
    ],
    links: ['/image-to-url', '/png-to-link', '/mp4-to-link', '/imgur-alternative', '/catbox-alternative']
  },
  {
    path: '/png-to-link', nav: 'PNG to link', accept: '.png,image/png', faqThing: 'PNG',
    title: 'PNG to Link: Share a PNG with Transparency Intact',
    h1: 'Share a PNG with its transparency intact',
    sub: 'Logos, icons and cut-outs lose their see-through background in many chat apps. A link hands over the real PNG.',
    q: 'How do I turn a PNG into a link?',
    answer: 'Upload the PNG to Tapdrop and send the link. The person sees the image in their browser and downloads the same PNG you uploaded, with the transparent background and sharp edges still there.',
    points: ['Transparent background survives', 'Sharp text and edges', 'Send a whole logo pack as one album'],
    table: {
      title: 'PNG, JPG, SVG or WebP?', head: ['Format', 'Transparent background', 'Best for'],
      rows: [['PNG', true, 'Logos, screenshots, anything with text'], ['JPG', false, 'Photos'], ['SVG', true, 'Logos that must scale to any size'], ['WebP', true, 'Small images on websites']]
    },
    faq: [
      { q: 'Why did my transparent PNG get a white or black background?', a: 'An app turned it into a JPG on the way, and JPG has no transparency. Send the PNG as a link or a file so it is not converted.' },
      { q: 'Can I replace the PNG after I sent the link?', a: 'Yes, if you were signed in when you made it. Press Replace in your dashboard, pick the new PNG, and the same link shows it.' }
    ],
    links: ['/jpg-to-link', '/svg-to-link', '/image-to-url', '/screenshot-to-link', '/press-kit-link']
  },
  {
    path: '/jpg-to-link', nav: 'JPG to link', accept: '.jpg,.jpeg,image/jpeg', faqThing: 'JPG',
    title: 'JPG to Link: Photo URL in Original Quality',
    h1: 'Turn a JPG into a link, at the quality you took it',
    sub: 'Upload one JPG or a whole set. The link opens the original photo, not a shrunken copy.',
    q: 'How do I turn a JPG into a URL?',
    answer: 'Upload the JPG to Tapdrop and copy the URL. The photo opens in any browser at its original resolution. Several JPGs uploaded together become one gallery with one link.',
    points: ['Full resolution, good enough to print', 'One link for many photos', 'Works from the phone camera roll'],
    table: {
      title: 'Is the photo big enough to print?', head: ['Print size', 'Pixels needed at 300 dpi', 'Camera that covers it'],
      rows: [['4 x 6 in', '1200 x 1800', '3 megapixels or more'], ['8 x 10 in', '2400 x 3000', '8 megapixels or more'], ['A3 poster', '3508 x 4961', '18 megapixels or more']],
      note: 'Photos forwarded in chat apps are often smaller than this, which is why prints come out soft.'
    },
    faq: [
      { q: 'Does the link show where the photo was taken?', a: 'Tapdrop does not display it, but the original JPG is not changed. If your camera saved the location inside the file, someone who downloads it can read it. Turn location off when you share from your phone if that matters.' },
      { q: 'Can I turn a HEIC photo into a link too?', a: 'Yes, any file works. HEIC only shows in the browser on Apple devices though, so save it as JPG first if you are sending it to everyone.' }
    ],
    links: ['/image-to-link', '/image-to-url', '/png-to-link', '/image-to-qr-code', '/share-photo-album']
  },
  {
    path: '/screenshot-to-link', nav: 'Screenshot to link', accept: 'image/*', faqThing: 'screenshot',
    title: 'Screenshot to Link: Paste It, Get a URL',
    h1: 'Paste a screenshot, get a link',
    sub: 'Take the screenshot, press Ctrl+V on this page, copy the URL. No saving to the desktop first.',
    q: 'How do I turn a screenshot into a link?',
    answer: 'Copy a screenshot, open this page and press Ctrl+V, or Cmd+V on a Mac. The picture lands in the box above. Press the button to create the link, then paste it into a ticket, chat or email.',
    points: ['Paste, no file to save', 'Text stays sharp', 'Set it to expire in an hour or a day'],
    how: [
      { t: 'Copy the screenshot', d: 'Use the shortcut for your computer from the table on this page.' },
      { t: 'Paste it here', d: 'Click on an empty part of the page and press Ctrl+V or Cmd+V.' },
      { t: 'Create the link', d: 'Pick an expiry if the picture is sensitive, then copy the URL.' }
    ],
    table: {
      title: 'Shortcuts that copy a screenshot', head: ['Device', 'Shortcut', 'What it does'],
      rows: [['Windows 10 and 11', 'Win + Shift + S', 'Select an area, copies it'], ['Mac', 'Ctrl + Shift + Cmd + 4', 'Select an area, copies it'], ['Mac, full screen', 'Ctrl + Shift + Cmd + 3', 'Copies the whole screen'], ['iPhone and Android', 'Side + volume button', 'Saves to Photos, then upload it here']],
      note: 'The TapDrop Chrome extension can take a screenshot of the page and make the link in one step.'
    },
    faq: [
      { q: 'Nothing happens when I paste. Why?', a: 'Click an empty area first, because pasting into a text field does not count. On a Mac, hold Ctrl as well when you take the screenshot. Without it, macOS saves a file instead of copying.' },
      { q: 'Should I blur things before I share?', a: 'Yes. Cover passwords, emails and names before you upload. Use a solid block, since a light blur can sometimes be read.' }
    ],
    links: ['/image-to-url', '/png-to-link', '/temporary-file-upload', '/secret', '/imgur-alternative']
  },
  {
    path: '/powerpoint-to-link', nav: 'PowerPoint to link', accept: '.ppt,.pptx,.pdf', faqThing: 'presentation',
    title: 'PowerPoint to Link: Share a PPT as a URL',
    h1: 'Share a PowerPoint as a link',
    sub: 'Send the PPTX for people who will edit it, or a PDF for people who only need to read it. Same steps, one link.',
    q: 'How do I turn a PowerPoint into a link?',
    answer: 'Upload the .pptx to Tapdrop and copy the link. The other person downloads it in one tap and opens it in PowerPoint, Keynote or Google Slides. If they only need to read it, export it as a PDF and upload that, because a PDF opens in the browser.',
    points: ['PPT, PPTX or PDF', 'Fix a slide after sending', 'See how many times it was opened'],
    table: {
      title: 'Send the PPTX or a PDF?', head: ['What matters', 'PPTX', 'PDF'],
      rows: [['Opens in the browser', false, true], ['Animations and videos play', true, false], ['Other person can edit', true, false], ['Looks the same on every device', 'Only if they have your fonts', true]]
    },
    faq: [
      { q: 'My presentation is over 100 MB. How do I shrink it?', a: 'In PowerPoint, select a picture, choose Picture Format > Compress Pictures and apply it to all of them. Videos inside the deck are usually the biggest part, so share those as separate links.' },
      { q: 'Will my fonts show up on their computer?', a: 'Only if they have them, or if you embed fonts when saving in PowerPoint. A PDF always keeps your fonts.' }
    ],
    links: ['/pitch-deck-link', '/powerpoint-to-qr-code', '/pdf-to-link', '/word-to-link', '/blog/how-to-send-a-pitch-deck']
  },
  {
    path: '/csv-to-link', nav: 'CSV to link', accept: '.csv,.tsv', faqThing: 'CSV',
    title: 'CSV to Link: Share a CSV People Can Read Online',
    h1: 'Share a CSV as a table people can read',
    sub: 'Upload a CSV or TSV and the link shows rows and columns in the browser. No Excel, no Google account.',
    q: 'How do I share a CSV file as a link?',
    answer: 'Upload the CSV to Tapdrop and send the link. The first 500 rows appear as a table in the browser, and the full file is one tap away as a download.',
    points: ['Shows as a table', 'TSV works too', 'Replace it with next week\'s export'],
    tips: {
      title: 'Before you upload the CSV', items: [
        ['Put headers in row one', 'The first row is shown in bold as the column names.'],
        ['Watch for commas inside cells', 'The preview splits on every comma, so "Pune, India" becomes two columns on screen. Export as TSV to avoid it. The download is never changed.'],
        ['Save as UTF-8', 'In Excel pick "CSV UTF-8" so accents, Hindi and currency signs show correctly.'],
        ['Remove private columns', 'Anyone with the link can read every column, so delete phone numbers and emails you do not need to share.']
      ]
    },
    faq: [
      { q: 'Can a script download the CSV from the link?', a: 'The link opens a page for people, not a raw file address for scripts. An API is in private beta. See the developers page.' },
      { q: 'What happens with more than 500 rows?', a: 'The browser shows the first 500. The whole file is there when someone downloads it.' }
    ],
    links: ['/excel-to-link', '/share-code-file', '/docs/developers', '/features/replace-file']
  },
  {
    path: '/svg-to-link', nav: 'SVG to link', accept: '.svg,image/svg+xml', faqThing: 'SVG',
    title: 'SVG to Link: Preview and Share a Vector File',
    h1: 'Share an SVG that people can see and download',
    sub: 'Most chat apps and inboxes show an SVG as a strange attachment. A link shows the drawing.',
    q: 'How do I share an SVG as a link?',
    answer: 'Upload the SVG to Tapdrop and send the link. The drawing shows in the browser, and the download is the original vector file, ready for Figma, Illustrator or a cutting machine.',
    points: ['Shows the drawing, not code', 'Original vector download', 'Good for cut files and logos'],
    tips: {
      title: 'Make sure the SVG looks right for others', items: [
        ['Turn text into outlines', 'If they do not have your font, the browser uses another one. Convert text to paths before exporting.'],
        ['Embed linked pictures', 'An SVG that points to an image on your computer shows a gap. Embed the image instead.'],
        ['Keep the viewBox', 'Without it, the drawing can be cut off when it is shown at a different size.']
      ]
    },
    faq: [
      { q: 'Can I send an SVG to someone with a Cricut or laser cutter?', a: 'Yes. They open the link on the computer that runs the machine and download the SVG. Tell them the size you designed it for, because some programs change the scale when importing.' },
      { q: 'Should I send a PNG as well?', a: 'It helps when the person is not a designer. Upload both files together and one link holds the two.' }
    ],
    links: ['/png-to-link', '/press-kit-link', '/share-cad-files', '/image-to-link']
  },
  {
    path: '/apk-to-link', nav: 'APK to link', accept: '.apk', faqThing: 'APK',
    title: 'Share an APK by Link: Send Test Builds to Android',
    h1: 'Send an APK to testers as a link',
    sub: 'Built an Android app? Put the APK behind a link or QR code and replace it with each new build.',
    q: 'How do I share an APK file?',
    answer: 'Upload your APK to Tapdrop and send the link or show the QR code. The tester opens it on their Android phone, downloads the file and allows installs from that browser. Each new build can replace the old one behind the same link.',
    points: ['Testers scan the QR to download', 'New build, same link', 'Up to 100 MB'],
    how: [
      { t: 'Upload the signed APK', d: 'Sign in first so you can replace it with the next build.' },
      { t: 'Send the link or QR', d: 'Showing the QR on your screen is the quickest way to get it onto a phone.' },
      { t: 'Tester installs it', d: 'Android asks to allow installs from the browser. They allow it, install, and can switch it off again.' }
    ],
    tips: {
      title: 'If the install fails', items: [
        ['"App not installed"', 'An older copy signed with a different key is on the phone. Remove it first.'],
        ['Play Protect warning', 'It can appear for apps Google has not seen. Testers should only continue if they know you.'],
        ['The file is an AAB', 'Phones cannot install an Android App Bundle. Build an APK from Android Studio for sharing.']
      ]
    },
    faq: [
      { q: 'Can I share paid or modified apps?', a: 'No. Only share APKs you made or have the right to give out. Malware and pirated apps are removed under our Acceptable Use Policy.' },
      { q: 'Does this work for iPhone apps?', a: 'No. iPhones do not install apps from a file like this. Use TestFlight.' }
    ],
    links: ['/file-to-qr-code', '/zip-to-link', '/features/replace-file', '/docs/developers']
  },
  {
    path: '/epub-to-link', nav: 'EPUB to link', accept: '.epub,.pdf,.mobi', faqThing: 'ebook',
    title: 'EPUB to Link: Send an Ebook to Any Reader',
    h1: 'Send an EPUB to readers as a link',
    sub: 'Share your ebook with beta readers, reviewers or students. They tap the link and open it in the reading app they already use.',
    q: 'How do I share an EPUB file?',
    answer: 'Upload the EPUB to Tapdrop and send the link. Readers download it and open it in Apple Books, Google Play Books, Kobo or Kindle. Browsers do not display EPUB pages, so add a PDF next to it if some people want to read online.',
    points: ['EPUB and PDF behind one link', 'Limit how many times it is downloaded', 'Fix a typo and keep the link'],
    table: {
      title: 'How readers open an EPUB', head: ['Device', 'App', 'What to do'],
      rows: [['iPhone, iPad, Mac', 'Apple Books', 'Tap the downloaded file'], ['Android', 'Google Play Books', 'Open the file and choose Play Books'], ['Kindle', 'Send to Kindle', 'Upload the EPUB on Amazon\'s Send to Kindle page'], ['Kobo', 'Kobo eReader', 'Copy it over by USB']]
    },
    faq: [
      { q: 'Can I stop readers from passing my book on?', a: 'Not fully. A download limit and a separate link for each reader make casual sharing harder, but anyone who has the file can copy it.' },
      { q: 'Can I sell the ebook with this link?', a: 'In India, yes. Set a rupee price and buyers pay your UPI ID. Tapdrop takes 8% of each sale. For card payments, use a store such as Gumroad or Payhip.' }
    ],
    links: ['/blog/how-to-sell-an-ebook', '/features/upi-paid-links', '/pdf-to-link', '/features/download-limit']
  },
  {
    path: '/share-code-file', nav: 'Share a code file', accept: '.txt,.md,.json,.js,.jsx,.ts,.tsx,.py,.css,.xml,.yml,.yaml,.sql,.sh,.java,.c,.cpp,.go,.rs,.rb,.php,.log', faqThing: 'code file',
    title: 'Share a Code, JSON or Text File as a Link',
    h1: 'Share a code or text file as a readable page',
    sub: 'Drop a .py, .js, .json, .sql, .log or .txt file. The link shows the text in the browser, with indentation kept.',
    q: 'How do I share a code file as a link?',
    answer: 'Upload the file to Tapdrop and send the link. Text and code show as plain monospaced text in the browser, and the original file can be downloaded. There is no syntax colouring, so for a long review a Git repository is the better place.',
    points: ['Indentation kept', 'Log files and JSON too', 'Can expire after an hour'],
    table: {
      title: 'What opens as text in the browser', head: ['Type', 'File endings'],
      rows: [['Web', '.js .jsx .ts .tsx .css'], ['Back end', '.py .java .go .rs .rb .php .c .cpp .sh .sql'], ['Data and config', '.json .xml .yml .yaml'], ['Notes and logs', '.txt .md .log'], ['Runs as a live page', '.html']],
      note: 'Very long files are cut in the preview at 400,000 characters. The download is always complete.'
    },
    faq: [
      { q: 'Can I share an API key or a .env file this way?', a: 'Use Send a Secret for that. It locks the text in your browser and deletes it after one read. A normal link can be opened many times.' },
      { q: 'Can the other person edit the code?', a: 'No, they can only read and download it. Upload a new version with Replace when you change it.' }
    ],
    links: ['/secret', '/csv-to-link', '/html-hosting', '/docs/developers']
  },
  {
    path: '/share-cad-files', nav: 'Share CAD and STL files', accept: '.stl,.step,.stp,.dwg,.dxf,.obj,.3mf,.pdf', faqThing: 'CAD file',
    title: 'Share CAD Files: Send STL, STEP and DWG by Link',
    h1: 'Send STL, STEP and DWG files by link',
    sub: 'Email blocks big drawings and chat apps rename them. Send the drawing to your client or print shop as a link, then replace it at every revision.',
    q: 'How do I send a CAD file to someone?',
    answer: 'Upload the drawing to Tapdrop and send the link. The other person downloads the original file with one tap. There is no 3D preview in the browser, so add a PDF or a picture to the same link for people who do not have CAD software.',
    points: ['Any format, original file', 'Add a PDF drawing beside it', 'Revision B replaces A, same link'],
    table: {
      title: 'Which format should you send?', head: ['Send', 'When', 'Keeps exact geometry'],
      rows: [['STEP', 'A machine shop or another CAD program', true], ['STL', '3D printing', 'No, it is a mesh'], ['3MF', '3D printing with units and colour', 'No, it is a mesh'], ['DWG or DXF', '2D drawings, laser cutting', true], ['PDF', 'Approval by a client', 'For viewing only']]
    },
    faq: [
      { q: 'How do I share an assembly with many parts?', a: 'Export one STEP file of the whole assembly, or zip the folder with all referenced parts. A single assembly file without its parts will not open properly.' },
      { q: 'Why did my STL come out the wrong size?', a: 'STL files do not store units. Tell the print shop whether it is in millimetres or inches, or send a 3MF, which does store them.' }
    ],
    links: ['/zip-to-link', '/floor-plan-link', '/svg-to-link', '/features/password-protection', '/features/replace-file']
  }
];
