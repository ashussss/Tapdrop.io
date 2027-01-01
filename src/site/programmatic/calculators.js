// Calculators (`calc` names the component in ../Calculators.jsx) and two reference guides.
// Table figures come from ../../lib/fileMath.js, so the page and the tool always agree.
import { toBytes, transferSeconds, duration, videoBytes, size } from '../../lib/fileMath.js';

const time = (n, unit, mbps) => duration(transferSeconds(toBytes(n, unit), mbps));
const SPEEDS = [10, 50, 100, 1000];
const mins = (m, mbps) => size(videoBytes(m * 60, mbps, 128));

export const CALCULATORS = [
  {
    path: '/download-time-calculator', calc: 'time', group: 'calc', nav: 'Download time calculator',
    title: 'Download Time Calculator: Upload Time Too',
    h1: 'How long will this file take to download or upload?',
    sub: 'Type the file size and your speed in Mbps. You get a realistic time, with the slowdown real networks add.',
    q: 'How do I work out download or upload time?',
    answer: 'Multiply the file size in megabytes by 8, then divide by your speed in Mbps. A 1 GB file is 8,000 megabits, so it takes 2 minutes 40 seconds at 50 Mbps. Add about 15% for real-life overhead. To send a file, use your upload speed, which is often much lower than your download speed.',
    points: ['Works for uploads and downloads', 'Shows the real figure, not only the perfect one', 'Runs in your browser'],
    table: {
      title: 'Transfer times at common speeds', head: ['File size', ...SPEEDS.map((s) => (s === 1000 ? '1 Gbps' : `${s} Mbps`))],
      rows: [[100, 'MB'], [1, 'GB'], [5, 'GB'], [10, 'GB'], [20, 'GB'], [50, 'GB'], [100, 'GB']].map(([n, u]) => [`${n} ${u}`, ...SPEEDS.map((s) => time(n, u, s))]),
      note: 'Best case with nothing else using the connection. Plan for about 15% more.'
    },
    how: [
      { t: 'Find the file size', d: 'Windows: right-click > Properties. Mac: select it and press Cmd + I.' },
      { t: 'Run a speed test', d: 'Note the number for the direction you need: upload to send, download to receive.' },
      { t: 'Type both in', d: 'The time updates as you type.' }
    ],
    faq: [
      { q: 'Is 40 Mbps upload fast?', a: `Yes, for most homes. 40 Mbps moves 5 MB every second, so a 100 MB video goes up in about ${time(100, 'MB', 40)} and a 1 GB file in about ${time(1, 'GB', 40)}, before overhead.` },
      { q: 'How long does it take to upload 1 GB?', a: `About ${time(1, 'GB', 10)} at 10 Mbps, ${time(1, 'GB', 50)} at 50 Mbps and ${time(1, 'GB', 100)} at 100 Mbps, plus roughly 15% for overhead.` },
      { q: 'Why is my download slower than the speed I pay for?', a: 'Plans are sold in megabits, files are measured in megabytes, and one byte is 8 bits. So 100 Mbps is at most 12.5 MB a second. Wi-Fi, other devices and the site you download from can lower it further.' },
      { q: 'Does the other person have to wait for my upload?', a: 'With a file link, no. You upload once, then they download at their own speed whenever they open it.' }
    ],
    links: ['/mb-to-gb', '/video-file-size-calculator', '/free-file-sharing-limits', '/large-file-transfer', '/blog/how-to-send-large-video-files']
  },
  {
    path: '/mb-to-gb', calc: 'size', group: 'calc', nav: 'MB to GB converter',
    title: 'MB to GB Converter: See Where the File Fits',
    h1: 'MB to GB, and whether it will send',
    sub: 'Convert KB, MB, GB and TB, then see at a glance if a file that size fits in Gmail, WhatsApp, Discord and others.',
    q: 'How many MB are in a GB?',
    answer: '1 GB is 1,000 MB, so divide MB by 1,000 to get GB: 500 MB is 0.5 GB. Windows counts in steps of 1,024 instead, which is why the same file can look slightly smaller there.',
    points: ['Both ways of counting, 1,000 and 1,024', 'Checks the size against popular apps', 'No sign-up'],
    table: {
      title: 'MB to GB table', head: ['MB', 'GB (1,000 MB each)', 'GB (1,024 MB each)'],
      rows: [1, 10, 25, 100, 250, 500, 1000, 1024, 2000, 5000, 10000].map((n) => [n.toLocaleString('en-US'), String(n / 1000), String(Math.round((n / 1024) * 10000) / 10000)]),
      note: 'Limits used in the checker are for one file.',
      sources: [['Gmail (Google)', 'https://support.google.com/mail/answer/6584'], ['iCloud Mail (Apple)', 'https://support.apple.com/102198'], ['Discord', 'https://support.discord.com/hc/en-us/articles/25444343291031'], ['Slack', 'https://slack.com/help/articles/201330736-Add-files-to-Slack']]
    },
    how: [
      { t: 'Type the size', d: 'Pick KB, MB, GB or TB next to it.' },
      { t: 'Read the answer', d: 'The big number uses 1,000. The line under it uses 1,024.' },
      { t: 'Check where it fits', d: 'A tick means one file of that size goes through.' }
    ],
    faq: [
      { q: 'Is 1 GB 1,000 MB or 1,024 MB?', a: 'Officially 1 GB is 1,000 MB, and that is how phones, drives and internet plans count. 1,024 MB is properly called a gibibyte (GiB), but Windows shows it as GB.' },
      { q: 'Which is bigger, KB or MB?', a: 'MB. In order: 1,000 KB make 1 MB, 1,000 MB make 1 GB, and 1,000 GB make 1 TB.' },
      { q: 'How many photos fit in 1 GB?', a: 'About 300 phone photos at 3 MB each. Photos from a 48-megapixel or RAW camera are far larger, so expect far fewer.' },
      { q: 'Why did a file under the email limit still bounce?', a: 'Email turns files into text on the way, which adds about a third. A 20 MB file becomes about 27 MB, over the 25 MB limit in Gmail.' }
    ],
    links: ['/download-time-calculator', '/video-file-size-calculator', '/send-large-files-via-email', '/free-file-sharing-limits', '/blog/discord-file-size-limit', '/blog/whatsapp-file-size-limit']
  },
  {
    path: '/video-file-size-calculator', calc: 'video', group: 'calc', nav: 'Video size calculator',
    title: 'Video File Size Calculator and Bitrate Finder',
    h1: 'How big will the video be?',
    sub: 'Enter the length and quality to get the file size. Or enter a size limit and get the bitrate to export at.',
    q: 'How do I calculate video file size?',
    answer: 'Multiply the bitrate in Mbps by the length in seconds and divide by 8 to get megabytes. One minute of 1080p at 8 Mbps is 60 MB, plus about 1 MB for sound. Bitrate and length decide the size. Resolution only matters because sharper video needs a higher bitrate.',
    points: ['Size from bitrate and length', 'Bitrate to hit a size limit', '720p to 4K presets'],
    table: {
      title: 'Video size by length and quality', head: ['Quality', '1 minute', '10 minutes', '1 hour'],
      rows: [['720p at 5 Mbps', 5], ['1080p at 8 Mbps', 8], ['1440p at 16 Mbps', 16], ['4K at 40 Mbps', 40]].map(([l, r]) => [l, mins(1, r), mins(10, r), mins(60, r)]),
      note: 'With stereo sound at 128 kbps. The bitrates are in line with what YouTube suggests for 24 to 30 frames a second.',
      sources: [['YouTube upload settings (Google)', 'https://support.google.com/youtube/answer/1722171']]
    },
    how: [
      { t: 'Enter the length', d: 'In minutes. Use 0.5 for 30 seconds.' },
      { t: 'Pick a quality', d: 'Or type the exact bitrate from your export settings.' },
      { t: 'Work backwards if you need to', d: 'Type the limit, such as 100 MB, and export at the bitrate shown.' }
    ],
    faq: [
      { q: 'What bitrate should I use for a 100 MB video?', a: 'For a 3 minute clip, about 4.3 Mbps. For 1 minute, about 13 Mbps, and for 10 minutes about 1.2 Mbps, which looks soft at 1080p.' },
      { q: 'How many minutes of 1080p video fit in 1 GB?', a: 'About 16 minutes at 8 Mbps. At 5 Mbps, which is still fine on a phone screen, about 26 minutes.' },
      { q: 'Why is my real export a different size?', a: 'Most apps use a variable bitrate. They spend less on still scenes and more on movement, so treat the result as a close estimate.' }
    ],
    links: ['/send-large-video-free', '/video-to-link', '/mp4-to-link', '/download-time-calculator', '/mb-to-gb', '/blog/how-to-send-large-video-files']
  },
  {
    path: '/direct-download-link', calc: 'direct', group: 'calc', nav: 'Direct download link',
    title: 'Direct Download Link Generator: Drive, Dropbox',
    h1: 'Make a link that downloads straight away',
    sub: 'Paste a share link from Google Drive, Google Docs, Dropbox, SharePoint or GitHub. Get the version that skips the preview page.',
    q: 'What is a direct download link?',
    answer: 'A direct download link starts the download as soon as it is clicked, instead of opening a preview page first. For Dropbox, change dl=0 at the end of the link to dl=1. For Google Drive, use drive.google.com/uc?export=download&id= followed by the file ID.',
    points: ['Five services, one box', 'Nothing you paste is sent to us', 'Tells you when a link cannot be converted'],
    table: {
      title: 'The pattern for each service', head: ['Service', 'What to change', 'Good to know'],
      rows: [
        ['Google Drive', 'uc?export=download&id=FILE_ID', 'The file must be shared with "Anyone with the link"'],
        ['Google Docs', 'Replace /edit with /export?format=pdf', 'Use format=docx for Word'],
        ['Google Sheets', 'Replace /edit with /export?format=xlsx', 'Use format=csv for the first sheet as CSV'],
        ['Dropbox', 'dl=0 becomes dl=1', 'raw=1 shows the file without the Dropbox page'],
        ['OneDrive for work, SharePoint', 'Add download=1', 'Needs an "Anyone" link'],
        ['GitHub', 'github.com/…/blob/ becomes raw.githubusercontent.com', 'Public files only']
      ],
      sources: [['Force a download (Dropbox)', 'https://help.dropbox.com/share/force-download']]
    },
    how: [
      { t: 'Copy the share link', d: 'In Drive, set it to "Anyone with the link" first.' },
      { t: 'Paste it in the box', d: 'The direct version appears below.' },
      { t: 'Test it, then send it', d: 'Open it in a private window to see what other people get.' }
    ],
    faq: [
      { q: 'Should I send a direct link or a normal share link?', a: 'Send a share link to people, because they can see what the file is before they save it. Use a direct link for scripts, installers and download buttons on a website.' },
      { q: 'Why does Google Drive still show a page before the download?', a: 'For big files Google says it cannot scan them for viruses and asks you to confirm. There is no supported way to switch that off in the link.' },
      { q: 'Are Tapdrop links direct download links?', a: 'No. A Tapdrop link opens a page that shows the file, with a Download button. That lets people check the file first and lets you count opens.' }
    ],
    links: ['/google-drive-alternative', '/dropbox-alternative', '/replace-file-same-link', '/share-files-online', '/blog/google-drive-download-quota-exceeded', '/blog/google-drive-request-access-fix']
  }
];

