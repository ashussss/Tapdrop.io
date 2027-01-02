// One-off announcements. `at` lists "IST date, slot" runs that may carry it; the first one that runs posts it, and the
// Facebook Page's memory stops the others from repeating it. Same shape as a platform pack (data/packs.js).
// Only claim what is live. AI suggestions are not (PR 45), so they are not here.
const L = (say, to) => ({ say, ...(to != null && { to }) });
const Q = (text, bg = 'ink') => ({ look: 'quote', text, bg });
const note = (bg, head, items) => ({ look: 'note', bg, head, items });
const SITE = 'https://tapdrop.me';

const AI = note('mint', 'Your AI can make the link', ['Add tapdrop.me/mcp to Claude, Cursor or another MCP app', 'Ask: "turn this report into a link"', 'You get a link and a QR code, up to 3 MB, no account']);
const MORE = note('butter', 'Also new', ['My page: all your links behind one link and QR code', 'Batch QR: one QR code for each of up to 50 files', 'Chrome extension: make a link from the side panel']);
const SPEAKS = note('sky', 'Now in 5 languages', ['English and Hinglish', 'Español and Português', 'Français']);

export const NEWS = [
  { id: 'whats-new-jan', at: ['2027-01-02 3', '2027-01-03 1', '2027-01-03 3'], hook: 'news', topic: 'product', title: 'What is new in TapDrop: AI assistants, 5 languages and more',
    video: { tag: 'File to link. Now your AI can do it too.', takes: [
      { bg: 'ink', look: 'quote', text: 'TapDrop got *a lot* new.', lines: [L('Tapdrop has a lot of new things.')] },
      { bg: 'mint', head: 'Ask your AI', look: 'chat', name: 'AI assistant', items: [{ me: true, text: 'Turn this report into a link' }, { me: true, file: 'report.pdf', note: 'PDF' }, { text: 'Done: tapdrop.me/d/your-report' }], lines: [L('Your AI assistant can now make the link for you.', 2), L('Just ask. You get a link and a Q R code.', 3)] },
      { ...SPEAKS, head: 'Your language', lines: [L('It speaks Hinglish, Spanish, Portuguese and French too.', 3)] },
      { ...MORE, head: 'And more', lines: [L('There is one page for all your links.', 1), L('Q R codes for many files at once.', 2), L('And a Chrome extension.', 3)] }] },
    linkedin: { text: `A few things are new in TapDrop.\n\n1. AI assistants can use it. Add ${SITE}/mcp to Claude, Cursor or another app that supports MCP, then ask for a link to your report. It makes the link and the QR code for you (files up to 3 MB, no account).\n\n2. It speaks more languages: Hinglish, Español, Português and Français, along with English.\n\n3. My page: all your links behind one link and one QR code.\n\n4. Batch QR: one QR code for each of up to 50 files, downloaded together.\n\n5. A Chrome extension that makes a link from the side panel.\n\nWhich one would you try first?\n\n${SITE}\n\n#ProductUpdate #MCP #AI #FileSharing`,
      media: [Q('What is *new* in TapDrop', 'lime'), AI, SPEAKS, MORE] },
    x: { text: 'New in TapDrop:\n\n• Claude, Cursor and other MCP apps can make your links\n• Hinglish, Español, Português, Français\n• My page: all your links in one\n• Batch QR codes\n• Chrome extension\n\nWhat should we add next?', reply: `Try it: ${SITE}\nFor your AI app, add ${SITE}/mcp`,
      media: [{ ...AI, bg: 'lilac' }] },
    instagram: { text: `New in TapDrop ✨\n\n🤖 Your AI assistant can make the link: add tapdrop.me/mcp to Claude or Cursor\n🌍 Hinglish, Español, Português, Français and English\n🔗 My page: all your links in one\n📱 Batch QR codes\n🧩 Chrome extension\n\nFree to start at tapdrop.me\n\n#TapDrop #AITools #MCP #QRCode #ProductUpdate #ProductivityTools`, media: 'video' },
    facebook: { text: `Big update from TapDrop 🎉\n\nAsk your AI assistant (Claude, Cursor and others with MCP) to turn a file into a link. Use TapDrop in Hinglish, Español, Português or Français. Put all your links on one page, make QR codes for many files at once, or add the Chrome extension.\n\nWhich language do you want next? 👇\n\n${SITE}`,
      media: [note('coral', 'New in TapDrop', ['Your AI can make the link', '5 languages', 'My page and batch QR codes', 'Chrome extension'])] } }
];

const IST = 5.5 * 36e5;
export const news = (slot, now, list = NEWS) => list.find((n) => n.at.includes(`${new Date(now + IST).toISOString().slice(0, 10)} ${slot}`)) || null;

// The same news as a Short and a TikTok. It goes ahead of the ready queue, once, and not after `until`.
export const SHORT = { file: 'news-whats-new.mp4', from: '2027-01-02T00:00:00Z', until: '2027-01-06T00:00:00Z', categoryId: '28', title: 'New in TapDrop: your AI can make the link, and 5 languages',
  description: 'New in TapDrop: AI apps with MCP can make your link, and it now speaks Hinglish, Spanish, Portuguese and French.\n\nPlus My page, batch QR codes and a Chrome extension. Free to start at tapdrop.me\n\n#Shorts #productivity #AI', tags: ['tapdrop', 'mcp', 'ai tools', 'file sharing', 'qr code'] };
const first = (s) => String(s).split('\n')[0].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const newsShort = (past, now) => (now >= Date.parse(SHORT.from) && now < Date.parse(SHORT.until) && !past.some((p) => first(p.text) === first(SHORT.description)) ? SHORT : null);
