// Comparison pages. `compare` holds the table shown on the page (same shape as compare.js).
// Rules: only what the rival's own page or a named source says, and always say when
// the rival is the better choice. Sources were read in December 2026.
const X = {
  wt: ['WeTransfer plan limits', 'https://wetransfer.com/help-center/subscriptions/plan-limits'],
  wtLife: ['WeTransfer transfer availability', 'https://wetransfer.com/help-center/how-to/transfer-availability'],
  dbx: ['Dropbox Transfer', 'https://help.dropbox.com/share/dropbox-transfer'],
  dbxLinks: ['Dropbox shared link permissions', 'https://help.dropbox.com/share/link-expiration'],
  dbxFree: ['Dropbox Basic', 'https://www.dropbox.com/basic'],
  drive: ['Share files from Google Drive', 'https://support.google.com/drive/answer/2494822']
};
const LIFE = ['How long a free link lasts', 'Until you delete it'];
const REPLACE = 'Replace the file behind the same link';

export const RIVALS = [
  {
    path: '/onedrive-alternative', rival: 'OneDrive',
    h1: 'A OneDrive alternative for sending one file',
    sub: 'OneDrive is a place to keep files. Tapdrop is a way to send one, with a password and an end date that do not need a subscription.',
    q: 'Is Tapdrop a good OneDrive alternative?',
    answer: 'For sending files, yes. You get a password, an expiry date and an open count on the free plan, and nobody needs a Microsoft account. For storing and syncing your own files, or editing Office documents together, keep OneDrive.',
    points: ['Expiry date without Microsoft 365', 'No Microsoft account on either side', 'QR code with every link'],
    later: 'Send the link on Monday, replace the file on Thursday. No folder permissions to check.',
    compare: {
      rows: [['Free storage', '1 GB', '5 GB'], ['Opens without signing in', 'Always', 'With an "Anyone" link'], ['Expiry date on a link', 'Every plan', 'Microsoft 365 subscribers'], ['Edit Office files together', false, true], ['Syncs folders on your computer', false, true]],
      pickThem: 'you work in Word and Excel with other people, or want your folders backed up.',
      pickUs: 'you only want to send a file and have the link stop working on a date you choose.',
      sources: [['Microsoft storage FAQ', 'https://support.microsoft.com/en-US/onedrive/microsoft-storage-faqs'], ['Share files in OneDrive', 'https://support.microsoft.com/en-gb/office/72f26d6c-bf9e-432c-8b96-e3c2437f5b65'], ['Microsoft Q&A on link expiry', 'https://learn.microsoft.com/en-us/answers/questions/1844321/regarding-onedrive-share-link-expiration-date-for']]
    },
    faq: [
      { q: 'Can I use both?', a: 'Yes, and many people should. Keep your working files in OneDrive and put the finished copy on Tapdrop when it goes to someone outside.' },
      { q: 'Which one is better for Word documents?', a: 'OneDrive, if someone has to edit it. Word files on Tapdrop are downloads, so send a PDF when people only need to read.' }
    ],
    links: ['/word-to-link', '/google-drive-alternative', '/dropbox-alternative', '/features/expiry-date']
  },
  {
    path: '/box-alternative', rival: 'Box',
    h1: 'A Box alternative without the company setup',
    sub: 'Box is built for organisations with admins and policies. If you are one person with a file to send, there is less to click here.',
    answer: 'It is for single senders. Free Box accounts cannot put a password or an end date on a shared link, and Tapdrop can. Box is the stronger choice for companies that need admin control, e-signatures and bigger files.',
    points: ['Link passwords on Free', 'No admin console to learn', 'Pro is $4 a month'],
    later: 'A new version goes behind the same address, with a stamp that shows when.',
    compare: {
      rows: [['Free storage', '1 GB', '10 GB'], ['Largest file on the free plan', '100 MB', '250 MB'], ['Password and expiry on a free link', true, false], ['Cheapest paid plan for one person', '$4 a month', '$10 a month'], ['E-signatures', false, '5 requests a month on Free']],
      pickThem: 'your files are between 100 MB and 250 MB, you need signatures, or your company has to control who sees what.',
      pickUs: 'you want a password or an expiry date on a link and do not want to pay for it.',
      sources: [['Box pricing', 'https://www.box.com/pricing'], ['Box shared link settings', 'https://support.box.com/hc/en-us/articles/360043697554-Configuring-Individual-Shared-Link-Settings']]
    },
    faq: [
      { q: 'Can Tapdrop collect signatures like Box Sign?', a: 'No. Send the contract as a link for reading, and use a signing service for the signature.' },
      { q: 'Does Tapdrop have team accounts?', a: 'Not today. Each account belongs to one person, so a company with several users is better off with Box.' }
    ],
    links: ['/secure-document-sharing', '/dropbox-alternative', '/features/password-protection', '/onedrive-alternative']
  },
  {
    path: '/icloud-alternative', rival: 'iCloud Mail Drop',
    h1: 'An iCloud alternative when they do not use Apple',
    sub: 'Mail Drop is handy inside Apple Mail and gone after 30 days. A Tapdrop link starts in any browser and stays until you remove it.',
    answer: 'If you send files to people on Windows or Android, or want the link to last, yes. Mail Drop takes far bigger files, up to 5 GB, but only from Apple Mail or iCloud Mail, and each one expires after 30 days.',
    points: ['Send from Windows and Android too', 'No 30-day countdown', 'Works in chats, not only email'],
    later: 'Mail Drop sends a fixed copy. Here you can still correct the file next month.',
    compare: {
      rows: [['Largest file', '100 MB', '5 GB'], ['How long the link lasts', 'Until you delete it', '30 days'], ['Where you can send from', 'Any browser', 'Apple Mail or iCloud Mail'], [REPLACE, true, false], ['Password on the link', true, 'Not listed in Apple\'s help page']],
      pickThem: 'you are on a Mac or iPhone, the file is over 100 MB and they will download it this month.',
      pickUs: 'you want to send the link in a chat, print it as a QR code, or keep it working for longer.',
      sources: [['Mail Drop limits (Apple)', 'https://support.apple.com/en-gb/108329'], ['iCloud Mail limits (Apple)', 'https://support.apple.com/102198']]
    },
    faq: [
      { q: 'What happens to an attachment over 20 MB in iCloud Mail?', a: 'iCloud Mail sends messages up to 20 MB. With Mail Drop turned on, bigger attachments go up to 5 GB as a download that lasts 30 days.' },
      { q: 'Will my iPhone photos lose quality on Tapdrop?', a: 'No. The original file is stored and sent. HEIC photos only show in the browser on Apple devices, so choose JPG for mixed groups.' }
    ],
    links: ['/transfer-files-from-android-to-iphone', '/send-large-files-via-email', '/mov-to-link', '/google-photos-alternative']
  },
  {
    path: '/swisstransfer-alternative', rival: 'SwissTransfer',
    h1: 'A SwissTransfer alternative for small files that need to last',
    sub: 'SwissTransfer is excellent for one huge delivery. Tapdrop is for the smaller file that people come back to.',
    answer: 'Only for files up to 100 MB. SwissTransfer sends up to 50 GB for free, which we cannot match, but its links are deleted after at most 30 days on the free service. Tapdrop links stay up, open in the browser and can take a new file.',
    points: ['No 30-day limit', 'Reads in the browser', 'QR code that is safe to print'],
    later: 'An expired transfer cannot be brought back. A Tapdrop link does not run out unless you tell it to.',
    compare: {
      rows: [['Largest free transfer', '100 MB a file', '50 GB'], [LIFE[0], LIFE[1], 'Up to 30 days'], ['Account needed to send', 'No, up to 25 MB', false], ['Password', true, true], ['Download limit', 'Any number', '1, 20, 100 or 250 on Free']],
      pickThem: 'the file is over 100 MB. It is free, needs no account and is run from Switzerland.',
      pickUs: 'the link goes on paper, in a bio or in a document that people will open months from now.',
      sources: [['SwissTransfer guide', 'https://www.infomaniak.com/en/support/faq/2929/swisstransfer-guide'], ['SwissTransfer', 'https://www.infomaniak.com/en/swisstransfer']]
    },
    faq: [
      { q: 'Can I extend a SwissTransfer link?', a: 'You choose 1, 3, 7, 15 or 30 days when sending. The 30-day option asks you by email to confirm an extension on day 12. Once a link has expired it cannot be reactivated.' },
      { q: 'Which one should a photographer use?', a: 'Both work well together: SwissTransfer for the full-resolution shoot, Tapdrop for the proof gallery the client keeps opening.' }
    ],
    links: ['/wetransfer-alternative', '/transfernow-alternative', '/smash-alternative', '/send-large-video-free']
  },
  {
    path: '/transfernow-alternative', rival: 'TransferNow',
    h1: 'A TransferNow alternative with no seven-day limit',
    sub: 'Both let you send without an account. The difference is what happens in week two.',
    answer: 'If your file is under 100 MB and the link should still work after a week, yes. TransferNow Free sends up to 5 GB but the transfer lasts 7 days. Tapdrop holds less and keeps the link up until you delete it.',
    points: ['Links do not end after 7 days', 'Preview before download', 'Same link for the next version'],
    later: 'They open it on day eight? It still works, and it is the newest file.',
    compare: {
      rows: [['Largest free transfer', '100 MB a file', '5 GB'], [LIFE[0], LIFE[1], '7 days'], ['Send without an account', 'Up to 25 MB', true], ['Password on the free plan', true, true]],
      pickThem: 'you have a few gigabytes to move once and the other person is ready to download.',
      pickUs: 'you do not know when they will open it, or the file may change.',
      sources: [['TransferNow Free', 'https://www.transfernow.net/en/discover/transfernow-free-forever']]
    },
    faq: [
      { q: 'Which is faster to use?', a: 'About the same: drop the file, copy the link. With TransferNow the other person downloads. With Tapdrop, PDFs, photos, audio and video open on the page first.' },
      { q: 'Can I send a folder with either?', a: 'With Tapdrop, zip the folder first and send the ZIP, up to 100 MB.' }
    ],
    links: ['/swisstransfer-alternative', '/wetransfer-alternative', '/file-sharing-without-account', '/zip-to-link']
  },
  {
    path: '/smash-alternative', rival: 'Smash',
    h1: 'A Smash alternative for links you print or pin',
    sub: 'Smash has no size limit and a short life. Tapdrop has a size limit and no end date.',
    answer: 'It depends on size. Smash Free accepts very large files, with anything over 2 GB waiting in a slower queue, and transfers last 7 days. Tapdrop stops at 100 MB a file but the link does not expire, so it suits menus, CVs and catalogues better.',
    points: ['No queue', 'No 7-day end', 'Open count on Free'],
    later: 'A transfer is a parcel. This is more like a shelf: put a new file on it whenever you need to.',
    compare: {
      rows: [['File size on the free plan', '100 MB a file', 'No limit, slower above 2 GB'], [LIFE[0], LIFE[1], '7 days'], ['Password on the free plan', true, true], ['Made for', 'Files people reopen', 'One-off big deliveries']],
      pickThem: 'you need to send raw video or a full project folder today, free.',
      pickUs: 'the link is going on something that lasts longer than a week.',
      sources: [['Smash pricing', 'https://fromsmash.com/pricing'], ['Smash Free', 'https://fromsmash.com/discover-smash/everyone']]
    },
    faq: [
      { q: 'Does Tapdrop have any plan for files over 100 MB?', a: 'No, not today. 100 MB a file is the limit on every plan, paid ones included. Paid plans add storage, not a bigger file size.' },
      { q: 'How do I get a big video under 100 MB?', a: 'Export it at 1080p and 5 Mbps. That fits about 2 minutes 45 seconds.' }
    ],
    links: ['/send-large-video-free', '/swisstransfer-alternative', '/wetransfer-alternative', '/dynamic-qr-code']
  },
  {
    path: '/catbox-alternative', rival: 'Catbox',
    h1: 'A Catbox alternative with passwords and an off switch',
    sub: 'Catbox gives you a raw file address and keeps it forever. Tapdrop gives you a page you control.',
    answer: 'For sharing with people, yes: you can lock the file, limit it, replace it and see how often it was opened. For hotlinking images and clips into forums or code, no. Catbox gives direct file addresses and Tapdrop does not.',
    points: ['Password, expiry and download limit', 'Word files are accepted', 'Fine for business use'],
    later: 'Uploaded the wrong file? Replace it and keep the address you already posted.',
    compare: {
      rows: [['Largest file', '100 MB', '200 MB'], ['Direct file address for embedding', false, true], ['Password on a file', true, 'Not offered in its FAQ'], ['Word documents (.doc, .docx)', true, 'Not allowed'], ['Commercial use', true, 'Only with prior approval'], ['How long files stay', 'Until you delete them', 'Forever']],
      pickThem: 'you need an address that ends in .png or .mp4 to paste into a forum, a chat bot or a page.',
      pickUs: 'the file is for a client or a colleague, and you want to control who opens it.',
      sources: [['Catbox FAQ', 'https://catbox.moe/faq.php'], ['Catbox', 'https://catbox.moe/']]
    },
    faq: [
      { q: 'Can I use Tapdrop images in HTML?', a: 'No. A Tapdrop link opens a page with the image on it, so it will not work as an image source.' },
      { q: 'Is there something like Litterbox for temporary files?', a: 'Yes. Set the expiry to 1 hour, 1 day, 7 days or 30 days when you upload, or allow one download only.' }
    ],
    links: ['/temporary-file-upload', '/image-to-url', '/imgur-alternative', '/gif-to-link']
  },
  {
    path: '/imgur-alternative', rival: 'Imgur',
    h1: 'An Imgur alternative for private pictures',
    sub: 'Imgur is a public community that also hosts images. Tapdrop only hosts yours, with no feed, no comments and no votes.',
    answer: 'For sending pictures to people, yes. The original file is kept, you can add a password, and links open in the UK, where Imgur has been unavailable since 30 September 2025. For memes, comments and embedding in forums, Imgur is still the tool for that.',
    points: ['No lossy compression', 'Opens in the UK', 'Password for private albums'],
    later: 'Cropped the wrong part? Replace the image and the link shows the new one.',
    compare: {
      rows: [['Compresses larger photos', false, 'Over 1 MB without an account, 5 MB with one'], ['Available in the UK', true, false], ['Public feed and comments', false, true], ['Password on an album', true, 'Not listed'], ['Direct image address for embeds', false, true]],
      pickThem: 'you want people to discover, comment on or embed the image.',
      pickUs: 'the picture is for certain people, or it has to stay sharp enough to print.',
      sources: [['Imgur on AlternativeTo', 'https://alternativeto.net/software/imgur/about/'], ['The Register on the UK block', 'https://www.theregister.com/2025/10/01/imgur_exits_uk/']]
    },
    faq: [
      { q: 'Why does Imgur not open in the UK?', a: 'Its owner blocked UK visitors on 30 September 2025, after the UK data regulator said it planned to fine the company. Images embedded on other sites stopped showing there as well.' },
      { q: 'Can I post a Tapdrop link on Reddit?', a: 'Yes, as a normal link. It will not show the picture inside the post, so for that use Reddit\'s own image upload.' }
    ],
    links: ['/image-to-url', '/screenshot-to-link', '/share-photo-album', '/catbox-alternative', '/gif-to-link']
  },
  {
    path: '/streamable-alternative', rival: 'Streamable',
    h1: 'A Streamable alternative that keeps your clip',
    sub: 'Free Streamable videos are deleted after 90 days. Tapdrop keeps the clip until you remove it, and hands over the original file.',
    answer: 'For short clips under 100 MB, yes. The video stays up past 90 days, can have a password on the free plan and can be replaced with a better cut. Streamable accepts bigger files, up to 250 MB and 10 minutes, and is better for embedding.',
    points: ['No 90-day deletion', 'Original file, not a re-encode', 'Swap the clip, keep the link'],
    later: 'Fixed the edit? The clip changes, the link in the group chat does not.',
    compare: {
      rows: [['How long a free video stays', 'Until you delete it', '90 days'], ['Largest free video', '100 MB', '250 MB, 10 minutes'], ['Converts video for every browser', 'No, plays your original', true], ['Viewer can download the original', true, 'Not listed for free users']],
      pickThem: 'your video is long, in an unusual format, or you want to embed the player on a site.',
      pickUs: 'it is a short MP4 that people should still be able to open next year.',
      sources: [['Streamable free limits', 'https://streamableapp.zendesk.com/hc/en-us/articles/26733277148433-Do-I-have-to-sign-up-Do-free-users-have-limits']]
    },
    faq: [
      { q: 'Which format should I upload to Tapdrop?', a: 'MP4 with H.264 video and AAC sound. Tapdrop does not convert videos, so the file has to be one that browsers can play.' },
      { q: 'What happens to clips I upload to Streamable without an account?', a: 'Its help page says videos from anonymous users are archived after 24 hours, while videos in a free account are kept for 90 days.' }
    ],
    links: ['/mp4-to-link', '/video-to-link', '/private-video-sharing', '/video-proofing']
  },
  {
    path: '/tiiny-host-alternative', rival: 'Tiiny Host',
    h1: 'A Tiiny Host alternative for PDFs and single pages',
    sub: 'Tiiny Host\'s free plan has one live project of up to 3 MB. Here you can have as many links as fit in 1 GB.',
    answer: 'For PDFs, files and one-page HTML, yes. The free plan allows files of 100 MB instead of 3 MB (0.5 MB for PDFs) and does not limit the number of links. For a website with several pages or your own domain, Tiiny Host fits better.',
    points: ['100 MB PDFs on Free', 'Many links, not one', 'No login needed to keep links alive'],
    later: 'Regenerated the page with an AI? Swap in the new .html and the address stays.',
    compare: {
      rows: [['Live links on the free plan', 'As many as fit in 1 GB', '1 project'], ['Upload size on the free plan', '100 MB a file', '3 MB, or 0.5 MB for a PDF'], ['Keeps free links alive', 'Until you delete them', 'If you log in every 3 months'], ['Websites with several pages', false, true]],
      pickThem: 'you are publishing a website, not sending a file.',
      pickUs: 'you want to share PDFs, pictures and single HTML pages without counting projects.',
      sources: [['Tiiny Host plan limits', 'https://helpdesk.tiiny.host/en/article/visitor-limits-file-upload-limits-bandwidth-limits-explained-1ihflbr'], ['How long free links last', 'https://helpdesk.tiiny.host/en/article/how-long-will-my-link-be-online-on-your-free-plan-137skdw/']]
    },
    faq: [
      { q: 'Will Google index my HTML page on Tapdrop?', a: 'No. Shared links tell search engines to stay away. If you want the page to be found on Google, use a web host such as Tiiny Host, Netlify or GitHub Pages.' },
      { q: 'Can I use my own domain?', a: 'Not with Tapdrop. Links look like tapdrop.me/d/your-name.' }
    ],
    links: ['/html-hosting', '/pdf-to-url', '/blog/host-html-file-free', '/share-pdf-online']
  },
  {
    path: '/pixieset-alternative', rival: 'Pixieset', accept: 'image/*', tab: 'album', faqThing: 'photo album',
    h1: 'A Pixieset alternative when you only need to deliver',
    sub: 'No website builder, no print store, no monthly gallery plan. Upload the set, send the link.',
    answer: 'If you just need to hand photos to a client, yes. Tapdrop has no limit on the number of albums and includes a password. If you sell prints, want favourites and branded galleries, or need a portfolio website, Pixieset does far more.',
    points: ['As many albums as fit', 'Password on Free', '$49 once, if you hate subscriptions'],
    later: 'Add the retouched frames to the same album instead of building a new gallery.',
    compare: {
      rows: [['Free storage', '1 GB', '3 GB'], ['Albums on the free plan', 'As many as fit', 'Up to 3'], ['First paid plan', '$4 a month for 10 GB', '$10 a month for 10 GB, or $8 paid yearly'], ['One-time price', '$49 Lifetime', 'Not listed'], ['Print store', false, 'Yes, 15% commission on Free'], ['Client favourites', false, true]],
      pickThem: 'galleries are part of how you sell. The store, favourites and branding are worth the price.',
      pickUs: 'you do a few shoots a month and need a private link with a password.',
      sources: [['Pixieset pricing', 'https://pixieset.com/pricing/']]
    },
    faq: [
      { q: 'How do clients pick their photos without favourites?', a: 'Number the files before you upload and ask for the numbers. It is simple, and works well for sets under about 60 photos.' },
      { q: 'Can I sell photos with Tapdrop?', a: 'In India, yes: set a rupee price and buyers pay your UPI ID, with an 8% fee. There is no print store.' }
    ],
    links: ['/client-photo-proofs', '/share-photo-album', '/blog/sell-photos-online', '/google-photos-alternative']
  },
  {
    path: '/google-photos-alternative', rival: 'Google Photos', accept: 'image/*', tab: 'album', faqThing: 'photo album',
    h1: 'A Google Photos alternative for sharing one album',
    sub: 'Google Photos is where your whole life in pictures sits. Share one set from somewhere else and keep the two apart.',
    answer: 'For sharing one set of photos, yes. You upload only the pictures you want to share, can add a password or an end date, and the people who open it need no account. For backing up your phone and searching old photos, Google Photos is much better.',
    points: ['Nothing else from your library is involved', 'Password and end date', 'Printable QR code'],
    later: 'More photos turned up? Add them, and the same link shows them all.',
    compare: {
      rows: [['Backs up your phone by itself', false, true], ['Free storage', '1 GB', '15 GB, shared with Gmail and Drive'], ['Password on an album', true, 'Not listed in its sharing help'], ['End date on an album', true, 'Not listed in its sharing help'], ['Friends can add photos', 'Through a file request link', 'Yes, in shared albums']],
      pickThem: 'you want one home for every photo, or a shared album that friends keep adding to.',
      pickUs: 'you are sending a finished set to clients, guests or people you do not know well.',
      sources: [['Share photos (Google)', 'https://support.google.com/photos/answer/6131416?hl=en-GB'], ['Shared album controls (Google)', 'https://support.google.com/photos/answer/9789702?hl=en']]
    },
    faq: [
      { q: 'How do I stop a Google Photos link I already shared?', a: 'Open the album in the app, tap More, then Sharing, and turn Link sharing off. The old link stops working, even if you turn it on again later.' },
      { q: 'Will my photos be full size on Tapdrop?', a: 'Yes. Files are stored exactly as you upload them. If you download from Google Photos first, check whether your backup is set to Original quality.' }
    ],
    links: ['/share-photo-album', '/family-photos', '/trip-photo-album', '/pixieset-alternative']
  },
  {
    path: '/privnote-alternative', rival: 'Privnote',
    cta: { title: 'Send a self-destructing note', text: 'Type it, get a link, send it. It is locked in your browser and deleted after one read.', label: 'Write a secret', to: '/secret' },
    h1: 'A Privnote alternative that can carry a file',
    sub: 'The same idea: a note that disappears after one read. This one can also hold a small file and lets you pick when unread notes die.',
    answer: 'Yes. Send a Secret on Tapdrop works the same way: write a note, share a link, and it is deleted after one read. You can attach a file of up to 600 KB and choose whether an unread note lasts 1 hour, 1 day or 7 days. Privnote keeps unread notes for up to 30 days.',
    points: ['Encrypted in your browser with AES-256', 'Attach a file up to 600 KB', 'Link previews do not burn the note'],
    compare: {
      rows: [['Deleted after one read', true, true], ['Longest an unread note is kept', '7 days', '30 days'], ['Attach a file', 'Up to 600 KB', 'Not mentioned in its FAQ'], ['Email when the note is read', false, true]],
      pickThem: 'you want an email when the note is read, or the person may take more than a week to open it.',
      pickUs: 'you want to include a small file, or want unread notes gone within an hour.',
      sources: [['Privnote FAQ', 'https://privnote.com/info/faq']]
    },
    faq: [
      { q: 'How do I know I am on the real site?', a: 'Type the address yourself and check it letter by letter. Copycat sites have been made for Privnote and could read your notes. Ours is tapdrop.me/secret.' },
      { q: 'What if I need to send a bigger secret file?', a: 'Lock it with Secure ZIP, share it as a link that allows one download, and send the password as a secret note.' }
    ],
    links: ['/secret', '/secure-zip', '/features/send-a-secret', '/features/burn-link', '/secure-document-sharing']
  },
  {
    path: '/wetransfer-vs-dropbox', rivals: ['WeTransfer', 'Dropbox'], nav: 'WeTransfer vs Dropbox',
    title: 'WeTransfer vs Dropbox: Which Is Better for Sending?',
    h1: 'WeTransfer vs Dropbox, for sending files',
    sub: 'One forgets your file in three days, the other wants to be your hard drive. Here is how their free plans compare, and where a simple link fits in.',
    q: 'Is WeTransfer or Dropbox better?',
    answer: 'Choose WeTransfer for a quick one-off send of up to 3 GB to someone who will download it in the next three days. Choose Dropbox if you also want storage and folders that sync, since its free plan has 2 GB of space and can send 2 GB at a time for seven days.',
    points: ['Free limits side by side', 'Checked in December 2026', 'We say when we are not the answer'],
    compare: {
      heads: ['WeTransfer Free', 'Dropbox Basic', 'Tapdrop Free'],
      rows: [['Largest send', '3 GB', '2 GB with Dropbox Transfer', '100 MB a file'], ['How long it lasts', '3 days', '7 days for a transfer', 'Until you delete it'], ['Monthly limit', '10 transfers or 3 GB in 30 days', 'Your 2 GB of storage for shared links', 'Your 1 GB of storage'], ['Password', 'Paid plans', 'Paid plans', true], ['Syncs folders', false, true, false], ['Replace the file, keep the link', false, 'By saving over the synced file', true]],
      picks: [['WeTransfer', 'the file is large, you send now and then, and they are waiting for it.'], ['Dropbox', 'you want to store files and work from the same folder on several devices.'], ['Tapdrop', 'the file is under 100 MB and the link must still work next month.']],
      sources: [X.wt, X.wtLife, X.dbx, X.dbxLinks, X.dbxFree]
    },
    faq: [
      { q: 'Does the other person need a Dropbox account?', a: 'No. People can view and download from a shared Dropbox link without an account, though Dropbox may invite them to sign up.' },
      { q: 'What happens when a WeTransfer link expires?', a: 'The download page stops working and the sender has to send the file again. On the free plan that is after 3 days.' },
      { q: 'Which is cheaper if I need more?', a: 'It depends on the plan and changes often, so check both pricing pages. If you only send files a few times a month, the free plans are usually enough.' }
    ],
    links: ['/wetransfer-alternative', '/dropbox-alternative', '/wetransfer-vs-google-drive', '/swisstransfer-alternative', '/blog/wetransfer-link-expired']
  },
  {
    path: '/wetransfer-vs-google-drive', rivals: ['WeTransfer', 'Google Drive'], nav: 'WeTransfer vs Google Drive',
    title: 'WeTransfer vs Google Drive: Which One to Send With',
    h1: 'WeTransfer vs Google Drive, for sending files',
    sub: 'WeTransfer never asks for permission but runs out. Google Drive stays but can lock people out. Compare both before you send.',
    q: 'Should I use WeTransfer or Google Drive?',
    answer: 'Use WeTransfer when someone outside your team needs one big file now, since there is no sharing setting to get wrong. Use Google Drive when the file should stay available or be edited together. In Drive, set the link to "Anyone with the link" or they will have to request access.',
    points: ['Free limits side by side', 'The access trap explained', 'Checked in December 2026'],
    compare: {
      heads: ['WeTransfer Free', 'Google Drive', 'Tapdrop Free'],
      rows: [['Free space', '3 GB in 30 days', '15 GB, shared with Gmail and Photos', '1 GB'], ['How long a link lasts', '3 days', 'Until you stop sharing', 'Until you delete it'], ['Can they be locked out?', false, 'Yes, if access is Restricted', false], ['Edit together', false, true, false], ['Expiry date you choose', 'Paid plans', 'Eligible work or school accounts', true], ['Password', 'Paid plans', 'Not listed in Drive sharing help', true]],
      picks: [['WeTransfer', 'it is one large file for one person, today.'], ['Google Drive', 'you want to keep the file, organise it or work on it with others.'], ['Tapdrop', 'it is a finished file under 100 MB for someone who should not have to log in.']],
      sources: [X.wt, X.wtLife, X.drive]
    },
    faq: [
      { q: 'Why do people say they cannot open my Drive link?', a: 'New files in Drive are private. Press Share, change General access from Restricted to "Anyone with the link" and send the link again. The address stays the same.' },
      { q: 'Does WeTransfer use my Google storage?', a: 'No, the two are separate companies. Files sent by WeTransfer do not count towards your 15 GB.' },
      { q: 'Which keeps the original quality?', a: 'Both deliver the file as you uploaded it when it is downloaded. Google Drive plays a smaller version when people watch a video in the browser.' }
    ],
    links: ['/google-drive-alternative', '/wetransfer-alternative', '/wetransfer-vs-dropbox', '/blog/google-drive-request-access-fix', '/google-drive-qr-code']
  }
];