export const GUIDES = [
  {
    path: '/replace-file-same-link', group: 'send', nav: 'Replace a file, same link', faqThing: 'file',
    title: 'How to Replace a File Without Changing the Link',
    h1: 'Update the file. Keep the link you already sent',
    sub: 'Steps for Google Drive, Dropbox, OneDrive and Tapdrop, and the small mistake in each that gives you a new link by accident.',
    q: 'How do I replace a file without changing its link?',
    answer: 'Update the existing file instead of deleting it and uploading a new one. In Google Drive use File information > Manage versions > Upload new version. In Dropbox, upload a file with the same name on dropbox.com. In Tapdrop, press Replace next to the link. In all three, the link people already have opens the new file.',
    points: ['Nothing to send again', 'Printed QR codes keep working', 'The recipient does nothing'],
    table: {
      title: 'How each service does it', head: ['Service', 'Steps', 'What breaks the link'],
      rows: [
        ['Google Drive', 'On a computer: select the file > More > File information > Manage versions > Upload new version', 'Uploading the new file separately. It gets its own link'],
        ['Dropbox', 'On dropbox.com, open the folder and upload a file with exactly the same name', 'A different name, or swapping it in the folder on your computer'],
        ['OneDrive', 'On the OneDrive website, upload a file with the same name and choose Replace', 'Replacing it through File Explorer can reset the link'],
        ['WeTransfer', 'Open the sent transfer, remove the old file and add the new one', 'The transfer still expires, and download-only transfers must be switched first'],
        ['Tapdrop', 'Dashboard > Replace on that link > choose the file', 'Deleting the link'],
        ['Email attachment', 'Not possible', 'Every copy is already in their inbox']
      ],
      sources: [['File versions (Google)', 'https://support.google.com/drive/answer/2409045'], ['Dropbox steps (TidBITS)', 'https://tidbits.com/2019/12/11/tipbits-replace-a-shared-dropbox-file-without-changing-its-link/'], ['OneDrive (Microsoft Q&A)', 'https://learn.microsoft.com/en-us/answers/questions/5407650/replace-a-file-without-breaking-the-sharepoint-lin'], ['Edit a transfer (WeTransfer)', 'https://wetransfer.com/help-center/how-to/editing-a-transfer-after-sending']]
    },
    tips: {
      title: 'Before you swap the file', items: [
        ['Keep the same file type', 'A PDF replaced by a PDF opens the way people expect.'],
        ['Check it in a private window', 'You see what the recipient sees, not your signed-in view.'],
        ['Say so if the change matters', 'A new price or date deserves a short message, even when the link is the same.'],
        ['Keep the old version', 'Drive can delete old versions after 30 days. Tapdrop does not keep the old file, so save a copy first.']
      ]
    },
    how: [
      { t: 'Open your dashboard', d: 'Sign in and find the link you sent.' },
      { t: 'Press Replace', d: 'Choose the corrected file. One file takes the place of what was there.' },
      { t: 'Open the old link', d: 'It shows the new file with a "latest version" stamp.' }
    ],
    faq: [
      { q: 'Can I replace a PDF after sending the link?', a: 'Yes, if you sent a link and not an attachment. Replace the PDF in the service that hosts it, and the same link opens the corrected one.' },
      { q: 'Will someone who already downloaded the file get the new one?', a: 'No. A downloaded copy stays as it was. They need to open the link again.' },
      { q: 'Can people tell that the file was changed?', a: 'On Tapdrop, yes. Visitors see a "latest version" stamp with the time of the change. Services differ, so mention it if it matters.' }
    ],
    links: ['/features/replace-file', '/dynamic-qr-code', '/pdf-to-link', '/google-drive-alternative', '/dropbox-alternative', '/direct-download-link']
  },
  {
    path: '/free-file-sharing-limits', group: 'send', nav: 'Free sharing limits', faqThing: 'file',
    title: 'Free File Sharing Limits Compared (13 Services)',
    h1: 'What you can really send for free',
    sub: 'The largest free file and how long the link lasts, for 13 services, with sources. Ours is the smallest limit on the list, and we say so.',
    q: 'What is the biggest file I can send for free?',
    answer: 'SwissTransfer sends up to 50 GB free with no account, and the link lasts up to 30 days. Smash has no size limit on its free plan, but is slower above 2 GB. WeTransfer Free stops at 3 GB for 3 days. Tapdrop takes files up to 100 MB, and the link stays until you delete it.',
    points: ['Sorted by what fits', 'Every row has a source', 'Link life next to size'],
    table: {
      title: 'Free limits side by side', head: ['Service', 'Largest free file or transfer', 'How long it lasts'],
      rows: [
        ['Smash', 'No limit, slower above 2 GB', '7 days'],
        ['SwissTransfer', '50 GB', 'Up to 30 days'],
        ['Google Drive', 'Your free space, 15 GB in total', 'Until you delete it'],
        ['Send Anywhere, by link', '10 GB', '48 hours'],
        ['TransferNow', '5 GB', '7 days'],
        ['Filemail', '5 GB, two a day', 'Up to 7 days'],
        ['TransferXL', '5 GB', '1 week'],
        ['Wormhole', '5 GB', '24 hours'],
        ['WeTransfer', '3 GB', '3 days'],
        ['Dropbox Transfer', '2 GB', '7 days'],
        ['Box', '250 MB', 'While it is in your account'],
        ['Catbox', '200 MB', 'No end date'],
        ['Tapdrop', '100 MB', 'Until you delete it']
      ],
      sources: [['Smash', 'https://fromsmash.com/pricing'], ['SwissTransfer', 'https://www.infomaniak.com/en/support/faq/2929/swisstransfer-guide'], ['Google storage', 'https://support.google.com/googleone/answer/9312312'], ['Send Anywhere (IONOS)', 'https://www.ionos.com/digitalguide/server/tools/wetransfer-alternatives/'], ['TransferNow', 'https://www.transfernow.net/en/discover/transfernow-free-forever'], ['Filemail', 'https://support.filemail.com/en/articles/4103694-free-service'], ['TransferXL', 'https://transferxl.com/plans'], ['Wormhole', 'https://wormhole.app/faq'], ['WeTransfer', 'https://wetransfer.com/help-center/subscriptions/plan-limits'], ['Dropbox Transfer', 'https://help.dropbox.com/share/dropbox-transfer'], ['Box', 'https://www.box.com/pricing'], ['Catbox', 'https://catbox.moe/faq.php']]
    },
    tips: {
      title: 'Which one for your file?', items: [
        ['Up to 100 MB, and it may change', 'Tapdrop. The link stays up and you can swap the file behind it.'],
        ['100 MB to 3 GB, once', 'WeTransfer or TransferNow, if the other person downloads it within days.'],
        ['3 GB to 50 GB', 'SwissTransfer. No account needed to send.'],
        ['More than 50 GB', 'Smash if you can wait, or split the files over several transfers. For 100 GB and up, posting a drive is often faster.']
      ]
    },
    how: [
      { t: 'Check the size first', d: 'Windows: right-click > Properties. Mac: Cmd + I.' },
      { t: 'Think about when they will open it', d: 'A 3-day link is no use to someone on holiday.' },
      { t: 'Upload and test the link', d: 'Open it in a private window before you send it.' }
    ],
    faq: [
      { q: 'How can I send 20 GB for free?', a: 'Use SwissTransfer, which takes up to 50 GB in one transfer without an account. Smash also accepts it, at a lower speed above 2 GB. At 50 Mbps upload, 20 GB takes about 53 minutes.' },
      { q: 'How do I send a 100 GB file for free?', a: 'Smash has no size limit on its free plan, but big transfers wait in a slower lane. Otherwise, split it into parts under 50 GB for SwissTransfer.' },
      { q: 'Is there a better alternative to WeTransfer?', a: 'It depends on the job. SwissTransfer takes bigger files and keeps them longer. Tapdrop keeps the link up with no end date and lets you replace the file, but only takes files up to 100 MB.' },
      { q: 'Which free service has no expiry date?', a: 'Google Drive, Box, Catbox and Tapdrop do not set one on free links. Transfer services such as WeTransfer, Smash and TransferNow all delete the files after some days.' }
    ],
    links: ['/wetransfer-alternative', '/swisstransfer-alternative', '/smash-alternative', '/large-file-transfer', '/download-time-calculator', '/blog/best-way-to-share-large-files-free']
  }
];
