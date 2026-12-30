# Keyword and comparison pages

One template (`Landing` in `../Pages.jsx`), one row of data per page. Add an object
to a file here and the page, its `<head>`, JSON-LD, sitemap entry, hub card, internal
links and `llms.txt` line are made by the build.

| File | Pages |
| --- | --- |
| `formats.js` | "mp4 to link", "csv to link" |
| `qr.js` | "file to qr code", "resume qr code" |
| `sending.js` | "send pdf on instagram", "temporary file upload" |
| `usecases.js` | "video proofing", "airbnb house manual" |
| `rivals.js` | "Tapdrop vs X" and "X vs Y" |

## Rules

1. One page per search need. If an existing page or blog post answers it, improve that one.
2. Every page needs something only it has: a `table` or `tips`, and its own `faq`.
   Google treats pages that only swap the keyword as scaled content abuse.
3. Check every product claim against the app. Limits today: 25 MB a guest link, 100 MB a file,
   1 GB Free, 10 GB Pro. Expiry is set at upload and cannot be changed later.
   Replace swaps in one file; albums can only be added to.
4. Rival facts need a source in `compare.sources`, and `pickThem` must be honest.
   Re-check them before changing `CHECKED` in `../compare.js`.
5. Run `npm run build && npm run check:seo`.
