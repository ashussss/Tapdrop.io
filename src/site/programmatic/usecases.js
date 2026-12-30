// Pages about a job people do with files ("video proofing", "house manual").
export const JOBS_PAGES = [
  {
    path: '/share-photo-album', nav: 'Share a photo album', tab: 'album', faqThing: 'photo album',
    title: 'Share a Photo Album by Link: No App, Full Quality',
    h1: 'Share a photo album with one link',
    sub: 'Drop the photos in together and send one link. People look through them in the browser and save the ones they want.',
    q: 'How do I share a photo album with a link?',
    answer: 'Open the Album tab on Tapdrop, drop in all the photos and create the link. Everyone who has it sees the gallery, with no app and no login, and can download the originals. Add more photos later and the link stays the same.',
    points: ['Photos and videos together', 'Originals, ready to print', 'Add more any time'],
    table: {
      title: 'How many photos fit in the free 1 GB?', head: ['Photo type', 'Typical size', 'Photos in 1 GB'],
      rows: [['Phone photo, HEIC', '2 MB', 'About 500'], ['Phone photo, JPG', '4 MB', 'About 250'], ['Camera JPG, full size', '10 MB', 'About 100'], ['Camera RAW', '30 MB', 'About 34']],
      note: 'Pro holds 10 GB, so ten times as many.'
    },
    faq: [
      { q: 'Can other people add their photos to my album?', a: 'Not directly. Send them a file request link. They upload to you without an account, and you add the good ones to the album.' },
      { q: 'Can I remove one photo from the album?', a: 'Not on its own. You can add photos to an album at any time, but to take one out you need to make a new album link without it. Check the set before you share.' }
    ],
    links: ['/image-to-link', '/trip-photo-album', '/google-photos-alternative', '/family-photos', '/wedding-photo-upload']
  },
  {
    path: '/trip-photo-album', nav: 'Trip photo album', tab: 'album', faqThing: 'trip album',
    title: 'Trip Photo Album: Share Travel Photos with Everyone',
    h1: 'One album for the whole trip',
    sub: 'Five people, five phones, five camera rolls. Collect the photos in one place and send everybody the same link.',
    q: 'How do I make a shared photo album for a trip?',
    answer: 'Make a file request on Tapdrop and post it in the group chat so everyone uploads their photos to you. Pick the best ones, put them in an album and send that link back. Nobody else needs an account.',
    points: ['Everyone can send photos', 'You choose what goes in', 'Works on iPhone and Android'],
    how: [
      { t: 'Collect', d: 'Create a file request called "Goa photos" and share the link in the group.' },
      { t: 'Choose', d: 'Download what arrives and pick your favourites.' },
      { t: 'Share', d: 'Upload them in the Album tab and post one link for the group.' }
    ],
    tips: {
      title: 'Make it an album people look at twice', items: [
        ['Fifty beats five hundred', 'Keep one good shot of each moment. Put the rest in a second link.'],
        ['Name files by day', 'Names like day1-beach and day2-fort tell people what they are looking at.'],
        ['Ask on the last evening', 'People upload while they still have the phone in hand. A week later they forget.'],
        ['Mind the Wi-Fi', 'Upload from the hotel, not on roaming data.']
      ]
    },
    faq: [
      { q: 'Can I print a book from the album?', a: 'Yes. Everyone downloads the original files, so they are sharp enough for a photo book.' },
      { q: 'Should I post the album while we are still away?', a: 'Send it to the group only. A public post tells strangers that your home is empty.' }
    ],
    links: ['/share-photo-album', '/features/file-request', '/event-photos', '/transfer-files-from-android-to-iphone', '/google-photos-alternative']
  },
  {
    path: '/wedding-photo-upload', nav: 'Guest photo upload', faqThing: 'photo',
    cta: { title: 'Collect photos from guests', text: 'Make a free account, create a file request and print its link as a QR code for the tables.', label: 'Create a request link', to: '/dashboard' },
    title: 'Wedding Photo Upload: Collect Pictures from Guests',
    h1: 'Let guests upload their wedding photos to you',
    sub: 'Your guests took hundreds of pictures you have never seen. Give them one link, and the photos come to you in full quality.',
    q: 'How can wedding guests upload their photos to us?',
    answer: 'Create a file request on Tapdrop, download the QR code of its link and put it on the tables. Guests scan it, choose photos and press upload. They need no app or account, and only you can see what they send.',
    points: ['No app for guests', 'Guests cannot see each other\'s uploads', 'Original quality, not chat copies'],
    how: [
      { t: 'Create the request', d: 'In your dashboard, name it something like "Asha and Dev: send us your photos".' },
      { t: 'Make the table card', d: 'Press QR code next to the request, download it and print it.' },
      { t: 'Collect and share back', d: 'Pick the best photos and send everyone one album link.' }
    ],
    table: {
      title: 'Where guests really scan', head: ['Place', 'Wording that works'],
      rows: [['Every table', '"Took a photo tonight? Send it to us here"'], ['The bar', '"Waiting for a drink? Upload your best shot"'], ['Next to the photo booth', '"Send us the silly ones too"'], ['The thank-you message', '"Still have photos from our day? There is time"']]
    },
    faq: [
      { q: 'How much space do I need?', a: 'About 1 GB for 250 phone photos at 4 MB each, which is the free plan. A big wedding with videos needs Pro, which has 10 GB.' },
      { q: 'Can photos appear on a screen at the party as they arrive?', a: 'No, there is no live wall. Uploads go to your dashboard, so nobody else sees them until you share.' }
    ],
    links: ['/features/file-request', '/wedding-photos', '/qr-code-generator', '/blog/wedding-photo-sharing-qr-code', '/share-photo-album']
  },
  {
    path: '/video-proofing', nav: 'Video proofing', accept: 'video/*', faqThing: 'video draft',
    title: 'Video Proofing: Send Drafts to Clients by One Link',
    h1: 'Send the client v1, v2 and v3 on the same link',
    sub: 'No more "which link is the latest?" The client keeps one address, and it always plays the newest cut.',
    q: 'How do I share a video draft with a client?',
    answer: 'Export a review copy at 1080p, upload it to Tapdrop and send the link. After changes, press Replace and upload the new cut. The client opens the same link and sees a "latest version" stamp with the time.',
    points: ['One link for every round', 'Latest-version stamp with time', 'Open count before you chase them'],
    table: {
      title: 'A simple link or a review tool?', head: ['You need', 'Tapdrop link', 'A review tool such as Frame.io'],
      rows: [['Client watches without an account', true, 'Depends on the tool'], ['Same link for each version', true, true], ['Comments pinned to a timestamp', false, true], ['Drafts over 100 MB', false, true], ['Price for this job', 'Free', 'Free tier or paid']]
    },
    tips: {
      title: 'Get useful feedback in one round', items: [
        ['Burn in a timecode', 'With the time on screen, the client can write "0:42, music too loud".'],
        ['Add DRAFT to the picture', 'A small watermark stops a draft from being posted as the final.'],
        ['Ask three questions', 'Is the message right? Is anything missing? Is there anything you cannot show?'],
        ['Give a date', '"Comments by Thursday noon" keeps the project moving.']
      ]
    },
    faq: [
      { q: 'Can I keep the old version as well?', a: 'Replace swaps the file, so keep old cuts on your own drive. If the client wants to compare two versions, send two links.' },
      { q: 'Can I make the client pay before the final download?', a: 'In India you can put a rupee price on a file and collect it over UPI. Elsewhere, send the clean version after the invoice is paid.' }
    ],
    links: ['/client-photo-proofs', '/video-to-link', '/private-video-sharing', '/features/replace-file', '/features/upi-paid-links']
  },
  {
    path: '/send-beats', nav: 'Send beats and demos', accept: 'audio/*,.zip', faqThing: 'beat',
    title: 'Send Beats and Demos by Link: Play, Then Download',
    h1: 'Send a beat they can play in one tap',
    sub: 'Artists and A&Rs listen on a phone between other things. A link that plays at once beats a ZIP they have to unpack.',
    q: 'What is the best way to send beats to artists?',
    answer: 'Upload a tagged MP3 to Tapdrop and send the link in a DM or email. It plays in the browser, and the open count shows whether anybody listened. Send the WAV or stems in a second link once they are interested.',
    points: ['Plays in the browser', 'Open count for each artist', 'One-download link for stems'],
    table: {
      title: 'What to send at each step', head: ['Step', 'File', 'Link setting'],
      rows: [['First contact', 'Tagged MP3, 320 kbps', 'No limit, easy to open'], ['They like it', 'Untagged MP3', 'Expires after 7 days'], ['Deal agreed', 'WAV, 24-bit', 'Password'], ['Paid', 'Stems as a ZIP', 'One download']]
    },
    tips: {
      title: 'Small things that get a reply', items: [
        ['Put BPM and key in the file name', 'For example night-drive_142bpm_Fmin.mp3.'],
        ['Send two or three, not thirty', 'Pick beats that fit the artist\'s last release.'],
        ['One link for each artist', 'Then the open count tells you who listened.'],
        ['Write the terms down', 'Say whether it is a lease or exclusive before you send untagged files.']
      ]
    },
    faq: [
      { q: 'Can I send several beats in one link?', a: 'Yes. Upload them together and the page shows a player for each file.' },
      { q: 'How do I stop my beat from being stolen?', a: 'You cannot block recording, so send tagged versions first and keep dated project files as proof. Register the work if it matters.' }
    ],
    links: ['/mp3-to-link', '/wav-to-link', '/features/burn-link', '/press-kit-link', '/audio-to-qr-code']
  },
  {
    path: '/airbnb-house-manual', nav: 'Airbnb house manual', accept: '.pdf,image/*,video/*', faqThing: 'house manual',
    title: 'Airbnb House Manual: Share It by Link and QR Code',
    h1: 'A house manual guests will really open',
    sub: 'Wi-Fi, check-in, heating, bins. Put it behind one link for the welcome message and one QR code on the fridge.',
    q: 'How do I share a house manual with Airbnb guests?',
    answer: 'Write the manual as a PDF, upload it to Tapdrop and copy the link into your check-in message. Print the QR code for the fridge. When the bin day or the coffee machine changes, replace the PDF and every guest sees the new one.',
    points: ['Same QR for every guest', 'Add a video of the tricky door lock', 'Password if it has access codes'],
    table: {
      title: 'What to put in the manual', head: ['Section', 'What guests ask'],
      rows: [['Arrival', 'Address, parking, which door, how the lock works'], ['Wi-Fi', 'Network name, password, where the router is'], ['Heating and hot water', 'Which switch, how long it takes'], ['Kitchen', 'Hob, coffee machine, where the bin bags are'], ['Rules', 'Quiet hours, smoking, visitors'], ['Leaving', 'Time, keys, dishes, windows'], ['Emergency', 'Your number, nearest hospital, fuse box, water shut-off']]
    },
    faq: [
      { q: 'Should I put the door code in the manual?', a: 'Better not, because past guests keep the link. Send the code for each stay in the booking chat, or as a secret message that disappears after one read.' },
      { q: 'I have three flats. Can I use one manual?', a: 'Make one for each flat, with its own link name such as /d/flat-2-guide. Guests should never have to work out which part is theirs.' }
    ],
    links: ['/pdf-to-qr-code', '/secret', '/dynamic-qr-code', '/property-listing-link', '/video-to-qr-code']
  },
  {
    path: '/workout-plan-link', nav: 'Workout plan link', accept: '.pdf,.xlsx,image/*,video/*', faqThing: 'plan',
    title: 'Send a Workout Plan PDF to Clients by Link',
    h1: 'Send the plan once, update it every week',
    sub: 'For coaches and trainers. Your client bookmarks one link and week 2 simply appears where week 1 was.',
    q: 'How do I send a workout plan to a client?',
    answer: 'Save the plan as a PDF, upload it to Tapdrop and give each client their own link. Every week replace the file with the new plan. The client opens the same bookmark at the gym, and you see whether it was opened.',
    points: ['One bookmark for each client', 'Readable on a phone in the gym', 'Form videos in the same link'],
    table: {
      title: 'A plan that is easy to follow on a phone', head: ['Put in', 'Leave out'],
      rows: [['One day per page', 'Seven columns on a landscape sheet'], ['Exercise, sets, reps, rest', 'Long paragraphs'], ['A photo or short clip for new moves', 'Links to ten different websites'], ['The date and week number at the top', 'File names like plan_final_v3']]
    },
    faq: [
      { q: 'Can clients tick off what they did?', a: 'Not on the PDF page. Ask them to reply with a photo, or share a Google Sheet if you want to log every set.' },
      { q: 'Can I sell a ready-made plan?', a: 'In India you can set a rupee price and be paid to your UPI ID, with an 8% fee on each sale. Elsewhere, use a store that takes cards.' }
    ],
    links: ['/features/replace-file', '/pdf-to-link', '/features/upi-paid-links', '/video-to-link', '/pdf-tracking']
  },
  {
    path: '/press-kit-link', nav: 'Press kit link', accept: '.zip,.pdf,image/*', faqThing: 'press kit',
    title: 'Press Kit Link: Logos, Photos and Bio in One Place',
    h1: 'A press kit journalists can open in ten seconds',
    sub: 'Logo, photos, bio and fact sheet behind one link. Add new files when you have news, and the link in old emails shows them too.',
    q: 'How do I make a press kit link?',
    answer: 'Put your logo files, photos and a one-page fact sheet together, upload them to Tapdrop in one go and name the link after your brand. Journalists see every file and download only what they need, with no access request.',
    points: ['Originals good enough for print', 'No "request access" on deadline', 'A readable link name'],
    table: {
      title: 'What goes in', head: ['File', 'Format', 'Why they need it'],
      rows: [['Logo, light and dark', 'SVG and PNG', 'Web and print use different files'], ['Founder or artist photo', 'JPG, 3000 px or wider', 'Print needs the pixels'], ['Product or live photos', 'JPG, 3 to 5 pictures', 'A choice of landscape and portrait'], ['Fact sheet', 'PDF, one page', 'Names, dates, numbers, spelling'], ['Bio', 'In the PDF, 50 and 150 words', 'They paste it as it is']],
      note: 'Musicians call this an EPK. Add two songs as MP3 and one live video.'
    },
    faq: [
      { q: 'Should I send a ZIP or separate files?', a: 'Separate files. Reporters often work from a phone and want one photo, not a ZIP.' },
      { q: 'How do I credit the photographer?', a: 'Put the credit in the file name and in the fact sheet, for example "maya-stage-photo-by-r-shah.jpg".' }
    ],
    links: ['/png-to-link', '/svg-to-link', '/send-beats', '/portfolio-link', '/features/my-page']
  },
  {
    path: '/submit-assignment-link', nav: 'Submit an assignment', faqThing: 'assignment',
    title: 'Submit an Assignment by Link: No Access Requests',
    h1: 'Hand in your assignment as a link that opens',
    sub: 'The portal says "file too large", or asks for a link. Make one your teacher can open without asking you for access.',
    q: 'How do I submit an assignment as a link?',
    answer: 'Upload the finished file to Tapdrop, name the link after you and the course, and paste it into the portal or email. It opens without a login, so your teacher never sees "request access". Test it in a private window before the deadline.',
    points: ['No login for the teacher', 'Upload date is shown on the page', 'Big files and videos up to 100 MB'],
    how: [
      { t: 'Save the final file', d: 'PDF for written work, MP4 for video, ZIP for code.' },
      { t: 'Upload and name the link', d: 'For example /d/ravi-bio101-lab3.' },
      { t: 'Test, then submit', d: 'Open it in a private window. If it opens there, it opens for your teacher.' }
    ],
    table: {
      title: 'Which format should you hand in?', head: ['Work', 'Best format', 'Why'],
      rows: [['Essay or report', 'PDF', 'Layout stays the same and it opens in the browser'], ['Presentation', 'PDF, plus PPTX if asked', 'Fonts do not break'], ['Code', 'ZIP', 'Keeps the folders'], ['Video', 'MP4, H.264', 'Plays on any computer'], ['Handwritten pages', 'One PDF from a scanner app', 'Better than ten loose photos']]
    },
    faq: [
      { q: 'Can I change the file after the deadline?', a: 'You can, but the page then shows "Latest version" with the date and time, so your teacher will see it was changed. Do not touch it after you hand it in.' },
      { q: 'I am a teacher. Can students send files to me?', a: 'Yes. Create one file request and post it for the class. Students upload without accounts and cannot see each other\'s work.' }
    ],
    links: ['/features/file-request', '/zip-to-link', '/pdf-to-link', '/class-photos', '/powerpoint-to-link']
  },
  {
    path: '/floor-plan-link', nav: 'Floor plan link', accept: '.pdf,.dwg,.dxf,image/*', faqThing: 'floor plan',
    title: 'Share a Floor Plan by Link: PDF, DWG or Image',
    h1: 'One floor plan link, always the current revision',
    sub: 'Builders working from an old drawing cost real money. Give the whole site one link and replace the plan behind it.',
    q: 'How do I share a floor plan online?',
    answer: 'Export the plan as a PDF, upload it to Tapdrop and send the link to everyone involved. When there is a revision, replace the PDF. The page shows a "latest version" stamp with the date, so people know they have the current drawing.',
    points: ['Date stamp on each revision', 'QR code for the site office wall', 'PDF for viewing, DWG for editing'],
    table: {
      title: 'Who needs which file?', head: ['Person', 'Send', 'Note'],
      rows: [['Buyer or tenant', 'PNG or PDF with room sizes', 'Must be readable on a phone'], ['Builder on site', 'PDF to scale, A3', 'Write the scale and "print at 100%"'], ['Architect or engineer', 'DWG or DXF', 'Send the PDF too for reference'], ['Furniture shop', 'PDF with measurements', 'Mark doors and windows']]
    },
    faq: [
      { q: 'Should old revisions stay available?', a: 'Keep them in your own folder. The shared link should show only the current plan, because an old one is how mistakes happen.' },
      { q: 'Can I use the QR code on the building site?', a: 'Yes. Print it, put it in a plastic sleeve and pin it up in the site office. The code does not change when the plan does.' }
    ],
    links: ['/property-listing-link', '/share-cad-files', '/features/replace-file', '/pdf-to-qr-code', '/dynamic-qr-code']
  }
];
