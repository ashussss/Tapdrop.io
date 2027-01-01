# Feature, tool and hub pages in other languages

One file per language, all in the same shape. `slugs.js` holds their addresses.

- `hubs`: the features, tools and blog index pages.
- `features`: text for `/features/*`, keyed by the English slug. Icon, button target and the names
  in "Why Tapdrop" come from `features/data.js`, so `why` is three texts (or `[name, text]` pairs
  when the names need translating too).
- `tools`: extra tool pages, in the shape of the pages in `../es.js`. `k` links a page to its
  English version in `../index.js`. `qr: true` shows the QR generator instead of the upload box.

UPI pages exist only in Hinglish, because UPI works only in India. Blog posts are in
`content/blog/<language>/`, each with `of: <English slug>`.

The text is loaded only on pages in that language (`../packs.js`).
