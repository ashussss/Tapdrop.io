// "How do I send X" and private-sharing pages.
const MAIL = [['Mailbox provider limits (Suped)', 'https://www.suped.com/knowledge/email-deliverability/technical/what-are-the-attachment-and-message-size-limits-for-different-mailbox-providers'], ['iCloud Mail limits (Apple)', 'https://support.apple.com/102198']];

export const SENDING = [
  {
    path: '/share-pdf-online', group: 'send', nav: 'Share a PDF online', accept: '.pdf', faqThing: 'PDF',
    title: 'Share a PDF Online Free: Link, QR or Password',
    h1: 'Share a PDF online, with one person or with everyone',
    sub: 'Upload the PDF once, then choose who gets in: anyone with the link, only people with the password, or one person one time.',
    q: 'How do I share a PDF online for free?',
    answer: 'Upload the PDF to Tapdrop and send the link. It opens in the browser, so nobody needs Adobe Reader or an account. For private PDFs add a password or an end date before you create the link.',
    points: ['Reads in the browser', 'Search engines are told to skip it', 'Free up to 100 MB a file'],
    table: {
      title: 'Pick the way that fits', head: ['You are sharing with', 'Use', 'Why'],
      rows: [['One client', 'Link and password', 'Send the password in a different app'], ['A class or a team', 'Link with a readable name', 'Easy to write on a board'], ['People in a room', 'QR code', 'Nobody has to type'], ['One person, one time', 'Burn link', 'Stops after a single download'], ['The public', 'Your own website', 'Shared Tapdrop links stay out of Google']]
    },
    faq: [
      { q: 'Will my PDF show up on Google?', a: 'Shared links tell search engines not to list them, and we never publish a list of links. If you post the link in public, anyone who sees it can open it.' },
      { q: 'Can several people comment on the PDF?', a: 'Not on Tapdrop. It is for sharing a finished PDF. For comments, use Google Drive or Adobe Acrobat.' }
    ],
    links: ['/pdf-to-link', '/password-protected-pdf', '/pdf-to-qr-code', '/pdf-tracking', '/features/burn-link', '/blog/how-to-convert-pdf-to-link']
  },
  {
    path: '/send-large-video-free', group: 'send', nav: 'Send a large video free', accept: 'video/*', faqThing: 'video',
    title: 'Send a Large Video Free Without Losing Quality',
    h1: 'Send a large video free, without the blur',
    sub: 'Up to 100 MB goes through here as a link, untouched. Bigger than that? This page shows how to shrink it, or which service to use instead.',
    q: 'How can I send a large video for free?',
    answer: 'If the video is 100 MB or less, upload it to Tapdrop and send the link. The other person watches or downloads the original file. If it is bigger, re-export it at 1080p and 5 Mbps, which brings a two-minute clip to about 75 MB, or use a transfer service with a higher limit.',
    points: ['Up to 100 MB with a free account', 'Not recompressed', 'The free link does not run out after a few days'],
    table: {
      title: 'Which free service fits your video?', head: ['Video size', 'Free option', 'Stays online'],
      rows: [['Up to 100 MB', 'Tapdrop', 'Until you delete it'], ['Up to 3 GB', 'WeTransfer Free', '3 days'], ['Up to 5 GB', 'TransferNow Free', '7 days'], ['Up to 50 GB', 'SwissTransfer', 'Up to 30 days']],
      sources: [['WeTransfer', 'https://wetransfer.com/help-center/how-to/transfer-availability'], ['TransferNow', 'https://www.transfernow.net/en/discover/transfernow-free-forever'], ['SwissTransfer', 'https://www.infomaniak.com/en/support/faq/2929/swisstransfer-guide']]
    },
    how: [
      { t: 'Check the size', d: 'iPhone: open the video and swipe up. Windows: right-click > Properties. Mac: Cmd + I.' },
      { t: 'Shrink it if needed', d: 'The free app HandBrake with the "Fast 1080p30" preset is enough for most clips.' },
      { t: 'Upload and send the link', d: 'Sign in free for files over 25 MB.' }
    ],
    faq: [
      { q: 'How do I send a long video from my iPhone?', a: 'If it is 100 MB or less, upload it from Photo Library here and send the link. That is roughly a minute or two of 1080p video. For longer clips, open the video in Photos, tap Share and choose Copy iCloud Link, or use AirDrop if the other person is next to you.' },
      { q: 'How do I send a long video on WhatsApp?', a: 'Send it as a document: open the chat, tap attach, choose Document and pick the video. It goes uncompressed, up to 2 GB. On iPhone, save the video to the Files app first. If the video is 100 MB or less, you can also upload it here and paste the link into the chat, so it plays in the browser.' },
      { q: 'How do I send a large video on Messenger?', a: 'If Messenger will not take the file, upload it here (up to 100 MB) and paste the link into the chat. The other person opens it in their browser.' },
      { q: 'How do I send a video through email?', a: 'Most mailboxes stop attachments at 20 to 25 MB, so send a link instead. Upload the video, copy the link and paste it into your email.' },
      { q: 'Why does my video look blurry after I send it in a chat?', a: 'Chat apps recompress videos to save data. Sending it as a document or as a link skips that step.' },
      { q: 'Does making it smaller ruin the quality?', a: 'Not if you lower the bitrate a little and keep 1080p. On a phone screen most people cannot tell 5 Mbps from 20 Mbps.' }
    ],
    links: ['/video-to-link', '/mp4-to-link', '/swisstransfer-alternative', '/wetransfer-alternative', '/blog/how-to-send-large-video-files', '/blog/whatsapp-file-size-limit']
  },
  {
    path: '/send-large-files-via-email', group: 'send', nav: 'Send large files by email', faqThing: 'file',
    title: 'Send Large Files via Email: Limits and the Easy Fix',
    h1: 'The file is too big for email. Send this instead',
    sub: 'Every mailbox has a limit, and the smaller of the two decides. Paste a link into the email and neither one matters.',
    q: 'How do I send large files via email?',
    answer: 'Upload the file to Tapdrop, copy the link and paste it into your email. The message stays tiny, so it cannot bounce for its size. Files up to 100 MB fit in one link with a free account.',
    points: ['Nothing to bounce', 'Fix the file after you press Send', 'See if the link was opened'],
    table: {
      title: 'Attachment limits by email service', head: ['Service', 'Limit when sending', 'What it does with bigger files'],
      rows: [['Gmail', '25 MB', 'Swaps in a Google Drive link'], ['Outlook.com', '25 MB', 'Offers a OneDrive link'], ['Yahoo Mail', '25 MB', 'Refuses'], ['iCloud Mail', '20 MB', 'Mail Drop, up to 5 GB for 30 days'], ['Proton Mail', '25 MB', 'Refuses'], ['Zoho Mail, personal', '20 MB', 'Sends a link'], ['Classic Outlook app', '20 MB by default', 'Refuses']],
      note: 'Email coding makes a file about a third bigger on the way, so a file just under the limit can still bounce.', sources: MAIL
    },
    faq: [
      { q: 'I am under 25 MB. Why did my email still bounce?', a: 'The other side has its own limit, and many company servers allow less than Gmail does. The file also grows by about a third when it is packed into an email.' },
      { q: 'Will a link in my email look like spam?', a: 'Write a normal sentence saying what the file is, use a readable link name such as /d/smith-quote, and send it from your usual address.' }
    ],
    links: ['/large-file-transfer', '/blog/gmail-attachment-size-limit', '/blog/outlook-attachment-size-limit', '/zip-to-link', '/icloud-alternative']
  },
  {
    path: '/transfer-files-from-phone-to-pc', group: 'send', nav: 'Phone to PC', faqThing: 'file',
    title: 'Transfer Files from Phone to PC Without a Cable',
    h1: 'Get a file from your phone to your PC, no cable',
    sub: 'Works for iPhone to Windows, Android to Mac and every other mix, because all it needs is a browser on each side.',
    q: 'How do I transfer files from my phone to my PC?',
    answer: 'Open Tapdrop in your phone\'s browser, upload the file and give the link a short name such as mina-photos. Type that address on your PC and download it. If you sign in on both, the link is already waiting in your dashboard.',
    points: ['iPhone, Android, Windows, Mac', 'No app and no pairing', 'Photos arrive at full size'],
    how: [
      { t: 'Upload on the phone', d: 'Tap the box and choose from Photos or Files. Several at once is fine.' },
      { t: 'Name the link', d: 'Pick something short that you can type. Add a one-day expiry if it is only for you.' },
      { t: 'Open it on the PC', d: 'Type tapdrop.me/d/ and your name for it, then download.' }
    ],
    table: {
      title: 'Which method is quickest?', head: ['Method', 'Best for', 'Catch'],
      rows: [['Link', 'A few files, any two devices', '100 MB a file, uses your internet'], ['USB cable', 'Thousands of photos', 'You need the right cable'], ['AirDrop', 'iPhone to Mac', 'No Windows'], ['Quick Share for Windows', 'Android to PC nearby', 'Needs the app on the PC']]
    },
    faq: [
      { q: 'How do I send a file the other way, from PC to phone?', a: 'Upload it on the PC and point your phone camera at the QR code next to the link. The file opens on the phone.' },
      { q: 'My iPhone photos arrive as HEIC and Windows will not open them.', a: 'On the iPhone, go to Settings > Camera > Formats and pick Most Compatible for new photos. For old ones, install Microsoft\'s HEIF Image Extensions on the PC.' }
    ],
    links: ['/transfer-files-from-android-to-iphone', '/image-to-link', '/share-files-online', '/features/qr-code', '/temporary-file-upload']
  },
  {
    path: '/transfer-files-from-android-to-iphone', group: 'send', nav: 'Android to iPhone', faqThing: 'file',
    title: 'Transfer Files from Android to iPhone, Free',
    h1: 'Send files between Android and iPhone',
    sub: 'Newer Android phones can now send to an iPhone nearby. For every other phone, and for people who are not in the room, a link does it.',
    q: 'How do I transfer files from Android to iPhone?',
    answer: 'Upload the file from the Android phone to Tapdrop, then scan the QR code with the iPhone camera or send the link by message. The iPhone opens it in Safari, where photos and videos can be saved. It works on every model and at any distance.',
    points: ['Any Android, any iPhone', 'Works across the world', 'Photos and videos keep their quality'],
    table: {
      title: 'Quick Share or a link?', head: ['What matters', 'Quick Share to AirDrop', 'Tapdrop link'],
      rows: [['Phones', 'Newer models from Google, Samsung and others', 'Any phone with a browser'], ['Distance', 'Side by side', 'Anywhere'], ['iPhone setting', 'AirDrop set to Everyone for 10 minutes', 'None'], ['Internet needed', false, true], ['File size', 'Large files are fine', '100 MB a file']],
      sources: [['Android phones that support it (BGR, December 2026)', 'https://www.bgr.com/2347708/list-of-android-phones-that-support-quick-share-with-iphone/']]
    },
    faq: [
      { q: 'I am switching phones. Should I move everything this way?', a: 'No. Use Apple\'s Move to iOS app while you set up the new iPhone. It moves contacts, messages and photos together. A link is for sending a few files.' },
      { q: 'How do I save a video from the link to iPhone Photos?', a: 'Tap Download, open the file from Safari\'s downloads, tap the Share button and choose Save Video.' }
    ],
    links: ['/transfer-files-from-phone-to-pc', '/mov-to-link', '/image-to-link', '/features/qr-code', '/icloud-alternative']
  },
  {
    path: '/send-pdf-on-instagram', group: 'send', nav: 'Send a PDF on Instagram', accept: '.pdf', faqThing: 'PDF',
    title: 'Send a PDF on Instagram: DM, Bio or Story Link',
    h1: 'Instagram will not take your PDF. A link will',
    sub: 'The Instagram app sends photos, videos and voice notes in a DM, but not PDFs. Send the PDF as a link instead.',
    q: 'How do I send a PDF on Instagram?',
    answer: 'Upload the PDF to Tapdrop, copy the link and paste it into the DM. They tap it and read the PDF without leaving their phone. The same link works in your bio and in a story link sticker.',
    points: ['Works in DMs, bio and stories', 'No account for your follower', 'Change the PDF, keep the bio link'],
    how: [
      { t: 'Upload the PDF', d: 'A price list, a free guide, a menu, a class schedule.' },
      { t: 'Name the link', d: 'A name like /d/riya-price-list gets more taps than random letters.' },
      { t: 'Paste it', d: 'In a DM it becomes a tappable link. For a story, add the Link sticker.' }
    ],
    table: {
      title: 'Where a link works on Instagram', head: ['Place', 'Tappable', 'Tip'],
      rows: [['DM', true, 'Say what the PDF is before the link'], ['Bio', true, 'Edit profile > Links'], ['Story', true, 'Use the Link sticker'], ['Post caption', false, 'Write "link in bio"'], ['Comment', false, 'Reply that you have sent a DM']],
      sources: [['What Instagram DMs accept (Reachlee, December 2026)', 'https://www.reachlee.co/guides/send-files-on-instagram/']]
    },
    faq: [
      { q: 'Can a business send a PDF in a DM directly?', a: 'Only through a tool that uses Meta\'s messaging API, and only after the person has messaged the business first. In the normal app you need a link.' },
      { q: 'Can I see how many followers opened my PDF?', a: 'You see how many times the link was opened and when the last open was. You do not see who opened it.' }
    ],
    links: ['/pdf-to-link', '/features/my-page', '/product-catalogue-link', '/send-pdf-by-text', '/blog/deliver-lead-magnet-pdf']
  },
  {
    path: '/send-pdf-by-text', group: 'send', nav: 'Send a PDF by text', accept: '.pdf', faqThing: 'PDF',
    title: 'Send a PDF by Text Message (SMS), Free',
    h1: 'Text someone a PDF, on any phone',
    sub: 'Plain SMS carries words, not files. Put the PDF behind a link and the text gets through to every phone.',
    q: 'How do I send a PDF by text message?',
    answer: 'Upload the PDF to Tapdrop, copy the short link and paste it into your text. It opens in the browser on iPhone and Android. This avoids the trouble with MMS, where carriers set small size limits and many phones refuse PDFs.',
    points: ['Any phone, any carrier', 'Send from a computer too', 'Password for bills and records'],
    table: {
      title: 'What each kind of text can carry', head: ['Message type', 'Can it carry a PDF?'],
      rows: [['SMS (green bubble, plain text)', 'No, only a link'], ['MMS', 'Sometimes, if the file is small and the carrier allows it'], ['iMessage (iPhone to iPhone)', 'Yes'], ['RCS', 'Usually, if both phones and carriers support it']]
    },
    faq: [
      { q: 'How should I write the text so people trust the link?', a: 'Start with your name and what the file is: "Hi Tom, this is Priya from Oak Dental. Your treatment plan: tapdrop.me/d/oak-tom". A bare link looks like a scam.' },
      { q: 'Can I text one PDF to many people?', a: 'Yes, everyone can open the same link. If you want to know which person opened it, make a separate link for each.' }
    ],
    links: ['/share-pdf-online', '/send-pdf-on-instagram', '/password-protected-pdf', '/pdf-to-url']
  },
  {
    path: '/secure-document-sharing', group: 'private', nav: 'Secure document sharing', faqThing: 'document',
    title: 'Secure Document Sharing: Send Documents Safely, Free',
    h1: 'Send a private document without leaving copies around',
    sub: 'ID scans, tax papers, contracts and bank letters. Pick the level of protection that fits, from a simple password to a file we cannot open.',
    q: 'What is the safest way to send documents online?',
    answer: 'Lock the document before it leaves your computer, then send the password another way. On Tapdrop, Secure ZIP encrypts files with AES-256 in your browser, and you share the result as a link with one download allowed. For everyday papers, a password and an end date on the link are enough.',
    points: ['Encrypt in your own browser', 'One-download links', 'Delete it once they have it'],
    table: {
      title: 'Choose the protection', head: ['How private', 'What to use', 'What it stops'],
      rows: [['Everyday', 'Link and password', 'Someone who finds or guesses the link'], ['Private', 'Password and one download', 'The link being passed around later'], ['Very private', 'Secure ZIP, then share the link', 'Anyone without the password, including us'], ['A password or number', 'Send a Secret', 'It staying in a chat history']]
    },
    tips: {
      title: 'Four habits that matter more than the tool', items: [
        ['Split the link and the password', 'Email one and text the other. Never put both in the same message.'],
        ['Check who is asking', 'Call the bank, landlord or accountant on a number you already have before you send ID.'],
        ['Cover what they do not need', 'Black out card numbers and ID digits they did not ask for.'],
        ['Clean up', 'Delete the link when they confirm they have the file.']
      ]
    },
    faq: [
      { q: 'Is Tapdrop approved for medical or legal records?', a: 'We do not claim HIPAA or any other certification. If a law tells you which system to use for patient or client records, use an approved one.' },
      { q: 'Is a password on the link the same as encryption?', a: 'No. A link password controls who can open the page. Secure ZIP encrypts the file itself in your browser, so it stays locked even after it is downloaded.' }
    ],
    links: ['/secure-zip', '/features/burn-link', '/secret', '/password-protected-pdf', '/security', '/features/expiry-date']
  },
  {
    path: '/private-video-sharing', group: 'private', nav: 'Private video sharing', accept: 'video/*', faqThing: 'video',
    title: 'Private Video Sharing: Password, No Public Page',
    h1: 'Share a video privately, with only the people you choose',
    sub: 'No channel, no comments, no suggestions. A link, a password if you want one, and an off switch.',
    q: 'How do I share a video privately?',
    answer: 'Upload the video to Tapdrop, set a password and send the link and password separately. Viewers need no account. You can set an end date or a limit on opens, and deleting the link removes the video.',
    points: ['Password on the free plan', 'Never listed or suggested', 'Viewers stay anonymous to each other'],
    table: {
      title: 'Private on Tapdrop and on YouTube', head: ['What matters', 'Tapdrop with a password', 'YouTube Unlisted', 'YouTube Private'],
      rows: [['Who can watch', 'Anyone with link and password', 'Anyone with the link', 'Google accounts you invite'], ['Viewer needs an account', false, false, true], ['Video length', 'What fits in 100 MB', 'Long videos are fine', 'Long videos are fine'], ['Viewer can download the original', true, false, false]]
    },
    faq: [
      { q: 'Can I stop people from downloading or recording the video?', a: 'No. The page has a download button, and any screen can be recorded. Only share with people you trust.' },
      { q: 'Can I share a video of someone else?', a: 'Only with their consent. Intimate or harmful videos shared without permission are removed, and serious cases are reported.' }
    ],
    links: ['/video-to-link', '/video-proofing', '/features/password-protection', '/view-only-file-sharing', '/streamable-alternative']
  },
  {
    path: '/temporary-file-upload', group: 'private', nav: 'Temporary file upload', faqThing: 'file',
    title: 'Temporary File Upload: Auto-Expiring Links, Free',
    h1: 'Upload a file that switches itself off',
    sub: 'One hour, one day, a week, a month, or after one download. Set it when you upload and forget about it.',
    q: 'How do I upload a file temporarily?',
    answer: 'Add the file on Tapdrop, open the expiry option and choose 1 hour, 1 day, 7 days or 30 days, then create the link. When the time is up the link stops opening the file. For something that should be seen once, allow a single download instead.',
    points: ['1 hour to 30 days', 'Or stop after a number of downloads', 'No account needed under 25 MB'],
    table: {
      title: 'Which limit should you use?', head: ['Situation', 'Setting'],
      rows: [['Moving a file to your own other device', '1 hour'], ['Passing a file to a colleague', '1 day'], ['Files for an event or a job post', '30 days'], ['A file for one person only', '1 download'], ['A preview for a small group', 'A cap on opens'], ['Not ready to be seen yet', 'Time-lock: opens at a set time']]
    },
    faq: [
      { q: 'Is the file deleted when the link expires?', a: 'The link stops serving it. To remove the file from your storage as well, delete the link in your dashboard.' },
      { q: 'Can I extend a link that is about to expire?', a: 'No, the end date is fixed when you create the link. If you are not sure, pick the longer time and delete the link yourself when you are done.' }
    ],
    links: ['/features/expiry-date', '/features/burn-link', '/features/download-limit', '/features/time-lock', '/blog/how-to-send-a-link-that-expires', '/secret']
  },
  {
    path: '/file-sharing-without-account', group: 'private', nav: 'Share without an account', faqThing: 'file',
    title: 'File Sharing Without an Account: No Sign-Up Needed',
    h1: 'Share a file without signing up',
    sub: 'No email address, no verification code, no app. Up to 25 MB goes out as a link in a few seconds.',
    q: 'How can I share a file without making an account?',
    answer: 'Drop the file on this page, press Skip when it asks you to sign in, and copy the link. A guest link holds up to 25 MB. The person who opens it needs no account either, and never sees your name or email.',
    points: ['Up to 25 MB a link as a guest', 'Password and expiry still work', 'Your name is not shown'],
    table: {
      title: 'Guest or free account?', head: ['What you get', 'Guest', 'Free account'],
      rows: [['Size', '25 MB a link', '100 MB a file, 1 GB in total'], ['Password, expiry, QR code', true, true], ['See your links on another device', false, true], ['Replace the file later', false, true], ['Costs money', false, false]]
    },
    faq: [
      { q: 'Is this anonymous file sharing?', a: 'The person opening the link does not learn who sent it. It is not a tool for hiding from the law: like any website we can see technical data such as IP addresses, and we remove illegal files.' },
      { q: 'Where do I find a link I made as a guest?', a: 'The same browser remembers it under My links. Clear your browser data and that list is gone, so save the link somewhere if it matters.' }
    ],
    links: ['/share-files-online', '/temporary-file-upload', '/transfernow-alternative', '/smash-alternative', '/secret']
  },
  {
    path: '/pdf-tracking', group: 'private', nav: 'PDF tracking', accept: '.pdf', faqThing: 'PDF',
    title: 'PDF Tracking: See When Your PDF Is Opened, Free',
    h1: 'Know when your PDF was opened',
    sub: 'A PDF attached to an email tells you nothing. A PDF behind a link tells you how many times it was opened, and when the last time was.',
    q: 'How can I track if someone opened my PDF?',
    answer: 'Upload the PDF to Tapdrop and send the link instead of the file. Your dashboard shows the number of opens and the time of the latest one. Send every person their own link if you need to know whose copy was opened.',
    points: ['Open count on the free plan', 'Time of the last open', 'No sign-in for the reader'],
    table: {
      title: 'What you can and cannot see', head: ['Question', 'Tapdrop', 'Why'],
      rows: [['Was it opened?', true, 'Counted each time the link opens'], ['When was it last opened?', true, 'Shown in your dashboard'], ['Who opened it?', false, 'Readers are not asked for a name'], ['Which pages did they read?', false, 'Use DocSend for that'], ['Opened after they downloaded it?', false, 'No tool can see inside a saved copy']]
    },
    tips: {
      title: 'Reading the count without fooling yourself', items: [
        ['Your own checks count too', 'Open the link once to test it, then note the number.'],
        ['Two opens in a day', 'Often means it was passed to a colleague. That is a good time to follow up.'],
        ['No opens after three days', 'The email may be in spam. Send a short message another way.']
      ]
    },
    faq: [
      { q: 'Can I put tracking inside the PDF file itself?', a: 'Not reliably. PDF readers block it or warn about it. Counting opens of a link is the method that works.' },
      { q: 'Does the reader know that opens are counted?', a: 'Tapdrop does not show them a counter. It is fair to mention it if you are sending something sensitive.' }
    ],
    links: ['/proposal-tracking', '/docsend-alternative', '/blog/know-when-someone-opens-your-pdf', '/share-pdf-online']
  }
];
