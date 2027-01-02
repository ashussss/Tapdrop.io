// The emails everyone who signs up gets, in order: six in the first 15 days, then one tip a week.
// Sent by _mail.js, one person at a time. To add a week, add an entry at the END: people are
// remembered by how many they have had, so moving or removing one makes somebody miss or repeat one.
//   days      how long after the previous email this one goes out
//   freeOnly  only for accounts that have not paid (and never for newsletter-only readers)
// Copy rule: plain words, one button, and only what the site really does.
const DAY_GAP_WEEK = 7;

export const MAILS = [
  {
    // Always first. The form is /testimonial. Never offer a reward for filling it in.
    id: 'testimonial', days: 0,
    subject: 'Welcome to TapDrop. Can I ask you for one thing?',
    preview: 'Two or three honest sentences, about a minute.',
    title: 'Tell me how it goes',
    body: [
      'Thanks for signing up. TapDrop is new, and a few words from people who use it help others decide whether to try it.',
      'So once you have sent your first file, would you tell me how it went? What you sent, who it was for, and what you liked or didn\'t. Two or three honest sentences are enough.',
      'The form takes about a minute, with no sign-in. Your name is needed and a photo is optional. If you agree, I may put your words on our home page.',
      'Haven\'t sent anything yet? Start at tapdrop.me and keep this email for later.'
    ],
    button: ['Write a few words', '/testimonial']
  },
  {
    id: 'welcome', days: 1,
    subject: 'Make your first TapDrop link',
    preview: 'It takes about ten seconds.',
    title: 'Turn a file into a link',
    body: [
      'TapDrop turns any file into a link and a QR code. The person you send it to just taps it: no app, no account, no "request access".',
      'Try it with something you have to send today. A PDF, a few photos, a video, anything up to 100 MB.',
      'Over the next two weeks I\'ll show you the parts people miss, and after that one short tip a week. If that\'s not for you, the unsubscribe link below stops them all.',
      'What are you planning to send with TapDrop? Reply and tell me.'
    ],
    button: ['Make my first link', '/#upload']
  },
  {
    id: 'replace', days: 2,
    subject: 'Sent the wrong file? Keep the link',
    preview: 'Swap the file and the old link opens the new one.',
    title: 'Fix a file after you\'ve sent it',
    body: [
      'You send a price list, then spot the wrong price. Normally you send a second message that says "ignore the last one".',
      'With TapDrop you replace the file instead. Open your dashboard, press the replace button next to the link and pick the new version.',
      'Everyone who opens the same link now gets the new file, marked "latest version". A QR code you already printed works too.'
    ],
    button: ['Open my links', '/dashboard']
  },
  {
    id: 'rules', days: 3,
    subject: 'Decide who opens your file, and for how long',
    preview: 'Passwords, end dates and links that work once.',
    title: 'Put a rule on a link',
    body: [
      'Some files shouldn\'t stay open forever. When you make a link you can add:',
      ['A password, so a forwarded link is no use on its own', 'An end date, from one hour to 30 days', 'A download limit, or "burn after download" for a link that works once', 'An unlock time, so the file stays shut until the moment you choose'],
      'All of these are on the Free plan. For an ID copy or a contract, start with burn after download.'
    ],
    button: ['Make a link with a rule', '/#upload']
  },
  {
    id: 'request', days: 4,
    subject: 'Get files from people without the chasing',
    preview: 'One link, and their files land in your dashboard.',
    title: 'Ask for files with one link',
    body: [
      'Need photos from ten guests, or documents from a client? Make a file request and send them the link.',
      'They open it and upload. They don\'t need an account and can\'t see what anyone else sent. Everything arrives under "Files sent to you" in your dashboard.'
    ],
    button: ['Make a file request', '/dashboard']
  },
  {
    id: 'pro', days: 5, freeOnly: true,
    subject: 'Free or Pro: which one do you need?',
    preview: 'An honest answer, in four lines.',
    title: 'You may not need Pro',
    body: [
      'Free gives you 1 GB, and it has passwords, end dates, QR codes, open counts and file replacement. If that covers you, stay on it.',
      'Pro makes sense when:',
      ['You need more room: it holds 10 GB', 'You send links to clients and don\'t want "Powered by TapDrop" on them'],
      'Pro is $4 a month or $29 a year. Lifetime is $49, paid once. If Pro turns out not to be right for you, ask within 14 days of your first payment and we refund it in full.'
    ],
    button: ['Compare the plans', '/pricing']
  },

  // One a week from here.
  {
    id: 'tip-qr', days: DAY_GAP_WEEK,
    subject: 'A printed QR code you can still change',
    preview: 'Menus, price lists and posters, without a reprint.',
    title: 'Print the QR code once',
    body: [
      'Every TapDrop link has its own QR code. Because you can replace the file behind it, the printed code never goes out of date.',
      'It works well for a menu, a price list, a class handout or a visiting card. Change the PDF, and the code on the table opens the new one.'
    ],
    button: ['See how to do it', '/blog/qr-code-for-pdf']
  },
  {
    id: 'tip-opens', days: DAY_GAP_WEEK,
    subject: 'Did they open your proposal?',
    preview: 'Your dashboard already knows.',
    title: 'See when a file was opened',
    body: [
      'You send a proposal and hear nothing. Before you follow up, look at your dashboard. Each link shows how many times it was opened and when the last one was.',
      'No opens? Send it again, maybe somewhere they check more often. Three opens since yesterday? That\'s a good day to call.'
    ],
    button: ['Read the full guide', '/blog/know-when-someone-opens-your-pdf']
  },
  {
    id: 'tip-gmail', days: DAY_GAP_WEEK,
    subject: 'When Gmail says your file is too big',
    preview: 'Gmail stops at 25 MB. A link doesn\'t.',
    title: 'Get past the 25 MB limit',
    body: [
      'Gmail won\'t attach more than 25 MB. Past that it uses Google Drive, and that\'s often where "You need access" comes from.',
      'Make a TapDrop link and paste it into the email instead. It takes files up to 100 MB each and opens for whoever you send it to.'
    ],
    button: ['See the limits and fixes', '/blog/gmail-attachment-size-limit']
  },
  {
    id: 'tip-page', days: DAY_GAP_WEEK,
    subject: 'One page for your CV, portfolio and contact',
    preview: 'A single link for your bio or your card.',
    title: 'Make your own page',
    body: [
      'Instead of sending five links, send one page. Pick a page name, tick the files you want to show and add your contact buttons.',
      'It comes with a QR code for your visiting card. Replace your CV later and the same page shows the new one.'
    ],
    button: ['Create my page', '/dashboard#my-page']
  },
  {
    id: 'tip-timelock', days: DAY_GAP_WEEK,
    subject: 'Send it today, let it open on Friday',
    preview: 'A link with a countdown.',
    title: 'Lock a file until a date',
    body: [
      'Share the link now and choose when it opens. Until then, people see a countdown. At the time you picked, the file opens by itself.',
      'Use it for an exam paper, a song release, a birthday video or an offer that starts on Monday.'
    ],
    button: ['Make a time-locked link', '/features/time-lock']
  },
  {
    id: 'tip-photos', days: DAY_GAP_WEEK,
    subject: 'Stop sending blurry photos',
    preview: 'Chat apps shrink them. A link keeps the original.',
    title: 'Share photos in full quality',
    body: [
      'WhatsApp makes photos smaller when you send them the normal way. TapDrop keeps the original file.',
      'Drop in the whole set at once and you get one album link. Good for a wedding, a school trip or a product shoot.'
    ],
    button: ['Make an album link', '/#upload']
  },
  {
    id: 'tip-batch', days: DAY_GAP_WEEK,
    subject: '50 files, 50 QR codes, one download',
    preview: 'For when doing them one by one is no fun.',
    title: 'Make QR codes in bulk',
    body: [
      'Certificates, product sheets, museum labels, seating cards: drop in up to 50 files and each one gets its own link and QR code.',
      'You download all the codes as one ZIP, named after your files, with a list of the links. Sign in first so you can replace a file later.'
    ],
    button: ['Open batch QR', '/batch-qr']
  },
  {
    id: 'tip-secret', days: DAY_GAP_WEEK,
    subject: 'Don\'t leave passwords in a chat',
    preview: 'A message that is gone after one read.',
    title: 'Send a secret that disappears',
    body: [
      'A Wi-Fi password or a login you paste into a chat stays there for years. Send a Secret makes a link that works once. After it\'s read, the message is deleted.',
      'It\'s locked in your browser before it leaves, so we can\'t read it either. It\'s free and needs no account.'
    ],
    button: ['Send a secret', '/secret']
  },
  {
    id: 'tip-chrome', days: DAY_GAP_WEEK,
    subject: 'Make a link without leaving the page',
    preview: 'TapDrop in your Chrome side panel.',
    title: 'Use TapDrop from Chrome',
    body: [
      'The TapDrop extension sits in Chrome\'s side panel. Drop in a file, right-click a picture, or take a screenshot of the page you\'re on, and you get a link.'
    ],
    button: ['Get the extension', 'https://chromewebstore.google.com/detail/tapdrop-file-to-link-qr-c/jjjkakfnjbkkbclgalmobmhhoemidddk']
  },
  {
    id: 'tip-sell', days: DAY_GAP_WEEK,
    subject: 'Could you sell a file you already have?',
    preview: 'Notes, templates, guides and photos.',
    title: 'Turn a PDF into something you sell',
    body: [
      'Class notes, a design template, a recipe book: if people ask you for a file, some of them may pay for it. Our guide covers what to sell, how to price it and how to send it.',
      'If you\'re in India, you can put a rupee price on a TapDrop link and get paid to your own UPI ID. TapDrop\'s fee is 8% of each sale.'
    ],
    button: ['Read the guide', '/blog/how-to-sell-pdf-online']
  },
  {
    id: 'tip-ai', days: DAY_GAP_WEEK,
    subject: 'Ask Claude or Cursor to share the file',
    preview: 'Connect TapDrop to your AI assistant.',
    title: 'Get a link from your AI assistant',
    body: [
      'If you use Claude, Cursor or another assistant that supports MCP, you can connect TapDrop to it. Then ask it to turn what it just made into a link or a QR code.',
      'Files can be up to 3 MB this way. These links aren\'t tied to your account, so ask for an end date if you need one.'
    ],
    button: ['See how to connect', '/docs/developers']
  },
  {
    id: 'tip-invite', days: DAY_GAP_WEEK,
    subject: 'A week of Pro for you and a friend',
    preview: 'Your invite link is in your dashboard.',
    title: 'Invite someone, both get Pro',
    body: [
      'Know someone who keeps fighting with attachments? Send them the invite link from your dashboard.',
      'When they make a new account and confirm their email, you both get 7 days of Pro. You can do this with up to 10 friends.',
      'And if something in TapDrop annoys you, reply to this email and tell me.'
    ],
    button: ['Get my invite link', '/dashboard']
  }
];
