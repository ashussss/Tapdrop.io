// Feature explainer pages (/features/*). One entry per feature, rendered by
// FeaturePage.jsx and picked up by the router, prerenderer and sitemap.
//
// status: 'live' = on the site today, 'new' = just shipped, 'soon' = coming soon
// (the page explains it and the CTA points to the closest thing that works now).
// q = the question people type; `what` must answer it in its first sentence.
// Keep the words simple: if a 10-year-old can't follow a sentence, rewrite it.

export const FEATURES = [
  {
    slug: 'file-to-link',
    q: 'How do I turn a file into a link?',
    status: 'live',
    nav: 'File to link',
    icon: 'Link2',
    h1: 'File to link',
    title: 'File to Link: Turn Any File into a Shareable Link',
    hero: 'You give us a file. We give you a link. Anyone who taps the link sees your file.',
    what: 'Drop any file (a PDF, a photo, a video, a song, a ZIP) and Tapdrop turns it into a short link and a QR code. The person you send it to just taps the link. No app, no account, no "request access".',
    audience: ['Freelancers', 'Students', 'Photographers', 'Small shops', 'Teachers', 'Anyone on WhatsApp'],
    useCases: [
      { who: 'A freelancer', what: 'sends a 60 MB design file to a client on WhatsApp, where the attachment would have been squashed or refused.' },
      { who: 'A student', what: 'shares project notes with the whole class by pasting one link in the group chat.' },
      { who: 'A photographer', what: 'drops 40 full-quality photos and sends the couple one album link instead of 40 blurry forwards.' }
    ],
    steps: [
      { t: 'Drop your file', d: 'Drag it in, tap to pick it, or paste a screenshot.' },
      { t: 'Copy the link', d: 'Tapdrop makes a short link and a QR code in a few seconds.' },
      { t: 'Send it anywhere', d: 'WhatsApp, email, Instagram bio, a printed poster. It just opens.' }
    ],
    why: [
      ['Google Drive', 'A Drive link shows "You need access" unless you remember to set it to "Anyone with the link". A Tapdrop link opens for whoever you send it to.'],
      ['WeTransfer', 'Free WeTransfer links stop working after 3 days. Tapdrop links last as long as you want.'],
      ['Tapdrop', 'Previews for PDFs, photos, video and audio, plus a QR code on every link.']
    ],
    cta: { label: 'Drop a file now', to: '/#upload' },
    faq: [
      ['Does the person I send it to need an account?', 'No. They tap the link and see the file in their browser.'],
      ['Which files work?', 'Any file. PDFs, images, video and audio preview in the browser; everything else downloads in one tap.']
    ]
  },
  {
    slug: 'burn-link',
    q: 'What is a burn link?',
    status: 'new',
    nav: 'Burn link',
    icon: 'Flame',
    h1: 'Burn link',
    title: 'Burn Link: A File Link That Works Only Once',
    hero: 'The link works one time. After that it is gone forever, like a message that eats itself.',
    what: 'A burn link lets exactly one download happen. The moment the file is downloaded, the link stops working for everyone, including the person who opened it. Nobody can forward it and get the file a second time.',
    audience: ['HR teams', 'Founders', 'Lawyers', 'Accountants', 'Anyone sending ID documents'],
    useCases: [
      { who: 'An HR manager', what: 'sends an offer letter with salary details. Once the candidate downloads it, the link is dead.' },
      { who: 'A founder', what: 'shares a private term sheet with one investor and knows it cannot be passed around.' },
      { who: 'A tenant', what: 'sends a copy of their ID card to a landlord without leaving a live link sitting in a chat forever.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Drop it on Tapdrop like any other file.' },
      { t: 'Turn on "Burn after download"', d: 'One switch. The link will allow a single download.' },
      { t: 'Send it', d: 'After one download the link shows "This file is gone" to anyone who tries.' }
    ],
    why: [
      ['Google Drive', 'Drive has no "one download only" setting. A shared link keeps working until you remember to turn it off.'],
      ['WeTransfer', 'A WeTransfer link can be downloaded again and again until it expires.'],
      ['Tapdrop', 'One download, then it burns. You see in the dashboard exactly when it was used.']
    ],
    cta: { label: 'Send a burn link', to: '/#upload' },
    faq: [
      ['What if the person downloads it by mistake on the wrong phone?', 'The link is still burned. Send a fresh link; it takes a few seconds.'],
      ['Can they see a preview first?', 'No. Burn links skip previews so the only way in is the one download.']
    ]
  },
  {
    slug: 'download-limit',
    q: 'How does a download limit work?',
    status: 'new',
    nav: 'Download limit',
    icon: 'Users',
    h1: 'Download limit',
    title: 'Download Limit: Let Only N People Download Your File',
    hero: 'You pick a number, like 10. After 10 downloads, the link closes its door.',
    what: 'Set how many times your file can be downloaded. Tapdrop counts every download, and when the count reaches your number the link stops handing out the file. Good for "first 50 people" offers and for keeping a file inside a small group.',
    audience: ['Creators', 'Coaches', 'Event organisers', 'Small teams', 'Teachers'],
    useCases: [
      { who: 'A creator', what: 'gives away a free wallpaper pack to the first 100 followers. Download 101 sees "All gone".' },
      { who: 'A coach', what: 'shares a workout plan with the 12 people in this month\'s batch, and it cannot leak to 500.' },
      { who: 'A team lead', what: 'sends the board deck to 5 directors with a limit of 5, so it is not passed around the company.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Drop it in.' },
      { t: 'Set a download limit', d: 'Type a number: 5, 50, 500. Whatever you need.' },
      { t: 'Share and watch the count', d: 'Your dashboard shows how many downloads are used, like 7/50.' }
    ],
    why: [
      ['Google Drive', 'Drive cannot stop after a number of downloads. Anyone with the link can download forever.'],
      ['WeTransfer', 'WeTransfer has no "first N people" limit on a link.'],
      ['Tapdrop', 'A real counter on every link, and the door shuts by itself at your number.']
    ],
    cta: { label: 'Set a download limit', to: '/#upload' },
    faq: [
      ['Does opening the page count as a download?', 'Only real downloads count toward the limit.'],
      ['What happens when the limit is reached?', 'The link shows "All downloads used" and stops giving out the file. You can delete it or share a new link.']
    ]
  },
  {
    slug: 'time-lock',
    q: 'What is a time-locked link?',
    status: 'new',
    nav: 'Time-locked reveal',
    icon: 'Hourglass',
    h1: 'Time-locked reveal',
    title: 'Time-Locked Links: Files That Unlock at a Set Time',
    hero: 'Like a gift you can see but not open until your birthday. The file unlocks at the time you choose.',
    what: 'Share the link today, and the file stays locked until a date and time you pick. Before that, people see a countdown. When the clock hits zero, the file opens by itself. Not even someone who knows the link can peek early.',
    audience: ['Musicians', 'Brands', 'Teachers', 'Event hosts', 'Families'],
    useCases: [
      { who: 'A musician', what: 'posts the link to a new song a week early. Fans see a countdown, and it plays at 12:00 on release day.' },
      { who: 'A teacher', what: 'shares the answer key link with the test paper. It only unlocks after the exam ends at 3 pm.' },
      { who: 'A family', what: 'sends a birthday video that cannot be opened before midnight on the big day.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Song, video, PDF, anything.' },
      { t: 'Pick an unlock time', d: 'Choose the date and time it should open.' },
      { t: 'Share the link now', d: 'People see a countdown, and the file opens on time without you lifting a finger.' }
    ],
    why: [
      ['Google Drive', 'Drive cannot hold a file closed until a time. You would have to remember to share it at that exact minute.'],
      ['WeTransfer', 'WeTransfer sends right away. There is no "open later" option.'],
      ['Tapdrop', 'Share early, build hype with a countdown, and the unlock happens on our servers, so nobody gets in early.']
    ],
    cta: { label: 'Make a time-locked link', to: '/#upload' },
    faq: [
      ['Which time zone is used?', 'The time you pick on your device. Everyone sees the countdown to that same moment.'],
      ['Can someone open it early if they know the link?', 'No. The key to the file is only handed out after the unlock time.']
    ]
  },
  {
    slug: 'file-request',
    q: 'What is a file request link?',
    status: 'new',
    nav: 'File request',
    icon: 'Inbox',
    h1: 'File request',
    title: 'File Request Link: Let Anyone Upload Files to You',
    hero: 'Instead of you sending a file, you send a link and people drop their files into it for you.',
    what: 'A file request is a link that works like a letterbox. You send it out, people open it and upload their files, and those files land in your Tapdrop dashboard. They do not need an account, and they cannot see what anyone else sent.',
    audience: ['Photographers', 'Recruiters', 'Teachers', 'Accountants', 'Event organisers'],
    useCases: [
      { who: 'A wedding photographer', what: 'sends one link to all the guests so they can upload their own phone photos from the party.' },
      { who: 'A recruiter', what: 'posts one link where candidates upload their CVs, instead of 200 emails with attachments.' },
      { who: 'An accountant', what: 'sends a link to clients at tax time to upload bills and receipts, no email ping-pong.' }
    ],
    steps: [
      { t: 'Create a request', d: 'Give it a name like "Send me your tax papers".' },
      { t: 'Share the request link', d: 'Paste it in an email, group chat or website.' },
      { t: 'Collect the files', d: 'Everything uploaded shows up under "Files sent to you" in your dashboard.' }
    ],
    why: [
      ['Google Drive', 'Collecting files in Drive usually means a Google Form, and Form uploads make people sign in with Google.'],
      ['WeTransfer', 'With WeTransfer, every person has to send you their own transfer, and those links expire.'],
      ['Tapdrop', 'One link, no sign-in for uploaders, and nobody can see what others sent.']
    ],
    cta: { label: 'Request files', to: '/dashboard' },
    faq: [
      ['Can uploaders see each other\'s files?', 'No. Only you see what was sent.'],
      ['Do they need a Tapdrop account?', 'No. They open the link, pick files and press upload.']
    ]
  },
  {
    slug: 'password-protection',
    q: 'How do I put a password on a file link?',
    status: 'live',
    nav: 'Password protection',
    icon: 'Lock',
    h1: 'Password protection',
    title: 'Password-Protected File Links, Free on Every Plan',
    hero: 'Put a lock on your link. Only people who know the secret word can open the file.',
    what: 'Add a password when you share. Anyone who opens the link sees a lock screen first, and only the right password lets them in. Send the link in one place and the password in another, and even a forwarded link is useless.',
    audience: ['Consultants', 'Doctors and clinics', 'Startups', 'Families', 'Lawyers'],
    useCases: [
      { who: 'A consultant', what: 'sends a pricing proposal by email and texts the password separately to the client.' },
      { who: 'A clinic', what: 'shares a patient\'s report link, with the patient\'s date of birth as the password.' },
      { who: 'A startup', what: 'puts its pitch deck behind a password so a forwarded link does not reach competitors.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Drop it in as usual.' },
      { t: 'Type a password', d: 'Use the box under "Rules", or our free password maker.' },
      { t: 'Send link and password separately', d: 'Link by email, password by text. Two keys, one door.' }
    ],
    why: [
      ['Google Drive', 'Drive has no password on links. It controls access by Google account, which your recipient may not have.'],
      ['WeTransfer', 'Free WeTransfer links are gone after 3 days, so a password there only protects a short-lived transfer.'],
      ['Tapdrop', 'Password lock is free on every plan, and we store only a scrambled version of it, never the real word.']
    ],
    cta: { label: 'Share with a password', to: '/#upload' },
    faq: [
      ['What if I forget the password?', 'Set a new one from your dashboard. The link stays the same.'],
      ['Is it really free?', 'Yes. Every plan, including Free, has password protection.']
    ]
  },
  {
    slug: 'expiry-date',
    q: 'How do I make a link that expires?',
    status: 'live',
    nav: 'Expiry date',
    icon: 'CalendarClock',
    h1: 'Expiry date',
    title: 'Expiring File Links: Set a Date and the Link Turns Off',
    hero: 'Tell the link when to stop working. On that day it switches itself off, like milk with a date on it.',
    what: 'Pick when your link should die: in 1 hour, 1 day, 7 days, 30 days, or never. After that time, the link shows "This link has expired" and the file is no longer handed out. You do not have to remember to turn it off.',
    audience: ['Sales teams', 'Agencies', 'Event planners', 'Shops running offers', 'Anyone sharing private files'],
    useCases: [
      { who: 'A salesperson', what: 'sends a quote that expires in 7 days, so the client knows the price is not forever.' },
      { who: 'An agency', what: 'shares draft designs for a review that ends Friday, after which old drafts cannot float around.' },
      { who: 'A shop', what: 'puts a festival discount coupon PDF behind a link that dies the night the sale ends.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Drop it in.' },
      { t: 'Choose an expiry', d: '1 hour, 1 day, 7 days, 30 days, or never.' },
      { t: 'Share and forget', d: 'The link turns off on time. Your dashboard shows a countdown.' }
    ],
    why: [
      ['Google Drive', 'Google offers expiry dates in Drive only on eligible work or school accounts.'],
      ['WeTransfer', 'On WeTransfer Free, you do not choose: links expire after a few days whether you want that or not.'],
      ['Tapdrop', 'You choose: an hour, a day, a week, a month, or never. Free on every plan.']
    ],
    cta: { label: 'Share with an expiry', to: '/#upload' },
    faq: [
      ['What do people see after it expires?', 'A simple "This link has expired" page. The file is not shown or downloaded.'],
      ['Does my link expire by default?', 'No. Links stay live until you set an expiry or delete them.']
    ]
  },
  {
    slug: 'secure-zip',
    q: 'How do I encrypt files into a ZIP in my browser?',
    status: 'new',
    nav: 'Secure ZIP creator',
    icon: 'FileArchive',
    h1: 'Secure ZIP creator',
    title: 'Secure ZIP Creator: AES-256 Encryption in Your Browser',
    hero: 'Put your files in a locked box that only opens with your password. The box is made on your own computer.',
    what: 'Pick some files and a password, and Tapdrop packs them into one encrypted file using AES-256, the same strength banks use. Everything happens inside your browser, so your files and password never leave your device. You can also check a ZIP someone sent you for tricks before you open it.',
    audience: ['Accountants', 'Lawyers', 'IT teams', 'Developers', 'Anyone emailing sensitive papers'],
    useCases: [
      { who: 'An accountant', what: 'zips a client\'s salary slips and bank statements with a strong password before emailing them.' },
      { who: 'A developer', what: 'sends server keys to a teammate as an AES-256 ZIP that opens in 7-Zip or WinRAR.' },
      { who: 'An office worker', what: 'scans a ZIP from an unknown sender to see if it hides a "zip bomb" or a fake .pdf.exe file.' }
    ],
    steps: [
      { t: 'Open Secure ZIP', d: 'Go to tapdrop\'s Secure ZIP page. Nothing to install.' },
      { t: 'Add files and a password', d: 'Choose a standard AES-256 ZIP or the extra-strong Tapdrop Vault format.' },
      { t: 'Download or share it', d: 'Save the locked file, or upload it to Tapdrop and send the link.' }
    ],
    why: [
      ['Google Drive', 'Drive does not make encrypted ZIPs. You would need to install a separate app.'],
      ['WeTransfer', 'WeTransfer sends files as they are. It does not lock the files themselves.'],
      ['Tapdrop', 'Free, nothing to install, and done fully in your browser, so we never see your files or password.']
    ],
    cta: { label: 'Make a secure ZIP', to: '/secure-zip' },
    faq: [
      ['Can the other person open it without Tapdrop?', 'Yes, if you choose the AES-256 ZIP option. It opens in 7-Zip, WinRAR and similar apps.'],
      ['Do my files get uploaded?', 'No. The locking happens on your device. Nothing is uploaded unless you choose to share it.']
    ]
  },
  {
    slug: 'upi-paid-links',
    q: 'How do I sell a file online with UPI?',
    status: 'new',
    nav: 'UPI paid links',
    icon: 'IndianRupee',
    h1: 'Sell files with UPI paid links',
    title: 'Sell Files Online in India with UPI: Notes, PDFs, Templates',
    hero: 'Put a price on your file. People pay you with UPI, and then they get the file.',
    what: 'Set a price on any link and add your UPI ID. Buyers scan the QR or tap to pay in GPay, PhonePe or Paytm, tap "I\'ve paid", and the file unlocks for them. The money goes straight to your bank account through UPI.',
    audience: ['Students selling notes', 'Teachers and tutors', 'Designers', 'Creators', 'Small businesses in India'],
    useCases: [
      { who: 'A topper', what: 'sells handwritten exam notes as a PDF for ₹49 to juniors on Telegram.' },
      { who: 'A designer', what: 'sells a Canva template pack for ₹199 from a link in their Instagram bio.' },
      { who: 'A fitness coach', what: 'sells a 30-day diet plan PDF for ₹99 without setting up a website or a shop.' }
    ],
    steps: [
      { t: 'Upload the file', d: 'Your notes, template, ebook or video.' },
      { t: 'Set a price and your UPI ID', d: 'Example: ₹49 to yourname@okaxis.' },
      { t: 'Share the link', d: 'Buyers pay by UPI, tap "I\'ve paid", and get the file.' }
    ],
    why: [
      ['Google Drive', 'Drive cannot charge money. You would have to collect payment on your own and then share by hand.'],
      ['WeTransfer', 'WeTransfer cannot sell files either.'],
      ['Tapdrop', 'Price, UPI QR and file in one link. No shop to build and no card payment setup.']
    ],
    cta: { label: 'Sell a file', to: '/#upload' },
    faq: [
      ['Does Tapdrop take a cut?', 'Yes, 8% of each sale. On a ₹100 file you keep ₹92. The buyer\'s full payment goes straight to your UPI ID, and the fee is settled with you separately.'],
      ['Do I need a website or a GST number to start?', 'You do not need a website, and Tapdrop does not ask for a GST number. You need a Tapdrop account and a UPI ID. Tax rules depend on what and how much you sell, so check them for your own case.'],
      ['Can buyers outside India pay?', 'Not through a UPI paid link. Buyers need a UPI app. For cards and international buyers, use a store such as Gumroad or Payhip.'],
      ['How do I know they really paid?', 'The file unlocks when the buyer taps "I\'ve paid", so it works on trust. Every order has a short code in the UPI payment note. Match it with the sales list in your dashboard.']
    ]
  },
  {
    slug: 'ai-suggestions',
    q: 'Can AI name my file and link for me?',
    status: 'new',
    nav: 'AI suggestions',
    icon: 'Sparkles',
    h1: 'AI title, note and link name',
    title: 'AI File Namer: Title, Note and Link Name in One Tap',
    hero: 'Your file is called scan_0023.pdf. AI looks at it and suggests a name people understand.',
    what: 'Yes. Drop a file on Tapdrop and tap "Suggest a title, note and link name with AI". The AI reads a small part of the file and fills in a clear title, one line about what is inside, and a short link name. You can change all three before you make the link.',
    audience: ['Freelancers', 'Students', 'Teachers', 'Small shops', 'Anyone with messy file names'],
    useCases: [
      { who: 'A freelancer', what: 'sends "final_v7_new.pdf" to a client, and the link opens with a proper title and one line that says what it is.' },
      { who: 'A teacher', what: 'shares a scanned worksheet, and the class sees what it is about before opening it.' },
      { who: 'A shop owner', what: 'uploads a product photo and gets a link name that is easy to read out on the phone.' }
    ],
    steps: [
      { t: 'Drop your file', d: 'PDFs, pictures and text files work best, because the AI can look inside.' },
      { t: 'Tap the AI button', d: 'The title, note and link name fill in after a few seconds.' },
      { t: 'Check and send', d: 'Change any word you like, then make your link.' }
    ],
    why: [
      ['Google Drive', 'A shared Drive file opens under its file name, so you rename it yourself first.'],
      ['WeTransfer', 'You type the title and message yourself.'],
      ['Tapdrop', 'One tap fills in the title, the note and the link name, and you have the last word.']
    ],
    cta: { label: 'Try it with a file', to: '/#upload' },
    faq: [
      ['Is my file sent to an AI?', 'Only if you tap the button. Then the file names and a small part of the first file (the first words, or a small copy of a picture) go to Claude, an AI by Anthropic.'],
      ['Does it cost anything?', 'No. You need a free account, and there is a limit on how many times you can use it in an hour.'],
      ['Which files can it read?', 'PDFs with text, pictures, and text files like TXT, CSV and HTML. For other files, such as videos or Word files, it goes by the file name.']
    ]
  },
  {
    slug: 'replace-file',
    q: 'Can I replace a file and keep the same link?',
    status: 'live',
    nav: 'Replace file, keep link',
    icon: 'RefreshCw',
    h1: 'Replace file, keep the link',
    title: 'Replace a File and Keep the Same Link (File Versioning)',
    hero: 'Made a mistake? Swap in the fixed file. The link and QR code stay exactly the same.',
    what: 'Yes. Say you sent the link, then found a typo. With Tapdrop you upload the new file onto the old link. Everyone who opens it now gets the fixed version, with a "Latest version" badge, and any QR you already printed keeps working.',
    audience: ['Restaurants', 'Job seekers', 'Shops with catalogues', 'Teachers', 'Event organisers'],
    useCases: [
      { who: 'A restaurant', what: 'prints a menu QR on every table, then updates prices each month without reprinting a single sticker.' },
      { who: 'A job seeker', what: 'keeps one resume link on LinkedIn and swaps in the newest CV every few months.' },
      { who: 'An event organiser', what: 'shares the schedule link once, then fixes a time change on the morning of the event.' }
    ],
    steps: [
      { t: 'Open your dashboard', d: 'Find the link you want to fix.' },
      { t: 'Tap "Replace file"', d: 'Pick the new version.' },
      { t: 'Done', d: 'Same link, same QR, new file. People see it is the latest version.' }
    ],
    why: [
      ['Google Drive', 'Drive can do this, but the "Manage versions" option is hidden in a menu most people never find.'],
      ['WeTransfer', 'You can edit a transfer you sent, but it still expires, after 3 days on the free plan.'],
      ['Tapdrop', 'One button on every link, and viewers see a "Latest version" badge so they trust what they are reading.']
    ],
    cta: { label: 'Go to my links', to: '/dashboard' },
    faq: [
      ['Does the QR code change?', 'No. The QR points to the link, and the link does not change.'],
      ['Can I add more files instead of replacing?', 'Yes. You can add files to the same link from the dashboard.']
    ]
  },
  {
    slug: 'qr-code',
    q: 'How do I get a QR code for a file?',
    status: 'live',
    nav: 'QR code',
    icon: 'QrCode',
    h1: 'QR code for every link',
    title: 'QR Code for Files: Every Tapdrop Link Gets a Free QR',
    hero: 'Every link also comes as a square picture. Point a phone camera at it and the file opens.',
    what: 'Each Tapdrop link has its own QR code, ready to download and print. Put it on a poster, a visiting card, a table, a slide or a whiteboard. People scan it with their normal camera app, no special app needed.',
    audience: ['Restaurants and cafes', 'Teachers', 'Event hosts', 'Real estate agents', 'Shops'],
    useCases: [
      { who: 'A cafe', what: 'puts the menu QR on every table so customers scan instead of waiting for a paper menu.' },
      { who: 'A teacher', what: 'shows the QR on the projector and the whole class opens the worksheet in ten seconds.' },
      { who: 'A property agent', what: 'prints a QR on the "For Sale" board that opens photos, the floor plan and a walkthrough video.' }
    ],
    steps: [
      { t: 'Share any file', d: 'Upload it to get your link.' },
      { t: 'Download the QR', d: 'It sits right next to the link, as a sharp PNG.' },
      { t: 'Print or show it', d: 'On paper, a screen or a sticker. People scan and the file opens.' }
    ],
    why: [
      ['Google Drive', 'Drive does not hand you a QR code for a shared file. You would need another website.'],
      ['WeTransfer', 'WeTransfer does not make QR codes for transfers.'],
      ['Tapdrop', 'A free QR on every link, no watermark, and it keeps working even when you replace the file.']
    ],
    cta: { label: 'Make a QR code', to: '/qr-code-generator' },
    faq: [
      ['Is there a watermark?', 'No. The QR is clean and free.'],
      ['Can I make a QR for a website, not a file?', 'Yes. Use the free QR code generator and paste any link.']
    ]
  },
  {
    slug: 'my-page',
    q: 'How do I make a digital business card that shows my latest resume?',
    status: 'new',
    nav: 'My page and business card',
    icon: 'Contact',
    h1: 'Your page and living business card',
    title: 'Link in Bio for Files and QR Business Card',
    hero: 'One link with your name, your resume and your files. Print its QR on a card once.',
    what: 'Make a free account, pick a page name and tick the files you want to show. You get one page with your contact buttons, your resume or portfolio on top, and a QR code. Replace a file later and the same printed QR shows the new one.',
    audience: ['Job seekers', 'Freelancers', 'Photographers', 'Students', 'Sales people'],
    useCases: [
      { who: 'A job seeker', what: 'prints a QR on a card and swaps in a newer resume without printing again.' },
      { who: 'A photographer', what: 'puts one link in their Instagram bio with a portfolio and a price list.' },
      { who: 'A salesperson', what: 'taps an NFC tag at a stall and the visitor gets the latest catalogue.' }
    ],
    steps: [
      { t: 'Upload your files', d: 'Sign in and add your resume, portfolio or catalogue.' },
      { t: 'Create your page', d: 'Pick a page name and tick the files to show.' },
      { t: 'Share the link or QR', d: 'Put it in your bio, on a printed card or on an NFC tag.' }
    ],
    why: [
      ['Link-in-bio tools', 'Most list web links. This page holds the files themselves, so you replace a file without editing the page.'],
      ['Paper cards', 'A printed resume or catalogue goes out of date. The file behind your QR does not have to.'],
      ['Tapdrop', 'Only the files you tick are shown, and visitors need no account.']
    ],
    cta: { label: 'Create your page', to: '/dashboard#my-page' },
    faq: [
      ['Can I change the page address later?', 'No. It stays fixed so printed QR codes keep working. You can delete the page and make a new one.'],
      ['How do I write an NFC tag?', 'Open your dashboard in Chrome on an Android phone and press Write NFC tag. On other devices, copy the link into any NFC writing app.']
    ]
  },
  {
    slug: 'batch-qr',
    q: 'How do I make QR codes for many files at once?',
    status: 'new',
    nav: 'Batch QR generator',
    icon: 'QrCode',
    h1: 'Batch QR generator',
    title: 'Batch QR Code Generator for Files',
    hero: 'Drop a whole stack of files. Get one QR code for each, all in one ZIP.',
    what: 'Pick up to 50 files on the batch page. Tapdrop gives every file its own link and QR code, then packs all the QR pictures into one ZIP with a links.csv list, ready to print.',
    audience: ['Teachers', 'Restaurants', 'Event organisers', 'Shops', 'Property agents'],
    useCases: [
      { who: 'A teacher', what: 'makes a QR for each chapter PDF and sticks them in the classroom.' },
      { who: 'A shop', what: 'prints a QR on every shelf that opens that product sheet.' },
      { who: 'An organiser', what: 'turns 30 certificates into 30 codes in one go.' }
    ],
    steps: [
      { t: 'Drop your files', d: 'Up to 50 at once, 100 MB each.' },
      { t: 'Press Make QR codes', d: 'Each file is uploaded and gets its own link.' },
      { t: 'Download the ZIP', d: 'QR pictures named after your files, plus links.csv.' }
    ],
    why: [
      ['One-at-a-time QR sites', 'You paste links one by one and rename each download.'],
      ['Google Drive', 'Drive does not hand you a set of QR codes for your files.'],
      ['Tapdrop', 'Upload and QR in one step, and if you are signed in you can replace any file later.']
    ],
    cta: { label: 'Make QR codes', to: '/batch-qr' },
    faq: [
      ['Do I need an account?', 'Not for a small batch of up to 25 MB in total. Sign in for more, and to replace files later.'],
      ['What is in the ZIP?', 'One PNG per file and links.csv with each file name and link.']
    ]
  },
  {
    slug: 'send-a-secret',
    q: 'How do I send a password safely?',
    status: 'new',
    nav: 'Send a secret',
    icon: 'KeyRound',
    h1: 'Send a secret',
    title: 'Send a Password or Secret with a One-Time Link',
    hero: 'Type a secret, like a password. We give you a link. It can be read once, then it disappears.',
    what: 'Sometimes you need to send a Wi-Fi password, a bank PIN for a family member, or a login for a teammate. Pasting it in a chat leaves it there forever. With Send a Secret, you type it, get a one-time link, and once it is read the secret is wiped.',
    audience: ['IT and dev teams', 'Office managers', 'Families', 'Freelancers', 'Anyone sharing passwords'],
    useCases: [
      { who: 'A developer', what: 'sends a database password to a new teammate. After they read it once, the link is empty.' },
      { who: 'An office manager', what: 'shares the guest Wi-Fi password with a visitor without it sitting in their WhatsApp forever.' },
      { who: 'A son', what: 'sends his mother the login for the family streaming account, and it does not stay in the chat.' }
    ],
    steps: [
      { t: 'Type your secret', d: 'A password, a note, a code. Short text.' },
      { t: 'Get a one-time link', d: 'Copy it and send it to the person.' },
      { t: 'They read it once', d: 'Then the secret is wiped. Anyone opening the link later sees nothing.' }
    ],
    why: [
      ['Google Drive', 'Drive is for files and keeps everything until you delete it. There is no read-once note.'],
      ['WeTransfer', 'WeTransfer is for files, not short secrets, and the text stays until the transfer expires.'],
      ['Tapdrop', 'Read once, then gone. It is locked in your browser first, so even we cannot read it.']
    ],
    cta: { label: 'Send a secret', to: '/secret' },
    faq: [
      ['What if nobody opens it?', 'You pick a timer: 1 hour, 1 day or 7 days. After that the link stops working.'],
      ['Can I send a file too?', 'Yes, one small file up to 600 KB, like a photo or a PDF. For bigger files, use a burn link.']
    ]
  }
];

export const FEATURE_BASE = '/features';
export const featurePath = (f) => `${FEATURE_BASE}/${f.slug}`;
export const FEATURE_PATHS = FEATURES.map(featurePath);
export const featureFor = (path) => FEATURES.find((f) => featurePath(f) === path);
export const STATUS_LABEL = { live: null, new: 'New', soon: 'Coming soon' };
